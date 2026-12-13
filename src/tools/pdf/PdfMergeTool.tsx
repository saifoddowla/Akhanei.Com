/**
 * @license
 * Akhanei (এখানেই) — Client-Side PDF Merge Tool (pdf-lib)
 */

import React, { useState, useRef } from 'react';
import { PDFDocument } from 'pdf-lib';
import { useApp } from '../../context/AppContext';
import { formatBytes, triggerBlobDownload } from '../image/imageUtils';
import {
  Upload,
  ArrowUp,
  ArrowDown,
  Trash2,
  Download,
  FileText,
  AlertCircle,
  Loader2,
  CheckCircle2
} from 'lucide-react';

interface QueuedPdf {
  id: string;
  file: File;
  pageCount: number;
}

const MAX_PDF_BYTES = 50 * 1024 * 1024; // 50 MB per file

export const PdfMergeTool: React.FC = () => {
  const { language } = useApp();
  const isEn = language === 'en';
  const inputRef = useRef<HTMLInputElement>(null);

  const [pdfs, setPdfs] = useState<QueuedPdf[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progressText, setProgressText] = useState<string>('');
  const [mergedBlob, setMergedBlob] = useState<{ blob: Blob; pages: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFiles = async (list: FileList | null) => {
    if (!list || list.length === 0) return;
    setError(null);
    setMergedBlob(null);
    const added: QueuedPdf[] = [];
    const errors: string[] = [];

    for (const file of Array.from(list)) {
      if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
        errors.push(`${file.name} (${isEn ? 'not PDF' : 'PDF নয়'})`);
        continue;
      }
      if (file.size > MAX_PDF_BYTES) {
        errors.push(`${file.name} (>50 MB)`);
        continue;
      }
      try {
        const bytes = await file.arrayBuffer();
        const doc = await PDFDocument.load(bytes);
        added.push({
          id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          file,
          pageCount: doc.getPageCount()
        });
      } catch {
        errors.push(
          `${file.name} (${isEn ? 'encrypted or corrupted PDF' : 'এনক্রিপ্টেড বা ত্রুটিপূর্ণ পিডিএফ'})`
        );
      }
    }

    if (errors.length > 0) {
      setError(
        isEn
          ? `Could not load: ${errors.join(', ')}`
          : `লোড করা যায়নি: ${errors.join(', ')}`
      );
    }
    if (added.length > 0) {
      setPdfs(prev => [...prev, ...added]);
    }
  };

  const moveItem = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= pdfs.length) return;
    setMergedBlob(null);
    setPdfs(prev => {
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(nextIdx, 0, item);
      return copy;
    });
  };

  const removeItem = (id: string) => {
    setMergedBlob(null);
    setPdfs(prev => prev.filter(p => p.id !== id));
  };

  const handleMerge = async () => {
    if (pdfs.length < 2) {
      setError(isEn ? 'Please add at least 2 PDF files to merge.' : 'যুক্ত করতে কমপক্ষে ২টি পিডিএফ ফাইল যোগ করুন।');
      return;
    }
    setError(null);
    setIsProcessing(true);
    try {
      const mergedDoc = await PDFDocument.create();
      for (let i = 0; i < pdfs.length; i++) {
        setProgressText(
          isEn ? `Merging file ${i + 1} of ${pdfs.length}...` : `ফাইল যুক্ত হচ্ছে (${i + 1}/${pdfs.length})...`
        );
        const bytes = await pdfs[i].file.arrayBuffer();
        const srcDoc = await PDFDocument.load(bytes);
        const copiedPages = await mergedDoc.copyPages(srcDoc, srcDoc.getPageIndices());
        copiedPages.forEach(page => mergedDoc.addPage(page));
      }
      const outBytes = await mergedDoc.save();
      const blob = new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' });
      setMergedBlob({ blob, pages: mergedDoc.getPageCount() });
    } catch (err) {
      setError(err instanceof Error ? err.message : isEn ? 'PDF merge failed.' : 'পিডিএফ মার্জ ব্যর্থ হয়েছে।');
    } finally {
      setIsProcessing(false);
      setProgressText('');
    }
  };

  return (
    <div className="space-y-5">
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={e => e.preventDefault()}
        onDrop={e => {
          e.preventDefault();
          handleFiles(e.dataTransfer.files);
        }}
        className="cursor-pointer rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-6 sm:p-8 text-center hover:border-[#0284C7] dark:border-slate-700 dark:bg-slate-800/40 transition-colors"
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="application/pdf,.pdf"
          onChange={e => handleFiles(e.target.files)}
          className="hidden"
        />
        <Upload className="mx-auto h-9 w-9 text-[#0284C7] mb-2" />
        <p className="text-sm font-extrabold text-[#0B2545] dark:text-white">
          {isEn ? 'Select or drop 2+ PDF files to merge' : 'যুক্ত করতে ২ বা ততোধিক পিডিএফ ফাইল নির্বাচন করুন'}
        </p>
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
          {isEn ? 'Max 50 MB per PDF · Reorder before merging' : 'প্রতি ফাইল সর্বোচ্চ ৫০ MB · মার্জ করার আগে ক্রম সাজান'}
        </p>
      </div>

      {pdfs.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
            <span className="tabular-nums">
              {pdfs.length} {isEn ? 'PDFs' : 'টি পিডিএফ'} ·{' '}
              {pdfs.reduce((sum, p) => sum + p.pageCount, 0)} {isEn ? 'total pages' : 'মোট পৃষ্ঠা'}
            </span>
            <button
              type="button"
              onClick={() => {
                setPdfs([]);
                setMergedBlob(null);
              }}
              className="text-[#DC2626] hover:underline"
            >
              {isEn ? 'Clear List' : 'তালিকা খালি করুন'}
            </button>
          </div>

          <div className="space-y-2">
            {pdfs.map((item, idx) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-800/50"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <FileText className="h-4 w-4 text-[#DC2626] shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#0B2545] dark:text-white truncate">
                      {idx + 1}. {item.file.name}
                    </p>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 tabular-nums">
                      {item.pageCount} {isEn ? 'pages' : 'পৃষ্ঠা'} · {formatBytes(item.file.size)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => moveItem(idx, -1)}
                    disabled={idx === 0}
                    aria-label="Move up"
                    className="p-1.5 rounded-lg border border-slate-300 bg-white disabled:opacity-30 dark:border-slate-700 dark:bg-slate-900"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveItem(idx, 1)}
                    disabled={idx === pdfs.length - 1}
                    aria-label="Move down"
                    className="p-1.5 rounded-lg border border-slate-300 bg-white disabled:opacity-30 dark:border-slate-700 dark:bg-slate-900"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label="Remove"
                    className="p-1.5 rounded-lg border border-red-200 bg-red-50 text-[#DC2626] dark:border-red-900 dark:bg-red-950/40"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            disabled={isProcessing || pdfs.length < 2}
            onClick={handleMerge}
            className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B2545] px-5 py-2.5 text-xs font-extrabold text-white hover:bg-[#0284C7] disabled:opacity-50 transition-colors"
          >
            {isProcessing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>{progressText || (isEn ? 'Merging...' : 'যুক্ত হচ্ছে...')}</span>
              </>
            ) : (
              <span>{isEn ? 'Merge PDF Files' : 'পিডিএফ একত্রিত করুন'}</span>
            )}
          </button>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {mergedBlob && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 flex flex-col sm:flex-row items-center justify-between gap-3 dark:border-emerald-900 dark:bg-emerald-950/30">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-extrabold text-emerald-800 dark:text-emerald-300">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span className="tabular-nums">
              {isEn
                ? `Merged PDF ready: ${mergedBlob.pages} pages (${formatBytes(mergedBlob.blob.size)})`
                : `মার্জ সম্পন্ন: ${mergedBlob.pages} পৃষ্ঠা (${formatBytes(mergedBlob.blob.size)})`}
            </span>
          </div>
          <button
            type="button"
            onClick={() => triggerBlobDownload(mergedBlob.blob, 'akhanei-merged.pdf')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0284C7] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#0B2545] shrink-0"
          >
            <Download className="h-4 w-4" />
            <span>{isEn ? 'Download Merged PDF' : 'মার্জড PDF ডাউনলোড'}</span>
          </button>
        </div>
      )}
    </div>
  );
};
