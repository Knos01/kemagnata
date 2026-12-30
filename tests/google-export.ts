import { deflateRawSync } from "node:zlib";

/** An invented review, shaped as Google documents its export. */
export function review(name: string, changes: { [key: string]: unknown } = {}) {
  const { coordinates = [9.1, 45.4], location = {}, ...properties } = changes;
  return {
    type: "Feature",
    geometry: { type: "Point", coordinates },
    properties: {
      date: "2025-03-12T10:00:00Z",
      five_star_rating_published: 4,
      google_maps_url: `http://maps.google.com/?cid=${[...name].reduce((sum, letter) => sum * 31n + BigInt(letter.codePointAt(0)!), 7n) % 10n ** 18n}`,
      location: {
        name,
        address: "Via Finta 1, 20100 Milano MI, Italia",
        country_code: "IT",
        ...(location as object),
      },
      questions: [{ question: "Food", rating: 5 }],
      review_text_published: `Recensione di ${name}`,
      ...properties,
    },
  };
}
export const collection = (...features: object[]) =>
  JSON.stringify({ type: "FeatureCollection", features });

/** A minimal zip. Checksums are left at zero: the reader does not check them. */
export function zip(files: Record<string, string>, compress = true): Buffer {
  const locals: Buffer[] = [];
  const directory: Buffer[] = [];
  let offset = 0;
  for (const [fileName, content] of Object.entries(files)) {
    const name = Buffer.from(fileName);
    const full = Buffer.from(content);
    const packed = compress ? deflateRawSync(full) : full;
    const extra = Buffer.alloc(5); // Its length differs between the two headers in real files.
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(compress ? 8 : 0, 8);
    local.writeUInt16LE(name.length, 26);
    local.writeUInt16LE(extra.length, 28);
    const entry = Buffer.alloc(46);
    entry.writeUInt32LE(0x02014b50, 0);
    entry.writeUInt16LE(compress ? 8 : 0, 10);
    entry.writeUInt32LE(packed.length, 20);
    entry.writeUInt32LE(full.length, 24);
    entry.writeUInt16LE(name.length, 28);
    entry.writeUInt32LE(offset, 42);
    locals.push(local, name, extra, packed);
    directory.push(entry, name);
    offset += 30 + name.length + extra.length + packed.length;
  }
  const entries = Buffer.concat(directory);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(directory.length / 2, 10);
  end.writeUInt32LE(entries.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, entries, end]);
}
