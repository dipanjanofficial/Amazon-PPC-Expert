import React, { useEffect, useState } from 'react';
import { Download, ExternalLink, FileText, Loader2, X } from 'lucide-react';
import { AttachmentFile } from '../types/portfolio';
import { fetchVerifiedBlob, formatBytes, isImageMime, isPdfMime, triggerDownload } from '../utils/storage';

interface DocumentViewerModalProps {
  file: AttachmentFile | null;
  title?: string;
  onClose: () => void;
}

export const DocumentViewerModal: React.FC<DocumentViewerModalProps> = ({ file, title, onClose }) => {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [loadingPdf, setLoadingPdf] = useState(false);
  const [pdfError, setPdfError] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const isImg = file ? isImageMime(file.mimeType, file.url) : false;
  const isPdf = file ? isPdfMime(file.mimeType, file.url) : false;

  useEffect(() => {
    if (!file) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [file, onClose]);

  useEffect(() => {
    if (!file || !isPdf) {
      setBlobUrl(null);
      setPdfError(false);
      return;
    }
    let active = true;
    let objectUrl: string | null = null;
    setLoadingPdf(true);
    setPdfError(false);

    fetchVerifiedBlob(file.url, 'application/pdf')
      .then(({ blob, isValidPdf }) => {
        if (!active) return;
        if (!isValidPdf) {
          setPdfError(true);
        } else {
          objectUrl = URL.createObjectURL(blob);
          setBlobUrl(objectUrl);
        }
      })
      .catch(() => {
        if (!active) return;
        setPdfError(true);
      })
      .finally(() => {
        if (active) setLoadingPdf(false);
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [file, isPdf]);

  if (!file) return null;

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await triggerDownload(file.url, file.name, isPdf ? 'application/pdf' : file.mimeType);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#050A15]/85 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={title || file.name}
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-slate-200 bg-[#0B1221] text-white">
          <div className="min-w-0">
            <h3 className="font-display font-semibold text-base text-white truncate">
              {title || file.name}
            </h3>
            <p className="text-xs text-slate-300 truncate">
              {file.name}
              {file.size > 0 && ` · ${formatBytes(file.size)}`}
              {file.uploadedAt && ` · ${file.uploadedAt}`}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownload}
              disabled={downloading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#F59E0B] text-[#0B1221] hover:bg-[#D97706] hover:text-white transition-colors whitespace-nowrap disabled:opacity-60"
            >
              {downloading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
              {downloading ? 'Preparing PDF...' : 'Download'}
            </button>
            {blobUrl ? (
              <a
                href={blobUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-600 text-slate-200 hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Open Tab
              </a>
            ) : !file.url.startsWith('data:') ? (
              <a
                href={file.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-600 text-slate-200 hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Open Tab
              </a>
            ) : null}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close viewer"
              className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto bg-slate-100 flex items-center justify-center p-4 min-h-[420px]">
          {isImg ? (
            <img
              src={file.url}
              alt={title || file.name}
              referrerPolicy="no-referrer"
              className="max-w-full max-h-[75vh] object-contain rounded-lg shadow-md"
            />
          ) : isPdf ? (
            loadingPdf ? (
              <div className="flex flex-col items-center gap-3 text-slate-600">
                <Loader2 className="w-8 h-8 animate-spin text-[#D97706]" />
                <p className="text-sm font-medium">Loading verified PDF document...</p>
              </div>
            ) : blobUrl && !pdfError ? (
              <object
                data={blobUrl}
                type="application/pdf"
                className="w-full h-[74vh] rounded-lg bg-white border border-slate-200 shadow-sm"
              >
                <iframe
                  src={blobUrl}
                  title={file.name}
                  className="w-full h-[74vh] rounded-lg bg-white border border-slate-200"
                />
              </object>
            ) : (
              <div className="text-center max-w-md bg-white border border-slate-200 rounded-xl p-8 shadow-sm">
                <FileText className="w-12 h-12 text-[#D97706] mx-auto mb-3" />
                <h4 className="font-display font-semibold text-lg text-[#0F172A] mb-1">{file.name}</h4>
                <p className="text-sm text-slate-600 mb-5">
                  Inline PDF preview is restricted in this browser frame. Download or open the file directly in a new tab to read it.
                </p>
                <div className="flex flex-wrap justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#D97706] text-white hover:bg-[#B45309]"
                  >
                    <Download className="w-4 h-4" />
                    Download PDF
                  </button>
                  <a
                    href={file.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg border border-slate-300 text-[#0F172A] hover:bg-slate-50"
                  >
                    <ExternalLink className="w-4 h-4" />
                    Open in New Tab
                  </a>
                </div>
              </div>
            )
          ) : (
            <div className="text-center max-w-md bg-white border border-slate-200 rounded-xl p-8 shadow-sm">
              <FileText className="w-12 h-12 text-[#D97706] mx-auto mb-3" />
              <h4 className="font-display font-semibold text-lg text-[#0F172A] mb-1">{file.name}</h4>
              <p className="text-sm text-slate-600 mb-5">
                This file ({file.mimeType || 'spreadsheet/document'}) is ready to download and open in Excel, Word, or your preferred viewer.
              </p>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#D97706] text-white hover:bg-[#B45309] transition-colors"
              >
                <Download className="w-4 h-4" />
                Download File
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
