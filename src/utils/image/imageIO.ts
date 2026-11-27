export interface LoadedImage {
  name: string;
  width: number;
  height: number;
  imageData: ImageData;
  dataUrl: string;
}

/**
 * Loads an image from a File or URL/DataURL into an ImageData object,
 * optionally capping max dimension for responsive browser processing.
 */
export function loadImageFromSource(
  src: string,
  name: string,
  maxDim = 900
): Promise<LoadedImage> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      let { width, height } = img;
      if (width === 0 || height === 0) {
        reject(new Error('Image has zero dimensions.'));
        return;
      }
      if (width > maxDim || height > maxDim) {
        const scale = maxDim / Math.max(width, height);
        width = Math.round(width * scale);
        height = Math.round(height * scale);
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Could not initialize 2D canvas context.'));
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      const imageData = ctx.getImageData(0, 0, width, height);
      const dataUrl = canvas.toDataURL('image/png');
      resolve({ name, width, height, imageData, dataUrl });
    };
    img.onerror = () => reject(new Error('Failed to decode image file. Please use a valid PNG, JPG, or WEBP image.'));
    img.src = src;
  });
}

export function imageDataToDataUrl(imageData: ImageData): string {
  const canvas = document.createElement('canvas');
  canvas.width = imageData.width;
  canvas.height = imageData.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL('image/png');
}

export function downloadDataUrl(dataUrl: string, filename: string): void {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

/**
 * Converts RGBA ImageData to single-channel grayscale Float32Array (0..255)
 * using ITU-R BT.601 luma weights.
 */
export function toGrayscale(imageData: ImageData): Float32Array {
  const { data, width, height } = imageData;
  const gray = new Float32Array(width * height);
  for (let i = 0, p = 0; i < data.length; i += 4, p++) {
    gray[p] = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
  }
  return gray;
}
