/**
 * @license
 * Akhanei (এখানেই) — Client-Side Image Compressor Tool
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
  processImageWithCanvas,
  triggerBlobDownload,
  downloadFilesAsZip
} from './imageUtils';
import { Upload, Download, Trash2, Archive, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';

interface CompressedItem {
  id: string;
  originalFile: File;
  outputFilename: string;
  outputBlob: Blob;
  previewUrl: string;
  width: number;
  height: number;
}

export const ImageCompressorTool: React.FC = () => {
  const { language } = useApp();
  const isEn = language === 'en';
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [files, setFiles] = useState<File[]>([]);
  const [quality, setQuality] = useState<number>(75);
  const [maxWidth, setMaxWidth] = useState<number>(0); // 0 = original
  const [formatMode, setFormatMode] = useState<'original' | SupportedImageMime>('original');
  const [results, setResults] = useState<CompressedItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number }>({ done: 0, total: 0 });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      results.forEach(r => URL.revokeObjectURL(r.previewUrl));
    };
  }, [results]);

  const handleSelectFiles = (selected: FileList | null) => {
    if (!selected || selected.length === 0) return;
    setError(null);
    const valid: File[] = [];
    const rejected: string[] = [];

    Array.from(selected).forEach(file => {
      if (!isSupportedImageFile(file)) {
        rejected.push(`${file.name} (${isEn ? 'unsupported type' : 'সমর্থিত ফরম্যাট নয়'})`);
      } else if (file.size > MAX_IMAGE_FILE_BYTES) {
        rejected.push(`${file.name} (>25 MB)`);
      } else {
        valid.push(file);
      }
    });

    if (rejected.length > 0) {
      setError(
        isEn
          ? `Skipped invalid files: ${rejected.join(', ')}`
          : `অগ্রহণযোগ্য ফাইল বাদ দেওয়া হয়েছে: ${rejected.join(', ')}`
      );
    }
    if (valid.length > 0) {
      setFiles(prev => [...prev, ...valid]);
      setResults([]);
    }
  };

  const handleCompress = async () => {
    if (files.length === 0) {
      setError(isEn ? 'Please select at least one image first.' : 'প্রথমে কমপক্ষে একটি ছবি নির্বাচন করুন।');
      return;
    }
    setError(null);
    setIsProcessing(true);
    setProgress({ done: 0, total: files.length });

    results.forEach(r => URL.revokeObjectURL(r.previewUrl));
    const nextResults: CompressedItem[] = [];

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const origMime = inferMimeFromFile(file);
        const targetMime: SupportedImageMime = formatMode === 'original' ? origMime : formatMode;
        const processed = await processImageWithCanvas({
          file,
          targetMime,
          quality: quality / 100,
          maxWidth: maxWidth > 0 ? maxWidth : undefined
        });
        nextResults.push({
          id: `${file.name}-${i}-${Date.now()}`,
          originalFile: file,
          outputFilename: replaceFileExtension(file.name, mimeToExtension(targetMime), '-compressed'),
          outputBlob: processed.blob,
          previewUrl: processed.previewUrl,
          width: processed.width,
          height: processed.height
        });
        setProgress({ done: i + 1, total: files.length });
      }
      setResults(nextResults);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isEn
          ? 'Failed to compress one or more images.'
          : 'ছবি কম্প্রেস করতে সমস্যা হয়েছে।'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleClear = () => {
    results.forEach(r => URL.revokeObjectURL(r.previewUrl));
    setFiles([]);
    setResults([]);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const totalBefore = results.reduce((sum, r) => sum + r.originalFile.size, 0);
  const totalAfter = results.reduce((sum, r) => sum + r.outputBlob.size, 0);
  const totalSavedPct = totalBefore > 0 ? Math.round(((totalBefore - totalAfter) / totalBefore) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Controls & Dropzone */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <div
            onClick={() => fileInputRef.current?.click()}
            onDragOver={e => e.preventDefault()}
            onDrop={e => {
              e.preventDefault();
              handleSelectFiles(e.dataTransfer.files);
            }}
            className="cursor-pointer rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-6 sm:p-8 text-center hover:border-[#0284C7] hover:bg-sky-50/40 dark:border-slate-700 dark:bg-slate-800/40 dark:hover:border-sky-500 transition-colors"
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
              onChange={e => handleSelectFiles(e.target.files)}
              className="hidden"
            />
            <Upload className="mx-auto h-9 w-9 text-[#0284C7] mb-2" />
            <p className="text-sm font-extrabold text-[#0B2545] dark:text-white">
              {isEn ? 'Click or drop JPG, PNG, WebP images here' : 'এখানে ক্লিক করুন বা JPG, PNG, WebP ছবি ছাড়ুন'}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              {isEn
                ? 'Max 25 MB per file · Processed locally inside your browser'
                : 'প্রতি ফাইল সর্বোচ্চ ২৫ মেগাবাইট · সম্পূর্ণ ব্রাউজারেই প্রক্রিয়াজাত হয়'}
            </p>
          </div>

          {files.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-800/60">
              <span className="font-bold text-[#0B2545] dark:text-white tabular-nums">
                {files.length} {isEn ? 'file(s) queued' : 'টি ছবি নির্বাচিত'} ({formatBytes(files.reduce((s, f) => s + f.size, 0))})
              </span>
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-1 font-bold text-[#DC2626] hover:underline"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{isEn ? 'Clear All' : 'সব মুছুন'}</span>
              </button>
            </div>
          )}
        </div>

        {/* Settings Panel */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 space-y-4 dark:border-slate-800 dark:bg-slate-800/40">
          <div>
            <div className="flex items-center justify-between text-xs font-bold text-[#0B2545] dark:text-white mb-1">
              <label htmlFor="comp-quality">{isEn ? 'Compression Quality' : 'কম্প্রেশন কোয়ালিটি'}</label>
              <span className="font-mono text-[#0284C7] tabular-nums">{quality}%</span>
            </div>
            <input
              id="comp-quality"
              type="range"
              min={10}
              max={95}
              step={5}
              value={quality}
              onChange={e => setQuality(Number(e.target.value))}
              className="w-full accent-[#0284C7]"
            />
            <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
              <span>{isEn ? 'Smaller Size' : 'ছোট সাইজ'}</span>
              <span>{isEn ? 'Higher Clarity' : 'উচ্চ মান'}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#0B2545] dark:text-white mb-1">
                {isEn ? 'Output Format' : 'আউটপুট ফরম্যাট'}
              </label>
              <select
                value={formatMode}
                onChange={e => setFormatMode(e.target.value as 'original' | SupportedImageMime)}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                <option value="original">{isEn ? 'Keep Original' : 'মূল ফরম্যাট'}</option>
                <option value="image/webp">WebP ({isEn ? 'Smallest' : 'সবচেয়ে ছোট'})</option>
                <option value="image/jpeg">JPG</option>
                <option value="image/png">PNG</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0B2545] dark:text-white mb-1">
                {isEn ? 'Max Width Limit' : 'সর্বোচ্চ প্রস্থ সীমা'}
              </label>
              <select
                value={maxWidth}
                onChange={e => setMaxWidth(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                <option value={0}>{isEn ? 'Original Width' : 'মূল প্রস্থ'}</option>
                <option value={1920}>1920px (Full HD)</option>
                <option value={1280}>1280px (Web HD)</option>
                <option value={800}>800px (Compact)</option>
              </select>
            </div>
          </div>

          <button
            type="button"
            disabled={isProcessing || files.length === 0}
            onClick={handleCompress}
            className="w-full min-h-[42px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B2545] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[#0284C7] disabled:opacity-50 transition-colors"
          >
            {isProcessing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>
                  {isEn ? `Compressing ${progress.done}/${progress.total}...` : `কম্প্রেস হচ্ছে ${progress.done}/${progress.total}...`}
                </span>
              </>
            ) : (
              <span>{isEn ? 'Compress Images' : 'ইমেজ কম্প্রেস করুন'}</span>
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

      {/* Results List */}
      {results.length > 0 && (
        <div className="space-y-4 pt-2 border-t border-slate-200 dark:border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-extrabold text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span className="tabular-nums">
                {formatBytes(totalBefore)} → {formatBytes(totalAfter)} (
                {totalSavedPct >= 0
                  ? `${totalSavedPct}% ${isEn ? 'smaller' : 'কমেছে'}`
                  : `${Math.abs(totalSavedPct)}% ${isEn ? 'larger (PNG lossless)' : 'বড় হয়েছে'}`}
                )
              </span>
            </div>

            {results.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  downloadFilesAsZip(
                    results.map(r => ({ filename: r.outputFilename, blob: r.outputBlob })),
                    'akhanei-compressed-images.zip'
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0284C7] px-4 py-2 text-xs font-bold text-white hover:bg-[#0B2545] transition-colors"
              >
                <Archive className="h-3.5 w-3.5" />
                <span>{isEn ? 'Download All (ZIP)' : 'সব ডাউনলোড (ZIP)'}</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {results.map(item => {
              const savedPct = Math.round(
                ((item.originalFile.size - item.outputBlob.size) / item.originalFile.size) * 100
              );
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/50"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={item.previewUrl}
                      alt={item.outputFilename}
                      className="h-14 w-14 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#0B2545] dark:text-white truncate">
                        {item.outputFilename}
                      </p>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300 tabular-nums mt-0.5">
                        {formatBytes(item.originalFile.size)} → {formatBytes(item.outputBlob.size)} · {item.width}×{item.height}
                      </p>
                      <p className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                        {savedPct >= 0
                          ? `${savedPct}% ${isEn ? 'saved' : 'সাশ্রয়'}`
                          : isEn
                          ? 'Lossless encoding'
                          : 'লসলেস এনকোডিং'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => triggerBlobDownload(item.outputBlob, item.outputFilename)}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#0B2545] px-3 py-2 text-xs font-bold text-white hover:bg-[#0284C7] shrink-0"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">{isEn ? 'Save' : 'সেভ'}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
