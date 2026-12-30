import React, { useEffect, useState } from 'react';
import {
  FileText,
  Image as ImageIcon,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  X,
  Download,
  LayoutGrid,
  Rows3,
  Columns2,
  Megaphone,
  Lock,
} from 'lucide-react';
import {
  AttachmentFile,
  BackgroundTheme,
  ButtonStyleOption,
  CardItem,
  CtaActionType,
  CtaButton,
  HeadingSizeOption,
  PageId,
  PortfolioSection,
  PortfolioSettings,
  ProofRow,
  SocialLinkItem,
  TextSizeOption,
} from '../types/portfolio';
import { fileToAttachment, formatBytes, generateId } from '../utils/storage';

const COLOR_SWATCHES = [
  '#0F172A',
  '#1E293B',
  '#475569',
  '#64748B',
  '#FFFFFF',
  '#D97706',
  '#B45309',
  '#0284C7',
  '#059669',
  '#DC2626',
];

const ModalShell: React.FC<{
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
}> = ({ title, subtitle, onClose, children, footer }) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div>
            <h3 className="font-display font-bold text-lg text-[#0F172A]">{title}</h3>
            {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close editor"
            className="p-1.5 rounded-lg text-slate-500 hover:text-[#0F172A] hover:bg-slate-200/70"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5 clean-scroll">{children}</div>
        {footer && <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-2.5">{footer}</div>}
      </div>
    </div>
  );
};

