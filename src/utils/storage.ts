import { AttachmentFile, PortfolioData } from '../types/portfolio';

const DB_NAME = 'dipanjan_ppc_portfolio_db';
const DB_VERSION = 10;
const STORE_NAME = 'portfolio_store';
const DATA_KEY = 'portfolio_state_v10';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open IndexedDB'));
  });
}

export async function savePortfolioToDB(data: PortfolioData): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(data, DATA_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error ?? new Error('Failed to save portfolio'));
    });
    db.close();
  } catch {
    try {
      localStorage.setItem(DATA_KEY, JSON.stringify(data));
    } catch {
      // Storage quota full
    }
  }
}

export async function loadPortfolioFromDB(): Promise<PortfolioData | null> {
  try {
    const db = await openDB();
    const result = await new Promise<PortfolioData | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(DATA_KEY);
      req.onsuccess = () => resolve((req.result as PortfolioData) ?? null);
      req.onerror = () => reject(req.error ?? new Error('Failed to load portfolio'));
    });
    db.close();
    if (result && Array.isArray(result.sections) && result.sections.length > 0) {
      return result;
    }
  } catch {
    // Fallback below
  }
  try {
    const raw = localStorage.getItem(DATA_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PortfolioData;
      if (parsed && Array.isArray(parsed.sections) && parsed.sections.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Corrupt JSON
  }
  return null;
}

export async function clearPortfolioDB(): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(DATA_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
    db.close();
  } catch {
    // ignore
  }
  try {
    localStorage.removeItem(DATA_KEY);
  } catch {
    // ignore
  }
}

export function generateId(prefix = 'item'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error('Could not read file'));
    reader.readAsDataURL(file);
  });
}

export async function fileToAttachment(file: File): Promise<AttachmentFile> {
  const url = await readFileAsDataUrl(file);
  return {
    id: generateId('doc'),
    name: file.name,
    mimeType: file.type || guessMimeType(file.name),
    size: file.size,
    url,
    uploadedAt: new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }),
  };
}

function guessMimeType(filename: string): string {
  const lower = filename.toLowerCase();
  if (lower.endsWith('.pdf')) return 'application/pdf';
  if (lower.endsWith('.xlsx')) return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  if (lower.endsWith('.xls')) return 'application/vnd.ms-excel';
  if (lower.endsWith('.csv')) return 'text/csv';
  if (lower.endsWith('.docx')) return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  if (lower.endsWith('.doc')) return 'application/msword';
  if (lower.endsWith('.pptx')) return 'application/vnd.openxmlformats-officedocument.presentationml.presentation';
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.webp')) return 'image/webp';
  return 'application/octet-stream';
}

export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return 'Attached';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function isImageMime(mimeType?: string, url?: string): boolean {
  if (mimeType?.startsWith('image/')) return true;
  if (!url) return false;
  return /\.(png|jpe?g|webp|gif|svg)(\?.*)?$/i.test(url) || url.startsWith('data:image/');
}

export function isPdfMime(mimeType?: string, url?: string): boolean {
  if (mimeType === 'application/pdf') return true;
  if (!url) return false;
  return /\.pdf(\?.*)?$/i.test(url) || url.startsWith('data:application/pdf');
}

/**
 * Convert a base64 data URL into a clean binary Blob with proper MIME type.
 */
function dataUrlToBlob(dataUrl: string, fallbackMime = 'application/octet-stream'): Blob {
  const parts = dataUrl.split(',');
  const header = parts[0] || '';
  const base64 = parts[1] || '';
  const mimeMatch = header.match(/data:([^;]+);/);
  const mimeType = mimeMatch ? mimeMatch[1] : fallbackMime;
  const binaryStr = atob(base64);
  const len = binaryStr.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryStr.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType });
}

function isPdfMagicHeader(buffer: ArrayBuffer): boolean {
  if (buffer.byteLength < 5) return false;
  const view = new Uint8Array(buffer, 0, 5);
  // "%PDF-" -> 0x25, 0x50, 0x44, 0x46, 0x2D
  return view[0] === 0x25 && view[1] === 0x50 && view[2] === 0x44 && view[3] === 0x46 && view[4] === 0x2d;
}

/**
 * Reliably fetches any asset (PDF, image, Excel, Word) into a verified binary Blob
 * with the correct MIME type so downloaded PDFs ALWAYS open properly in Acrobat/Chrome/Preview.
 */
export async function fetchVerifiedBlob(
  url: string,
  expectedMime?: string
): Promise<{ blob: Blob; isValidPdf: boolean }> {
  if (url.startsWith('data:')) {
    const blob = dataUrlToBlob(url, expectedMime);
    const buf = await blob.arrayBuffer();
    const isPdf = expectedMime === 'application/pdf' || url.startsWith('data:application/pdf');
    return {
      blob: isPdf ? new Blob([buf], { type: 'application/pdf' }) : blob,
      isValidPdf: isPdf ? isPdfMagicHeader(buf) : true,
    };
  }

  const absoluteUrl = url.startsWith('/') ? `${window.location.origin}${url}` : url;
  const response = await fetch(absoluteUrl, { credentials: 'include' });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  const buffer = await response.arrayBuffer();
  const isPdf = expectedMime === 'application/pdf' || /\.pdf(\?.*)?$/i.test(url);

  if (isPdf) {
    const valid = isPdfMagicHeader(buffer);
    return {
      blob: new Blob([buffer], { type: 'application/pdf' }),
      isValidPdf: valid,
    };
  }

  const ct = response.headers.get('content-type') || expectedMime || 'application/octet-stream';
  return {
    blob: new Blob([buffer], { type: ct }),
    isValidPdf: true,
  };
}

export async function triggerDownload(url: string, filename: string, mimeType?: string): Promise<boolean> {
  const safeName = filename.trim() || 'download';
  const wantsPdf = mimeType === 'application/pdf' || safeName.toLowerCase().endsWith('.pdf');

  try {
    const { blob, isValidPdf } = await fetchVerifiedBlob(url, wantsPdf ? 'application/pdf' : mimeType);
    if (wantsPdf && !isValidPdf) {
      return false;
    }
    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = safeName.endsWith('.pdf') || !wantsPdf ? safeName : `${safeName}.pdf`;
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(blobUrl), 8000);
    return true;
  } catch {
    // Fallback direct anchor
    try {
      const link = document.createElement('a');
      link.href = url;
      link.download = safeName;
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return true;
    } catch {
      return false;
    }
  }
}

export function exportPortfolioJson(data: PortfolioData): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const stamp = new Date().toISOString().slice(0, 10);
  const link = document.createElement('a');
  link.href = url;
  link.download = `dipanjan-ppc-portfolio-backup-${stamp}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      return true;
    } catch {
      return false;
    }
  }
}

export function sanitizeHref(raw: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '#';
  if (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('mailto:') ||
    trimmed.startsWith('tel:') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('#') ||
    trimmed.startsWith('data:')
  ) {
    return trimmed;
  }
  if (/^[\w.+-]+@[\w-]+\.[\w.-]+$/.test(trimmed)) {
    return `mailto:${trimmed}`;
  }
  return `https://${trimmed}`;
}
