/**
 * @license
 * Akhanei (এখানেই) — Client-Side PDF Split & Page Extractor Tool (pdf-lib + JSZip)
 */

import React, { useState, useRef } from 'react';
import { PDFDocument } from 'pdf-lib';
import { useApp } from '../../context/AppContext';
import { formatBytes, triggerBlobDownload, downloadFilesAsZip } from '../image/imageUtils';
import { Upload, Download, AlertCircle, Loader2, CheckCircle2, Archive } from 'lucide-react';

function parsePageRanges(input: string, maxPage: number): number[] | null {
  const cleaned = input.trim();
  if (!cleaned) return null;
  const indices = new Set<number>();
  const parts = cleaned.split(',');
  for (const part of parts) {
    const seg = part.trim();
    if (!seg) continue;
    if (/^\d+$/.test(seg)) {
      const p = Number(seg);
      if (p < 1 || p > maxPage) return null;
      indices.add(p - 1);
    } else if (/^\d+\s*-\s*\d+$/.test(seg)) {
      const [sStr, eStr] = seg.split('-');
      const s = Number(sStr.trim());
      const e = Number(eStr.trim());
      if (s < 1 || e > maxPage || s > e) return null;
      for (let k = s; k <= e; k++) indices.add(k - 1);
    } else {
      return null;
    }
  }
  return indices.size > 0 ? Array.from(indices).sort((a, b) => a - b) : null;
}

const MAX_PDF_BYTES = 50 * 1024 * 1024; // 50 MB browser safety cap

