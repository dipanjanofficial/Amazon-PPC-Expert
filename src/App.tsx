import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Download,
  Lock,
  Menu,
  Palette,
  Plus,
  X,
} from 'lucide-react';
import { DEFAULT_PORTFOLIO_DATA } from './data/defaultPortfolio';
import {
  AttachmentFile,
  BrandItem,
  CardItem,
  PageId,
  PortfolioData,
  PortfolioSection,
  PortfolioSettings,
  ProductItem,
  ProofRow,
  SocialLinkItem,
} from './types/portfolio';
import {
  clearPortfolioDB,
  exportPortfolioJson,
  generateId,
  loadPortfolioFromDB,
  savePortfolioToDB,
  triggerDownload,
} from './utils/storage';
import { DocumentViewerModal } from './components/DocumentViewerModal';
import {
  AddSectionModal,
  ItemEditorModal,
  OwnerPinModal,
  SectionEditorModal,
  SocialEditorModal,
  ThemeSettingsModal,
} from './components/EditorModals';
import { SectionRenderer } from './components/SectionRenderer';

const PAGES: { id: PageId; label: string }[] = [
  { id: 'experience', label: 'Amazon Experience' },
  { id: 'services', label: 'Amazon Services' },
  { id: 'contact', label: 'Contact' },
];

