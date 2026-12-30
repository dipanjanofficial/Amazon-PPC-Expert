import React, { useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Edit3,
  Mail,
  MapPin,
  Phone,
  Plus,
  Send,
  Trash2,
  User,
  Video,
  Link2,
} from 'lucide-react';
import { ContactDetailItem, SocialLinkItem } from '../types/portfolio';
import { copyTextToClipboard, sanitizeHref } from '../utils/storage';
import { SocialPlatformIcon } from './MediaVisuals';

const CONTACT_COLORS: Record<ContactDetailItem['type'], string> = {
  text: 'bg-slate-900 text-white',
  email: 'bg-blue-600 text-white',
  phone: 'bg-emerald-600 text-white',
  link: 'bg-[#0A66C2] text-white',
  meeting: 'bg-indigo-600 text-white',
  location: 'bg-amber-500 text-[#0B1221]',
};

const SOCIAL_THEMES: Record<string, { bg: string; iconBg: string; border: string; linkText: string }> = {
  LinkedIn: {
    bg: 'bg-gradient-to-br from-[#0A66C2] to-[#004182] text-white',
    iconBg: 'bg-white/15 text-white',
    border: 'border-blue-500/40',
    linkText: 'text-sky-200 hover:text-white',
  },
  YouTube: {
    bg: 'bg-gradient-to-br from-[#DC2626] to-[#991B1B] text-white',
    iconBg: 'bg-white/15 text-white',
    border: 'border-red-500/40',
    linkText: 'text-red-100 hover:text-white',
  },
  Instagram: {
    bg: 'bg-gradient-to-br from-[#833AB4] via-[#E1306C] to-[#F77737] text-white',
    iconBg: 'bg-white/15 text-white',
    border: 'border-pink-400/40',
    linkText: 'text-pink-100 hover:text-white',
  },
  WhatsApp: {
    bg: 'bg-gradient-to-br from-[#16A34A] to-[#065F46] text-white',
    iconBg: 'bg-white/15 text-white',
    border: 'border-emerald-500/40',
    linkText: 'text-emerald-100 hover:text-white',
  },
  Upwork: {
    bg: 'bg-gradient-to-br from-[#14A800] to-[#0B6B00] text-white',
    iconBg: 'bg-white/15 text-white',
    border: 'border-green-500/40',
    linkText: 'text-green-100 hover:text-white',
  },
  default: {
    bg: 'bg-gradient-to-br from-[#0F172A] to-[#1E3A8A] text-white',
    iconBg: 'bg-white/15 text-amber-300',
    border: 'border-slate-700',
    linkText: 'text-amber-300 hover:text-white',
  },
};

interface ContactDetailsBlockProps {
  details: ContactDetailItem[];
  onNotify: (msg: string) => void;
  isDarkBg?: boolean;
}

