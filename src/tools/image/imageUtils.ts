/**
 * @license
 * Akhanei (এখানেই) — Client-Side Image Processing Helpers (Canvas + Blob + JSZip)
 * Strictly runs in browser memory; zero server file uploads.
 */

import JSZip from 'jszip';

export type SupportedImageMime = 'image/jpeg' | 'image/png' | 'image/webp';

export const MAX_IMAGE_FILE_BYTES = 25 * 1024 * 1024; // 25 MB browser safety cap

export function isSupportedImageFile(file: File): boolean {
  const mime = file.type.toLowerCase();
  if (mime === 'image/jpeg' || mime === 'image/jpg' || mime === 'image/png' || mime === 'image/webp') {
    return true;
  }
  return /\.(jpe?g|png|webp)$/i.test(file.name);
}

export function inferMimeFromFile(file: File): SupportedImageMime {
  const t = file.type.toLowerCase();
  if (t === 'image/png' || /\.png$/i.test(file.name)) return 'image/png';
  if (t === 'image/webp' || /\.webp$/i.test(file.name)) return 'image/webp';
  return 'image/jpeg';
}

export function mimeToExtension(mime: SupportedImageMime): string {
  if (mime === 'image/png') return 'png';
  if (mime === 'image/webp') return 'webp';
  return 'jpg';
}

export function replaceFileExtension(filename: string, ext: string, suffix = ''): string {
  const base = filename.replace(/\.[^.]+$/, '') || 'image';
  return `${base}${suffix}.${ext}`;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export async function loadImageDimensions(
  file: File
): Promise<{ width: number; height: number; img: HTMLImageElement; objectUrl: string }> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Failed to decode image file.'));
      image.src = objectUrl;
    });
    return {
      width: img.naturalWidth || img.width,
      height: img.naturalHeight || img.height,
      img,
      objectUrl
    };
  } catch (err) {
    URL.revokeObjectURL(objectUrl);
    throw err;
  }
}

export async function processImageWithCanvas(params: {
  file: File;
  targetMime: SupportedImageMime;
  quality: number; // 0.1 - 1.0
  targetWidth?: number;
  targetHeight?: number;
  maxWidth?: number;
  jpegBgColor?: string;
}): Promise<{
  blob: Blob;
  previewUrl: string;
  width: number;
  height: number;
}> {
  const { img, width: srcW, height: srcH, objectUrl } = await loadImageDimensions(params.file);
  try {
    let outW = params.targetWidth && params.targetWidth > 0 ? Math.round(params.targetWidth) : srcW;
    let outH = params.targetHeight && params.targetHeight > 0 ? Math.round(params.targetHeight) : srcH;

    if (params.maxWidth && params.maxWidth > 0 && outW > params.maxWidth) {
      const ratio = params.maxWidth / outW;
      outW = params.maxWidth;
      outH = Math.max(1, Math.round(outH * ratio));
    }

    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context is unavailable.');

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    if (params.targetMime === 'image/jpeg') {
      ctx.fillStyle = params.jpegBgColor || '#ffffff';
      ctx.fillRect(0, 0, outW, outH);
    } else {
      ctx.clearRect(0, 0, outW, outH);
    }

    ctx.drawImage(img, 0, 0, outW, outH);

    const clampedQuality = Math.min(1, Math.max(0.1, params.quality));
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        result => {
          if (result) resolve(result);
          else reject(new Error('Browser failed to encode output image.'));
        },
        params.targetMime,
        params.targetMime === 'image/png' ? undefined : clampedQuality
      );
    });

    const previewUrl = URL.createObjectURL(blob);
    return { blob, previewUrl, width: outW, height: outH };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export async function downloadFilesAsZip(
  items: { filename: string; blob: Blob }[],
  zipFilename: string
): Promise<void> {
  const zip = new JSZip();
  items.forEach(item => {
    zip.file(item.filename, item.blob);
  });
  const content = await zip.generateAsync({ type: 'blob' });
  triggerBlobDownload(content, zipFilename);
}
