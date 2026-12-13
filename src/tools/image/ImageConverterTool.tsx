/**
 * @license
 * Akhanei (এখানেই) — Client-Side Image Converter Tool (JPG / PNG / WebP)
 */

import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import {
  SupportedImageMime,
  MAX_IMAGE_FILE_BYTES,
  isSupportedImageFile,
  mimeToExtension,
  replaceFileExtension,
  formatBytes,
  processImageWithCanvas,
  triggerBlobDownload,
  downloadFilesAsZip
} from './imageUtils';
import { Upload, Download, Trash2, Archive, AlertCircle, Loader2, CheckCircle2 } from 'lucide-react';

interface ConvertedItem {
  id: string;
  originalSize: number;
  filename: string;
  blob: Blob;
  previewUrl: string;
  width: number;
  height: number;
}

export const ImageConverterTool: React.FC = () => {
  const { language } = useApp();
  const isEn = language === 'en';
  const inputRef = useRef<HTMLInputElement>(null);

  const [files, setFiles] = useState<File[]>([]);
  const [targetMime, setTargetMime] = useState<SupportedImageMime>('image/webp');
  const [quality, setQuality] = useState<number>(85);
  const [jpegBgColor, setJpegBgColor] = useState<string>('#ffffff');
  const [results, setResults] = useState<ConvertedItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      results.forEach(r => URL.revokeObjectURL(r.previewUrl));
    };
  }, [results]);

  const handleSelectFiles = (list: FileList | null) => {
    if (!list || list.length === 0) return;
    setError(null);
    const valid: File[] = [];
    const bad: string[] = [];
    Array.from(list).forEach(f => {
      if (!isSupportedImageFile(f) || f.size > MAX_IMAGE_FILE_BYTES) bad.push(f.name);
      else valid.push(f);
    });
    if (bad.length > 0) {
      setError(
        isEn
          ? `Skipped unsupported or >25MB files: ${bad.join(', ')}`
          : `অসমর্থিত বা ২৫MB-এর বড় ফাইল বাদ দেওয়া হয়েছে: ${bad.join(', ')}`
      );
    }
    if (valid.length > 0) {
      setFiles(prev => [...prev, ...valid]);
      setResults([]);
    }
  };

  const handleConvert = async () => {
    if (files.length === 0) {
      setError(isEn ? 'Select at least one image first.' : 'কমপক্ষে একটি ছবি নির্বাচন করুন।');
      return;
    }
    setError(null);
    setIsProcessing(true);
    results.forEach(r => URL.revokeObjectURL(r.previewUrl));
    const converted: ConvertedItem[] = [];
    try {
      const ext = mimeToExtension(targetMime);
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const out = await processImageWithCanvas({
          file,
          targetMime,
          quality: quality / 100,
          jpegBgColor
        });
        converted.push({
          id: `${file.name}-${i}-${Date.now()}`,
          originalSize: file.size,
          filename: replaceFileExtension(file.name, ext),
          blob: out.blob,
          previewUrl: out.previewUrl,
          width: out.width,
          height: out.height
        });
      }
      setResults(converted);
    } catch (err) {
      setError(err instanceof Error ? err.message : isEn ? 'Conversion failed.' : 'রূপান্তর ব্যর্থ হয়েছে।');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    results.forEach(r => URL.revokeObjectURL(r.previewUrl));
    setFiles([]);
    setResults([]);
    setError(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <div
            onClick={() => inputRef.current?.click()}
            onDragOver={e => e.preventDefault()}
            onDrop={e => {
              e.preventDefault();
              handleSelectFiles(e.dataTransfer.files);
            }}
            className="cursor-pointer rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-6 sm:p-8 text-center hover:border-[#0284C7] dark:border-slate-700 dark:bg-slate-800/40 transition-colors"
          >
            <input
              ref={inputRef}
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
              onChange={e => handleSelectFiles(e.target.files)}
              className="hidden"
            />
            <Upload className="mx-auto h-9 w-9 text-[#0284C7] mb-2" />
            <p className="text-sm font-extrabold text-[#0B2545] dark:text-white">
              {isEn ? 'Upload JPG, PNG, or WebP images to convert' : 'রূপান্তর করতে JPG, PNG বা WebP ছবি নির্বাচন করুন'}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              {isEn ? '100% browser conversion · Supports batch export' : '১০০% ব্রাউজারে রূপান্তর · একসাথে একাধিক ছবি'}
            </p>
          </div>

          {files.length > 0 && (
            <div className="mt-3 flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-800/60">
              <span className="font-bold text-[#0B2545] dark:text-white tabular-nums">
                {files.length} {isEn ? 'image(s) ready' : 'টি ছবি প্রস্তুত'}
              </span>
              <button type="button" onClick={handleReset} className="inline-flex items-center gap-1 font-bold text-[#DC2626] hover:underline">
                <Trash2 className="h-3.5 w-3.5" />
                <span>{isEn ? 'Clear' : 'মুছুন'}</span>
              </button>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 space-y-4 dark:border-slate-800 dark:bg-slate-800/40">
          <div>
            <label className="block text-xs font-bold text-[#0B2545] dark:text-white mb-1.5">
              {isEn ? 'Convert To' : 'টার্গেট ফরম্যাট'}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { mime: 'image/jpeg' as const, label: 'JPG' },
                { mime: 'image/png' as const, label: 'PNG' },
                { mime: 'image/webp' as const, label: 'WebP' }
              ].map(opt => (
                <button
                  key={opt.mime}
                  type="button"
                  onClick={() => setTargetMime(opt.mime)}
                  className={`rounded-lg py-2 text-xs font-extrabold border transition-colors ${
                    targetMime === opt.mime
                      ? 'bg-[#0B2545] text-white border-[#0B2545] dark:bg-sky-600 dark:border-sky-600'
                      : 'bg-white text-slate-800 border-slate-300 hover:border-[#0284C7] dark:bg-slate-900 dark:text-slate-200 dark:border-slate-700'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {targetMime !== 'image/png' && (
            <div>
              <div className="flex justify-between text-xs font-bold text-[#0B2545] dark:text-white mb-1">
                <span>{isEn ? 'Output Quality' : 'আউটপুট কোয়ালিটি'}</span>
                <span className="font-mono text-[#0284C7] tabular-nums">{quality}%</span>
              </div>
              <input
                type="range"
                min={20}
                max={100}
                step={5}
                value={quality}
                onChange={e => setQuality(Number(e.target.value))}
                className="w-full accent-[#0284C7]"
              />
            </div>
          )}

          {targetMime === 'image/jpeg' && (
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="jpg-bg" className="text-xs font-bold text-[#0B2545] dark:text-white">
                {isEn ? 'Background Fill (for transparent PNG/WebP)' : 'ব্যাকগ্রাউন্ড রঙ (স্বচ্ছ ছবির জন্য)'}
              </label>
              <input
                id="jpg-bg"
                type="color"
                value={jpegBgColor}
                onChange={e => setJpegBgColor(e.target.value)}
                className="h-8 w-12 rounded border border-slate-300 bg-white cursor-pointer"
              />
            </div>
          )}

          <button
            type="button"
            disabled={isProcessing || files.length === 0}
            onClick={handleConvert}
            className="w-full min-h-[42px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B2545] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[#0284C7] disabled:opacity-50 transition-colors"
          >
            {isProcessing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>{isEn ? 'Converting...' : 'রূপান্তর হচ্ছে...'}</span>
              </>
            ) : (
              <span>{isEn ? `Convert to ${mimeToExtension(targetMime).toUpperCase()}` : `${mimeToExtension(targetMime).toUpperCase()}-এ রূপান্তর করুন`}</span>
            )}
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {results.length > 0 && (
        <div className="space-y-4 pt-2 border-t border-slate-200 dark:border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-extrabold text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              <span>
                {results.length} {isEn ? 'file(s) converted' : 'টি ছবি সফলভাবে রূপান্তরিত'}
              </span>
            </div>
            {results.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  downloadFilesAsZip(
                    results.map(r => ({ filename: r.filename, blob: r.blob })),
                    `akhanei-converted-${mimeToExtension(targetMime)}.zip`
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0284C7] px-4 py-2 text-xs font-bold text-white hover:bg-[#0B2545]"
              >
                <Archive className="h-3.5 w-3.5" />
                <span>{isEn ? 'Download All (ZIP)' : 'সবগুলো ZIP ডাউনলোড'}</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {results.map(item => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/50"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={item.previewUrl}
                    alt={item.filename}
                    className="h-14 w-14 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#0B2545] dark:text-white truncate">{item.filename}</p>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 tabular-nums mt-0.5">
                      {formatBytes(item.originalSize)} → {formatBytes(item.blob.size)} · {item.width}×{item.height}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => triggerBlobDownload(item.blob, item.filename)}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#0B2545] px-3 py-2 text-xs font-bold text-white hover:bg-[#0284C7] shrink-0"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{isEn ? 'Save' : 'ডাউনলোড'}</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
