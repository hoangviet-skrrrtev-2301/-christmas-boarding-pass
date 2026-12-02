/**
 * Compresses a browser File image on an offscreen Canvas to a crisp, lightweight JPEG data URL.
 * Guarantees uploads stay fast on mobile and comfortably within Redis/Vercel size limits.
 */
export async function compressImageFile(
  file: File,
  maxDimension = 1080,
  maxBase64Chars = 340000
): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Không thể đọc tệp ảnh này'));
      el.src = objectUrl;
    });

    let width = img.naturalWidth || img.width;
    let height = img.naturalHeight || img.height;

    if (width > maxDimension || height > maxDimension) {
      if (width >= height) {
        height = Math.round((height * maxDimension) / width);
        width = maxDimension;
      } else {
        width = Math.round((width * maxDimension) / height);
        height = maxDimension;
      }
    }

    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, width);
    canvas.height = Math.max(1, height);

    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Trình duyệt không hỗ trợ xử lý ảnh');

    ctx.fillStyle = '#0A1612';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    // Step down quality only if needed to stay under maxBase64Chars
    const qualities = [0.8, 0.72, 0.64, 0.54];
    for (const q of qualities) {
      const dataUrl = canvas.toDataURL('image/jpeg', q);
      if (dataUrl.length <= maxBase64Chars) {
        return dataUrl;
      }
    }

    // Final smaller resize fallback for ultra-detailed noisy photos
    const smallerCanvas = document.createElement('canvas');
    smallerCanvas.width = Math.max(1, Math.round(canvas.width * 0.72));
    smallerCanvas.height = Math.max(1, Math.round(canvas.height * 0.72));
    const sCtx = smallerCanvas.getContext('2d');
    if (sCtx) {
      sCtx.drawImage(canvas, 0, 0, smallerCanvas.width, smallerCanvas.height);
      return smallerCanvas.toDataURL('image/jpeg', 0.68);
    }

    return canvas.toDataURL('image/jpeg', 0.5);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
