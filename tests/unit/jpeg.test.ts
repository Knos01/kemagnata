import { expect, test } from "vitest";
import { stripJpegMetadata } from "../../src/worker/jpeg";
import { CLEAN_JPEG, JPEG_WITH_METADATA } from "../fixtures";

test("removes Exif, captions, comments and trailing video, and keeps the image", () => {
  expect(stripJpegMetadata(JPEG_WITH_METADATA)).toEqual(CLEAN_JPEG);
});

test("leaves a clean image unchanged", () => {
  expect(stripJpegMetadata(CLEAN_JPEG)).toEqual(CLEAN_JPEG);
});

test.each([
  ["empty", new Uint8Array()],
  ["PNG", new Uint8Array([0x89, 0x50, 0x4e, 0x47])],
  ["truncated", CLEAN_JPEG.subarray(0, 20)],
  ["without image data", new Uint8Array([0xff, 0xd8, 0xff, 0xd9])],
])("rejects %s input", (_name, bytes) => {
  expect(stripJpegMetadata(bytes)).toBeNull();
});
