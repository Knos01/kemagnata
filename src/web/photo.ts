const MAX_SIDE = 1200; // Sharp at the largest size the page shows, on a high-density phone.
const QUALITY = 0.82;

/** Shrink a photo in the browser. Redrawing it also leaves its date and position behind. */
export async function preparePhoto(file: File): Promise<Blob> {
  const image = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Photo encoding failed"))),
      "image/jpeg",
      QUALITY,
    );
  });
}
