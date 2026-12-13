/**
 * @license
 * Akhanei (এখানেই) — Client-Side Image Resizer Tool
 */

import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import {
  SupportedImageMime,
  MAX_IMAGE_FILE_BYTES,
  isSupportedImageFile,
  inferMimeFromFile,
  mimeToExtension,
  replaceFileExtension,
  formatBytes,
  loadImageDimensions,
  processImageWithCanvas,
  triggerBlobDownload
} from './imageUtils';
import { Upload, Download, Lock, Unlock, AlertCircle, Loader2 } from 'lucide-react';

const PRESETS = [
  { id: 'nid', labelBn: 'পাসপোর্ট / NID (৬০০×৬০০)', labelEn: 'Passport / NID (600×600)', w: 600, h: 600 },
  { id: 'og', labelBn: 'ফেসবুক শেয়ার (১২০০×৬৩০)', labelEn: 'Social OG (1200×630)', w: 1200, h: 630 },
  { id: 'ig', labelBn: 'ইনস্টাগ্রাম বর্গ (১০৮০×১০৮০)', labelEn: 'Square (1080×1080)', w: 1080, h: 1080 },
  { id: 'hd', labelBn: 'HD ব্যানার (১২৮০×৭২০)', labelEn: 'HD (1280×720)', w: 1280, h: 720 }
];

