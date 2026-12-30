import React, { useState } from 'react';
import {
  ArrowRight,
  BarChart2,
  FileSpreadsheet,
  Layers,
  Search,
  SlidersHorizontal,
  TrendingUp,
} from 'lucide-react';

const LOOP_STAGES = [
  {
    id: 'research',
    step: '01',
    label: 'Keyword Research',
    color: 'from-blue-600 to-sky-500',
    icon: Search,
    summary: 'Deep reverse-ASIN and search-term discovery using Helium10 and Amazon Pi to isolate buyer-intent terms before spending a rupee or dollar.',
  },
  {
    id: 'launch',
    step: '02',
    label: 'SP · SB · SD Launch',
    color: 'from-amber-500 to-orange-500',
    icon: Layers,
    summary: 'Structured campaign separation by match type, product group, and funnel stage so budgets flow cleanly without internal cannibalization.',
  },
  {
    id: 'str',
    step: '03',
    label: 'STR Analysis',
    color: 'from-emerald-600 to-teal-500',
    icon: FileSpreadsheet,
    summary: 'Weekly Excel & Google Sheets review to split winning queries, spot wasted clicks, and negate irrelevant search terms systematically.',
  },
  {
    id: 'bids',
    step: '04',
    label: 'Bid & ACOS Control',
    color: 'from-indigo-600 to-blue-600',
    icon: SlidersHorizontal,
    summary: 'Precision bid adjustments for low-impression targets, high-ACOS leakage, low-ACOS winners, and CTO threshold limits.',
  },
  {
    id: 'scale',
    step: '05',
    label: 'Profitable Scale',
    color: 'from-teal-600 to-emerald-500',
    icon: TrendingUp,
    summary: 'Reallocate monthly budget toward high-converting campaigns and expand into Audience, B2B, and Creative Agent formats.',
  },
];