export default function App() {
  const [data, setData] = useState<PortfolioData>(DEFAULT_PORTFOLIO_DATA);
  const [hydrated, setHydrated] = useState(false);
  const [activePage, setActivePage] = useState<PageId>('experience');
  const [activeSectionId, setActiveSectionId] = useState<string>('exp_about');
  const [isEditMode, setIsEditMode] = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);

  // Modals
  const [viewer, setViewer] = useState<{ file: AttachmentFile; title?: string } | null>(null);
  const [editingSection, setEditingSection] = useState<PortfolioSection | null>(null);
  const [editingItem, setEditingItem] = useState<{
    sectionId: string;
    mode: 'row' | 'card';
    item: ProofRow | CardItem;
  } | null>(null);
  const [editingSocial, setEditingSocial] = useState<{
    sectionId: string;
    item: SocialLinkItem;
    isNew: boolean;
  } | null>(null);
  const [showAddSection, setShowAddSection] = useState(false);
  const [showThemeModal, setShowThemeModal] = useState(false);

  const notify = (msg: string) => {
    setToast(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2800);
  };

  // Load persisted portfolio from IndexedDB
  useEffect(() => {
    let active = true;
    loadPortfolioFromDB().then((saved) => {
      if (active && saved) {
        setData(saved);
      }
      if (active) setHydrated(true);
    });
    return () => {
      active = false;
    };
  }, []);

  // Private Owner Studio access via Ctrl+Shift+E or ?edit=true
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('edit') === 'true') {
      setShowPinModal(true);
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'e') {
        e.preventDefault();
        if (isEditMode) {
          setIsEditMode(false);
          notify('Owner Studio locked — back to public view.');
        } else {
          setShowPinModal(true);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isEditMode]);

  // Save updates automatically to IndexedDB
  useEffect(() => {
    if (!hydrated) return;
    savePortfolioToDB(data);
  }, [data, hydrated]);

  // Apply global CSS accent color and text scale
  useEffect(() => {
    document.documentElement.style.setProperty('--portfolio-accent', data.settings.accentColor || '#F59E0B');
    document.documentElement.style.fontSize = `${Math.round((data.settings.globalTextScale || 1) * 16)}px`;
  }, [data.settings.accentColor, data.settings.globalTextScale]);

  const pageSections = useMemo(
    () => data.sections.filter((s) => s.pageId === activePage),
    [data.sections, activePage]
  );

  const sectionBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  // Deterministic scroll-position spy so NO section is ever skipped scrolling up or down
  useEffect(() => {
    if (pageSections.length === 0) return;

    let rafId = 0;
    const computeActive = () => {
      rafId = 0;
      const scrollY = window.scrollY;
      const viewportH = window.innerHeight;
      const docH = document.documentElement.scrollHeight;

      // At very bottom of page -> highlight last section
      if (scrollY + viewportH >= docH - 60) {
        const lastId = pageSections[pageSections.length - 1].id;
        setActiveSectionId((prev) => (prev === lastId ? prev : lastId));
        return;
      }

      // Anchor line slightly below the sticky header + section-jump strip (~155px)
      const anchorY = 175;
      let currentId = pageSections[0].id;
      for (const sec of pageSections) {
        const el = document.getElementById(sec.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= anchorY) {
          currentId = sec.id;
        } else {
          break;
        }
      }
      setActiveSectionId((prev) => (prev === currentId ? prev : currentId));
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(computeActive);
      }
    };

    computeActive();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [pageSections]);

  const sectionStripRef = useRef<HTMLDivElement | null>(null);

  // Keep active section pill scrolled cleanly into view horizontally ONLY (never tugs vertical scroll)
  useEffect(() => {
    const strip = sectionStripRef.current;
    const btn = sectionBtnRefs.current[activeSectionId];
    if (strip && btn) {
      const targetLeft = btn.offsetLeft - strip.clientWidth / 2 + btn.offsetWidth / 2;
      strip.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
    }
  }, [activeSectionId]);

  const handleNavigatePage = (page: PageId) => {
    setActivePage(page);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToSection = (sectionId: string) => {
    setActiveSectionId(sectionId);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // =========================================================================
  // MUTATION HELPERS (OWNER STUDIO ONLY)
  // =========================================================================
  const updatePortfolio = (updater: (prev: PortfolioData) => PortfolioData) => {
    setData((prev) => ({ ...updater(prev), updatedAt: new Date().toISOString() }));
  };

  const handleSaveSection = (updated: PortfolioSection) => {
    updatePortfolio((prev) => ({
      ...prev,
      sections: prev.sections.map((s) => (s.id === updated.id ? updated : s)),
    }));
    setEditingSection(null);
    notify('Section updated and saved.');
  };

  const handleDuplicateSection = (id: string) => {
    updatePortfolio((prev) => {
      const idx = prev.sections.findIndex((s) => s.id === id);
      if (idx === -1) return prev;
      const original = prev.sections[idx];
      const copy: PortfolioSection = JSON.parse(JSON.stringify(original));
      copy.id = generateId('sec');
      copy.navLabel = `${original.navLabel} (Copy)`;
      copy.title = `${original.title} (Copy)`;
      if (copy.rows) copy.rows = copy.rows.map((r) => ({ ...r, id: generateId('row') }));
      if (copy.cards) copy.cards = copy.cards.map((c) => ({ ...c, id: generateId('card') }));
      const next = [...prev.sections];
      next.splice(idx + 1, 0, copy);
      return { ...prev, sections: next };
    });
    notify('Section duplicated.');
  };

  const handleMoveSection = (id: string, dir: 'up' | 'down') => {
    updatePortfolio((prev) => {
      const pageSecs = prev.sections.filter((s) => s.pageId === activePage);
      const otherSecs = prev.sections.filter((s) => s.pageId !== activePage);
      const idx = pageSecs.findIndex((s) => s.id === id);
      if (idx === -1) return prev;
      const swap = dir === 'up' ? idx - 1 : idx + 1;
      if (swap < 0 || swap >= pageSecs.length) return prev;
      const reordered = [...pageSecs];
      [reordered[idx], reordered[swap]] = [reordered[swap], reordered[idx]];
      return { ...prev, sections: [...otherSecs, ...reordered] };
    });
  };

  const handleDeleteSection = (id: string) => {
    if (pageSections.length <= 1) {
      notify('Each page needs at least one section.');
      return;
    }
    updatePortfolio((prev) => ({
      ...prev,
      sections: prev.sections.filter((s) => s.id !== id),
    }));
    notify('Section removed.');
  };

  const handleAddSection = (sec: PortfolioSection) => {
    updatePortfolio((prev) => ({ ...prev, sections: [...prev.sections, sec] }));
    notify(`Added “${sec.title}” section.`);
    setTimeout(() => scrollToSection(sec.id), 140);
  };

  const handleAddRow = (sectionId: string) => {
    const newRow: ProofRow = {
      id: generateId('row'),
      kicker: 'New Monthly Entry',
      title: 'New Proof / Document Row',
      description: 'Upload your screenshot, PDF, Excel sheet, external link, and key metrics.',
      visualKey: 'proof-placeholder-growth',
      uploadedAtLabel: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
    };
    updatePortfolio((prev) => ({
      ...prev,
      sections: prev.sections.map((s) =>
        s.id === sectionId ? { ...s, rows: [...(s.rows || []), newRow] } : s
      ),
    }));
    setEditingItem({ sectionId, mode: 'row', item: newRow });
  };

  const handleDuplicateRow = (sectionId: string, rowId: string) => {
    updatePortfolio((prev) => ({
      ...prev,
      sections: prev.sections.map((s) => {
        if (s.id !== sectionId || !s.rows) return s;
        const idx = s.rows.findIndex((r) => r.id === rowId);
        if (idx === -1) return s;
        const copy: ProofRow = {
          ...JSON.parse(JSON.stringify(s.rows[idx])),
          id: generateId('row'),
          title: `${s.rows[idx].title} (Copy)`,
        };
        const next = [...s.rows];
        next.splice(idx + 1, 0, copy);
        return { ...s, rows: next };
      }),
    }));
    notify('Row duplicated.');
  };

  const handleDeleteRow = (sectionId: string, rowId: string) => {
    updatePortfolio((prev) => ({
      ...prev,
      sections: prev.sections.map((s) =>
        s.id === sectionId ? { ...s, rows: (s.rows || []).filter((r) => r.id !== rowId) } : s
      ),
    }));
    notify('Row deleted.');
  };

  const handleMoveRow = (sectionId: string, rowId: string, dir: 'up' | 'down') => {
    updatePortfolio((prev) => ({
      ...prev,
      sections: prev.sections.map((s) => {
        if (s.id !== sectionId || !s.rows) return s;
        const idx = s.rows.findIndex((r) => r.id === rowId);
        const swap = dir === 'up' ? idx - 1 : idx + 1;
        if (idx === -1 || swap < 0 || swap >= s.rows.length) return s;
        const next = [...s.rows];
        [next[idx], next[swap]] = [next[swap], next[idx]];
        return { ...s, rows: next };
      }),
    }));
  };

  const handleAddCard = (sectionId: string) => {
    const newCard: CardItem = {
      id: generateId('card'),
      kicker: 'New Cell',
      title: 'Card Title',
      description: 'Upload an image and write custom text for this card cell.',
    };
    updatePortfolio((prev) => ({
      ...prev,
      sections: prev.sections.map((s) =>
        s.id === sectionId ? { ...s, cards: [...(s.cards || []), newCard] } : s
      ),
    }));
    setEditingItem({ sectionId, mode: 'card', item: newCard });
  };

  const handleDuplicateCard = (sectionId: string, cardId: string) => {
    updatePortfolio((prev) => ({
      ...prev,
      sections: prev.sections.map((s) => {
        if (s.id !== sectionId || !s.cards) return s;
        const idx = s.cards.findIndex((c) => c.id === cardId);
        if (idx === -1) return s;
        const copy: CardItem = {
          ...JSON.parse(JSON.stringify(s.cards[idx])),
          id: generateId('card'),
          title: `${s.cards[idx].title} (Copy)`,
        };
        const next = [...s.cards];
        next.splice(idx + 1, 0, copy);
        return { ...s, cards: next };
      }),
    }));
    notify('Card cell duplicated.');
  };

  const handleDeleteCard = (sectionId: string, cardId: string) => {
    updatePortfolio((prev) => ({
      ...prev,
      sections: prev.sections.map((s) =>
        s.id === sectionId ? { ...s, cards: (s.cards || []).filter((c) => c.id !== cardId) } : s
      ),
    }));
    notify('Card cell removed.');
  };

  const handleSaveItem = (updated: ProofRow | CardItem) => {
    if (!editingItem) return;
    const { sectionId, mode } = editingItem;
    updatePortfolio((prev) => ({
      ...prev,
      sections: prev.sections.map((s) => {
        if (s.id !== sectionId) return s;
        if (mode === 'row') {
          return {
            ...s,
            rows: (s.rows || []).map((r) => (r.id === updated.id ? (updated as ProofRow) : r)),
          };
        }
        return {
          ...s,
          cards: (s.cards || []).map((c) => (c.id === updated.id ? (updated as CardItem) : c)),
        };
      }),
    }));
    setEditingItem(null);
    notify('Changes saved.');
  };

  const handleUpdateBrands = (sectionId: string, brands: BrandItem[]) => {
    updatePortfolio((prev) => ({
      ...prev,
      sections: prev.sections.map((s) => (s.id === sectionId ? { ...s, brands } : s)),
    }));
  };

  const handleUpdateProducts = (sectionId: string, products: ProductItem[]) => {
    updatePortfolio((prev) => ({
      ...prev,
      sections: prev.sections.map((s) => (s.id === sectionId ? { ...s, products } : s)),
    }));
  };

  const handleSaveSocial = (item: SocialLinkItem) => {
    if (!editingSocial) return;
    updatePortfolio((prev) => ({
      ...prev,
      sections: prev.sections.map((s) => {
        if (s.id !== editingSocial.sectionId) return s;
        const current = s.socialLinks || [];
        return {
          ...s,
          socialLinks: editingSocial.isNew
            ? [...current, item]
            : current.map((x) => (x.id === item.id ? item : x)),
        };
      }),
    }));
    setEditingSocial(null);
    notify('Social link saved.');
  };

  const handleDeleteSocial = (sectionId: string, id: string) => {
    updatePortfolio((prev) => ({
      ...prev,
      sections: prev.sections.map((s) =>
        s.id === sectionId ? { ...s, socialLinks: (s.socialLinks || []).filter((x) => x.id !== id) } : s
      ),
    }));
    notify('Social link removed.');
  };

  const handleSaveSettings = (nextSettings: PortfolioSettings) => {
    updatePortfolio((prev) => ({
      ...prev,
      settings: nextSettings,
      sections: prev.sections.map((s) =>
        s.type === 'hero-about' ? { ...s, document: nextSettings.defaultResume } : s
      ),
    }));
    setShowThemeModal(false);
    notify('Portfolio settings saved.');
  };

  const handleImportBackup = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as PortfolioData;
      if (!parsed || !Array.isArray(parsed.sections) || !parsed.settings) {
        notify('Invalid backup file format.');
        return;
      }
      setData(parsed);
      setShowThemeModal(false);
      notify('Portfolio backup restored successfully.');
    } catch {
      notify('Could not read backup JSON file.');
    }
  };

  const handleResetDefaults = async () => {
    await clearPortfolioDB();
    setData(DEFAULT_PORTFOLIO_DATA);
    setShowThemeModal(false);
    notify('Portfolio reset to original content.');
  };

  const handleResumeDownload = async () => {
    const resume = data.settings.defaultResume;
    const ok = await triggerDownload(resume.url, resume.name, 'application/pdf');
    if (ok) {
      notify(`Downloaded ${resume.name}`);
    } else {
      setViewer({ file: resume, title: 'Dipanjan Das — Resume PDF' });
      notify('Opened Resume PDF preview.');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0B1221] text-[#0B1221]">
      {/* =====================================================================
          TOP BAR CONTRACT (Dark Executive Glass): Brand | Nav Links | 1 CTA
          ===================================================================== */}
      <header className="sticky top-0 z-40 bg-[#0B1221]/92 backdrop-blur-md border-b border-white/10">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Custom Brand Logo Wordmark */}
          <button
            type="button"
            onClick={() => handleNavigatePage('experience')}
            className="group inline-flex items-center gap-2.5 sm:gap-3 whitespace-nowrap shrink-0 text-left focus-visible:rounded-xl"
            aria-label={data.settings.brandName}
          >
            <span className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-[#FBBF24] via-[#F59E0B] to-[#EA580C] shadow-lg shadow-amber-500/25 flex items-center justify-center shrink-0 ring-1 ring-white/25 transition-transform group-hover:scale-105">
              <svg viewBox="0 0 28 28" className="w-5 h-5 sm:w-6 sm:h-6" fill="none" aria-hidden="true">
                <rect x="4" y="16" width="4.2" height="7" rx="1.2" fill="#0B1221" fillOpacity="0.88" />
                <rect x="10.4" y="11.5" width="4.2" height="11.5" rx="1.2" fill="#0B1221" fillOpacity="0.95" />
                <rect x="16.8" y="6.5" width="4.2" height="16.5" rx="1.2" fill="#0B1221" />
                <path
                  d="M4.5 12.2L11.5 7.8L16 10.2L23 4.8M23 4.8H18.8M23 4.8V9"
                  stroke="#FFFFFF"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <span className="font-display font-bold text-lg sm:text-[1.3rem] tracking-tight flex items-center gap-1.5 leading-none">
              {data.settings.brandName.toLowerCase() === 'amazon ppc expert' ? (
                <>
                  <span className="text-white">Amazon</span>
                  <span className="bg-gradient-to-r from-[#FCD34D] via-[#FBBF24] to-[#F59E0B] bg-clip-text text-transparent">
                    PPC
                  </span>
                  <span className="text-white">Expert</span>
                </>
              ) : (
                <span className="text-white">{data.settings.brandName}</span>
              )}
            </span>
          </button>

          {/* Zone 2: Clean single-line page navigation */}
          <nav className="hidden md:flex items-center gap-8" aria-label="Primary pages">
            {PAGES.map((p) => {
              const active = activePage === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleNavigatePage(p.id)}
                  className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active ? 'text-white font-semibold' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {p.label}
                  {active && (
                    <span
                      className="absolute left-0 right-0 -bottom-[1.2rem] h-0.5 rounded-full"
                      style={{ backgroundColor: data.settings.accentColor || '#F59E0B' }}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleNavigatePage('contact')}
              className="hidden sm:inline-flex items-center px-4 py-2 text-xs font-bold rounded-lg bg-[#F59E0B] text-[#0B1221] hover:bg-[#FBBF24] transition-colors whitespace-nowrap shrink-0 shadow-md shadow-amber-500/20"
            >
              Hire For Amazon PPC
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="md:hidden p-2 rounded-lg text-slate-200 hover:bg-white/10"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* High-Contrast Section Jump Bar (Always visible, crisp numbers & names) */}
        <div className="border-t border-white/12 bg-[#0F172A]">
          <div
            ref={sectionStripRef}
            className="max-w-[1440px] mx-auto px-4 sm:px-8 py-2.5 flex items-center gap-2 overflow-x-auto clean-scroll-dark"
          >
            {pageSections.map((sec, idx) => {
              const active = activeSectionId === sec.id;
              return (
                <button
                  key={sec.id}
                  ref={(el) => {
                    sectionBtnRefs.current[sec.id] = el;
                  }}
                  type="button"
                  onClick={() => scrollToSection(sec.id)}
                  className={`px-3 py-1.5 rounded-lg text-[13px] transition-all whitespace-nowrap shrink-0 flex items-center gap-2 border ${
                    active
                      ? 'bg-[#F59E0B] text-[#0B1221] font-bold border-[#F59E0B] shadow-md shadow-amber-500/25'
                      : 'bg-white/6 text-white/90 font-medium border-white/12 hover:bg-white/14 hover:border-white/25 hover:text-white'
                  }`}
                >
                  <span
                    className={`font-mono-num text-[11px] font-bold px-1.5 py-0.5 rounded ${
                      active
                        ? 'bg-[#0B1221] text-amber-300'
                        : 'bg-white/12 text-amber-300'
                    }`}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span>{sec.navLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-white/10 bg-[#0B1221] px-4 py-3 space-y-1">
            {PAGES.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => handleNavigatePage(p.id)}
                className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
                  activePage === p.id ? 'bg-white/12 text-amber-300 font-semibold' : 'text-slate-200'
                }`}
              >
                {p.label}
              </button>
            ))}
            <div className="pt-2 mt-2 border-t border-white/10 flex flex-wrap gap-1.5">
              {pageSections.map((sec, idx) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setTimeout(() => scrollToSection(sec.id), 60);
                  }}
                  className="px-2.5 py-1 text-xs rounded bg-white/8 text-slate-200"
                >
                  {String(idx + 1).padStart(2, '0')}. {sec.navLabel}
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* =====================================================================
          FULL-BLEED COLOR-BLOCKED SECTIONS STREAM
          ===================================================================== */}
      <main className="flex-1 w-full">
        {pageSections.map((section, idx) => (
          <SectionRenderer
            key={section.id}
            section={section}
            index={idx}
            total={pageSections.length}
            isEditMode={isEditMode}
            defaultResume={data.settings.defaultResume}
            onNavigatePage={handleNavigatePage}
            onOpenViewer={(file, title) => setViewer({ file, title })}
            onNotify={notify}
            onEditSection={(sec) => setEditingSection(sec)}
            onDuplicateSection={handleDuplicateSection}
            onMoveSection={handleMoveSection}
            onDeleteSection={handleDeleteSection}
            onAddRow={handleAddRow}
            onEditRow={(sectionId, row) => setEditingItem({ sectionId, mode: 'row', item: row })}
            onDuplicateRow={handleDuplicateRow}
            onDeleteRow={handleDeleteRow}
            onMoveRow={handleMoveRow}
            onAddCard={handleAddCard}
            onEditCard={(sectionId, card) => setEditingItem({ sectionId, mode: 'card', item: card })}
            onDuplicateCard={handleDuplicateCard}
            onDeleteCard={handleDeleteCard}
            onUpdateBrands={handleUpdateBrands}
            onUpdateProducts={handleUpdateProducts}
            onAddSocial={(sectionId) =>
              setEditingSocial({
                sectionId,
                isNew: true,
                item: {
                  id: generateId('soc'),
                  platform: 'Upwork',
                  label: 'Upwork',
                  handle: 'Add profile handle',
                  url: 'https://www.upwork.com/',
                  description: 'Hire me directly for long-term Amazon PPC management.',
                },
              })
            }
            onEditSocial={(sectionId, item) =>
              setEditingSocial({ sectionId, item, isNew: false })
            }
            onDeleteSocial={handleDeleteSocial}
          />
        ))}

        {/* OWNER ONLY: Add Section Button at Bottom */}
        {isEditMode && (
          <div className="bg-slate-900 py-8 px-5 sm:px-8 border-t border-white/10">
            <div className="max-w-[1320px] mx-auto">
              <button
                type="button"
                onClick={() => setShowAddSection(true)}
                className="w-full py-6 rounded-2xl border-2 border-dashed border-amber-400/60 text-amber-300 hover:bg-amber-500/10 transition-colors flex items-center justify-center gap-2 text-sm font-bold"
              >
                <Plus className="w-4 h-4" />
                Add New Section to {PAGES.find((p) => p.id === activePage)?.label}
              </button>
            </div>
          </div>
        )}
      </main>

      {/* =====================================================================
          EXECUTIVE FOOTER (High-contrast text, Download Resume CTA, no lock icon)
          ===================================================================== */}
      <footer className="bg-[#070C17] border-t border-white/15 text-white">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#FBBF24] via-[#F59E0B] to-[#EA580C] shadow-md shadow-amber-500/20 flex items-center justify-center shrink-0 ring-1 ring-white/20">
                <svg viewBox="0 0 28 28" className="w-5 h-5" fill="none" aria-hidden="true">
                  <rect x="4" y="16" width="4.2" height="7" rx="1.2" fill="#0B1221" fillOpacity="0.88" />
                  <rect x="10.4" y="11.5" width="4.2" height="11.5" rx="1.2" fill="#0B1221" fillOpacity="0.95" />
                  <rect x="16.8" y="6.5" width="4.2" height="16.5" rx="1.2" fill="#0B1221" />
                  <path
                    d="M4.5 12.2L11.5 7.8L16 10.2L23 4.8M23 4.8H18.8M23 4.8V9"
                    stroke="#FFFFFF"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span className="font-display font-bold text-xl tracking-tight flex items-center gap-1.5">
                {data.settings.brandName.toLowerCase() === 'amazon ppc expert' ? (
                  <>
                    <span className="text-white">Amazon</span>
                    <span className="bg-gradient-to-r from-[#FCD34D] via-[#FBBF24] to-[#F59E0B] bg-clip-text text-transparent">
                      PPC
                    </span>
                    <span className="text-white">Expert</span>
                  </>
                ) : (
                  <span className="text-white">{data.settings.brandName}</span>
                )}
              </span>
            </div>
            <p className="text-sm text-slate-200 mt-2">{data.settings.footerNote}</p>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            {PAGES.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => handleNavigatePage(p.id)}
                className="text-sm font-semibold text-white hover:text-amber-300 transition-colors whitespace-nowrap"
              >
                {p.label}
              </button>
            ))}
            <button
              type="button"
              onClick={handleResumeDownload}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold rounded-xl bg-[#F59E0B] text-[#0B1221] hover:bg-[#FBBF24] shadow-lg shadow-amber-500/20 transition-all hover:-translate-y-0.5 whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              Download My Resume
            </button>
          </div>
        </div>
      </footer>

      {/* =====================================================================
          FLOATING OWNER STUDIO TOOLBAR (ONLY VISIBLE AFTER PIN UNLOCK)
          ===================================================================== */}
      {isEditMode && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-3 py-2 rounded-2xl bg-[#0B1221]/95 backdrop-blur-md border border-amber-400/50 shadow-2xl flex items-center gap-2 text-white max-w-[95vw] overflow-x-auto">
          <span className="text-[11px] font-mono-num text-amber-300 font-bold px-2 whitespace-nowrap">
            OWNER MODE
          </span>
          <button
            type="button"
            onClick={() => setShowAddSection(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-amber-500 text-[#0B1221] hover:bg-amber-400 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Section
          </button>
          <button
            type="button"
            onClick={() => setShowThemeModal(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-white/10 hover:bg-white/20 whitespace-nowrap"
          >
            <Palette className="w-3.5 h-3.5 text-amber-300" />
            Theme & Backup
          </button>
          <button
            type="button"
            onClick={() => {
              setIsEditMode(false);
              notify('Owner Studio locked — viewers see clean portfolio.');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-white/20 hover:bg-white/10 whitespace-nowrap"
          >
            <Lock className="w-3.5 h-3.5" />
            Exit & Lock
          </button>
        </div>
      )}

      {/* =====================================================================
          MODALS & TOAST
          ===================================================================== */}
      <DocumentViewerModal
        file={viewer?.file || null}
        title={viewer?.title}
        onClose={() => setViewer(null)}
      />

      {showPinModal && (
        <OwnerPinModal
          expectedPin={data.settings.ownerPin || '1234'}
          onUnlock={() => {
            setShowPinModal(false);
            setIsEditMode(true);
            notify('Owner Studio unlocked! You can now edit & add sections.');
          }}
          onClose={() => setShowPinModal(false)}
        />
      )}

      {editingSection && (
        <SectionEditorModal
          section={editingSection}
          onSave={handleSaveSection}
          onClose={() => setEditingSection(null)}
        />
      )}

      {editingItem && (
        <ItemEditorModal
          mode={editingItem.mode}
          initial={editingItem.item}
          onSave={handleSaveItem}
          onClose={() => setEditingItem(null)}
        />
      )}

      {editingSocial && (
        <SocialEditorModal
          initial={editingSocial.item}
          onSave={handleSaveSocial}
          onClose={() => setEditingSocial(null)}
        />
      )}

      {showAddSection && (
        <AddSectionModal
          pageId={activePage}
          onAdd={handleAddSection}
          onClose={() => setShowAddSection(false)}
        />
      )}

      {showThemeModal && (
        <ThemeSettingsModal
          settings={data.settings}
          onSave={handleSaveSettings}
          onExportBackup={() => {
            exportPortfolioJson(data);
            notify('Portfolio backup JSON downloaded.');
          }}
          onImportBackup={handleImportBackup}
          onResetDefaults={handleResetDefaults}
          onClose={() => setShowThemeModal(false)}
        />
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl bg-[#0B1221] text-white border border-white/15 text-xs font-semibold shadow-2xl inline-flex items-center gap-2"
        >
          <Check className="w-4 h-4 text-amber-400" />
          {toast}
        </div>
      )}
    </div>
  );
}