export const ImageResizerTool: React.FC = () => {
  const { language } = useApp();
  const isEn = language === 'en';
  const inputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [origDims, setOrigDims] = useState<{ w: number; h: number } | null>(null);
  const [width, setWidth] = useState<number>(800);
  const [height, setHeight] = useState<number>(600);
  const [lockRatio, setLockRatio] = useState<boolean>(true);
  const [targetMime, setTargetMime] = useState<SupportedImageMime>('image/jpeg');
  const [quality, setQuality] = useState<number>(88);
  const [result, setResult] = useState<{ blob: Blob; previewUrl: string; w: number; h: number; filename: string } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (result?.previewUrl) URL.revokeObjectURL(result.previewUrl);
    };
  }, [result]);

  const handleSelectFile = async (list: FileList | null) => {
    if (!list || list.length === 0) return;
    const f = list[0];
    setError(null);
    if (!isSupportedImageFile(f)) {
      setError(isEn ? 'Please select a valid JPG, PNG, or WebP image.' : 'অনুগ্রহ করে সঠিক JPG, PNG বা WebP ছবি নির্বাচন করুন।');
      return;
    }
    if (f.size > MAX_IMAGE_FILE_BYTES) {
      setError(isEn ? 'File exceeds 25 MB limit.' : 'ফাইলের সাইজ সর্বোচ্চ ২৫ মেগাবাইট হতে পারবে।');
      return;
    }

    try {
      const dims = await loadImageDimensions(f);
      URL.revokeObjectURL(dims.objectUrl);
      setFile(f);
      setOrigDims({ w: dims.width, h: dims.height });
      setWidth(dims.width);
      setHeight(dims.height);
      setTargetMime(inferMimeFromFile(f));
      setResult(null);
    } catch {
      setError(isEn ? 'Could not read image dimensions.' : 'ছবির মাপ পড়তে সমস্যা হয়েছে।');
    }
  };

  const handleWidthChange = (newW: number) => {
    const cleanW = Math.max(1, Math.min(8000, newW || 1));
    setWidth(cleanW);
    if (lockRatio && origDims && origDims.w > 0) {
      setHeight(Math.max(1, Math.round((cleanW * origDims.h) / origDims.w)));
    }
  };

  const handleHeightChange = (newH: number) => {
    const cleanH = Math.max(1, Math.min(8000, newH || 1));
    setHeight(cleanH);
    if (lockRatio && origDims && origDims.h > 0) {
      setWidth(Math.max(1, Math.round((cleanH * origDims.w) / origDims.h)));
    }
  };

  const applyScale = (pct: number) => {
    if (!origDims) return;
    setWidth(Math.max(1, Math.round((origDims.w * pct) / 100)));
    setHeight(Math.max(1, Math.round((origDims.h * pct) / 100)));
  };

  const handleResize = async () => {
    if (!file) {
      setError(isEn ? 'Please select an image first.' : 'প্রথমে একটি ছবি নির্বাচন করুন।');
      return;
    }
    if (width <= 0 || height <= 0 || width > 8000 || height > 8000) {
      setError(isEn ? 'Dimensions must be between 1px and 8000px.' : 'প্রস্থ ও উচ্চতা ১ থেকে ৮০০০ পিক্সেলের মধ্যে হতে হবে।');
      return;
    }
    setError(null);
    setIsProcessing(true);
    try {
      const out = await processImageWithCanvas({
        file,
        targetMime,
        quality: quality / 100,
        targetWidth: width,
        targetHeight: height
      });
      if (result?.previewUrl) URL.revokeObjectURL(result.previewUrl);
      setResult({
        blob: out.blob,
        previewUrl: out.previewUrl,
        w: out.width,
        h: out.height,
        filename: replaceFileExtension(file.name, mimeToExtension(targetMime), `-${out.width}x${out.height}`)
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : isEn ? 'Resize failed.' : 'রিসাইজ ব্যর্থ হয়েছে।');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 space-y-3">
          <div
            onClick={() => inputRef.current?.click()}
            onDragOver={e => e.preventDefault()}
            onDrop={e => {
              e.preventDefault();
              handleSelectFile(e.dataTransfer.files);
            }}
            className="cursor-pointer rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-6 sm:p-8 text-center hover:border-[#0284C7] dark:border-slate-700 dark:bg-slate-800/40 transition-colors"
          >
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
              onChange={e => handleSelectFile(e.target.files)}
              className="hidden"
            />
            <Upload className="mx-auto h-9 w-9 text-[#0284C7] mb-2" />
            <p className="text-sm font-extrabold text-[#0B2545] dark:text-white">
              {file ? file.name : isEn ? 'Choose an image to resize' : 'রিসাইজ করার জন্য একটি ছবি বেছে নিন'}
            </p>
            {origDims && (
              <p className="text-xs font-bold text-[#0284C7] mt-1 tabular-nums">
                {isEn ? 'Original:' : 'মূল সাইজ:'} {origDims.w}×{origDims.h}px · {formatBytes(file?.size || 0)}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
              {isEn ? 'Quick Dimension Presets' : 'দ্রুত মাপ প্রিসেট'}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {PRESETS.map(p => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setLockRatio(false);
                    setWidth(p.w);
                    setHeight(p.h);
                  }}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-800 hover:border-[#0284C7] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  {isEn ? p.labelEn : p.labelBn}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 space-y-4 dark:border-slate-800 dark:bg-slate-800/40">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#0B2545] dark:text-white mb-1">
                {isEn ? 'Width (px)' : 'প্রস্থ (px)'}
              </label>
              <input
                type="number"
                min={1}
                max={8000}
                value={width}
                onChange={e => handleWidthChange(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-mono font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#0B2545] dark:text-white mb-1">
                {isEn ? 'Height (px)' : 'উচ্চতা (px)'}
              </label>
              <input
                type="number"
                min={1}
                max={8000}
                value={height}
                onChange={e => handleHeightChange(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-mono font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setLockRatio(prev => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold border transition-colors ${
                lockRatio
                  ? 'bg-sky-100 border-sky-300 text-[#0B2545] dark:bg-sky-900/40 dark:border-sky-700 dark:text-sky-200'
                  : 'bg-white border-slate-300 text-slate-700 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-300'
              }`}
            >
              {lockRatio ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
              <span>{isEn ? 'Lock Aspect Ratio' : 'অনুপাত লক রাখুন'}</span>
            </button>

            {origDims && (
              <div className="flex items-center gap-1.5">
                {[25, 50, 75, 100].map(pct => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => applyScale(pct)}
                    className="rounded-md bg-white border border-slate-300 px-2 py-1 text-[11px] font-bold hover:border-[#0284C7] dark:bg-slate-900 dark:border-slate-700"
                  >
                    {pct}%
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#0B2545] dark:text-white mb-1">
                {isEn ? 'Format' : 'ফরম্যাট'}
              </label>
              <select
                value={targetMime}
                onChange={e => setTargetMime(e.target.value as SupportedImageMime)}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                <option value="image/jpeg">JPG</option>
                <option value="image/png">PNG</option>
                <option value="image/webp">WebP</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#0B2545] dark:text-white mb-1">
                {isEn ? `Quality (${quality}%)` : `কোয়ালিটি (${quality}%)`}
              </label>
              <input
                type="range"
                min={20}
                max={100}
                step={2}
                value={quality}
                onChange={e => setQuality(Number(e.target.value))}
                className="w-full accent-[#0284C7] mt-2"
              />
            </div>
          </div>

          <button
            type="button"
            disabled={!file || isProcessing}
            onClick={handleResize}
            className="w-full min-h-[42px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B2545] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[#0284C7] disabled:opacity-50 transition-colors"
          >
            {isProcessing ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            <span>{isEn ? 'Resize Image' : 'ইমেজ রিসাইজ করুন'}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {result && (
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col sm:flex-row items-center justify-between gap-4 dark:border-slate-800 dark:bg-slate-800/40">
          <div className="flex items-center gap-4 min-w-0">
            <img
              src={result.previewUrl}
              alt={result.filename}
              className="h-20 w-20 rounded-lg object-contain bg-white border border-slate-200 dark:border-slate-700 shrink-0"
            />
            <div className="min-w-0">
              <p className="text-xs font-extrabold text-[#0B2545] dark:text-white truncate">{result.filename}</p>
              <p className="text-xs text-slate-600 dark:text-slate-300 tabular-nums mt-0.5">
                {result.w}×{result.h} px · {formatBytes(result.blob.size)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => triggerBlobDownload(result.blob, result.filename)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0284C7] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#0B2545] shrink-0"
          >
            <Download className="h-4 w-4" />
            <span>{isEn ? 'Download Resized Image' : 'রিসাইজড ছবি ডাউনলোড'}</span>
          </button>
        </div>
      )}
    </div>
  );
};
