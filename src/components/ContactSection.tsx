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
  Trash2,
  User,
  Video,
  Link2,
} from 'lucide-react';
import { ContactDetailItem, SocialLinkItem } from '../types/portfolio';
import { copyTextToClipboard, sanitizeHref } from '../utils/storage';
import { SafeImage, SocialPlatformIcon } from './MediaVisuals';

const CONTACT_COLORS: Record<ContactDetailItem['type'], string> = {
  text: 'bg-slate-900 text-white',
  email: 'bg-blue-600 text-white',
  phone: 'bg-emerald-600 text-white',
  link: 'bg-[#0A66C2] text-white',
  meeting: 'bg-indigo-600 text-white',
  location: 'bg-amber-500 text-[#0B1221]',
};

const LABEL_BADGE_STYLES: Record<string, string> = {
  default: 'text-blue-800 bg-blue-50 border-blue-200',
  email: 'text-blue-800 bg-blue-50 border-blue-200',
  phone: 'text-emerald-800 bg-emerald-50 border-emerald-200',
  meeting: 'text-indigo-800 bg-indigo-50 border-indigo-200',
  location: 'text-amber-900 bg-amber-50 border-amber-300',
  youtube: 'text-red-700 bg-red-50 border-red-200',
  instagram: 'text-pink-700 bg-pink-50 border-pink-200',
  linkedin: 'text-[#0A66C2] bg-sky-50 border-sky-200',
};

const SOCIAL_THEMES: Record<string, { bg: string; iconBg: string; border: string; btnCls: string }> = {
  LinkedIn: {
    bg: 'bg-gradient-to-br from-[#0A66C2] to-[#004182] text-white',
    iconBg: 'bg-white/15 text-white',
    border: 'border-blue-500/40',
    btnCls: 'bg-white/15 hover:bg-white/25 text-white border border-white/25',
  },
  WhatsApp: {
    bg: 'bg-gradient-to-br from-[#16A34A] to-[#065F46] text-white',
    iconBg: 'bg-white/15 text-white',
    border: 'border-emerald-500/40',
    btnCls: 'bg-white/15 hover:bg-white/25 text-white border border-white/25',
  },
  YouTube: {
    bg: 'bg-gradient-to-br from-[#DC2626] to-[#991B1B] text-white',
    iconBg: 'bg-white/15 text-white',
    border: 'border-red-500/40',
    btnCls: 'bg-white/15 hover:bg-white/25 text-white border border-white/25',
  },
  Instagram: {
    bg: 'bg-gradient-to-br from-[#833AB4] via-[#E1306C] to-[#F77737] text-white',
    iconBg: 'bg-white/15 text-white',
    border: 'border-pink-400/40',
    btnCls: 'bg-white/15 hover:bg-white/25 text-white border border-white/25',
  },
  Upwork: {
    bg: 'bg-gradient-to-br from-[#14A800] to-[#0B6B00] text-white',
    iconBg: 'bg-white/15 text-white',
    border: 'border-green-500/40',
    btnCls: 'bg-white/15 hover:bg-white/25 text-white border border-white/25',
  },
  default: {
    bg: 'bg-gradient-to-br from-[#0F172A] to-[#1E3A8A] text-white',
    iconBg: 'bg-white/15 text-amber-300',
    border: 'border-slate-700',
    btnCls: 'bg-white/15 hover:bg-white/25 text-white border border-white/25',
  },
};

function getPlatformAccent(item: ContactDetailItem) {
  const lower = item.label.toLowerCase();
  if (lower.includes('youtube')) {
    return {
      iconBg: 'bg-gradient-to-br from-[#DC2626] to-[#991B1B] text-white',
      badge: LABEL_BADGE_STYLES.youtube,
      platform: 'YouTube' as const,
    };
  }
  if (lower.includes('instagram')) {
    return {
      iconBg: 'bg-gradient-to-br from-[#833AB4] via-[#E1306C] to-[#F77737] text-white',
      badge: LABEL_BADGE_STYLES.instagram,
      platform: 'Instagram' as const,
    };
  }
  if (lower.includes('linkedin')) {
    return {
      iconBg: 'bg-gradient-to-br from-[#0A66C2] to-[#004182] text-white',
      badge: LABEL_BADGE_STYLES.linkedin,
      platform: 'LinkedIn' as const,
    };
  }
  if (lower.includes('whatsapp')) {
    return {
      iconBg: 'bg-gradient-to-br from-[#16A34A] to-[#065F46] text-white',
      badge: LABEL_BADGE_STYLES.phone,
      platform: 'WhatsApp' as const,
    };
  }
  return {
    iconBg: CONTACT_COLORS[item.type],
    badge: LABEL_BADGE_STYLES[item.type] || LABEL_BADGE_STYLES.default,
    platform: null,
  };
}

