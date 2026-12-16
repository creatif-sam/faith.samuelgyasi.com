/**
 * Makes a photo smaller in the browser before it's uploaded: at most `maxWidth`
 * pixels wide, saved as JPEG. Width only, so tall infographics stay readable.
 * Throws when the browser can't open the file (e.g. an iPhone HEIC photo).
 */
export async function shrinkImage(
  file: File,
  maxWidth = 2000,
): Promise<{ blob: Blob; ext: string; width: number; height: number }> {
  // Animations and vector files would be ruined by converting them.
  if (file.type === "image/gif" || file.type === "image/svg+xml") {
    return { blob: file, ext: file.name.split(".").pop() ?? "img", width: maxWidth, height: 0 };
  }
  const bmp = await createImageBitmap(file);
  const { width, height } = bmp;
  const scale = Math.min(1, maxWidth / width);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff"; // JPEG has no transparency
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close();
  const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/jpeg", 0.86));
  if (!blob) throw new Error("Could not process the photo");
  // Already small enough: keep the original.
  if (scale === 1 && file.type === "image/jpeg" && file.size <= blob.size) {
    return { blob: file, ext: "jpg", width, height };
  }
  return { blob, ext: "jpg", width, height };
}