// Reusable CTA Button List Editor
const CtaListEditor: React.FC<{
  buttons: CtaButton[];
  onChange: (next: CtaButton[]) => void;
}> = ({ buttons, onChange }) => {
  const addButton = () => {
    onChange([
      ...buttons,
      {
        id: generateId('cta'),
        label: 'New Button',
        actionType: 'page',
        target: 'contact',
        style: 'amber',
      },
    ]);
  };

  const update = (id: string, patch: Partial<CtaButton>) => {
    onChange(buttons.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  };

  const remove = (id: string) => {
    onChange(buttons.filter((b) => b.id !== id));
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold text-slate-700">CTA Buttons</label>
        <button
          type="button"
          onClick={addButton}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#B45309] hover:text-[#92400E]"
        >
          <Plus className="w-3.5 h-3.5" />
          Add CTA Button
        </button>
      </div>
      {buttons.length === 0 ? (
        <p className="text-xs text-slate-400 italic">No CTA buttons attached.</p>
      ) : (
        <div className="space-y-2.5">
          {buttons.map((btn) => (
            <div key={btn.id} className="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={btn.label}
                  onChange={(e) => update(btn.id, { label: e.target.value })}
                  placeholder="Button Label"
                  className="px-3 py-1.5 text-sm rounded-lg border border-slate-300 bg-white text-[#0F172A]"
                />
                <div className="flex gap-2">
                  <select
                    value={btn.actionType}
                    onChange={(e) => {
                      const actionType = e.target.value as CtaActionType;
                      update(btn.id, {
                        actionType,
                        target: actionType === 'page' ? 'contact' : btn.target,
                      });
                    }}
                    className="flex-1 px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white text-[#0F172A]"
                  >
                    <option value="page">Jump to Page</option>
                    <option value="url">External / Mail Link</option>
                    <option value="download">Download Attached Doc</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => remove(btn.id)}
                    aria-label="Remove CTA"
                    className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {btn.actionType === 'page' ? (
                  <select
                    value={btn.target}
                    onChange={(e) => update(btn.id, { target: e.target.value })}
                    className="px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white text-[#0F172A]"
                  >
                    <option value="experience">Amazon Experience (Home)</option>
                    <option value="services">Amazon Services</option>
                    <option value="contact">Contact</option>
                  </select>
                ) : (
                  <input
                    type="text"
                    value={btn.target}
                    onChange={(e) => update(btn.id, { target: e.target.value })}
                    placeholder={btn.actionType === 'download' ? 'Uses uploaded file URL' : 'https://... or mailto:...'}
                    className="px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white text-[#0F172A]"
                  />
                )}
                <select
                  value={btn.style}
                  onChange={(e) => update(btn.id, { style: e.target.value as ButtonStyleOption })}
                  className="px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white text-[#0F172A]"
                >
                  <option value="amber">Amber Accent Button</option>
                  <option value="primary">Dark Slate Button</option>
                  <option value="outline">Outline Button</option>
                  <option value="dark">High-Contrast Button</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// Reusable Color Picker
const ColorField: React.FC<{ label: string; value?: string; onChange: (val: string) => void }> = ({
  label,
  value,
  onChange,
}) => (
  <div className="space-y-1.5">
    <label className="text-xs font-semibold text-slate-700">{label}</label>
    <div className="flex flex-wrap items-center gap-1.5">
      {COLOR_SWATCHES.map((hex) => (
        <button
          key={hex}
          type="button"
          onClick={() => onChange(hex)}
          aria-label={`Set ${label} to ${hex}`}
          className={`w-6 h-6 rounded-md border transition-transform ${
            value?.toLowerCase() === hex.toLowerCase()
              ? 'border-[#D97706] scale-110 ring-2 ring-amber-300'
              : 'border-slate-300'
          }`}
          style={{ backgroundColor: hex }}
        />
      ))}
      <input
        type="color"
        value={value && /^#[0-9a-f]{6}$/i.test(value) ? value : '#0F172A'}
        onChange={(e) => onChange(e.target.value)}
        aria-label={`Custom ${label}`}
        className="w-7 h-7 rounded cursor-pointer border border-slate-300 p-0.5 bg-white"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          className="text-[11px] text-slate-500 hover:text-slate-800 ml-1"
        >
          Reset
        </button>
      )}
    </div>
  </div>
);

// Reusable Image + Document Upload Controls
const FileUploadField: React.FC<{
  label: string;
  accept: string;
  hint: string;
  currentFile?: AttachmentFile | null;
  currentUrl?: string;
  kind: 'image' | 'document';
  onUploaded: (att: AttachmentFile) => void;
  onClear?: () => void;
}> = ({ label, accept, hint, currentFile, currentUrl, kind, onUploaded, onClear }) => {
  const [busy, setBusy] = useState(false);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const att = await fileToAttachment(file);
      onUploaded(att);
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold text-slate-700">{label}</label>
        {(currentFile || currentUrl) && onClear && (
          <button type="button" onClick={onClear} className="text-xs text-red-600 hover:underline">
            Remove
          </button>
        )}
      </div>
      <div className="p-3.5 rounded-xl border border-dashed border-slate-300 bg-slate-50 flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
        <div className="flex items-center gap-3 min-w-0">
          {kind === 'image' && currentUrl ? (
            <img src={currentUrl} alt="Preview" className="w-12 h-12 rounded-lg object-cover border border-slate-200 shrink-0" />
          ) : (
            <div className="w-10 h-10 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0">
              {kind === 'image' ? <ImageIcon className="w-5 h-5 text-slate-400" /> : <FileText className="w-5 h-5 text-[#D97706]" />}
            </div>
          )}
          <div className="min-w-0">
            <div className="text-xs font-medium text-[#0F172A] truncate">
              {currentFile ? currentFile.name : currentUrl ? 'Image attached' : 'No file uploaded yet'}
            </div>
            <div className="text-[11px] text-slate-500">
              {currentFile && currentFile.size > 0 ? `${formatBytes(currentFile.size)} · ` : ''}
              {hint}
            </div>
          </div>
        </div>
        <label className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#0F172A] text-white hover:bg-slate-800 cursor-pointer whitespace-nowrap shrink-0">
          <Upload className="w-3.5 h-3.5" />
          {busy ? 'Loading...' : kind === 'image' ? 'Upload Image' : 'Upload File'}
          <input type="file" accept={accept} onChange={handleFile} className="hidden" />
        </label>
      </div>
    </div>
  );
};

// =========================================================================
// 1. SECTION EDITOR MODAL
// =========================================================================
export const SectionEditorModal: React.FC<{
  section: PortfolioSection;
  onSave: (updated: PortfolioSection) => void;
  onClose: () => void;
}> = ({ section, onSave, onClose }) => {
  const [draft, setDraft] = useState<PortfolioSection>(JSON.parse(JSON.stringify(section)));

  const supportsGridCols =
    draft.type === 'custom-grid' || draft.type === 'services-grid' || draft.type === 'ad-types';

  const supportsMedia =
    draft.type === 'hero-about' ||
    draft.type === 'services-intro' ||
    draft.type === 'contact-intro' ||
    draft.type === 'custom-split';

  return (
    <ModalShell
      title={`Edit Section: ${draft.navLabel}`}
      subtitle="Customize text, font size, colors, layout columns, uploaded images/documents, and CTA buttons."
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onSave(draft)}
            className="px-5 py-2 text-xs font-semibold rounded-lg bg-[#D97706] text-white hover:bg-[#B45309]"
          >
            Save Section
          </button>
        </>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Left Menu Label</label>
          <input
            type="text"
            value={draft.navLabel}
            onChange={(e) => setDraft({ ...draft, navLabel: e.target.value })}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 text-[#0F172A]"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Section Number / Kicker</label>
          <input
            type="text"
            value={draft.kicker || ''}
            onChange={(e) => setDraft({ ...draft, kicker: e.target.value })}
            placeholder="e.g. Verified Proof"
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 text-[#0F172A]"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">Section Heading</label>
        <input
          type="text"
          value={draft.title}
          onChange={(e) => setDraft({ ...draft, title: e.target.value })}
          className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 text-[#0F172A]"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">Subtitle / Description</label>
        <textarea
          rows={2}
          value={draft.subtitle || ''}
          onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })}
          className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 text-[#0F172A]"
        />
      </div>

      {(draft.bodyParagraphs || supportsMedia) && (
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Body Paragraphs (separate paragraphs with a blank line)
          </label>
          <textarea
            rows={5}
            value={(draft.bodyParagraphs || []).join('\n\n')}
            onChange={(e) =>
              setDraft({
                ...draft,
                bodyParagraphs: e.target.value
                  .split(/\n{2,}/)
                  .map((p) => p.trim())
                  .filter(Boolean),
              })
            }
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 text-[#0F172A]"
          />
        </div>
      )}

      {/* Typography & Colors */}
      <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-4">
        <h4 className="text-xs font-semibold text-[#0F172A]">Text Size, Color & Section Background</h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Background</label>
            <select
              value={draft.style?.bgTheme || 'white'}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  style: { ...draft.style, bgTheme: e.target.value as BackgroundTheme },
                })
              }
              className="w-full px-2.5 py-2 text-xs rounded-lg border border-slate-300 bg-white text-[#0F172A]"
            >
              <option value="white">Crisp White</option>
              <option value="slate">Soft Cool Slate</option>
              <option value="sky">Vibrant Ice Blue</option>
              <option value="amber-light">Warm Golden Ivory</option>
              <option value="sand">Warm Sand</option>
              <option value="navy">Midnight Navy (Dark)</option>
              <option value="cobalt">Royal Cobalt (Dark)</option>
              <option value="emerald">Emerald Midnight (Dark)</option>
              <option value="indigo">Deep Indigo (Dark)</option>
              <option value="sunset">Amber Sunset CTA (Dark)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Heading Size</label>
            <select
              value={draft.style?.headingSize || 'xl'}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  style: { ...draft.style, headingSize: e.target.value as HeadingSizeOption },
                })
              }
              className="w-full px-2.5 py-2 text-xs rounded-lg border border-slate-300 bg-white text-[#0F172A]"
            >
              <option value="md">Medium</option>
              <option value="lg">Large</option>
              <option value="xl">Extra Large</option>
              <option value="2xl">Hero (2XL)</option>
              <option value="3xl">Display (3XL)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Body Text Size</label>
            <select
              value={draft.style?.bodySize || 'base'}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  style: { ...draft.style, bodySize: e.target.value as TextSizeOption },
                })
              }
              className="w-full px-2.5 py-2 text-xs rounded-lg border border-slate-300 bg-white text-[#0F172A]"
            >
              <option value="sm">Small (14px)</option>
              <option value="base">Standard (15–16px)</option>
              <option value="lg">Large (18px)</option>
              <option value="xl">Extra Large (20px)</option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <ColorField
            label="Heading Color"
            value={draft.style?.headingColor}
            onChange={(headingColor) => setDraft({ ...draft, style: { ...draft.style, headingColor } })}
          />
          <ColorField
            label="Body Text Color"
            value={draft.style?.bodyColor}
            onChange={(bodyColor) => setDraft({ ...draft, style: { ...draft.style, bodyColor } })}
          />
        </div>
      </div>

      {/* Grid Columns Control (2 to 8 cells in a row!) */}
      {supportsGridCols && (
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-700">
            Cards / Cells Per Row (Desktop): <span className="font-mono-num text-[#B45309]">{draft.gridColumns || 3}</span>
          </label>
          <div className="flex flex-wrap gap-1.5">
            {[2, 3, 4, 5, 6, 7, 8].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setDraft({ ...draft, gridColumns: n })}
                className={`w-10 h-9 text-xs font-semibold font-mono-num rounded-lg border transition-colors ${
                  (draft.gridColumns || 3) === n
                    ? 'bg-[#0F172A] text-white border-[#0F172A]'
                    : 'bg-white text-slate-700 border-slate-300 hover:border-[#D97706]'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Split Image & Document Uploads */}
      {supportsMedia && (
        <>
          <FileUploadField
            label="Section Image"
            accept="image/*"
            hint="PNG, JPG, WEBP or SVG"
            kind="image"
            currentUrl={draft.imageUrl}
            onUploaded={(att) => setDraft({ ...draft, imageUrl: att.url, imageAlt: draft.title })}
            onClear={() => setDraft({ ...draft, imageUrl: '' })}
          />
          <div className="flex items-center gap-3">
            <label className="text-xs font-semibold text-slate-700">Image Position:</label>
            {(['left', 'right'] as const).map((side) => (
              <button
                key={side}
                type="button"
                onClick={() => setDraft({ ...draft, imageSide: side })}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border capitalize ${
                  (draft.imageSide || 'left') === side
                    ? 'bg-[#0F172A] text-white border-[#0F172A]'
                    : 'bg-white border-slate-300 text-slate-700'
                }`}
              >
                {side} Side
              </button>
            ))}
          </div>
        </>
      )}

      {draft.type === 'hero-about' && (
        <FileUploadField
          label="Attached Resume PDF (linked to Download My Resume button)"
          accept=".pdf,.doc,.docx"
          hint="Replace your resume PDF anytime"
          kind="document"
          currentFile={draft.document}
          onUploaded={(att) => {
            const updatedCtas = (draft.ctaButtons || []).map((c) =>
              c.actionType === 'download' ? { ...c, target: att.url } : c
            );
            setDraft({ ...draft, document: att, ctaButtons: updatedCtas });
          }}
        />
      )}

      <CtaListEditor
        buttons={draft.ctaButtons || []}
        onChange={(ctaButtons) => setDraft({ ...draft, ctaButtons })}
      />
    </ModalShell>
  );
};

