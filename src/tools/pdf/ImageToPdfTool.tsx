/**
 * @license
 * Akhanei (এখানেই) — Client-Side Image to PDF Converter (pdf-lib)
 */

import React, { useState, useRef } from 'react';
import { PDFDocument, PageSizes } from 'pdf-lib';
import { useApp } from '../../context/AppContext';
import {
  isSupportedImageFile,
  MAX_IMAGE_FILE_BYTES,
  formatBytes,
  processImageWithCanvas,
  triggerBlobDownload
} from '../image/imageUtils';
import { Upload, ArrowUp, ArrowDown, Trash2, Download, AlertCircle, Loader2, CheckCircle2 } from 'lucide-react';

export const ImageToPdfTool: React.FC = () => {
  const { language } = useApp();
  const isEn = language === 'en';
  const inputRef = useRef<HTMLInputElement>(null);

  const [files, setFiles] = useState<File[]>([]);
  const [pageSize, setPageSize] = useState<'A4' | 'LETTER' | 'FIT'>('A4');
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('portrait');
  const [margin, setMargin] = useState<number>(24);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pdfOut, setPdfOut] = useState<{ blob: Blob; pages: number } | null>(null);

  const handleSelect = (list: FileList | null) => {
    if (!list || list.length === 0) return;
    setError(null);
    setPdfOut(null);
    const valid: File[] = [];
    const bad: string[] = [];
    Array.from(list).forEach(f => {
      if (!isSupportedImageFile(f) || f.size > MAX_IMAGE_FILE_BYTES) bad.push(f.name);
      else valid.push(f);
    });
    if (bad.length > 0) {
      setError(
        isEn
          ? `Skipped invalid/oversized images: ${bad.join(', ')}`
          : `অগ্রহণযোগ্য ছবি বাদ দেওয়া হয়েছে: ${bad.join(', ')}`
      );
    }
    if (valid.length > 0) setFiles(prev => [...prev, ...valid]);
  };

  const moveFile = (idx: number, dir: -1 | 1) => {
    const next = idx + dir;
    if (next < 0 || next >= files.length) return;
    setPdfOut(null);
    setFiles(prev => {
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(next, 0, item);
      return copy;
    });
  };

  const handleGenerate = async () => {
    if (files.length === 0) {
      setError(isEn ? 'Add at least one image first.' : 'কমপক্ষে একটি ছবি যোগ করুন।');
      return;
    }
    setError(null);
    setIsProcessing(true);
    try {
      const doc = await PDFDocument.create();
      for (const file of files) {
        // Normalize via canvas into JPEG (or PNG if already PNG) so WebP & EXIF orientations work cleanly
        const isPng = file.type === 'image/png' || /\.png$/i.test(file.name);
        const normalized = await processImageWithCanvas({
          file,
          targetMime: isPng ? 'image/png' : 'image/jpeg',
          quality: 0.92
        });
        URL.revokeObjectURL(normalized.previewUrl);
        const imgBytes = await normalized.blob.arrayBuffer();
        const embedded = isPng ? await doc.embedPng(imgBytes) : await doc.embedJpg(imgBytes);

        if (pageSize === 'FIT') {
          const page = doc.addPage([embedded.width + margin * 2, embedded.height + margin * 2]);
          page.drawImage(embedded, {
            x: margin,
            y: margin,
            width: embedded.width,
            height: embedded.height
          });
        } else {
          const baseDims = pageSize === 'LETTER' ? PageSizes.Letter : PageSizes.A4;
          const [pw, ph] = orientation === 'landscape' ? [baseDims[1], baseDims[0]] : baseDims;
          const page = doc.addPage([pw, ph]);
          const maxW = Math.max(10, pw - margin * 2);
          const maxH = Math.max(10, ph - margin * 2);
          const scale = Math.min(maxW / embedded.width, maxH / embedded.height);
          const drawW = embedded.width * scale;
          const drawH = embedded.height * scale;
          page.drawImage(embedded, {
            x: (pw - drawW) / 2,
            y: (ph - drawH) / 2,
            width: drawW,
            height: drawH
          });
        }
      }

      const outBytes = await doc.save();
      setPdfOut({
        blob: new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' }),
        pages: doc.getPageCount()
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : isEn ? 'PDF creation failed.' : 'PDF তৈরি ব্যর্থ হয়েছে।');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-3">
          <div
            onClick={() => inputRef.current?.click()}
            onDragOver={e => e.preventDefault()}
            onDrop={e => {
              e.preventDefault();
              handleSelect(e.dataTransfer.files);
            }}
            className="cursor-pointer rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-6 sm:p-8 text-center hover:border-[#0284C7] dark:border-slate-700 dark:bg-slate-800/40 transition-colors"
          >
            <input
              ref={inputRef}
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
              onChange={e => handleSelect(e.target.files)}
              className="hidden"
            />
            <Upload className="mx-auto h-9 w-9 text-[#0284C7] mb-2" />
            <p className="text-sm font-extrabold text-[#0B2545] dark:text-white">
              {isEn ? 'Add JPG, PNG, or WebP images' : 'JPG, PNG বা WebP ছবি নির্বাচন করুন'}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              {isEn ? 'Each image becomes one PDF page in your order' : 'প্রতিটি ছবি ক্রমানুসারে একটি করে PDF পৃষ্ঠা হবে'}
            </p>
          </div>

          {files.length > 0 && (
            <div className="space-y-1.5">
              {files.map((f, idx) => (
                <div
                  key={`${f.name}-${idx}`}
                  className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-800/50"
                >
                  <span className="font-bold truncate">
                    {idx + 1}. {f.name} ({formatBytes(f.size)})
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => moveFile(idx, -1)}
                      disabled={idx === 0}
                      className="p-1 rounded border border-slate-300 bg-white disabled:opacity-30 dark:border-slate-700 dark:bg-slate-900"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveFile(idx, 1)}
                      disabled={idx === files.length - 1}
                      className="p-1 rounded border border-slate-300 bg-white disabled:opacity-30 dark:border-slate-700 dark:bg-slate-900"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setFiles(prev => prev.filter((_, i) => i !== idx))}
                      className="p-1 rounded border border-red-200 bg-red-50 text-[#DC2626] dark:border-red-900 dark:bg-red-950/40"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 space-y-4 dark:border-slate-800 dark:bg-slate-800/40">
          <div>
            <label className="block text-xs font-bold text-[#0B2545] dark:text-white mb-1">
              {isEn ? 'Page Size' : 'পৃষ্ঠার সাইজ'}
            </label>
            <select
              value={pageSize}
              onChange={e => setPageSize(e.target.value as 'A4' | 'LETTER' | 'FIT')}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              <option value="A4">A4</option>
              <option value="LETTER">Letter</option>
              <option value="FIT">{isEn ? 'Fit to Image Size' : 'ছবির আসল সাইজ অনুযায়ী'}</option>
            </select>
          </div>

          {pageSize !== 'FIT' && (
            <div>
              <label className="block text-xs font-bold text-[#0B2545] dark:text-white mb-1">
                {isEn ? 'Orientation' : 'ওরিয়েন্টেশন'}
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(['portrait', 'landscape'] as const).map(o => (
                  <button
                    key={o}
                    type="button"
                    onClick={() => setOrientation(o)}
                    className={`rounded-lg py-2 text-xs font-bold border ${
                      orientation === o
                        ? 'bg-[#0B2545] text-white border-[#0B2545] dark:bg-sky-600'
                        : 'bg-white text-slate-800 border-slate-300 dark:bg-slate-900 dark:text-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {o === 'portrait' ? (isEn ? 'Portrait' : 'লম্বালম্বি') : isEn ? 'Landscape' : 'আড়াআড়ি'}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-[#0B2545] dark:text-white mb-1">
              {isEn ? 'Page Margin' : 'মার্জিন'}
            </label>
            <select
              value={margin}
              onChange={e => setMargin(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              <option value={0}>{isEn ? 'None (0px)' : 'কোনো মার্জিন নয়'}</option>
              <option value={18}>{isEn ? 'Small' : 'হালকা মার্জিন'}</option>
              <option value={36}>{isEn ? 'Standard' : 'স্ট্যান্ডার্ড মার্জিন'}</option>
            </select>
          </div>

          <button
            type="button"
            disabled={files.length === 0 || isProcessing}
            onClick={handleGenerate}
            className="w-full min-h-[42px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B2545] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[#0284C7] disabled:opacity-50 transition-colors"
          >
            {isProcessing ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            <span>{isEn ? 'Create PDF' : 'পিডিএফ তৈরি করুন'}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {pdfOut && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 flex flex-col sm:flex-row items-center justify-between gap-3 dark:border-emerald-900 dark:bg-emerald-950/30">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-extrabold text-emerald-800 dark:text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            <span className="tabular-nums">
              {isEn
                ? `PDF ready: ${pdfOut.pages} pages (${formatBytes(pdfOut.blob.size)})`
                : `পিডিএফ প্রস্তুত: ${pdfOut.pages} পৃষ্ঠা (${formatBytes(pdfOut.blob.size)})`}
            </span>
          </div>
          <button
            type="button"
            onClick={() => triggerBlobDownload(pdfOut.blob, 'akhanei-images-to-pdf.pdf')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0284C7] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#0B2545]"
          >
            <Download className="h-4 w-4" />
            <span>{isEn ? 'Download PDF' : 'PDF ডাউনলোড করুন'}</span>
          </button>
        </div>
      )}
    </div>
  );
};
