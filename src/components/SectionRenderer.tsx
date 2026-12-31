import React from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Boxes,
  CalendarCheck,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  FilePlus2,
  FileSearch,
  FileText,
  Plus,
  Rocket,
  Sliders,
  Sparkles,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import {
  AttachmentFile,
  BackgroundTheme,
  BrandItem,
  CardItem,
  CtaButton,
  HeadingSizeOption,
  PageId,
  PortfolioSection,
  ProductItem,
  ProofRow,
  SocialLinkItem,
  TextSizeOption,
} from '../types/portfolio';
import { formatBytes, sanitizeHref, triggerDownload } from '../utils/storage';
import { BrandsBlock, ProductsBlock } from './BrandsProductsSection';
import { ContactDetailsBlock, SocialLinksBlock } from './ContactSection';
import { SafeImage, VisualBanner } from './MediaVisuals';

interface SectionRendererProps {
  section: PortfolioSection;
  index: number;
  total: number;
  isEditMode: boolean;
  defaultResume: AttachmentFile;
  onNavigatePage: (page: PageId) => void;
  onOpenViewer: (file: AttachmentFile, title?: string) => void;
  onNotify: (msg: string) => void;
  onEditSection: (sec: PortfolioSection) => void;
  onDuplicateSection: (id: string) => void;
  onMoveSection: (id: string, dir: 'up' | 'down') => void;
  onDeleteSection: (id: string) => void;
  onAddRow: (sectionId: string) => void;
  onEditRow: (sectionId: string, row: ProofRow) => void;
  onDuplicateRow: (sectionId: string, rowId: string) => void;
  onDeleteRow: (sectionId: string, rowId: string) => void;
  onMoveRow: (sectionId: string, rowId: string, dir: 'up' | 'down') => void;
  onAddCard: (sectionId: string) => void;
  onEditCard: (sectionId: string, card: CardItem) => void;
  onDuplicateCard: (sectionId: string, cardId: string) => void;
  onDeleteCard: (sectionId: string, cardId: string) => void;
  onUpdateBrands: (sectionId: string, brands: BrandItem[]) => void;
  onUpdateProducts: (sectionId: string, products: ProductItem[]) => void;
  onAddSocial: (sectionId: string) => void;
  onEditSocial: (sectionId: string, item: SocialLinkItem) => void;
  onDeleteSocial: (sectionId: string, id: string) => void;
}

const DARK_THEMES = new Set<BackgroundTheme>(['navy', 'cobalt', 'emerald', 'indigo', 'sunset']);

const BG_CLASSES: Record<BackgroundTheme, string> = {
  white: 'bg-white text-[#0B1221]',
  slate: 'bg-[#F1F5F9] text-[#0B1221] bg-dot-subtle',
  sky: 'bg-gradient-to-b from-[#EFF6FF] via-[#F8FAFC] to-[#EFF6FF] text-[#0B1221]',
  'amber-light': 'bg-gradient-to-b from-[#FFFBEB] via-[#FFFFFF] to-[#FEF3C7]/45 text-[#0B1221]',
  sand: 'bg-[#F7F3EC] text-[#0B1221]',
  navy: 'bg-[#0B1221] text-white bg-tech-grid',
  cobalt: 'bg-gradient-to-br from-[#0B1221] via-[#172554] to-[#1E3A8A] text-white bg-tech-grid',
  emerald: 'bg-gradient-to-br from-[#042F2E] via-[#0B1221] to-[#064E3B] text-white bg-tech-grid',
  indigo: 'bg-gradient-to-br from-[#0F172A] via-[#1E1B4B] to-[#1E3A8A] text-white bg-tech-grid',
  sunset: 'bg-gradient-to-r from-[#1E40AF] via-[#2563EB] to-[#0F766E] text-white',
};

const SKILL_ACCENTS = [
  'border-t-blue-600 text-blue-700',
  'border-t-amber-500 text-amber-700',
  'border-t-emerald-600 text-emerald-700',
  'border-t-indigo-600 text-indigo-700',
  'border-t-sky-600 text-sky-700',
  'border-t-orange-600 text-orange-700',
  'border-t-teal-600 text-teal-700',
  'border-t-rose-600 text-rose-700',
];

const AD_TYPE_ACCENTS = [
  'from-amber-500 to-orange-500',
  'from-blue-600 to-indigo-600',
  'from-emerald-500 to-teal-600',
];

