/**
 * @license
 * Akhanei (এখানেই) — Client-Side PDF to Image Converter (pdfjs-dist + JSZip)
 */

import React, { useState, useEffect, useRef } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { useApp } from '../../context/AppContext';
import { formatBytes, triggerBlobDownload, downloadFilesAsZip } from '../image/imageUtils';
import { Upload, Download, Archive, AlertCircle, Loader2, CheckCircle2 } from 'lucide-react';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

interface RenderedPage {
  pageNum: number;
  filename: string;
  blob: Blob;
  previewUrl: string;
  width: number;
  height: number;
}

const MAX_PDF_BYTES = 50 * 1024 * 1024; // 50 MB browser safety cap

export const PdfToImageTool: React.FC = () => {
  const { language } = useApp();
  const isEn = language === 'en';
  const inputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<'image/png' | 'image/jpeg'>('image/png');
  const [scale, setScale] = useState<number>(1.5);
  const [maxPages, setMaxPages] = useState<number>(20);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number }>({ done: 0, total: 0 });
  const [rendered, setRendered] = useState<RenderedPage[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      rendered.forEach(r => URL.revokeObjectURL(r.previewUrl));
    };
  }, [rendered]);

  const handleSelect = (list: FileList | null) => {
    if (!list || list.length === 0) return;
    const f = list[0];
    setError(null);
    rendered.forEach(r => URL.revokeObjectURL(r.previewUrl));
    setRendered([]);

    if (f.type !== 'application/pdf' && !f.name.toLowerCase().endsWith('.pdf')) {
      setError(isEn ? 'Please select a valid PDF file.' : 'সঠিক পিডিএফ ফাইল নির্বাচন করুন।');
      return;
    }
    if (f.size > MAX_PDF_BYTES) {
      setError(isEn ? 'File exceeds the 50 MB browser safety limit.' : 'ফাইলের আকার সর্বোচ্চ ৫০ মেগাবাইট হতে পারবে।');
      return;
    }
    setFile(f);
  };

  const handleRender = async () => {
    if (!file) {
      setError(isEn ? 'Upload a PDF file first.' : 'প্রথমে একটি পিডিএফ ফাইল দিন।');
      return;
    }
    setError(null);
    setIsProcessing(true);
    rendered.forEach(r => URL.revokeObjectURL(r.previewUrl));
    const outputs: RenderedPage[] = [];

    try {
      const data = new Uint8Array(await file.arrayBuffer());
      const loadingTask = pdfjsLib.getDocument({ data });
      const pdf = await loadingTask.promise;
      const limit = Math.min(pdf.numPages, Math.max(1, maxPages));
      setProgress({ done: 0, total: limit });
      const ext = format === 'image/png' ? 'png' : 'jpg';
      const baseName = file.name.replace(/\.pdf$/i, '');

      for (let pageNum = 1; pageNum <= limit; pageNum++) {
        const page = await pdf.getPage(pageNum);
        const viewport = page.getViewport({ scale });
        const canvas = document.createElement('canvas');
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas context unavailable');

        if (format === 'image/jpeg') {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }

        await page.render({ canvasContext: ctx, viewport, canvas }).promise;

        const blob = await new Promise<Blob>((resolve, reject) => {
          canvas.toBlob(
            b => (b ? resolve(b) : reject(new Error('Failed to export page image'))),
            format,
            format === 'image/jpeg' ? 0.9 : undefined
          );
        });

        outputs.push({
          pageNum,
          filename: `${baseName}-page-${pageNum}.${ext}`,
          blob,
          previewUrl: URL.createObjectURL(blob),
          width: canvas.width,
          height: canvas.height
        });
        setProgress({ done: pageNum, total: limit });
      }
      setRendered(outputs);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isEn
          ? 'Could not render PDF pages.'
          : 'পিডিএফ পৃষ্ঠা ছবিতে রূপান্তর করা যায়নি।'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6">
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
              accept="application/pdf,.pdf"
              onChange={e => handleSelect(e.target.files)}
              className="hidden"
            />
            <Upload className="mx-auto h-9 w-9 text-[#0284C7] mb-2" />
            <p className="text-sm font-extrabold text-[#0B2545] dark:text-white">
              {file ? file.name : isEn ? 'Select a PDF to convert pages to images' : 'ছবি বানাতে একটি পিডিএফ ফাইল নির্বাচন করুন'}
            </p>
            {file && (
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mt-1 tabular-nums">
                {formatBytes(file.size)}
              </p>
            )}
          </div>
        </div>

        <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 space-y-4 dark:border-slate-800 dark:bg-slate-800/40">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#0B2545] dark:text-white mb-1">
                {isEn ? 'Image Format' : 'ছবির ফরম্যাট'}
              </label>
              <select
                value={format}
                onChange={e => setFormat(e.target.value as 'image/png' | 'image/jpeg')}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                <option value="image/png">PNG ({isEn ? 'Crisp Text' : 'স্পষ্ট টেক্সট'})</option>
                <option value="image/jpeg">JPG ({isEn ? 'Smaller Size' : 'ছোট সাইজ'})</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0B2545] dark:text-white mb-1">
                {isEn ? 'Resolution Scale' : 'রেজোলিউশন স্কেল'}
              </label>
              <select
                value={scale}
                onChange={e => setScale(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              >
                <option value={1}>1.0x (Standard)</option>
                <option value={1.5}>1.5x (HD)</option>
                <option value={2}>2.0x (High DPI)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0B2545] dark:text-white mb-1">
              {isEn ? 'Max Pages to Render' : 'সর্বোচ্চ কত পৃষ্ঠা কনভার্ট হবে'}
            </label>
            <input
              type="number"
              min={1}
              max={100}
              value={maxPages}
              onChange={e => setMaxPages(Math.max(1, Math.min(100, Number(e.target.value) || 1)))}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-mono font-bold dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>

          <button
            type="button"
            disabled={!file || isProcessing}
            onClick={handleRender}
            className="w-full min-h-[42px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B2545] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[#0284C7] disabled:opacity-50 transition-colors"
          >
            {isProcessing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>
                  {isEn ? `Rendering ${progress.done}/${progress.total}...` : `প্রস্তুত হচ্ছে ${progress.done}/${progress.total}...`}
                </span>
              </>
            ) : (
              <span>{isEn ? 'Convert PDF to Images' : 'ছবিতে রূপান্তর করুন'}</span>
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

      {rendered.length > 0 && (
        <div className="space-y-4 pt-2 border-t border-slate-200 dark:border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-extrabold text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
              <span>
                {rendered.length} {isEn ? 'page(s) converted to images' : 'টি পৃষ্ঠা ছবিতে রূপান্তরিত হয়েছে'}
              </span>
            </div>
            {rendered.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  downloadFilesAsZip(
                    rendered.map(r => ({ filename: r.filename, blob: r.blob })),
                    'akhanei-pdf-images.zip'
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0284C7] px-4 py-2 text-xs font-bold text-white hover:bg-[#0B2545]"
              >
                <Archive className="h-3.5 w-3.5" />
                <span>{isEn ? 'Download All (ZIP)' : 'সব ছবি ZIP ডাউনলোড'}</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {rendered.map(pg => (
              <div
                key={pg.pageNum}
                className="rounded-xl border border-slate-200 bg-slate-50/70 overflow-hidden dark:border-slate-800 dark:bg-slate-800/50"
              >
                <div className="aspect-[4/3] bg-white dark:bg-slate-900 overflow-hidden border-b border-slate-200 dark:border-slate-800">
                  <img src={pg.previewUrl} alt={pg.filename} className="w-full h-full object-contain" />
                </div>
                <div className="p-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#0B2545] dark:text-white truncate">{pg.filename}</p>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 tabular-nums">
                      {pg.width}×{pg.height} · {formatBytes(pg.blob.size)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => triggerBlobDownload(pg.blob, pg.filename)}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#0B2545] px-2.5 py-1.5 text-xs font-bold text-white hover:bg-[#0284C7] shrink-0"
                  >
                    <Download className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
