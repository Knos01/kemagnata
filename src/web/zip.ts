const END_OF_DIRECTORY = 0x06054b50;
const DIRECTORY_ENTRY = 0x02014b50;
const MAX_COMMENT_BYTES = 65_535;
const MAX_TEXT_BYTES = 50 * 1024 * 1024;

export interface ZipEntry {
  name: string;
  text: () => Promise<string>;
}

const view = async (blob: Blob) => new DataView(await blob.arrayBuffer());

/**
 * The files inside a zip. Only the directory and the texts asked for are read, so an export full
 * of photos does not fill the memory.
 */
export async function zipEntries(zip: Blob): Promise<ZipEntry[]> {
  const tail = await view(zip.slice(Math.max(0, zip.size - MAX_COMMENT_BYTES - 22)));
  let end = tail.byteLength - 22;
  while (end >= 0 && tail.getUint32(end, true) !== END_OF_DIRECTORY) end--;
  if (end < 0) throw new Error("Not a zip file");

  const size = tail.getUint32(end + 12, true);
  const start = tail.getUint32(end + 16, true);
  const directory = await view(zip.slice(start, start + size));
  const entries: ZipEntry[] = [];
  let at = 0;
  while (at + 46 <= directory.byteLength && directory.getUint32(at, true) === DIRECTORY_ENTRY) {
    const method = directory.getUint16(at + 10, true);
    const packedSize = directory.getUint32(at + 20, true);
    const fullSize = directory.getUint32(at + 24, true);
    const nameLength = directory.getUint16(at + 28, true);
    const extraLength = directory.getUint16(at + 30, true);
    const commentLength = directory.getUint16(at + 32, true);
    const offset = directory.getUint32(at + 42, true);
    const name = new TextDecoder().decode(new Uint8Array(directory.buffer, at + 46, nameLength));
    entries.push({
      name,
      async text() {
        if (fullSize > MAX_TEXT_BYTES) throw new Error("File too large");
        const header = await view(zip.slice(offset, offset + 30));
        const from = offset + 30 + header.getUint16(26, true) + header.getUint16(28, true);
        const packed = zip.slice(from, from + packedSize);
        if (method === 0) return packed.text();
        if (method !== 8) throw new Error("Unknown compression");
        const stream = packed.stream().pipeThrough(new DecompressionStream("deflate-raw"));
        return new Response(stream).text();
      },
    });
    at += 46 + nameLength + extraLength + commentLength;
  }
  return entries;
}