const ACCOUNT_TASKS = [
  {
    num: '01',
    title: 'Inventory Status',
    description:
      'I check Inventory Status every Week to Check - Out of Stock ASINs, Low Stock ASINs, Inactive ASIN or any Search Suppressed ASIN in Inventory and update in Google Sheet.',
    borderCls: 'border-t-blue-600',
    badgeCls: 'bg-blue-600 text-white',
    iconCls: 'text-blue-700 bg-blue-50',
    Icon: Boxes,
  },
  {
    num: '02',
    title: 'Product Rank',
    description:
      'I check Best Seller Rank of Top selling Products where the BSR Rank is improving or Not and update in a Google Sheet.',
    borderCls: 'border-t-amber-500',
    badgeCls: 'bg-amber-500 text-[#0B1221]',
    iconCls: 'text-amber-700 bg-amber-50',
    Icon: TrendingUp,
  },
  {
    num: '03',
    title: 'Daily Performance',
    description:
      "I check Account's Daily Spend, ACOS, TACOS. Target TACOS under control or not. Target Spend Aligned or not. If they are not aligned with our target Goal, I take necessary Action according to the Current status.",
    borderCls: 'border-t-emerald-600',
    badgeCls: 'bg-emerald-600 text-white',
    iconCls: 'text-emerald-700 bg-emerald-50',
    Icon: Activity,
  },
  {
    num: '04',
    title: 'Campaign Optimization',
    description:
      "I optimize Amazon Ads Campaigns every week according to the Client's given Target Spend, ACOS, Sales and TACOS to increase sales and achieve client's given target.",
    borderCls: 'border-t-indigo-600',
    badgeCls: 'bg-indigo-600 text-white',
    iconCls: 'text-indigo-700 bg-indigo-50',
    Icon: Sliders,
  },
  {
    num: '05',
    title: 'Sales Event Preparation',
    description:
      'For any Upcoming Sales Event, I suggest Client for Target Spend, Sales, ACOS and TACOS. Also suggest client to Inventory Plan, Deal and Coupon.',
    borderCls: 'border-t-sky-600',
    badgeCls: 'bg-sky-600 text-white',
    iconCls: 'text-sky-700 bg-sky-50',
    Icon: CalendarCheck,
  },
  {
    num: '06',
    title: 'Product Page Status',
    description:
      'I check Product page for any issue like - Price increase, Review Demerge, Negative Review, Browse Node Change, Images, A+ content, Brand Story and Delivery Time issue.',
    borderCls: 'border-t-orange-500',
    badgeCls: 'bg-orange-500 text-white',
    iconCls: 'text-orange-700 bg-orange-50',
    Icon: FileSearch,
  },
  {
    num: '07',
    title: 'Sales Drop Analysis',
    description:
      'If Sales dropped for any account, I follow a complete SOP to analysis overall account to find the problem and take action according to that.',
    borderCls: 'border-t-rose-600',
    badgeCls: 'bg-rose-600 text-white',
    iconCls: 'text-rose-700 bg-rose-50',
    Icon: AlertTriangle,
  },
  {
    num: '08',
    title: 'New in Amazon',
    description:
      'If any New Technology or New Strategy come in Amazon, I test these New things in Amazon to deliver better performance.',
    borderCls: 'border-t-teal-600',
    badgeCls: 'bg-teal-600 text-white',
    iconCls: 'text-teal-700 bg-teal-50',
    Icon: Sparkles,
  },
  {
    num: '09',
    title: 'Campaign Creation',
    description:
      'I prepare New Campaign for Newly Launched Products and Existing Top Selling Products to Scale Campaigns and increase sales while maintaining ACOS and TACOS.',
    borderCls: 'border-t-violet-600',
    badgeCls: 'bg-violet-600 text-white',
    iconCls: 'text-violet-700 bg-violet-50',
    Icon: Rocket,
  },
  {
    num: '10',
    title: 'Listing Creation',
    description:
      'If there is a Requirement to create New Listing, so I prepare for new Listing Creation sheet by following Amazon SEO and I create New Listing.',
    borderCls: 'border-t-cyan-600',
    badgeCls: 'bg-cyan-600 text-white',
    iconCls: 'text-cyan-700 bg-cyan-50',
    Icon: FilePlus2,
  },
];

const HEADING_CLASSES: Record<HeadingSizeOption, string> = {
  md: 'text-xl sm:text-2xl',
  lg: 'text-2xl sm:text-3xl',
  xl: 'text-3xl sm:text-4xl lg:text-[2.5rem]',
  '2xl': 'text-3xl sm:text-5xl lg:text-[3rem]',
  '3xl': 'text-4xl sm:text-5xl lg:text-[3.5rem]',
};

const BODY_CLASSES: Record<TextSizeOption, string> = {
  sm: 'text-sm leading-relaxed',
  base: 'text-[15px] sm:text-base leading-relaxed',
  lg: 'text-base sm:text-lg leading-relaxed',
  xl: 'text-lg sm:text-xl leading-relaxed',
  '2xl': 'text-xl sm:text-2xl leading-snug',
  '3xl': 'text-2xl sm:text-3xl leading-snug',
};

const GRID_COL_CLASSES: Record<number, string> = {
  2: 'grid-cols-1 md:grid-cols-2',
  3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
  5: 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5',
  6: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6',
  7: 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7',
  8: 'grid-cols-2 sm:grid-cols-4 lg:grid-cols-8',
};

