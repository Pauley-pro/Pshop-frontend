export const MAX_PRODUCT_IMAGES = 5;
export const MAX_PRODUCT_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_OPTIMIZED_IMAGE_SIZE = 850 * 1024;
const MAX_IMAGE_DIMENSION = 1800;

const readBlobAsDataUrl = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      typeof reader.result === "string"
        ? resolve(reader.result)
        : reject(new Error("Unable to read the optimized image."));
    reader.onerror = () =>
      reject(new Error("Unable to read the optimized image."));
    reader.readAsDataURL(blob);
  });

export const optimizeProductImage = async (file: File) => {
  const bitmap = await createImageBitmap(file);

  try {
    const fitScale = Math.min(
      1,
      MAX_IMAGE_DIMENSION / bitmap.width,
      MAX_IMAGE_DIMENSION / bitmap.height
    );
    const baseWidth = Math.max(1, Math.round(bitmap.width * fitScale));
    const baseHeight = Math.max(1, Math.round(bitmap.height * fitScale));
    const attempts = [
      { scale: 1, quality: 0.88 },
      { scale: 0.9, quality: 0.86 },
      { scale: 0.8, quality: 0.84 },
      { scale: 0.7, quality: 0.82 },
      { scale: 0.65, quality: 0.8 },
    ];

    for (const attempt of attempts) {
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(baseWidth * attempt.scale));
      canvas.height = Math.max(1, Math.round(baseHeight * attempt.scale));
      const context = canvas.getContext("2d");

      if (!context) {
        throw new Error("Image optimization is unavailable in this browser.");
      }

      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (result) =>
            result
              ? resolve(result)
              : reject(new Error(`Unable to optimize ${file.name}.`)),
          "image/webp",
          attempt.quality
        );
      });

      if (blob.size <= MAX_OPTIMIZED_IMAGE_SIZE) {
        return readBlobAsDataUrl(blob);
      }
    }
  } finally {
    bitmap.close();
  }

  throw new Error(
    `${file.name} is still too large after optimization. Please choose a smaller image.`
  );
};