export const PdfSplitTool: React.FC = () => {
  const { language } = useApp();
  const isEn = language === 'en';
  const inputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [mode, setMode] = useState<'range' | 'all_pages'>('range');
  const [rangeInput, setRangeInput] = useState<string>('1');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [singleResult, setSingleResult] = useState<{ blob: Blob; filename: string; pages: number } | null>(null);
  const [multiResults, setMultiResults] = useState<{ filename: string; blob: Blob }[]>([]);

  const handleSelectFile = async (list: FileList | null) => {
    if (!list || list.length === 0) return;
    const f = list[0];
    setError(null);
    setSingleResult(null);
    setMultiResults([]);

    if (f.type !== 'application/pdf' && !f.name.toLowerCase().endsWith('.pdf')) {
      setError(isEn ? 'Please select a valid PDF file.' : 'অনুগ্রহ করে একটি সঠিক পিডিএফ ফাইল দিন।');
      return;
    }
    if (f.size > MAX_PDF_BYTES) {
      setError(isEn ? 'File exceeds the 50 MB browser safety limit.' : 'ফাইলের আকার সর্বোচ্চ ৫০ মেগাবাইট হতে পারবে।');
      return;
    }
    try {
      const buf = await f.arrayBuffer();
      const doc = await PDFDocument.load(buf);
      const count = doc.getPageCount();
      setFile(f);
      setPageCount(count);
      setRangeInput(count > 1 ? `1-${Math.min(2, count)}` : '1');
    } catch {
      setError(isEn ? 'Unable to read PDF (it may be password-protected).' : 'পিডিএফ পড়া যায়নি (পাসওয়ার্ড-সুরক্ষিত হতে পারে)।');
    }
  };

  const handleSplit = async () => {
    if (!file) {
      setError(isEn ? 'Select a PDF first.' : 'প্রথমে একটি পিডিএফ ফাইল দিন।');
      return;
    }
    setError(null);
    setSingleResult(null);
    setMultiResults([]);
    setIsProcessing(true);

    try {
      const buf = await file.arrayBuffer();
      const srcDoc = await PDFDocument.load(buf);
      const baseName = file.name.replace(/\.pdf$/i, '');

      if (mode === 'range') {
        const indices = parsePageRanges(rangeInput, pageCount);
        if (!indices) {
          setError(
            isEn
              ? `Invalid page range. Enter numbers/ranges between 1 and ${pageCount} (e.g. 1-3, 5).`
              : `ভুল রেঞ্জ! ১ থেকে ${pageCount}-এর মধ্যে সঠিক পেইজ লিখুন (যেমন: 1-3, 5)।`
          );
          return;
        }
        const outDoc = await PDFDocument.create();
        const copied = await outDoc.copyPages(srcDoc, indices);
        copied.forEach(p => outDoc.addPage(p));
        const bytes = await outDoc.save();
        setSingleResult({
          blob: new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }),
          filename: `${baseName}-extracted.pdf`,
          pages: indices.length
        });
      } else {
        const outputs: { filename: string; blob: Blob }[] = [];
        for (let i = 0; i < pageCount; i++) {
          const singleDoc = await PDFDocument.create();
          const [page] = await singleDoc.copyPages(srcDoc, [i]);
          singleDoc.addPage(page);
          const bytes = await singleDoc.save();
          outputs.push({
            filename: `${baseName}-page-${i + 1}.pdf`,
            blob: new Blob([new Uint8Array(bytes)], { type: 'application/pdf' })
          });
        }
        setMultiResults(outputs);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : isEn ? 'Split failed.' : 'স্প্লিট ব্যর্থ হয়েছে।');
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
              handleSelectFile(e.dataTransfer.files);
            }}
            className="cursor-pointer rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-6 sm:p-8 text-center hover:border-[#0284C7] dark:border-slate-700 dark:bg-slate-800/40 transition-colors"
          >
            <input
              ref={inputRef}
              type="file"
              accept="application/pdf,.pdf"
              onChange={e => handleSelectFile(e.target.files)}
              className="hidden"
            />
            <Upload className="mx-auto h-9 w-9 text-[#0284C7] mb-2" />
            <p className="text-sm font-extrabold text-[#0B2545] dark:text-white">
              {file ? file.name : isEn ? 'Upload a PDF to split' : 'পৃষ্ঠা আলাদা করতে পিডিএফ নির্বাচন করুন'}
            </p>
            {file && (
              <p className="text-xs font-bold text-[#0284C7] mt-1 tabular-nums">
                {pageCount} {isEn ? 'total pages' : 'টি মোট পৃষ্ঠা'} · {formatBytes(file.size)}
              </p>
            )}
          </div>
        </div>

        <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 space-y-4 dark:border-slate-800 dark:bg-slate-800/40">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setMode('range')}
              className={`rounded-lg py-2 px-3 text-xs font-extrabold border transition-colors ${
                mode === 'range'
                  ? 'bg-[#0B2545] text-white border-[#0B2545] dark:bg-sky-600'
                  : 'bg-white text-slate-800 border-slate-300 dark:bg-slate-900 dark:text-slate-200 dark:border-slate-700'
              }`}
            >
              {isEn ? 'Extract Range' : 'নির্দিষ্ট রেঞ্জ বের করুন'}
            </button>
            <button
              type="button"
              onClick={() => setMode('all_pages')}
              className={`rounded-lg py-2 px-3 text-xs font-extrabold border transition-colors ${
                mode === 'all_pages'
                  ? 'bg-[#0B2545] text-white border-[#0B2545] dark:bg-sky-600'
                  : 'bg-white text-slate-800 border-slate-300 dark:bg-slate-900 dark:text-slate-200 dark:border-slate-700'
              }`}
            >
              {isEn ? 'Split Every Page' : 'প্রতিটি পেইজ আলাদা'}
            </button>
          </div>

          {mode === 'range' && (
            <div>
              <label className="block text-xs font-bold text-[#0B2545] dark:text-white mb-1">
                {isEn ? `Pages to extract (1 – ${pageCount || '?'})` : `পৃষ্ঠা নম্বর / রেঞ্জ (১ – ${pageCount || '?'})`}
              </label>
              <input
                type="text"
                value={rangeInput}
                onChange={e => setRangeInput(e.target.value)}
                placeholder="1-3, 5"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-mono font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                {isEn ? 'Example: 1-3, 5, 7' : 'উদাহরণ: 1-3, 5, 7'}
              </p>
            </div>
          )}

          <button
            type="button"
            disabled={!file || isProcessing}
            onClick={handleSplit}
            className="w-full min-h-[42px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B2545] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[#0284C7] disabled:opacity-50 transition-colors"
          >
            {isProcessing ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            <span>{isEn ? 'Split PDF' : 'পিডিএফ স্প্লিট করুন'}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {singleResult && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 flex flex-col sm:flex-row items-center justify-between gap-3 dark:border-emerald-900 dark:bg-emerald-950/30">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-extrabold text-emerald-800 dark:text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            <span className="tabular-nums">
              {singleResult.filename} ({singleResult.pages} {isEn ? 'pages' : 'পৃষ্ঠা'} · {formatBytes(singleResult.blob.size)})
            </span>
          </div>
          <button
            type="button"
            onClick={() => triggerBlobDownload(singleResult.blob, singleResult.filename)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0284C7] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#0B2545]"
          >
            <Download className="h-4 w-4" />
            <span>{isEn ? 'Download Extracted PDF' : 'আলাদা PDF ডাউনলোড'}</span>
          </button>
        </div>
      )}

      {multiResults.length > 0 && (
        <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-extrabold text-emerald-700 dark:text-emerald-400">
              {multiResults.length} {isEn ? 'individual PDFs generated' : 'টি আলাদা পিডিএফ প্রস্তুত'}
            </span>
            <button
              type="button"
              onClick={() => downloadFilesAsZip(multiResults, 'akhanei-split-pages.zip')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0284C7] px-4 py-2 text-xs font-bold text-white hover:bg-[#0B2545]"
            >
              <Archive className="h-3.5 w-3.5" />
              <span>{isEn ? 'Download All Pages (ZIP)' : 'সবগুলো ZIP ডাউনলোড'}</span>
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {multiResults.slice(0, 24).map(item => (
              <div
                key={item.filename}
                className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-800/50"
              >
                <span className="font-bold truncate">{item.filename}</span>
                <button
                  type="button"
                  onClick={() => triggerBlobDownload(item.blob, item.filename)}
                  className="text-[#0284C7] font-extrabold hover:underline shrink-0"
                >
                  {isEn ? 'Save' : 'সেভ'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