interface ContactDetailsBlockProps {
  details: ContactDetailItem[];
  imageUrl?: string;
  imageAlt?: string;
  onNotify: (msg: string) => void;
  isDarkBg?: boolean;
}

export const ContactDetailsBlock: React.FC<ContactDetailsBlockProps> = ({
  details,
  imageUrl,
  imageAlt,
  onNotify,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (id: string, value: string) => {
    const ok = await copyTextToClipboard(value);
    if (ok) {
      setCopiedId(id);
      onNotify(`Copied “${value}”`);
      setTimeout(() => setCopiedId(null), 1800);
    }
  };

  const renderIcon = (item: ContactDetailItem) => {
    const accent = getPlatformAccent(item);
    const cls = 'w-5 h-5';
    if (accent.platform) {
      return <SocialPlatformIcon platform={accent.platform} className={cls} />;
    }
    switch (item.type) {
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

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
      {/* Left Side: Highlighted Direct Contact Details */}
      <div className="lg:col-span-7 space-y-4">
        {details.map((item) => {
          const accent = getPlatformAccent(item);
          const displayLabel = item.label.endsWith(':') ? item.label : `${item.label}:`;
          return (
            <div
              key={item.id}
              className="p-4 sm:p-5 rounded-2xl border border-blue-200/80 bg-white shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all flex items-center justify-between gap-4"
            >
              <div className="flex items-start sm:items-center gap-4 min-w-0">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${accent.iconBg}`}>
                  {renderIcon(item)}
                </div>
                <div className="min-w-0">
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded-md border font-display font-bold text-sm sm:text-base tracking-tight ${accent.badge}`}
                  >
                    {displayLabel}
                  </span>
                  <div className="mt-1.5">
                    {item.href ? (
                      <a
                        href={sanitizeHref(item.href)}
                        target={item.href.startsWith('http') ? '_blank' : undefined}
                        rel={item.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                        className="font-bold text-base sm:text-lg inline-flex items-center gap-1.5 text-[#0B1221] hover:text-blue-700 hover:underline break-all"
                      >
                        {item.value}
                        {item.href.startsWith('http') && <ArrowUpRight className="w-4 h-4 shrink-0 text-[#D97706]" />}
                      </a>
                    ) : (
                      <div className="font-bold text-base sm:text-lg text-[#0B1221] leading-snug">{item.value}</div>
                    )}
                  </div>
                </div>
              </div>

              {item.copyable && (
                <button
                  type="button"
                  onClick={() => handleCopy(item.id, item.href?.startsWith('http') ? item.href : item.value)}
                  aria-label={`Copy ${item.label}`}
                  title={`Copy ${item.label}`}
                  className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-600 hover:text-[#0B1221] hover:bg-blue-50 hover:border-blue-200 shrink-0 transition-colors"
                >
                  {copiedId === item.id ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Right Side: Profile Portrait Card */}
      <div className="lg:col-span-5 lg:sticky lg:top-40">
        <div className="rounded-3xl overflow-hidden shadow-2xl border border-blue-200/80 bg-[#0B1221]">
          <div className="relative aspect-[4/4.3] overflow-hidden bg-gradient-to-br from-slate-800 to-[#0B1221]">
            <SafeImage
              src={imageUrl}
              alt={imageAlt || 'Dipanjan Das — Amazon PPC Expert'}
              fallbackTitle="Dipanjan Das"
              isPortrait={true}
              className="w-full h-full object-cover object-top"
            />
            <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0B1221] via-[#0B1221]/60 to-transparent pointer-events-none" />
          </div>
          <div className="px-6 py-5 bg-[#0B1221] border-t border-white/10 text-center">
            <div className="font-display font-bold text-xl sm:text-2xl text-white tracking-tight">
              Dipanjan Das
            </div>
            <p className="text-sm sm:text-base font-bold text-amber-300 mt-1.5 leading-snug">
              Amazon PPC Expert with 5 Years + Experience
            </p>
          </div>
        </div>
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
              className={`relative rounded-2xl border p-6 flex flex-col justify-between shadow-xl hover:-translate-y-1.5 transition-all ${theme.bg} ${theme.border}`}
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
                <h3 className="font-display font-bold text-2xl text-white">{item.label}</h3>
                <p className="text-sm font-mono-num mt-1 truncate text-white/90">{item.handle}</p>
                {item.description && (
                  <p className="text-sm mt-3 leading-relaxed text-white/95">{item.description}</p>
                )}
              </div>

              <a
                href={sanitizeHref(item.url)}
                target="_blank"
                rel="noopener noreferrer"
                className={`mt-6 w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-colors ${theme.btnCls}`}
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