export const GrowthLoopWidget: React.FC = () => {
  const [activeId, setActiveId] = useState<string>('research');
  const active = LOOP_STAGES.find((s) => s.id === activeId) || LOOP_STAGES[0];

  return (
    <div className="rounded-2xl bg-[#0B1221] text-white p-6 sm:p-8 border border-slate-800 shadow-xl relative overflow-hidden">
      <div className="absolute -right-20 -top-20 w-72 h-72 rounded-full bg-blue-600/15 blur-3xl pointer-events-none" />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6 relative">
        <div>
          <div className="text-[11px] font-mono-num text-amber-400">PROVEN EXECUTION WORKFLOW</div>
          <h3 className="font-display font-bold text-xl sm:text-2xl text-white mt-0.5">
            5-Step Amazon PPC Optimization Loop
          </h3>
        </div>
        <span className="text-xs text-slate-400">Click any stage to inspect</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 relative">
        {LOOP_STAGES.map((stage, idx) => {
          const Icon = stage.icon;
          const isActive = stage.id === activeId;
          return (
            <button
              key={stage.id}
              type="button"
              onClick={() => setActiveId(stage.id)}
              className={`group relative text-left p-4 rounded-xl border transition-all ${
                isActive
                  ? 'bg-white/12 border-amber-400/70 shadow-lg'
                  : 'bg-white/5 border-white/10 hover:bg-white/10'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${stage.color} flex items-center justify-center shadow-sm`}>
                  <Icon className="w-4 h-4 text-white" />
                </div>
                <span className="font-mono-num text-xs text-slate-400">{stage.step}</span>
              </div>
              <div className="font-display font-bold text-sm text-white leading-snug">{stage.label}</div>
              {idx < LOOP_STAGES.length - 1 && (
                <ArrowRight className="hidden lg:block w-3.5 h-3.5 text-slate-500 absolute -right-2.5 top-1/2 -translate-y-1/2 z-10" />
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-5 p-4 sm:p-5 rounded-xl bg-white/8 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 relative">
        <div className="flex items-start gap-3">
          <span className={`px-2.5 py-1 rounded-md bg-gradient-to-br ${active.color} text-xs font-mono-num font-bold text-white shrink-0`}>
            {active.step}
          </span>
          <div>
            <div className="font-display font-bold text-base text-white">{active.label}</div>
            <p className="text-sm text-slate-300 mt-0.5 leading-relaxed">{active.summary}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

interface ReportSpec {
  name: string;
  focus: string;
  metrics: string[];
  action: string;
}

const REPORT_SPECS: ReportSpec[] = [
  {
    name: 'Campaign Manager Ad Sales & Total Sales',
    focus: 'Executive Monthly Account Health',
    metrics: ['Total Revenue', 'Ad Sales', 'Organic Ratio', 'TACOS %'],
    action: 'Checks whether ad spend is genuinely lifting total seller revenue rather than only cannibalizing organic orders.',
  },
  {
    name: 'Ad Type Report',
    focus: 'SP vs SB vs SD Mix',
    metrics: ['Spend Share', 'Sales Share', 'ROAS', 'ACOS %'],
    action: 'Balances budget allocation across Sponsored Products, Sponsored Brands, and Sponsored Display for maximum blended efficiency.',
  },
  {
    name: 'Cost Type Report',
    focus: 'CPC vs vCPM Efficiency',
    metrics: ['Cost Model', 'Impressions', 'Clicks', 'Conversion Rate'],
    action: 'Evaluates cost-per-click versus viewable impression spend to prevent low-intent display leakage.',
  },
  {
    name: 'Match Type Report',
    focus: 'Exact, Phrase, Broad & Auto',
    metrics: ['Click Share', 'Order Share', 'CPC', 'ACOS %'],
    action: 'Identifies which match types drive profitable scale versus exploratory spend that needs tighter bid caps.',
  },
  {
    name: 'STR Keyword Split Report',
    focus: 'Root Word & Query Clustering',
    metrics: ['Search Term', 'Order Count', 'Spend Waste', 'CVR %'],
    action: 'Groups customer queries to reveal hidden high-converting keyword roots and immediate negative-match candidates.',
  },
  {
    name: 'STR Keyword Performance Report',
    focus: 'Term-Level Profitability',
    metrics: ['Query Spend', 'Sales', 'ACOS %', 'Clicks'],
    action: 'Separates proven winners ready for exact-match graduation from bleeding terms wasting daily budget.',
  },
  {
    name: 'Placement Report',
    focus: 'Top of Search vs Product Pages',
    metrics: ['Placement', 'Bid Modifier', 'CVR %', 'ACOS %'],
    action: 'Tunes Top-of-Search and Rest-of-Search modifiers so budget prioritizes placements with the strongest return.',
  },
  {
    name: 'ASIN Performance Report',
    focus: 'SKU-Level Profitability',
    metrics: ['ASIN', 'Ad Spend', 'Total Units', 'TACOS %'],
    action: 'Flags hero SKUs to scale aggressively and pauses or fixes ad spend on slow-converting variations.',
  },
  {
    name: 'Category Performance Report',
    focus: 'Portfolio & Seasonality View',
    metrics: ['Category', 'MoM Growth', 'Budget Pacing', 'ROAS'],
    action: 'Directs next month’s strategic budget toward categories entering peak buyer demand.',
  },
];

export const ReportExplorerWidget: React.FC = () => {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const current = REPORT_SPECS[selectedIdx];

  return (
    <div className="mt-8 rounded-2xl border border-amber-200 bg-white shadow-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12">
      <div className="lg:col-span-5 bg-[#FFFBEB] border-b lg:border-b-0 lg:border-r border-amber-200/80 p-5">
        <div className="flex items-center gap-2 text-xs font-mono-num text-amber-800 mb-3">
          <BarChart2 className="w-4 h-4 text-[#D97706]" />
          <span>9 EXCEL & SHEETS REPORTS</span>
        </div>
        <div className="space-y-1.5 max-h-[380px] overflow-y-auto clean-scroll pr-1">
          {REPORT_SPECS.map((rep, idx) => {
            const active = idx === selectedIdx;
            return (
              <button
                key={rep.name}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm transition-all flex items-center gap-3 ${
                  active
                    ? 'bg-[#0B1221] text-white font-semibold shadow-sm'
                    : 'text-slate-700 hover:bg-amber-100/70'
                }`}
              >
                <span className={`font-mono-num text-xs shrink-0 ${active ? 'text-amber-400' : 'text-amber-700'}`}>
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="truncate">{rep.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between bg-white">
        <div>
          <div className="text-xs font-mono-num text-[#B45309]">{current.focus}</div>
          <h3 className="font-display font-bold text-2xl text-[#0B1221] mt-1 tracking-tight">
            {current.name}
          </h3>
          <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed">
            {current.action}
          </p>

          <div className="mt-6">
            <div className="text-xs font-mono-num text-slate-400 mb-2.5">KEY COLUMNS TRACKED</div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {current.metrics.map((m) => (
                <div
                  key={m}
                  className="px-3.5 py-3 rounded-xl bg-slate-50 border border-slate-200/80 text-center font-display font-bold text-sm text-[#0B1221]"
                >
                  {m}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-mono-num">
          <span>Prepared in Microsoft Excel & Google Sheets</span>
          <span className="text-amber-700 font-semibold">Report {String(selectedIdx + 1).padStart(2, '0')} / 09</span>
        </div>
      </div>
    </div>
  );
};
