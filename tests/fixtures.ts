const ascii = (text: string) => [...text].map((character) => character.charCodeAt(0));

const segment = (marker: number, body: number[]) => [
  0xff,
  marker,
  (body.length + 2) >> 8,
  (body.length + 2) & 0xff,
  ...body,
];

const START = [0xff, 0xd8];
const JFIF = segment(0xe0, ascii("JFIF\0 thumbnail"));
const ADOBE = segment(0xee, [...ascii("Adobe"), 0, 100, 0, 0, 0, 0, 1]);
const TABLE = segment(0xdb, [0, 1, 2, 3]);
const SCAN = [...segment(0xda, [1, 2]), 0x11, 0xff, 0x00, 0x22, 0xff, 0xd0, 0x33];
const END = [0xff, 0xd9];

/** Structurally valid JPEG with a two-scan body; not a viewable picture. */
export const CLEAN_JPEG = new Uint8Array([
  ...START,
  ...ADOBE,
  ...TABLE,
  ...SCAN,
  ...TABLE,
  ...SCAN,
  ...END,
]);

export const JPEG_WITH_METADATA = new Uint8Array([
  ...START,
  ...JFIF,
  ...segment(0xe1, ascii("Exif\0\0GPS 2026:05:04")),
  ...segment(0xed, ascii("Photoshop caption")),
  ...segment(0xfe, ascii("comment")),
  ...segment(0xf0, ascii("reserved text")),
  ...segment(0xee, ascii("Adobe followed by text")),
  ...ADOBE,
  ...TABLE,
  ...SCAN,
  ...segment(0xe1, ascii("late Exif")),
  ...TABLE,
  ...SCAN,
  ...END,
  ...ascii("ftypmp42 motion video"),
]);
