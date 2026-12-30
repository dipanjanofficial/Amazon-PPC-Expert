import React, { useState } from 'react';
import {
  BarChart3,
  FileSpreadsheet,
  Globe,
  Instagram,
  Layers,
  Linkedin,
  Mail,
  MessageCircle,
  Search,
  Sparkles,
  Target,
  TrendingUp,
  Youtube,
  Briefcase,
  Award,
  Share2,
  ShieldCheck,
  Zap,
} from 'lucide-react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  visualKey?: string;
  isPortrait?: boolean;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle,
  visualKey,
  isPortrait = false,
}) => {
  const [failed, setFailed] = useState(false);

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${className} ${isPortrait ? 'object-top' : ''}`}
      />
    );
  }

  return <VisualBanner visualKey={visualKey} title={fallbackTitle || alt} />;
};

export const VisualBanner: React.FC<{ visualKey?: string; title: string; compact?: boolean }> = ({
  visualKey,
  title,
  compact = false,
}) => {
  const padding = compact ? 'p-4' : 'p-6 sm:p-7';

  switch (visualKey) {
    case 'service-audit':
      return (
        <div className={`w-full h-full bg-gradient-to-br from-[#0F172A] via-[#1E3A8A] to-[#0284C7] text-white ${padding} flex flex-col justify-between relative overflow-hidden`}>
          <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-sky-400/20 blur-2xl" />
          <div className="flex items-center justify-between text-[11px] font-mono-num text-sky-200 relative">
            <span>ACCOUNT AUDIT</span>
            <Search className="w-4 h-4 text-amber-300" />
          </div>
          <div className="grid grid-cols-5 gap-2 items-end h-20 mt-4 relative">
            {[
              { h: '45%', c: 'bg-sky-300/40' },
              { h: '70%', c: 'bg-sky-300/60' },
              { h: '52%', c: 'bg-rose-400/80' },
              { h: '85%', c: 'bg-amber-400' },
              { h: '100%', c: 'bg-emerald-400' },
            ].map((b, i) => (
              <div key={i} className={`${b.c} rounded-t-md transition-all`} style={{ height: b.h }} />
            ))}
          </div>
          <div className="flex justify-between text-[11px] font-mono-num text-sky-100/90 mt-2 relative">
            <span>Leakage Check</span>
            <span className="text-amber-300 font-semibold">Growth Map</span>
          </div>
        </div>
      );

    case 'service-keyword':
      return (
        <div className={`w-full h-full bg-gradient-to-br from-[#78350F] via-[#B45309] to-[#F59E0B] text-white ${padding} flex flex-col justify-between relative overflow-hidden`}>
          <div className="absolute -left-6 -bottom-6 w-28 h-28 rounded-full bg-yellow-200/25 blur-2xl" />
          <div className="flex items-center justify-between text-[11px] font-mono-num text-amber-100 relative">
            <span>KEYWORD RESEARCH</span>
            <Target className="w-4 h-4 text-white" />
          </div>
          <div className="space-y-2.5 mt-4 relative">
            {[
              { w: '94%', label: 'High-Intent Exact Terms' },
              { w: '78%', label: 'Converting Long-Tail' },
              { w: '62%', label: 'Competitor Gaps' },
            ].map((bar) => (
              <div key={bar.label} className="space-y-1">
                <div className="flex justify-between text-[11px] text-amber-50">
                  <span>{bar.label}</span>
                  <span className="font-mono-num font-semibold">{bar.w}</span>
                </div>
                <div className="h-1.5 bg-black/25 rounded-full overflow-hidden">
                  <div className="h-full bg-white rounded-full" style={{ width: bar.w }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      );

    case 'service-campaign':
      return (
        <div className={`w-full h-full bg-gradient-to-br from-[#064E3B] via-[#047857] to-[#10B981] text-white ${padding} flex flex-col justify-between relative overflow-hidden`}>
          <div className="absolute right-0 bottom-0 w-32 h-32 rounded-full bg-emerald-200/20 blur-2xl" />
          <div className="flex items-center justify-between text-[11px] font-mono-num text-emerald-100 relative">
            <span>FULL-FUNNEL LAUNCH</span>
            <Layers className="w-4 h-4 text-amber-300" />
          </div>
          <div className="grid grid-cols-3 gap-2 mt-4 relative">
            {[
              { code: 'SP', name: 'Products', bg: 'bg-white/15 border-white/25' },
              { code: 'SB', name: 'Brands', bg: 'bg-white/20 border-white/30' },
              { code: 'SD', name: 'Display', bg: 'bg-white/15 border-white/25' },
            ].map((c) => (
              <div key={c.code} className={`${c.bg} backdrop-blur-xs border rounded-xl p-3 text-center`}>
                <div className="font-display font-bold text-xl text-white">{c.code}</div>
                <div className="text-[10px] text-emerald-50 mt-0.5">{c.name}</div>
              </div>
            ))}
          </div>
        </div>
      );

    case 'service-optimize':
      return (
        <div className={`w-full h-full bg-gradient-to-br from-[#1E1B4B] via-[#3730A3] to-[#4F46E5] text-white ${padding} flex flex-col justify-between relative overflow-hidden`}>
          <div className="flex items-center justify-between text-[11px] font-mono-num text-indigo-200">
            <span>BID & ACOS CONTROL</span>
            <TrendingUp className="w-4 h-4 text-emerald-300" />
          </div>
          <svg viewBox="0 0 240 76" className="w-full h-18 mt-2" aria-hidden="true">
            <defs>
              <linearGradient id="optGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#34D399" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#34D399" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d="M0,62 L44,50 L92,44 L140,28 L190,18 L240,8 L240,76 L0,76 Z" fill="url(#optGrad)" />
            <polyline fill="none" stroke="#FCD34D" strokeWidth="2" strokeDasharray="4 4" points="0,20 55,28 110,36 165,48 240,56" />
            <polyline fill="none" stroke="#34D399" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" points="0,62 44,50 L92,44 140,28 190,18 240,8" />
            <circle cx="240" cy="8" r="4" fill="#34D399" />
          </svg>
          <div className="flex justify-between text-[11px] font-mono-num text-indigo-100">
            <span className="text-amber-300">ACOS ↓ Controlled</span>
            <span className="text-emerald-300">Sales ↑ Scaled</span>
          </div>
        </div>
      );

    case 'service-report':
      return (
        <div className={`w-full h-full bg-gradient-to-br from-[#134E4A] via-[#0F766E] to-[#14B8A6] text-white ${padding} flex flex-col justify-between relative overflow-hidden`}>
          <div className="flex items-center justify-between text-[11px] font-mono-num text-teal-100">
            <span>EXCEL & SHEETS</span>
            <FileSpreadsheet className="w-4 h-4 text-amber-300" />
          </div>
          <div className="mt-3 rounded-lg overflow-hidden bg-slate-950/35 border border-white/20 text-[10px] font-mono-num backdrop-blur-xs">
            <div className="grid grid-cols-4 bg-white/15 px-2.5 py-1.5 font-semibold text-white">
              <span>Report</span>
              <span>Type</span>
              <span>Focus</span>
              <span>Action</span>
            </div>
            {[
              ['STR Split', 'Excel', 'Intent', 'Harvest'],
              ['Placement', 'Sheets', 'Top Pos', 'Bid +'],
              ['ASIN Perf', 'Both', 'TACOS', 'Scale'],
            ].map((row) => (
              <div key={row[0]} className="grid grid-cols-4 px-2.5 py-1.5 border-t border-white/10 text-teal-50">
                <span className="font-semibold text-white">{row[0]}</span>
                <span>{row[1]}</span>
                <span>{row[2]}</span>
                <span className="text-amber-300 font-semibold">{row[3]}</span>
              </div>
            ))}
          </div>
        </div>
      );

    case 'service-seo':
      return (
        <div className={`w-full h-full bg-gradient-to-br from-[#9A3412] via-[#C2410C] to-[#F97316] text-white ${padding} flex flex-col justify-between relative overflow-hidden`}>
          <div className="flex items-center justify-between text-[11px] font-mono-num text-orange-100">
            <span>LISTING SEO</span>
            <BarChart3 className="w-4 h-4 text-white" />
          </div>
          <div className="space-y-2 mt-4">
            {[
              { title: 'Title & Backend Keywords', status: 'Ranked' },
              { title: 'Bullet & Search Indexing', status: 'Optimized' },
              { title: 'Organic Visibility Growth', status: 'Active' },
            ].map((item) => (
              <div key={item.title} className="bg-black/20 border border-white/20 rounded-lg px-3 py-1.5 text-[11px] flex justify-between items-center">
                <span className="text-white">{item.title}</span>
                <span className="text-amber-200 font-mono-num font-semibold">{item.status}</span>
              </div>
            ))}
          </div>
        </div>
      );

    case 'tool-helium10':
      return (
        <ToolEmblem
          monogram="H10"
          name="Helium10"
          subtitle="Keyword & Reverse-ASIN Research"
          gradient="from-[#0369A1] via-[#0284C7] to-[#38BDF8]"
          tag="RESEARCH SUITE"
        />
      );
    case 'tool-drona':
      return (
        <ToolEmblem
          monogram="DR"
          name="Drona"
          subtitle="Amazon PPC Monitoring & Analytics"
          gradient="from-[#312E81] via-[#4338CA] to-[#6366F1]"
          tag="PPC ANALYTICS"
        />
      );
    case 'tool-pacvue':
      return (
        <ToolEmblem
          monogram="PV"
          name="Pacvue"
          subtitle="Enterprise Bid & Budget Automation"
          gradient="from-[#1E3A8A] via-[#1D4ED8] to-[#3B82F6]"
          tag="ENTERPRISE MEDIA"
        />
      );
    case 'tool-amazon-pi':
      return (
        <ToolEmblem
          monogram="Pi"
          name="Amazon Pi"
          subtitle="Category & Consumer Demand Insights"
          gradient="from-[#92400E] via-[#D97706] to-[#F59E0B]"
          tag="MARKET INTELLIGENCE"
        />
      );
    case 'tool-creative-agent':
      return (
        <ToolEmblem
          monogram="CA"
          name="Amazon Creative Agent"
          subtitle="AI-Assisted Ad Creative Testing"
          gradient="from-[#065F46] via-[#059669] to-[#34D399]"
          tag="AD CREATIVE"
        />
      );

    case 'proof-placeholder-growth':
      return (
        <div className="w-full h-full min-h-[260px] bg-gradient-to-br from-[#064E3B] via-[#0B2942] to-[#0F172A] text-white p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -top-10 -right-10 w-44 h-44 rounded-full bg-emerald-400/20 blur-3xl" />
          <div className="flex items-center justify-between text-xs font-mono-num text-emerald-300 relative">
            <span>REVENUE SCALING ARCHITECTURE</span>
            <TrendingUp className="w-4 h-4 text-amber-400" />
          </div>
          <div className="my-4 relative">
            <svg viewBox="0 0 360 110" className="w-full h-24" aria-hidden="true">
              <defs>
                <linearGradient id="emeraldGrow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10B981" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[28, 56, 84].map((y) => (
                <line key={y} x1="0" y1={y} x2="360" y2={y} stroke="rgba(255,255,255,0.08)" strokeDasharray="3 4" />
              ))}
              <path
                d="M0,96 L52,82 L110,74 L168,54 L228,38 L292,22 L360,10 L360,110 L0,110 Z"
                fill="url(#emeraldGrow)"
              />
              <polyline
                fill="none"
                stroke="#34D399"
                strokeWidth="3"
                strokeLinecap="round"
                points="0,96 52,82 110,74 168,54 228,38 292,22 360,10"
              />
              <polyline
                fill="none"
                stroke="#FBBF24"
                strokeWidth="2"
                strokeDasharray="5 4"
                points="0,32 62,38 125,48 188,58 260,68 360,76"
              />
              <circle cx="360" cy="10" r="5" fill="#34D399" />
            </svg>
            <div className="grid grid-cols-3 gap-3 mt-3 text-[11px] font-mono-num">
              <div className="bg-white/10 rounded-lg px-3 py-2 border border-white/10">
                <div className="text-emerald-300 font-semibold">SP · SB · SD</div>
                <div className="text-slate-300 mt-0.5">Full Funnel</div>
              </div>
              <div className="bg-white/10 rounded-lg px-3 py-2 border border-white/10">
                <div className="text-amber-300 font-semibold">ACOS ↓</div>
                <div className="text-slate-300 mt-0.5">Tight Control</div>
              </div>
              <div className="bg-white/10 rounded-lg px-3 py-2 border border-white/10">
                <div className="text-sky-300 font-semibold">55+ Accts</div>
                <div className="text-slate-300 mt-0.5">Proven Model</div>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono-num text-slate-300 relative">
            <span>Illustrative scaling curve</span>
            <span className="text-amber-300">Live walkthrough on call</span>
          </div>
        </div>
      );

    case 'proof-placeholder-efficiency':
      return (
        <div className="w-full h-full min-h-[260px] bg-gradient-to-br from-[#0F172A] via-[#1E3A5F] to-[#064E3B] text-white p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden">
          <div className="flex items-center justify-between text-xs font-mono-num text-amber-300">
            <span>OPTIMIZATION CONTROL MATRIX</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="my-4 space-y-2.5">
            {[
              { step: '01', label: 'Zero-Impression & Low-Click Bids', tag: 'Raise Carefully', color: 'bg-sky-400/20 text-sky-200 border-sky-400/30' },
              { step: '02', label: 'High-ACOS Bleeding Search Terms', tag: 'Trim / Negate', color: 'bg-amber-400/20 text-amber-200 border-amber-400/30' },
              { step: '03', label: 'Low-ACOS Winning Keywords', tag: 'Scale Budget', color: 'bg-emerald-400/20 text-emerald-200 border-emerald-400/30' },
              { step: '04', label: 'CTO Threshold Breaches', tag: 'Cap & Protect', color: 'bg-indigo-400/20 text-indigo-200 border-indigo-400/30' },
            ].map((row) => (
              <div key={row.step} className="flex items-center justify-between gap-3 bg-white/8 border border-white/10 rounded-lg px-3.5 py-2.5 text-xs">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="font-mono-num text-amber-300 font-semibold">{row.step}</span>
                  <span className="text-slate-100 truncate">{row.label}</span>
                </div>
                <span className={`font-mono-num text-[11px] font-semibold px-2 py-0.5 rounded border shrink-0 ${row.color}`}>
                  {row.tag}
                </span>
              </div>
            ))}
          </div>
          <div className="text-[11px] font-mono-num text-slate-300">Weekly bid calibration & Search Term Report governance</div>
        </div>
      );

    case 'data-placeholder-sheet':
      return (
        <div className="w-full h-full min-h-[260px] bg-gradient-to-br from-[#0F172A] via-[#1E293B] to-[#78350F] text-white p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden">
          <div className="flex items-center justify-between text-xs font-mono-num text-amber-300">
            <span>STR KEYWORD SPLIT & PERFORMANCE SHEET</span>
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="my-4 bg-white/10 backdrop-blur-xs border border-white/15 rounded-xl overflow-hidden text-xs font-mono-num">
            <div className="grid grid-cols-4 bg-black/30 px-3.5 py-2 text-amber-300 font-semibold">
              <span>Match Layer</span>
              <span>Signal</span>
              <span>Action</span>
              <span>Outcome</span>
            </div>
            {[
              ['Exact Core', 'High CVR', 'Defend Top Pos', 'Rank ↑'],
              ['Phrase Exp', 'Mid ACOS', 'Tune Bids', 'Scale'],
              ['Auto / Broad', 'New Queries', 'Harvest Winners', 'Expand'],
              ['Irrelevant', 'High Spend', 'Negative Exact', 'Waste ↓'],
            ].map((r) => (
              <div key={r[0]} className="grid grid-cols-4 px-3.5 py-2.5 border-t border-white/10 text-slate-200 items-center">
                <span className="font-semibold text-white">{r[0]}</span>
                <span className="text-slate-300">{r[1]}</span>
                <span className="text-sky-200">{r[2]}</span>
                <span className="text-emerald-300 font-semibold">{r[3]}</span>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono-num text-amber-100/80">
            <span>Built in Excel & Google Sheets</span>
            <Zap className="w-3.5 h-3.5 text-amber-300" />
          </div>
        </div>
      );

    default:
      return (
        <div className="w-full h-full min-h-[160px] bg-gradient-to-br from-[#0F172A] via-[#1E3A8A] to-[#0F172A] text-white p-6 flex flex-col items-center justify-center text-center">
          <Sparkles className="w-6 h-6 text-amber-400 mb-2" />
          <p className="text-sm font-medium text-slate-100 line-clamp-2 max-w-[220px]">{title}</p>
        </div>
      );
  }
};

const ToolEmblem: React.FC<{
  monogram: string;
  name: string;
  subtitle: string;
  gradient: string;
  tag: string;
}> = ({ monogram, name, subtitle, gradient, tag }) => (
  <div className={`w-full h-full min-h-[210px] bg-gradient-to-br ${gradient} text-white p-6 sm:p-8 flex flex-col justify-between relative overflow-hidden`}>
    <div className="absolute -right-8 -bottom-8 w-40 h-40 rounded-full bg-white/10 blur-2xl" />
    <div className="flex items-start justify-between relative">
      <div className="w-16 h-16 rounded-2xl bg-white/15 backdrop-blur-sm border border-white/25 flex items-center justify-center font-display font-bold text-2xl text-white tracking-tight shadow-lg">
        {monogram}
      </div>
      <span className="text-[11px] font-mono-num text-white/80">{tag}</span>
    </div>
    <div className="mt-8 relative">
      <div className="font-display font-bold text-2xl sm:text-3xl text-white tracking-tight">{name}</div>
      <div className="text-sm text-white/85 mt-1">{subtitle}</div>
    </div>
  </div>
);

export const SocialPlatformIcon: React.FC<{ platform: string; className?: string }> = ({
  platform,
  className = 'w-5 h-5',
}) => {
  switch (platform) {
    case 'LinkedIn':
      return <Linkedin className={className} />;
    case 'YouTube':
      return <Youtube className={className} />;
    case 'Instagram':
      return <Instagram className={className} />;
    case 'WhatsApp':
      return <MessageCircle className={className} />;
    case 'Email':
      return <Mail className={className} />;
    case 'Upwork':
      return <Briefcase className={className} />;
    case 'Fiverr':
      return <Award className={className} />;
    case 'Twitter':
      return <Share2 className={className} />;
    default:
      return <Globe className={className} />;
  }
};