export const ContactDetailsBlock: React.FC<ContactDetailsBlockProps> = ({
  details,
  onNotify,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    marketplace: 'Amazon USA',
    adSpend: '',
    message: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const handleCopy = async (id: string, value: string) => {
    const ok = await copyTextToClipboard(value);
    if (ok) {
      setCopiedId(id);
      onNotify(`Copied “${value}”`);
      setTimeout(() => setCopiedId(null), 1800);
    }
  };

  const renderIcon = (type: ContactDetailItem['type']) => {
    const cls = 'w-5 h-5';
    switch (type) {
      case 'email':
        return <Mail className={cls} />;
      case 'phone':
        return <Phone className={cls} />;
      case 'link':
        return <Link2 className={cls} />;
      case 'meeting':
        return <Video className={cls} />;
      case 'location':
        return <MapPin className={cls} />;
      default:
        return <User className={cls} />;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!formState.name.trim()) nextErrors.name = 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formState.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (formState.message.trim().length < 10) {
      nextErrors.message = 'Please share a brief note about your Amazon account (10+ characters).';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitted(true);
    const subject = encodeURIComponent(`Amazon PPC Inquiry from ${formState.name.trim()} (${formState.marketplace})`);
    const body = encodeURIComponent(
      `Name: ${formState.name.trim()}\nEmail: ${formState.email.trim()}\nMarketplace: ${formState.marketplace}\nMonthly Ad Spend: ${formState.adSpend || 'Not specified'}\n\nMessage:\n${formState.message.trim()}`
    );
    window.location.href = `mailto:dipanjanofficial66@gmail.com?subject=${subject}&body=${body}`;
    onNotify('Opening your email client with the inquiry details.');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-6 space-y-3.5">
        {details.map((item) => (
          <div
            key={item.id}
            className="p-4 sm:p-5 rounded-2xl border border-blue-200/70 bg-white shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all flex items-start justify-between gap-4"
          >
            <div className="flex items-start gap-4 min-w-0">
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${CONTACT_COLORS[item.type]}`}>
                {renderIcon(item.type)}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-mono-num text-slate-500">{item.label}</div>
                {item.href ? (
                  <a
                    href={sanitizeHref(item.href)}
                    target={item.href.startsWith('http') ? '_blank' : undefined}
                    rel={item.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                    className="font-bold text-sm sm:text-base mt-0.5 inline-flex items-center gap-1 text-[#0B1221] hover:text-blue-700 hover:underline break-all"
                  >
                    {item.value}
                    {item.href.startsWith('http') && <ArrowUpRight className="w-4 h-4 shrink-0 text-[#D97706]" />}
                  </a>
                ) : (
                  <div className="font-bold text-sm sm:text-base mt-0.5 text-[#0B1221]">{item.value}</div>
                )}
              </div>
            </div>

            {item.copyable && (
              <button
                type="button"
                onClick={() => handleCopy(item.id, item.href?.startsWith('http') ? item.href : item.value)}
                aria-label={`Copy ${item.label}`}
                className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:text-[#0B1221] hover:bg-slate-50 shrink-0 transition-colors"
              >
                {copiedId === item.id ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="lg:col-span-6 p-6 sm:p-8 rounded-2xl border border-slate-800 bg-[#0B1221] text-white shadow-xl">
        <h3 className="font-display font-bold text-2xl tracking-tight text-white">
          Start a Project Discussion
        </h3>
        <p className="text-sm mt-2 mb-6 text-slate-300">
          Share your marketplace and monthly goals. Submitting opens a ready-to-send email directly to Dipanjan for a Google Meet or Zoom strategy call.
        </p>

        {submitted ? (
          <div className="p-6 rounded-xl bg-emerald-500/15 border border-emerald-400/40 space-y-3">
            <div className="font-display font-bold text-emerald-300 text-lg">Inquiry Ready to Send</div>
            <p className="text-sm text-emerald-50">
              Your email app has been launched with your message addressed to <strong>dipanjanofficial66@gmail.com</strong>. You can also reach out directly on WhatsApp at <strong>+91 7001093722</strong>.
            </p>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <a
                href="https://wa.me/917001093722"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-emerald-500 text-white hover:bg-emerald-600"
              >
                Message on WhatsApp
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setFormState({ name: '', email: '', marketplace: 'Amazon USA', adSpend: '', message: '' });
                }}
                className="px-4 py-2 text-xs font-semibold rounded-lg border border-emerald-300/40 text-emerald-100 hover:bg-emerald-500/20"
              >
                Send Another Inquiry
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5 text-slate-200">Your Name *</label>
                <input
                  type="text"
                  value={formState.name}
                  onChange={(e) => setFormState((s) => ({ ...s, name: e.target.value }))}
                  placeholder="Full name or brand"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-700 bg-slate-900 text-white placeholder:text-slate-500"
                />
                {errors.name && <p className="text-xs text-amber-300 mt-1">{errors.name}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5 text-slate-200">Work Email *</label>
                <input
                  type="email"
                  value={formState.email}
                  onChange={(e) => setFormState((s) => ({ ...s, email: e.target.value }))}
                  placeholder="you@company.com"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-700 bg-slate-900 text-white placeholder:text-slate-500"
                />
                {errors.email && <p className="text-xs text-amber-300 mt-1">{errors.email}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5 text-slate-200">Amazon Marketplace</label>
                <select
                  value={formState.marketplace}
                  onChange={(e) => setFormState((s) => ({ ...s, marketplace: e.target.value }))}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-700 bg-slate-900 text-white"
                >
                  <option>Amazon USA</option>
                  <option>Amazon UK</option>
                  <option>Amazon India</option>
                  <option>Multiple Marketplaces</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5 text-slate-200">Monthly Ad Spend (Optional)</label>
                <input
                  type="text"
                  value={formState.adSpend}
                  onChange={(e) => setFormState((s) => ({ ...s, adSpend: e.target.value }))}
                  placeholder="e.g. $5,000 / mo"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-700 bg-slate-900 text-white placeholder:text-slate-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5 text-slate-200">Account Goals & Details *</label>
              <textarea
                rows={4}
                value={formState.message}
                onChange={(e) => setFormState((s) => ({ ...s, message: e.target.value }))}
                placeholder="Share your product category, current ACOS/TACOS goals, or whether you need an account audit or full monthly management."
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-700 bg-slate-900 text-white placeholder:text-slate-500"
              />
              {errors.message && <p className="text-xs text-amber-300 mt-1">{errors.message}</p>}
            </div>

            <button
              type="submit"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-bold rounded-xl bg-[#F59E0B] text-[#0B1221] hover:bg-[#D97706] hover:text-white transition-colors shadow-lg shadow-amber-500/20"
            >
              <Send className="w-4 h-4" />
              Send Project Inquiry
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

interface SocialLinksBlockProps {
  links: SocialLinkItem[];
  isEditMode: boolean;
  onAddSocial: () => void;
  onEditSocial: (item: SocialLinkItem) => void;
  onDeleteSocial: (id: string) => void;
  isDarkBg?: boolean;
}

export const SocialLinksBlock: React.FC<SocialLinksBlockProps> = ({
  links,
  isEditMode,
  onAddSocial,
  onEditSocial,
  onDeleteSocial,
}) => {
  return (
    <div className="space-y-5">
      {isEditMode && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onAddSocial}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#0B1221] text-white hover:bg-slate-800 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Social Platform
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {links.map((item) => {
          const theme = SOCIAL_THEMES[item.platform] || SOCIAL_THEMES.default;
          return (
            <div
              key={item.id}
              className={`relative rounded-2xl border p-6 flex flex-col justify-between shadow-lg hover:-translate-y-1 transition-transform ${theme.bg} ${theme.border}`}
            >
              {isEditMode && (
                <div className="absolute top-2.5 right-2.5 flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onEditSocial(item)}
                    aria-label={`Edit ${item.label}`}
                    className="p-1.5 rounded-md bg-white/95 text-slate-800 hover:text-[#D97706]"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteSocial(item.id)}
                    aria-label={`Delete ${item.label}`}
                    className="p-1.5 rounded-md bg-white/95 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <div>
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-5 backdrop-blur-sm ${theme.iconBg}`}>
                  <SocialPlatformIcon platform={item.platform} className="w-6 h-6" />
                </div>
                <h3 className="font-display font-bold text-xl text-white">{item.label}</h3>
                <p className="text-xs font-mono-num mt-0.5 truncate text-white/80">{item.handle}</p>
                {item.description && (
                  <p className="text-sm mt-3 leading-relaxed text-white/90">{item.description}</p>
                )}
              </div>

              <a
                href={sanitizeHref(item.url)}
                target="_blank"
                rel="noopener noreferrer"
                className={`mt-6 inline-flex items-center gap-1.5 text-sm font-bold transition-colors ${theme.linkText}`}
              >
                Connect on {item.platform}
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          );
        })}
      </div>
    </div>
  );
};