// =========================================================================
// 2. ROW / CARD ITEM EDITOR MODAL
// =========================================================================
export const ItemEditorModal: React.FC<{
  mode: 'row' | 'card';
  initial: ProofRow | CardItem;
  onSave: (updated: ProofRow | CardItem) => void;
  onClose: () => void;
}> = ({ mode, initial, onSave, onClose }) => {
  const [title, setTitle] = useState(initial.title || '');
  const [kicker, setKicker] = useState(initial.kicker || '');
  const [description, setDescription] = useState(initial.description || '');
  const [imageUrl, setImageUrl] = useState(initial.imageUrl || '');
  const [visualKey] = useState(initial.visualKey || '');
  const [document, setDocument] = useState<AttachmentFile | null>(initial.document || null);
  const [linkUrl, setLinkUrl] = useState(
    mode === 'row' ? (initial as ProofRow).externalLink || '' : (initial as CardItem).linkUrl || ''
  );
  const [linkLabel, setLinkLabel] = useState(
    mode === 'row'
      ? (initial as ProofRow).externalLinkLabel || 'View Live Link'
      : (initial as CardItem).linkLabel || 'Open Link'
  );
  const [ctaButtons, setCtaButtons] = useState<CtaButton[]>(initial.ctaButtons || []);
  const [headingColor, setHeadingColor] = useState(
    mode === 'row' ? (initial as ProofRow).headingColor || '' : (initial as CardItem).titleColor || ''
  );
  const [bodyColor, setBodyColor] = useState(
    mode === 'row' ? (initial as ProofRow).bodyColor || '' : (initial as CardItem).textColor || ''
  );
  const [textSize, setTextSize] = useState<TextSizeOption>(
    (mode === 'row' ? (initial as ProofRow).bodySize : (initial as CardItem).textSize) || 'base'
  );
  const [uploadedAtLabel, setUploadedAtLabel] = useState(
    mode === 'row' ? (initial as ProofRow).uploadedAtLabel || '' : ''
  );
  const [highlights, setHighlights] = useState<{ label: string; value: string }[]>(
    mode === 'row' ? (initial as ProofRow).highlights || [] : []
  );

  const handleSave = () => {
    if (mode === 'row') {
      const next: ProofRow = {
        id: initial.id,
        kicker,
        title: title.trim() || 'Untitled Entry',
        description,
        imageUrl,
        imageAlt: title || 'Proof visual',
        visualKey,
        document,
        externalLink: linkUrl.trim(),
        externalLinkLabel: linkLabel.trim() || 'Open Link',
        ctaButtons,
        headingColor,
        bodyColor,
        bodySize: textSize,
        uploadedAtLabel,
        highlights: highlights.filter((h) => h.label.trim() || h.value.trim()),
      };
      onSave(next);
    } else {
      const next: CardItem = {
        id: initial.id,
        kicker,
        title: title.trim() || 'Card Title',
        description,
        imageUrl,
        imageAlt: title || 'Card image',
        visualKey,
        document,
        linkUrl: linkUrl.trim(),
        linkLabel: linkLabel.trim() || 'Open Link',
        ctaButtons,
        titleColor: headingColor,
        textColor: bodyColor,
        textSize,
      };
      onSave(next);
    }
  };

  return (
    <ModalShell
      title={mode === 'row' ? 'Edit Showcase Row' : 'Edit Card Cell'}
      subtitle="Upload new images, PDFs, Excel sheets, add links, customize text size/color, and add CTA buttons."
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-5 py-2 text-xs font-semibold rounded-lg bg-[#D97706] text-white hover:bg-[#B45309]"
          >
            Save Changes
          </button>
        </>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Small Label / Kicker</label>
          <input
            type="text"
            value={kicker}
            onChange={(e) => setKicker(e.target.value)}
            placeholder="e.g. Monthly Report · Dec 2026"
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 text-[#0F172A]"
          />
        </div>
        {mode === 'row' && (
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Date / Update Note</label>
            <input
              type="text"
              value={uploadedAtLabel}
              onChange={(e) => setUploadedAtLabel(e.target.value)}
              placeholder="e.g. Updated Jan 2027"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 text-[#0F172A]"
            />
          </div>
        )}
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">Heading *</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 text-[#0F172A]"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
        <textarea
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 text-[#0F172A]"
        />
      </div>

      <FileUploadField
        label="Upload Image (Screenshot / Visual Proof)"
        accept="image/*"
        hint="PNG, JPG, WEBP, GIF, SVG"
        kind="image"
        currentUrl={imageUrl}
        onUploaded={(att) => setImageUrl(att.url)}
        onClear={() => setImageUrl('')}
      />

      <FileUploadField
        label="Attach Document (PDF, Excel, CSV, Word, PPT)"
        accept=".pdf,.xlsx,.xls,.csv,.doc,.docx,.ppt,.pptx,.txt"
        hint="Stored persistently in your browser & included in backups"
        kind="document"
        currentFile={document}
        onUploaded={(att) => setDocument(att)}
        onClear={() => setDocument(null)}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">External Link URL (Optional)</label>
          <input
            type="text"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            placeholder="https://docs.google.com/..."
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 text-[#0F172A]"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Link Button Label</label>
          <input
            type="text"
            value={linkLabel}
            onChange={(e) => setLinkLabel(e.target.value)}
            placeholder="Open Google Sheet"
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 text-[#0F172A]"
          />
        </div>
      </div>

      {mode === 'row' && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-700">Key Metrics / Highlights</label>
            <button
              type="button"
              onClick={() => setHighlights([...highlights, { label: '', value: '' }])}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#B45309]"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Metric
            </button>
          </div>
          {highlights.map((h, i) => (
            <div key={i} className="grid grid-cols-11 gap-2 items-center">
              <input
                type="text"
                value={h.label}
                onChange={(e) =>
                  setHighlights(highlights.map((x, idx) => (idx === i ? { ...x, label: e.target.value } : x)))
                }
                placeholder="Label (e.g. Monthly Sales)"
                className="col-span-5 px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 text-[#0F172A]"
              />
              <input
                type="text"
                value={h.value}
                onChange={(e) =>
                  setHighlights(highlights.map((x, idx) => (idx === i ? { ...x, value: e.target.value } : x)))
                }
                placeholder="Value (e.g. +42% / 14% ACOS)"
                className="col-span-5 px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 text-[#0F172A]"
              />
              <button
                type="button"
                onClick={() => setHighlights(highlights.filter((_, idx) => idx !== i))}
                aria-label="Remove metric"
                className="col-span-1 flex justify-center text-red-500 hover:text-red-700"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3">
        <div className="flex items-center justify-between gap-4">
          <span className="text-xs font-semibold text-[#0F172A]">Text Size & Color</span>
          <select
            value={textSize}
            onChange={(e) => setTextSize(e.target.value as TextSizeOption)}
            className="px-2.5 py-1 text-xs rounded-lg border border-slate-300 bg-white text-[#0F172A]"
          >
            <option value="sm">Small</option>
            <option value="base">Normal</option>
            <option value="lg">Large</option>
            <option value="xl">Extra Large</option>
          </select>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <ColorField label="Heading Color" value={headingColor} onChange={setHeadingColor} />
          <ColorField label="Text Color" value={bodyColor} onChange={setBodyColor} />
        </div>
      </div>

      <CtaListEditor buttons={ctaButtons} onChange={setCtaButtons} />
    </ModalShell>
  );
};

// =========================================================================
// 3. SOCIAL LINK EDITOR MODAL
// =========================================================================
export const SocialEditorModal: React.FC<{
  initial: SocialLinkItem;
  onSave: (item: SocialLinkItem) => void;
  onClose: () => void;
}> = ({ initial, onSave, onClose }) => {
  const [draft, setDraft] = useState<SocialLinkItem>(initial);

  return (
    <ModalShell
      title="Edit Social Platform"
      subtitle="Add YouTube, LinkedIn, Instagram, Upwork, Fiverr, or any contact channel."
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onSave(draft)}
            className="px-5 py-2 text-xs font-semibold rounded-lg bg-[#D97706] text-white hover:bg-[#B45309]"
          >
            Save Social Link
          </button>
        </>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Platform Icon</label>
          <select
            value={draft.platform}
            onChange={(e) => {
              const p = e.target.value as SocialLinkItem['platform'];
              setDraft({ ...draft, platform: p, label: draft.label || p });
            }}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white text-[#0F172A]"
          >
            {['LinkedIn', 'YouTube', 'Instagram', 'Upwork', 'Fiverr', 'WhatsApp', 'Twitter', 'Email', 'Website'].map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Display Label</label>
          <input
            type="text"
            value={draft.label}
            onChange={(e) => setDraft({ ...draft, label: e.target.value })}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 text-[#0F172A]"
          />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Handle / Display Text</label>
          <input
            type="text"
            value={draft.handle}
            onChange={(e) => setDraft({ ...draft, handle: e.target.value })}
            placeholder="@dipanjanppc"
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 text-[#0F172A]"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Profile URL</label>
          <input
            type="text"
            value={draft.url}
            onChange={(e) => setDraft({ ...draft, url: e.target.value })}
            placeholder="https://..."
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 text-[#0F172A]"
          />
        </div>
      </div>
      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">Short Description</label>
        <input
          type="text"
          value={draft.description || ''}
          onChange={(e) => setDraft({ ...draft, description: e.target.value })}
          className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 text-[#0F172A]"
        />
      </div>
    </ModalShell>
  );
};

// =========================================================================
// 4. ADD NEW SECTION MODAL
// =========================================================================
export const AddSectionModal: React.FC<{
  pageId: PageId;
  onAdd: (section: PortfolioSection) => void;
  onClose: () => void;
}> = ({ pageId, onAdd, onClose }) => {
  const [template, setTemplate] = useState<'custom-grid' | 'custom-wide' | 'custom-split' | 'cta-banner'>('custom-grid');
  const [title, setTitle] = useState('New Portfolio Showcase');
  const [navLabel, setNavLabel] = useState('Custom Section');
  const [gridCols, setGridCols] = useState(4);

  const handleCreate = () => {
    const id = generateId('sec');
    if (template === 'custom-grid') {
      const cards: CardItem[] = Array.from({ length: gridCols }, (_, i) => ({
        id: generateId('card'),
        kicker: `Card 0${i + 1}`,
        title: `Item ${i + 1}`,
        description: 'Click Edit Card in Edit Mode to upload an image, attach a document, and write custom text.',
      }));
      onAdd({
        id,
        pageId,
        navLabel: navLabel.trim() || title.trim(),
        type: 'custom-grid',
        kicker: 'Custom Gallery',
        title: title.trim() || 'New Card Grid',
        subtitle: 'Add 4 to 8 cells in a row. Upload an image and customize text for every cell.',
        gridColumns: gridCols,
        cards,
        style: { bgTheme: 'white', headingSize: 'xl', bodySize: 'base' },
      });
    } else if (template === 'custom-wide') {
      onAdd({
        id,
        pageId,
        navLabel: navLabel.trim() || title.trim(),
        type: 'custom-wide',
        kicker: 'Custom Proof & Documents',
        title: title.trim() || 'New Wide Showcase',
        subtitle: 'Wide row layout for monthly screenshots, spreadsheets, PDFs, external links, and custom CTAs.',
        rows: [
          {
            id: generateId('row'),
            kicker: 'Entry 01',
            title: 'Monthly Result or Document Upload',
            description: 'Edit this row to attach your image, PDF, Excel workbook, or link button.',
            visualKey: 'proof-placeholder-growth',
            uploadedAtLabel: 'Just added',
          },
        ],
        style: { bgTheme: 'slate', headingSize: 'xl', bodySize: 'base' },
      });
    } else if (template === 'custom-split') {
      onAdd({
        id,
        pageId,
        navLabel: navLabel.trim() || title.trim(),
        type: 'custom-split',
        kicker: 'Spotlight',
        title: title.trim() || 'New Split Section',
        bodyParagraphs: [
          'Write your experience update, client story, or featured service overview here. Upload an image on either side.',
        ],
        imageSide: 'left',
        ctaButtons: [
          {
            id: generateId('cta'),
            label: 'Contact Me',
            actionType: 'page',
            target: 'contact',
            style: 'amber',
          },
        ],
        style: { bgTheme: 'white', headingSize: 'xl', bodySize: 'base' },
      });
    } else {
      onAdd({
        id,
        pageId,
        navLabel: navLabel.trim() || 'Call to Action',
        type: 'cta-banner',
        kicker: 'Next Step',
        title: title.trim() || 'Ready to Work Together?',
        subtitle: 'Link visitors directly to another page, WhatsApp, email, or your booking calendar.',
        ctaButtons: [
          {
            id: generateId('cta'),
            label: 'Contact Me',
            actionType: 'page',
            target: 'contact',
            style: 'amber',
          },
        ],
        style: { bgTheme: 'navy', headingSize: 'xl', bodySize: 'lg' },
      });
    }
    onClose();
  };

  return (
    <ModalShell
      title="Add New Section"
      subtitle={`Insert a customizable section onto the ${pageId === 'experience' ? 'Amazon Experience' : pageId === 'services' ? 'Amazon Services' : 'Contact'} page.`}
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleCreate}
            className="px-5 py-2 text-xs font-semibold rounded-lg bg-[#D97706] text-white hover:bg-[#B45309]"
          >
            Create Section
          </button>
        </>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {[
          {
            key: 'custom-grid' as const,
            icon: LayoutGrid,
            title: '4–8 Cell Card Grid',
            desc: 'Flexible card row where each cell holds an image, text, doc, and link.',
          },
          {
            key: 'custom-wide' as const,
            icon: Rows3,
            title: 'Wide Proof / Doc Rows',
            desc: 'Large rows for screenshots, PDFs, Excel files, links, and metrics.',
          },
          {
            key: 'custom-split' as const,
            icon: Columns2,
            title: 'Text + Image Split',
            desc: 'Two-column spotlight with editable photo position and CTA buttons.',
          },
          {
            key: 'cta-banner' as const,
            icon: Megaphone,
            title: 'CTA Interlink Banner',
            desc: 'High-contrast conversion section linking to any page or URL.',
          },
        ].map((opt) => {
          const Icon = opt.icon;
          const active = template === opt.key;
          return (
            <button
              key={opt.key}
              type="button"
              onClick={() => setTemplate(opt.key)}
              className={`p-4 rounded-xl border text-left transition-colors ${
                active ? 'border-[#D97706] bg-amber-50' : 'border-slate-200 hover:border-slate-300 bg-white'
              }`}
            >
              <Icon className={`w-5 h-5 mb-2 ${active ? 'text-[#D97706]' : 'text-slate-500'}`} />
              <div className="font-display font-bold text-sm text-[#0F172A]">{opt.title}</div>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">{opt.desc}</p>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Section Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 text-[#0F172A]"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Left Sidebar Jump Label</label>
          <input
            type="text"
            value={navLabel}
            onChange={(e) => setNavLabel(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 text-[#0F172A]"
          />
        </div>
      </div>

      {template === 'custom-grid' && (
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-2">
            Initial Cells Per Row: <span className="font-mono-num text-[#B45309]">{gridCols}</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {[2, 3, 4, 5, 6, 7, 8].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setGridCols(n)}
                className={`w-10 h-9 text-xs font-semibold font-mono-num rounded-lg border ${
                  gridCols === n
                    ? 'bg-[#0F172A] text-white border-[#0F172A]'
                    : 'bg-white text-slate-700 border-slate-300'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      )}
    </ModalShell>
  );
};

// =========================================================================
// 5. GLOBAL THEME, RESUME & BACKUP MODAL
// =========================================================================
export const ThemeSettingsModal: React.FC<{
  settings: PortfolioSettings;
  onSave: (next: PortfolioSettings) => void;
  onExportBackup: () => void;
  onImportBackup: (file: File) => void;
  onResetDefaults: () => void;
  onClose: () => void;
}> = ({ settings, onSave, onExportBackup, onImportBackup, onResetDefaults, onClose }) => {
  const [draft, setDraft] = useState<PortfolioSettings>(settings);

  return (
    <ModalShell
      title="Theme, Resume & Backup"
      subtitle="Customize global accent colors, font scale, update your Resume PDF, or export/restore your monthly portfolio backup."
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onSave(draft)}
            className="px-5 py-2 text-xs font-semibold rounded-lg bg-[#D97706] text-white hover:bg-[#B45309]"
          >
            Save Settings
          </button>
        </>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Header Brand Name</label>
          <input
            type="text"
            value={draft.brandName}
            onChange={(e) => setDraft({ ...draft, brandName: e.target.value })}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 text-[#0F172A]"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Global Text Scale: <span className="font-mono-num">{Math.round(draft.globalTextScale * 100)}%</span>
          </label>
          <input
            type="range"
            min={0.9}
            max={1.15}
            step={0.05}
            value={draft.globalTextScale}
            onChange={(e) => setDraft({ ...draft, globalTextScale: parseFloat(e.target.value) })}
            className="w-full mt-2 accent-[#D97706]"
          />
        </div>
      </div>

      <ColorField
        label="Primary Accent Color"
        value={draft.accentColor}
        onChange={(accentColor) => setDraft({ ...draft, accentColor: accentColor || '#D97706' })}
      />

      <FileUploadField
        label="Default Resume PDF"
        accept=".pdf,.doc,.docx"
        hint="Used by the Download My Resume button"
        kind="document"
        currentFile={draft.defaultResume}
        onUploaded={(att) => setDraft({ ...draft, defaultResume: att })}
      />

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">Owner Studio PIN (Keeps Editing Private From Viewers)</label>
        <input
          type="text"
          value={draft.ownerPin || '1234'}
          onChange={(e) => setDraft({ ...draft, ownerPin: e.target.value })}
          placeholder="e.g. 1234"
          className="w-full sm:w-48 px-3 py-2 text-sm font-mono-num rounded-lg border border-slate-300 text-[#0F172A]"
        />
        <p className="text-[11px] text-slate-500 mt-1">
          Press <kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-300 font-mono-num">Ctrl+Shift+E</kbd>, add <code className="px-1 rounded bg-slate-100">?edit=true</code> to the URL, or click the quiet lock icon in the footer to unlock Owner Studio.
        </p>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">Footer Text</label>
        <input
          type="text"
          value={draft.footerNote}
          onChange={(e) => setDraft({ ...draft, footerNote: e.target.value })}
          className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 text-[#0F172A]"
        />
      </div>

      <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
        <h4 className="text-xs font-semibold text-[#0F172A]">Monthly Portfolio Backup & Restore</h4>
        <p className="text-xs text-slate-600">
          Your edits, images, and documents save automatically in this browser. Export a backup file anytime to keep a copy or move to another device.
        </p>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={onExportBackup}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#0F172A] text-white hover:bg-slate-800"
          >
            <Download className="w-3.5 h-3.5" />
            Export Backup (.json)
          </button>
          <label className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 bg-white text-[#0F172A] hover:bg-slate-100 cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            Import Backup (.json)
            <input
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onImportBackup(file);
                e.target.value = '';
              }}
            />
          </label>
          <button
            type="button"
            onClick={onResetDefaults}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-red-200 text-red-700 bg-red-50 hover:bg-red-100"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset to Original
          </button>
        </div>
      </div>
    </ModalShell>
  );
};

// =========================================================================
// 6. PRIVATE OWNER PIN UNLOCK MODAL
// =========================================================================
export const OwnerPinModal: React.FC<{
  expectedPin: string;
  onUnlock: () => void;
  onClose: () => void;
}> = ({ expectedPin, onUnlock, onClose }) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.trim() === (expectedPin || '1234').trim()) {
      onUnlock();
    } else {
      setError('Incorrect PIN. Please try again.');
    }
  };

  return (
    <ModalShell
      title="Owner Studio Access"
      subtitle="Enter your private PIN to unlock portfolio editing, section creation, and document uploads. Regular visitors never see editing controls."
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
          <div className="w-10 h-10 rounded-lg bg-[#0B1221] text-amber-400 flex items-center justify-center shrink-0">
            <Lock className="w-5 h-5" />
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Default PIN is <strong className="font-mono-num text-[#0B1221]">1234</strong>. Change it anytime inside <strong>Theme & Backup</strong> after unlocking.
          </p>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Owner PIN</label>
          <input
            type="password"
            autoFocus
            value={pin}
            onChange={(e) => {
              setPin(e.target.value);
              setError('');
            }}
            placeholder="Enter PIN"
            className="w-full px-3.5 py-2.5 text-sm font-mono-num rounded-lg border border-slate-300 text-[#0B1221]"
          />
          {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 text-xs font-semibold rounded-lg bg-[#D97706] text-white hover:bg-[#B45309]"
          >
            Unlock Editor
          </button>
        </div>
      </form>
    </ModalShell>
  );
};
