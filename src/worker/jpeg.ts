/**
 * Return a copy of a JPEG without metadata, or null when the bytes are not a JPEG.
 *
 * Camera files carry the capture date and GPS position in APP segments, and phones
 * append whole videos after the image. Only what a decoder needs is copied.
 */
export function stripJpegMetadata(input: Uint8Array): Uint8Array | null {
  if (input[0] !== 0xff || input[1] !== 0xd8) return null;
  const kept: Uint8Array[] = [input.subarray(0, 2)];
  let position = 2;
  let hasImageData = false;

  while (position + 1 < input.length) {
    if (input[position] !== 0xff) return null;
    const marker = input[position + 1]!;
    if (marker === 0xff) {
      position += 1; // Fill byte before a marker.
      continue;
    }
    if (marker === 0xd9) {
      kept.push(input.subarray(position, position + 2));
      return hasImageData ? concatenate(kept) : null; // Anything after the end is dropped.
    }
    if (position + 3 >= input.length) return null;
    const length = (input[position + 2]! << 8) | input[position + 3]!;
    let end = position + 2 + length;
    if (length < 2 || end > input.length) return null;
    if (marker === 0xda) {
      end = endOfScan(input, end);
      hasImageData = true;
    }
    const segment = input.subarray(position, end);
    if (isNeededToDecode(marker, segment)) kept.push(segment);
    position = end;
  }
  return null;
}

const ADOBE = [0x41, 0x64, 0x6f, 0x62, 0x65];
const ADOBE_SEGMENT_BYTES = 16; // Marker, length and 12 fixed bytes without room for text.

/** An allowlist: any other segment could carry text, positions or a second picture. */
function isNeededToDecode(marker: number, segment: Uint8Array): boolean {
  const isFrameOrTable = marker >= 0xc0 && marker <= 0xcf && marker !== 0xc8;
  const isScanOrSetting = marker >= 0xda && marker <= 0xdd;
  const isColourTransform =
    marker === 0xee &&
    segment.length === ADOBE_SEGMENT_BYTES &&
    ADOBE.every((byte, index) => segment[4 + index] === byte);
  return isFrameOrTable || isScanOrSetting || isColourTransform;
}

/** Compressed data runs until a marker that is neither a stuffed byte nor a restart. */
function endOfScan(input: Uint8Array, start: number): number {
  let position = start;
  while (position + 1 < input.length) {
    if (input[position] === 0xff) {
      const next = input[position + 1]!;
      const isRestart = next >= 0xd0 && next <= 0xd7;
      if (next !== 0x00 && !isRestart) return position;
      position += 1;
    }
    position += 1;
  }
  return input.length;
}

function concatenate(parts: Uint8Array[]): Uint8Array {
  const result = new Uint8Array(parts.reduce((total, part) => total + part.length, 0));
  let offset = 0;
  for (const part of parts) {
    result.set(part, offset);
    offset += part.length;
  }
  return result;
}