export const SectionRenderer: React.FC<SectionRendererProps> = ({
  section,
  index,
  total,
  isEditMode,
  defaultResume,
  onNavigatePage,
  onOpenViewer,
  onNotify,
  onEditSection,
  onDuplicateSection,
  onMoveSection,
  onDeleteSection,
  onAddRow,
  onEditRow,
  onDuplicateRow,
  onDeleteRow,
  onMoveRow,
  onAddCard,
  onEditCard,
  onDuplicateCard,
  onDeleteCard,
  onUpdateBrands,
  onUpdateProducts,
  onAddSocial,
  onEditSocial,
  onDeleteSocial,
}) => {
  const bgTheme = section.style?.bgTheme || 'white';
  const isDarkBg = DARK_THEMES.has(bgTheme);
  const isSunset = bgTheme === 'sunset';
  const headingSizeClass = HEADING_CLASSES[section.style?.headingSize || 'xl'];
  const bodySizeClass = BODY_CLASSES[section.style?.bodySize || 'base'];
  const headingStyle = section.style?.headingColor ? { color: section.style.headingColor } : undefined;
  const bodyStyle = section.style?.bodyColor ? { color: section.style.bodyColor } : undefined;

  const handleDownload = async (url: string, filename: string, mime?: string) => {
    const ok = await triggerDownload(url, filename, mime);
    if (ok) {
      onNotify(`Downloaded ${filename}`);
    } else {
      onNotify('Opening preview — use Open Tab if your browser restricts direct downloads.');
      onOpenViewer(
        {
          id: 'preview_fallback',
          name: filename,
          mimeType: mime || 'application/pdf',
          size: 0,
          url,
          uploadedAt: 'Verified PDF',
        },
        filename
      );
    }
  };

  const renderCtaButton = (btn: CtaButton) => {
    const base =
      'inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-bold rounded-xl transition-all whitespace-nowrap shrink-0 hover:-translate-y-0.5';
    let styleCls = 'bg-[#0B1221] text-white hover:bg-slate-800 shadow-md';

    if (btn.style === 'amber') {
      styleCls = isSunset
        ? 'bg-[#F59E0B] text-[#0B1221] hover:bg-[#FBBF24] shadow-xl shadow-slate-950/25'
        : 'bg-[#F59E0B] text-[#0B1221] hover:bg-[#FBBF24] shadow-lg shadow-amber-500/25';
    } else if (btn.style === 'primary') {
      styleCls = isDarkBg
        ? 'bg-blue-600 text-white hover:bg-blue-500 shadow-lg shadow-blue-600/25'
        : 'bg-[#0B1221] text-white hover:bg-slate-800 shadow-md';
    } else if (btn.style === 'outline') {
      styleCls = isSunset
        ? 'border-2 border-white/80 bg-white/10 text-white hover:bg-white/20 backdrop-blur-xs'
        : isDarkBg
        ? 'border border-white/30 text-white hover:bg-white/10 backdrop-blur-xs'
        : 'border border-slate-300 text-[#0B1221] hover:bg-slate-100';
    } else if (btn.style === 'dark') {
      styleCls = 'bg-slate-900 text-white hover:bg-slate-700';
    }

    const customStyle =
      btn.customBg || btn.customText
        ? { backgroundColor: btn.customBg, color: btn.customText }
        : undefined;

    if (btn.actionType === 'page') {
      return (
        <button
          key={btn.id}
          type="button"
          onClick={() => onNavigatePage((btn.target as PageId) || 'contact')}
          className={`${base} ${styleCls}`}
          style={customStyle}
        >
          {btn.label}
          <ArrowRight className="w-4 h-4" />
        </button>
      );
    }

    if (btn.actionType === 'download') {
      const targetDoc = section.document || defaultResume;
      const downloadUrl = btn.target || targetDoc.url;
      const fileName = targetDoc.name || 'Amazon_Resume_-_Dipanjan.pdf';
      return (
        <button
          key={btn.id}
          type="button"
          onClick={() => handleDownload(downloadUrl, fileName, targetDoc.mimeType || 'application/pdf')}
          className={`${base} ${styleCls}`}
          style={customStyle}
        >
          <Download className="w-4 h-4" />
          {btn.label}
        </button>
      );
    }

    const href = sanitizeHref(btn.target);
    return (
      <a
        key={btn.id}
        href={href}
        target={href.startsWith('http') ? '_blank' : undefined}
        rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
        className={`${base} ${styleCls}`}
        style={customStyle}
      >
        {btn.label}
        <ArrowUpRight className="w-4 h-4" />
      </a>
    );
  };

  const sectionHeader = (
    <div className="mb-10 max-w-3xl">
      <div
        className={`flex items-center gap-2 text-xs font-mono-num font-semibold mb-3 ${
          isDarkBg ? 'text-amber-400' : 'text-blue-700'
        }`}
      >
        <span>{String(index + 1).padStart(2, '0')}</span>
        {section.kicker && (
          <>
            <span aria-hidden="true">·</span>
            <span>{section.kicker}</span>
          </>
        )}
      </div>
      <h2
        className={`font-display font-bold tracking-tight text-balance leading-[1.12] ${headingSizeClass} ${
          isDarkBg ? 'text-white' : 'text-[#0B1221]'
        }`}
        style={headingStyle}
      >
        {section.title}
      </h2>
      {section.subtitle && (
        <p
          className={`mt-3.5 ${bodySizeClass} ${isDarkBg ? 'text-slate-200/90' : 'text-slate-600'}`}
          style={bodyStyle}
        >
          {section.subtitle}
        </p>
      )}
    </div>
  );

  const renderBody = () => {
    switch (section.type) {
      // =======================================================================
      // 2-COLUMN SPLIT (ABOUT ME HERO / SERVICES INTRO / CONTACT INTRO)
      // =======================================================================
      case 'hero-about':
      case 'services-intro':
      case 'contact-intro':
      case 'custom-split': {
        const isAbout = section.type === 'hero-about';
        const imageOnRight = section.imageSide === 'right';
        const mediaCol = (
          <div className={`${imageOnRight ? 'lg:order-2' : 'lg:order-1'} lg:col-span-5 flex flex-col`}>
            <div className="relative flex-1 min-h-[320px] sm:min-h-[380px] flex flex-col rounded-3xl overflow-hidden shadow-2xl border border-white/15 bg-gradient-to-br from-slate-800 to-[#0B1221]">
              <div className="relative flex-1 overflow-hidden">
                <SafeImage
                  src={section.imageUrl}
                  alt={section.imageAlt || section.title}
                  fallbackTitle={section.title}
                  isPortrait={isAbout}
                  className={`w-full h-full object-cover ${isAbout ? 'object-top' : ''}`}
                />
                {isAbout && (
                  <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0B1221] via-[#0B1221]/65 to-transparent pointer-events-none" />
                )}
              </div>
              {isAbout && (
                <div className="px-6 py-4 bg-[#0B1221] border-t border-white/10 text-white">
                  <div className="font-display font-bold text-lg text-white">Dipanjan Das</div>
                  <div className="text-sm font-semibold text-amber-300 mt-0.5">
                    Amazon PPC Expert - 2022 to Current
                  </div>
                </div>
              )}
            </div>
          </div>
        );

        const textCol = (
          <div className={`${imageOnRight ? 'lg:order-1' : 'lg:order-2'} lg:col-span-7 flex flex-col justify-center`}>
            <div className={`flex items-center gap-2 text-xs font-mono-num font-semibold mb-3.5 ${isDarkBg ? 'text-amber-400' : 'text-blue-700'}`}>
              <span>{String(index + 1).padStart(2, '0')}</span>
              {section.kicker && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{section.kicker}</span>
                </>
              )}
            </div>

            {isAbout ? (
              <h1
                className={`font-display font-bold tracking-tight text-balance leading-[1.06] ${headingSizeClass} ${
                  isDarkBg ? 'text-white' : 'text-[#0B1221]'
                }`}
                style={headingStyle}
              >
                {section.title}
              </h1>
            ) : (
              <h2
                className={`font-display font-bold tracking-tight text-balance leading-[1.1] ${headingSizeClass} ${
                  isDarkBg ? 'text-white' : 'text-[#0B1221]'
                }`}
                style={headingStyle}
              >
                {section.title}
              </h2>
            )}

            {section.badgeText && (
              <p className={`mt-4 text-sm sm:text-base font-bold ${isDarkBg ? 'text-amber-300' : 'text-[#B45309]'}`}>
                {section.badgeText}
              </p>
            )}

            <div className="mt-5 space-y-3.5 max-w-[65ch]">
              {(section.bodyParagraphs || []).map((para, i) => (
                <p
                  key={i}
                  className={`${bodySizeClass} ${isDarkBg ? 'text-slate-200/95' : 'text-slate-600'}`}
                  style={bodyStyle}
                >
                  {para}
                </p>
              ))}
            </div>

            {section.ctaButtons && section.ctaButtons.length > 0 && (
              <div className="mt-8 flex flex-wrap items-center gap-3">
                {section.ctaButtons.map(renderCtaButton)}
              </div>
            )}
          </div>
        );

        return (
          <div className="space-y-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              {mediaCol}
              {textCol}
            </div>

            {section.metrics && section.metrics.length > 0 && (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                {section.metrics.map((metric, mIdx) => {
                  const accents = [
                    'border-t-amber-400 text-amber-300',
                    'border-t-blue-400 text-sky-300',
                    'border-t-emerald-400 text-emerald-300',
                    'border-t-indigo-400 text-indigo-300',
                  ];
                  const ac = accents[mIdx % accents.length];
                  return (
                    <div
                      key={metric.id}
                      className={`p-5 sm:p-6 rounded-2xl border border-t-4 backdrop-blur-sm ${
                        isDarkBg
                          ? `bg-white/6 border-white/10 ${ac}`
                          : 'bg-white border-slate-200 shadow-sm'
                      }`}
                    >
                      <div className={`font-display font-bold font-mono-num text-2xl sm:text-3xl tracking-tight ${isDarkBg ? 'text-white' : 'text-[#0B1221]'}`}>
                        {metric.value}
                      </div>
                      <div className={`text-sm font-bold mt-1 ${isDarkBg ? ac.split(' ')[1] : 'text-slate-800'}`}>
                        {metric.label}
                      </div>
                      {metric.detail && (
                        <div className={`text-xs mt-1 ${isDarkBg ? 'text-slate-300/80' : 'text-slate-500'}`}>
                          {metric.detail}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      }

      // =======================================================================
      // CORE SKILLS + INTERACTIVE 5-STEP GROWTH LOOP
      // =======================================================================
      case 'skills':
        return (
          <div className="space-y-10">
            {sectionHeader}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {(section.skills || []).map((skill, idx) => {
                const accent = SKILL_ACCENTS[idx % SKILL_ACCENTS.length];
                return (
                  <div
                    key={skill.id}
                    className={`p-5 rounded-2xl bg-white border border-slate-200/90 border-t-4 ${accent} shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all flex flex-col justify-between min-h-[145px]`}
                  >
                    <span className={`font-mono-num text-xs font-bold ${accent.split(' ')[1]}`}>
                      SKILL {String(idx + 1).padStart(2, '0')}
                    </span>
                    <p className="text-sm sm:text-[15px] font-semibold text-[#0B1221] mt-3 leading-snug">
                      {skill.title}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="rounded-3xl bg-gradient-to-br from-[#0B1221] via-[#172554] to-[#1E3A8A] p-6 sm:p-8 lg:p-10 shadow-2xl border border-blue-900/60">
              <div className="mb-7 max-w-3xl">
                <span className="inline-block px-3 py-1 rounded-md bg-amber-400/20 border border-amber-300/40 text-amber-300 font-mono-num text-xs font-bold mb-3">
                  ACCOUNT MANAGEMENT WORKFLOW
                </span>
                <h3 className="font-display font-bold text-2xl sm:text-3xl text-white tracking-tight leading-snug">
                  Which Task I Work on Each Amazon Account:
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                {ACCOUNT_TASKS.map(({ num, title, description, borderCls, badgeCls, iconCls, Icon }) => (
                  <article
                    key={num}
                    className={`rounded-2xl bg-white border border-slate-200 border-t-4 ${borderCls} p-5 sm:p-6 shadow-lg hover:-translate-y-0.5 transition-transform flex flex-col gap-3`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className={`px-2.5 py-1 rounded-lg font-mono-num text-xs font-bold shrink-0 ${badgeCls}`}>
                          {num}
                        </span>
                        <h4 className="font-display font-bold text-lg sm:text-xl text-[#0B1221] leading-snug">
                          {title}:
                        </h4>
                      </div>
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${iconCls}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                    </div>
                    <p className="text-base sm:text-[17px] leading-relaxed font-medium text-[#0F172A] pt-3 border-t border-slate-100">
                      {description}
                    </p>
                  </article>
                ))}
              </div>
            </div>

            {section.optimizationStrategies && section.optimizationStrategies.length > 0 && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-7 items-stretch">
                {/* Highlighted Panel 1: Amazon Ads Optimization Strategy */}
                <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-[#1E3A8A] via-[#1D4ED8] to-[#0F172A] border border-blue-400/35 shadow-2xl flex flex-col">
                  <div className="mb-6">
                    <span className="inline-block px-3 py-1 rounded-md bg-amber-400/20 border border-amber-300/40 text-amber-300 font-mono-num text-xs font-bold mb-3">
                      PROVEN PLAYBOOK
                    </span>
                    <h3 className="font-display font-bold text-2xl sm:text-[1.75rem] text-white tracking-tight leading-snug">
                      Amazon Ads Optimization Strategy
                    </h3>
                  </div>
                  <ul className="space-y-3 flex-1">
                    {section.optimizationStrategies.map((line, i) => (
                      <li
                        key={i}
                        className="p-3.5 sm:p-4 rounded-xl bg-white border border-blue-100 shadow-sm flex items-start gap-3.5 hover:-translate-y-0.5 transition-transform"
                      >
                        <span className="px-2.5 py-1 rounded-lg bg-blue-700 text-white font-mono-num text-xs font-bold shrink-0">
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        <span className="text-[15px] sm:text-base font-semibold leading-snug text-[#0F172A]">
                          {line}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Highlighted Panel 2: New Amazon Ads Features Tested */}
                {section.newInAmazon && section.newInAmazon.length > 0 && (
                  <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-[#064E3B] via-[#0F766E] to-[#0B1221] border border-emerald-400/35 shadow-2xl flex flex-col justify-between">
                    <div>
                      <span className="inline-block px-3 py-1 rounded-md bg-amber-400/20 border border-amber-300/40 text-amber-300 font-mono-num text-xs font-bold mb-3">
                        EARLY-MOVER TESTING
                      </span>
                      <h3 className="font-display font-bold text-2xl sm:text-[1.75rem] text-white tracking-tight leading-snug mb-3">
                        New Features Tested in Amazon
                      </h3>
                      <p className="text-base font-medium text-emerald-50/95 mb-6 leading-relaxed">
                        Hands-on testing of newly rolled-out Amazon Advertising tools to capture early-mover advantage for client brands.
                      </p>
                      <div className="space-y-3.5">
                        {section.newInAmazon.map((feat, i) => (
                          <div
                            key={feat}
                            className="p-4 sm:p-5 rounded-xl bg-white border-l-4 border-amber-400 flex items-center gap-4 shadow-md hover:-translate-y-0.5 transition-transform"
                          >
                            <span className="px-2.5 py-1 rounded-lg bg-amber-400 text-[#0B1221] font-mono-num text-sm font-bold shrink-0">
                              {String(i + 1).padStart(2, '0')}
                            </span>
                            <span className="font-display font-bold text-base sm:text-lg text-[#0B1221] leading-snug">
                              {feat}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        );

      // =======================================================================
      // CARD GRIDS (AD TYPES, SERVICES, CUSTOM 4–8 CELL GRIDS)
      // =======================================================================
      case 'ad-types':
      case 'services-grid':
      case 'custom-grid': {
        const cols = Math.min(8, Math.max(2, section.gridColumns || 3));
        const gridCls = GRID_COL_CLASSES[cols] || GRID_COL_CLASSES[3];
        const isCompactGrid = cols >= 5;
        const isAdTypes = section.type === 'ad-types';

        return (
          <div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div className="max-w-3xl">
                <div className={`flex items-center gap-2 text-xs font-mono-num font-semibold mb-3 ${isDarkBg ? 'text-amber-400' : 'text-blue-700'}`}>
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  {section.kicker && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{section.kicker}</span>
                    </>
                  )}
                </div>
                <h2
                  className={`font-display font-bold tracking-tight text-balance leading-[1.12] ${headingSizeClass} ${isDarkBg ? 'text-white' : 'text-[#0B1221]'}`}
                  style={headingStyle}
                >
                  {section.title}
                </h2>
                {section.subtitle && (
                  <p className={`mt-3 ${bodySizeClass} ${isDarkBg ? 'text-slate-200/90' : 'text-slate-600'}`} style={bodyStyle}>
                    {section.subtitle}
                  </p>
                )}
              </div>
              {isEditMode && (
                <button
                  type="button"
                  onClick={() => onAddCard(section.id)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#F59E0B] text-[#0B1221] hover:bg-[#D97706] hover:text-white whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Card Cell
                </button>
              )}
            </div>

            <div className={`grid ${gridCls} gap-5 sm:gap-6`}>
              {(section.cards || []).map((card, cIdx) => (
                <article
                  key={card.id}
                  className={`group relative rounded-2xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-1.5 ${
                    isDarkBg
                      ? 'bg-white/8 border border-white/15 backdrop-blur-sm hover:border-amber-400/60 shadow-xl'
                      : 'bg-white border border-slate-200 hover:shadow-xl shadow-sm'
                  }`}
                >
                  {isAdTypes && (
                    <div className={`h-1.5 w-full bg-gradient-to-r ${AD_TYPE_ACCENTS[cIdx % AD_TYPE_ACCENTS.length]}`} />
                  )}

                  {isEditMode && (
                    <div className="absolute top-3 right-3 z-10 flex items-center gap-1 bg-white/95 backdrop-blur-xs p-1 rounded-lg border border-slate-200 shadow-md">
                      <button
                        type="button"
                        onClick={() => onEditCard(section.id, card)}
                        aria-label={`Edit ${card.title}`}
                        className="p-1.5 rounded text-slate-700 hover:text-[#D97706] hover:bg-slate-100"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDuplicateCard(section.id, card.id)}
                        aria-label={`Duplicate ${card.title}`}
                        className="p-1.5 rounded text-slate-700 hover:text-[#0B1221] hover:bg-slate-100"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteCard(section.id, card.id)}
                        aria-label={`Delete ${card.title}`}
                        className="p-1.5 rounded text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  <div
                    className={`w-full overflow-hidden ${isCompactGrid ? 'aspect-square' : 'aspect-[4/3]'} bg-slate-900 ${card.imageUrl ? 'cursor-pointer' : ''}`}
                    onClick={() => {
                      if (card.imageUrl) {
                        onOpenViewer(
                          {
                            id: card.id,
                            name: `${card.title}.jpg`,
                            mimeType: 'image/jpeg',
                            size: 0,
                            url: card.imageUrl,
                            uploadedAt: '',
                          },
                          card.title
                        );
                      }
                    }}
                  >
                    {card.imageUrl ? (
                      <SafeImage
                        src={card.imageUrl}
                        alt={card.imageAlt || card.title}
                        fallbackTitle={card.title}
                        visualKey={card.visualKey}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <VisualBanner visualKey={card.visualKey} title={card.title} compact={isCompactGrid} />
                    )}
                  </div>

                  <div className={`${isCompactGrid ? 'p-3.5' : 'p-6 sm:p-7'} flex-1 flex flex-col`}>
                    {card.kicker && (
                      <div className={`text-xs font-mono-num font-bold mb-2 ${isDarkBg ? 'text-amber-300' : 'text-blue-700'}`}>
                        {card.kicker}
                      </div>
                    )}
                    <h3
                      className={`font-display font-bold tracking-tight leading-snug ${isCompactGrid ? 'text-sm' : 'text-xl'} ${isDarkBg ? 'text-white' : 'text-[#0B1221]'}`}
                      style={card.titleColor ? { color: card.titleColor } : undefined}
                    >
                      {card.title}
                    </h3>
                    {card.description && (
                      <p
                        className={`mt-3 ${isCompactGrid ? 'text-xs leading-relaxed' : BODY_CLASSES[card.textSize || 'base']} ${isDarkBg ? 'text-slate-100' : 'text-[#1E293B]'} font-normal flex-1`}
                        style={card.textColor ? { color: card.textColor } : undefined}
                      >
                        {card.description}
                      </p>
                    )}

                    {(card.document || card.linkUrl || (card.ctaButtons && card.ctaButtons.length > 0)) && (
                      <div className={`mt-4 pt-3 border-t flex flex-wrap items-center gap-2 ${isDarkBg ? 'border-white/10' : 'border-slate-100'}`}>
                        {card.document && (
                          <button
                            type="button"
                            onClick={() => onOpenViewer(card.document!, card.title)}
                            className={`inline-flex items-center gap-1 text-xs font-bold hover:underline ${isDarkBg ? 'text-amber-300' : 'text-[#B45309]'}`}
                          >
                            <FileText className="w-3.5 h-3.5" />
                            View Doc
                          </button>
                        )}
                        {card.linkUrl && (
                          <a
                            href={sanitizeHref(card.linkUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`inline-flex items-center gap-1 text-xs font-bold ${isDarkBg ? 'text-sky-300 hover:text-white' : 'text-blue-700 hover:text-blue-900'}`}
                          >
                            {card.linkLabel || 'Open'}
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                        {card.ctaButtons?.map(renderCtaButton)}
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        );
      }

      // =======================================================================
      // BRANDS & PRODUCTS DIRECTORIES
      // =======================================================================
      case 'brands':
        return (
          <div>
            {sectionHeader}
            <BrandsBlock
              brands={section.brands || []}
              isEditMode={isEditMode}
              onUpdateBrands={(next) => onUpdateBrands(section.id, next)}
              isDarkBg={isDarkBg}
            />
          </div>
        );

      case 'products':
        return (
          <div>
            {sectionHeader}
            <ProductsBlock
              products={section.products || []}
              isEditMode={isEditMode}
              onUpdateProducts={(next) => onUpdateProducts(section.id, next)}
              isDarkBg={isDarkBg}
            />
          </div>
        );

      // =======================================================================
      // WIDE SHOWCASE ROWS (PROOF, EXCEL/SHEETS + REPORT EXPLORER, TOOLS)
      // =======================================================================
      case 'proof-rows':
      case 'tools-rows':
      case 'custom-wide': {
        const rows = section.rows || [];

        return (
          <div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div className="max-w-3xl">
                <div className={`flex items-center gap-2 text-xs font-mono-num font-semibold mb-3 ${isDarkBg ? 'text-amber-400' : 'text-blue-700'}`}>
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  {section.kicker && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{section.kicker}</span>
                    </>
                  )}
                </div>
                <h2
                  className={`font-display font-bold tracking-tight text-balance leading-[1.12] ${headingSizeClass} ${isDarkBg ? 'text-white' : 'text-[#0B1221]'}`}
                  style={headingStyle}
                >
                  {section.title}
                </h2>
                {section.subtitle && (
                  <p className={`mt-3 ${bodySizeClass} ${isDarkBg ? 'text-slate-200/90' : 'text-slate-600'}`} style={bodyStyle}>
                    {section.subtitle}
                  </p>
                )}
              </div>

              {/* OWNER ONLY: Hidden from all viewers! */}
              {isEditMode && (
                <button
                  type="button"
                  onClick={() => onAddRow(section.id)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#F59E0B] text-[#0B1221] hover:bg-[#D97706] hover:text-white whitespace-nowrap shrink-0 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add New Row
                </button>
              )}
            </div>

            <div className={section.layout === 'full-image' ? 'space-y-10' : 'space-y-6'}>
              {rows.map((row, rowIdx) => {
                // FULL-WIDTH SINGLE-IMAGE ROW (no 2-column split!)
                if (section.layout === 'full-image') {
                  const fileExt = row.imageUrl?.toLowerCase().includes('.jpg') ? 'jpg' : 'png';
                  const downloadFilename = `${String(rowIdx + 1).padStart(2, '0')}_${row.title.replace(/[^a-zA-Z0-9-]+/g, '_')}.${fileExt}`;

                  return (
                    <article
                      key={row.id}
                      className={`rounded-2xl overflow-hidden shadow-2xl border transition-all ${
                        isDarkBg
                          ? 'bg-[#071822]/90 border-white/15 backdrop-blur-sm'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      {/* Clean Row Top Bar: Number + Title + Enlarge & Download */}
                      <div
                        className={`px-5 sm:px-7 py-4 border-b flex flex-wrap items-center justify-between gap-4 ${
                          isDarkBg ? 'bg-[#0B1221]/90 border-white/10' : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <span className="w-9 h-9 rounded-lg bg-[#F59E0B] text-[#0B1221] font-display font-bold font-mono-num text-sm flex items-center justify-center shrink-0">
                            {String(rowIdx + 1).padStart(2, '0')}
                          </span>
                          <div className="min-w-0">
                            <h3
                              className={`font-display font-bold text-lg sm:text-xl tracking-tight leading-snug ${
                                isDarkBg ? 'text-white' : 'text-[#0B1221]'
                              }`}
                              style={row.headingColor ? { color: row.headingColor } : undefined}
                            >
                              {row.title}
                            </h3>
                            {row.kicker && (
                              <div className={`text-xs font-mono-num mt-0.5 ${isDarkBg ? 'text-emerald-300' : 'text-slate-500'}`}>
                                {row.kicker}
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {row.imageUrl && (
                            <>
                              <button
                                type="button"
                                onClick={() =>
                                  onOpenViewer(
                                    {
                                      id: row.id,
                                      name: downloadFilename,
                                      mimeType: fileExt === 'jpg' ? 'image/jpeg' : 'image/png',
                                      size: 0,
                                      url: row.imageUrl!,
                                      uploadedAt: row.uploadedAtLabel || '',
                                    },
                                    row.title
                                  )
                                }
                                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg bg-white text-[#0B1221] hover:bg-slate-100 border border-slate-200 shadow-xs transition-colors whitespace-nowrap"
                              >
                                <Eye className="w-3.5 h-3.5 text-blue-700" />
                                Enlarge
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleDownload(
                                    row.imageUrl!,
                                    downloadFilename,
                                    fileExt === 'jpg' ? 'image/jpeg' : 'image/png'
                                  )
                                }
                                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg bg-[#F59E0B] text-[#0B1221] hover:bg-[#FBBF24] transition-colors whitespace-nowrap"
                              >
                                <Download className="w-3.5 h-3.5" />
                                Download
                              </button>
                            </>
                          )}

                          {isEditMode && (
                            <div className="flex items-center gap-1 pl-1">
                              <button
                                type="button"
                                onClick={() => onEditRow(section.id, row)}
                                className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-semibold rounded-lg bg-amber-100 border border-amber-300 text-amber-950 hover:bg-amber-200"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => onDuplicateRow(section.id, row.id)}
                                aria-label="Duplicate row"
                                className="p-2 rounded-lg bg-white text-slate-800 hover:bg-slate-100 border border-slate-200"
                              >
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onMoveRow(section.id, row.id, 'up')}
                                disabled={rowIdx === 0}
                                aria-label="Move row up"
                                className="p-2 rounded-lg bg-white text-slate-800 hover:bg-slate-100 border border-slate-200 disabled:opacity-30"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onMoveRow(section.id, row.id, 'down')}
                                disabled={rowIdx === rows.length - 1}
                                aria-label="Move row down"
                                className="p-2 rounded-lg bg-white text-slate-800 hover:bg-slate-100 border border-slate-200 disabled:opacity-30"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteRow(section.id, row.id)}
                                aria-label="Delete row"
                                className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 border border-red-200"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Full-Width Uncropped Single Image */}
                      <div
                        className={`w-full bg-white ${row.imageUrl ? 'cursor-zoom-in group relative' : ''}`}
                        onClick={() => {
                          if (row.imageUrl) {
                            onOpenViewer(
                              {
                                id: row.id,
                                name: downloadFilename,
                                mimeType: fileExt === 'jpg' ? 'image/jpeg' : 'image/png',
                                size: 0,
                                url: row.imageUrl,
                                uploadedAt: row.uploadedAtLabel || '',
                              },
                              row.title
                            );
                          }
                        }}
                      >
                        {row.imageUrl ? (
                          <img
                            src={row.imageUrl}
                            alt={row.imageAlt || row.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-auto block"
                          />
                        ) : (
                          <VisualBanner visualKey={row.visualKey} title={row.title} />
                        )}
                      </div>

                      {row.description && (
                        <div className={`px-6 py-4 text-sm ${isDarkBg ? 'text-slate-200 border-t border-white/10' : 'text-slate-600 border-t border-slate-200'}`}>
                          {row.description}
                        </div>
                      )}
                    </article>
                  );
                }

                // STANDARD 2-COLUMN SPLIT SHOWCASE ROW (Data Analysis / Tools)
                return (
                <article
                  key={row.id}
                  className={`relative rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch shadow-lg border transition-all ${
                    isDarkBg
                      ? 'bg-white/8 border-white/15 backdrop-blur-sm'
                      : 'bg-white border-slate-200/90'
                  }`}
                >
                  <div
                    className={`lg:col-span-6 relative min-h-[240px] bg-slate-900 overflow-hidden ${row.imageUrl ? 'cursor-pointer' : ''}`}
                    onClick={() => {
                      if (row.imageUrl) {
                        onOpenViewer(
                          {
                            id: row.id,
                            name: `${row.title}.jpg`,
                            mimeType: 'image/jpeg',
                            size: 0,
                            url: row.imageUrl,
                            uploadedAt: row.uploadedAtLabel || '',
                          },
                          row.title
                        );
                      }
                    }}
                  >
                    {row.imageUrl ? (
                      <SafeImage
                        src={row.imageUrl}
                        alt={row.imageAlt || row.title}
                        fallbackTitle={row.title}
                        visualKey={row.visualKey}
                        className="w-full h-full object-cover min-h-[260px] hover:scale-[1.03] transition-transform duration-300"
                      />
                    ) : (
                      <VisualBanner visualKey={row.visualKey} title={row.title} />
                    )}
                    {row.imageUrl && (
                      <div className="absolute bottom-3 right-3 px-3 py-1.5 rounded-lg bg-[#0B1221]/85 text-white text-xs font-medium inline-flex items-center gap-1.5 border border-white/15">
                        <Eye className="w-3.5 h-3.5 text-amber-400" />
                        Enlarge
                      </div>
                    )}
                  </div>

                  <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-5">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <div className={`flex items-center gap-2 text-xs font-mono-num font-semibold ${isDarkBg ? 'text-amber-300' : 'text-blue-700'}`}>
                          <span>{String(rowIdx + 1).padStart(2, '0')}</span>
                          {row.kicker && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{row.kicker}</span>
                            </>
                          )}
                        </div>
                        {row.uploadedAtLabel && (
                          <span className={`text-xs ${isDarkBg ? 'text-slate-300' : 'text-slate-500'}`}>
                            {row.uploadedAtLabel}
                          </span>
                        )}
                      </div>

                      <h3
                        className={`font-display font-bold text-2xl sm:text-[1.7rem] tracking-tight leading-snug ${isDarkBg ? 'text-white' : 'text-[#0B1221]'}`}
                        style={row.headingColor ? { color: row.headingColor } : undefined}
                      >
                        {row.title}
                      </h3>

                      <p
                        className={`mt-3 ${BODY_CLASSES[row.bodySize || 'base']} ${isDarkBg ? 'text-slate-200/90' : 'text-slate-600'}`}
                        style={row.bodyColor ? { color: row.bodyColor } : undefined}
                      >
                        {row.description}
                      </p>

                      {row.highlights && row.highlights.length > 0 && (
                        <div className={`mt-6 pt-5 border-t grid grid-cols-2 sm:grid-cols-3 gap-4 ${isDarkBg ? 'border-white/12' : 'border-slate-200/80'}`}>
                          {row.highlights.map((h, i) => (
                            <div key={i}>
                              <div className={`text-[11px] font-mono-num ${isDarkBg ? 'text-slate-300' : 'text-slate-500'}`}>
                                {h.label}
                              </div>
                              <div className={`text-sm font-bold mt-0.5 ${isDarkBg ? 'text-white' : 'text-[#0B1221]'}`}>
                                {h.value}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="space-y-4">
                      {row.document && (
                        <div className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 ${isDarkBg ? 'bg-slate-900/60 border-white/15' : 'bg-slate-50 border-slate-200'}`}>
                          <div className="flex items-center gap-2.5 min-w-0">
                            <FileText className="w-4 h-4 text-[#F59E0B] shrink-0" />
                            <div className="min-w-0">
                              <div className={`text-xs font-semibold truncate ${isDarkBg ? 'text-white' : 'text-[#0B1221]'}`}>
                                {row.document.name}
                              </div>
                              <div className={`text-[11px] ${isDarkBg ? 'text-slate-300' : 'text-slate-500'}`}>
                                {formatBytes(row.document.size)} · {row.document.uploadedAt}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => onOpenViewer(row.document!, row.title)}
                              className="px-2.5 py-1.5 text-xs font-semibold rounded-md bg-white border border-slate-200 text-[#0B1221] hover:bg-slate-100"
                            >
                              Preview
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDownload(row.document!.url, row.document!.name, row.document!.mimeType)}
                              aria-label="Download attachment"
                              className="p-1.5 rounded-md bg-[#F59E0B] text-[#0B1221] hover:bg-[#D97706] hover:text-white"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-2.5">
                        {row.externalLink && (
                          <a
                            href={sanitizeHref(row.externalLink)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg bg-[#0B1221] text-white hover:bg-slate-800"
                          >
                            {row.externalLinkLabel || 'Open Link'}
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                        {row.ctaButtons?.map(renderCtaButton)}

                        {isEditMode && (
                          <div className="flex items-center gap-1 ml-auto pt-1">
                            <button
                              type="button"
                              onClick={() => onEditRow(section.id, row)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-md bg-amber-100 border border-amber-300 text-amber-950 hover:bg-amber-200"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              Edit Row
                            </button>
                            <button
                              type="button"
                              onClick={() => onDuplicateRow(section.id, row.id)}
                              aria-label="Duplicate row"
                              className="p-1.5 rounded-md bg-white text-slate-800 hover:bg-slate-100 border border-slate-200"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onMoveRow(section.id, row.id, 'up')}
                              disabled={rowIdx === 0}
                              aria-label="Move row up"
                              className="p-1.5 rounded-md bg-white text-slate-800 hover:bg-slate-100 border border-slate-200 disabled:opacity-30"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onMoveRow(section.id, row.id, 'down')}
                              disabled={rowIdx === rows.length - 1}
                              aria-label="Move row down"
                              className="p-1.5 rounded-md bg-white text-slate-800 hover:bg-slate-100 border border-slate-200 disabled:opacity-30"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteRow(section.id, row.id)}
                              aria-label="Delete row"
                              className="p-1.5 rounded-md bg-red-50 text-red-600 hover:bg-red-100 border border-red-200"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
                );
              })}
            </div>
          </div>
        );
      }

      // =======================================================================
      // CONTACT DETAILS & SOCIAL LINKS
      // =======================================================================
      case 'contact-details':
        return (
          <div>
            {sectionHeader}
            <ContactDetailsBlock
              details={section.contactDetails || []}
              imageUrl={section.imageUrl}
              imageAlt={section.imageAlt}
              onNotify={onNotify}
              isDarkBg={isDarkBg}
            />
          </div>
        );

      case 'social-links':
        return (
          <div>
            {sectionHeader}
            <SocialLinksBlock
              links={section.socialLinks || []}
              isEditMode={isEditMode}
              onAddSocial={() => onAddSocial(section.id)}
              onEditSocial={(item) => onEditSocial(section.id, item)}
              onDeleteSocial={(id) => onDeleteSocial(section.id, id)}
              isDarkBg={isDarkBg}
            />
          </div>
        );

      // =======================================================================
      // HIGH-IMPACT CTA BANNER
      // =======================================================================
      case 'cta-banner':
        return (
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl">
              {section.kicker && (
                <div className="text-base sm:text-lg font-display font-bold text-[#FEF08A] tracking-wide mb-3">
                  {section.kicker}
                </div>
              )}
              <h2
                className={`font-display font-bold tracking-tight text-balance leading-[1.12] ${headingSizeClass} text-white`}
                style={headingStyle}
              >
                {section.title}
              </h2>
              {section.subtitle && (
                <p className={`mt-3.5 ${bodySizeClass} text-white/95`} style={bodyStyle}>
                  {section.subtitle}
                </p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-3.5 shrink-0">
              {(section.ctaButtons || []).map(renderCtaButton)}
            </div>
          </div>
        );

      default:
        return sectionHeader;
    }
  };

  return (
    <section
      id={section.id}
      className={`relative w-full scroll-mt-28 overflow-x-clip ${BG_CLASSES[bgTheme]}`}
    >
      {/* Subtle ambient glow accents for hero/dark bands */}
      {isDarkBg && !isSunset && (
        <>
          <div className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-blue-500/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-amber-500/12 blur-3xl" />
        </>
      )}

      <div className={`relative max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10 ${section.type === 'cta-banner' ? 'py-16 sm:py-20' : 'py-16 sm:py-22 lg:py-24'}`}>
        {/* OWNER ONLY: Hidden from all viewers! */}
        {isEditMode && (
          <div className="mb-8 p-3 rounded-xl bg-amber-500/15 border border-amber-400/50 backdrop-blur-sm flex flex-wrap items-center justify-between gap-3">
            <div className={`text-xs font-bold ${isDarkBg ? 'text-amber-200' : 'text-amber-950'}`}>
              Owner Controls · Section {String(index + 1).padStart(2, '0')} — {section.navLabel}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => onEditSection(section)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#0B1221] text-white hover:bg-slate-800"
              >
                <Edit3 className="w-3.5 h-3.5 text-amber-400" />
                Edit Section
              </button>
              <button
                type="button"
                onClick={() => onDuplicateSection(section.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-white border border-slate-300 text-[#0B1221] hover:bg-slate-50"
              >
                <Copy className="w-3.5 h-3.5" />
                Copy
              </button>
              <button
                type="button"
                onClick={() => onMoveSection(section.id, 'up')}
                disabled={index === 0}
                aria-label="Move section up"
                className="p-1.5 rounded-lg bg-white border border-slate-300 text-[#0B1221] hover:bg-slate-50 disabled:opacity-35"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onMoveSection(section.id, 'down')}
                disabled={index === total - 1}
                aria-label="Move section down"
                className="p-1.5 rounded-lg bg-white border border-slate-300 text-[#0B1221] hover:bg-slate-50 disabled:opacity-35"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onDeleteSection(section.id)}
                aria-label="Delete section"
                className="p-1.5 rounded-lg bg-red-50 border border-red-200 text-red-600 hover:bg-red-100"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {renderBody()}
      </div>
    </section>
  );
};
