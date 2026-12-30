export type PageId = 'experience' | 'services' | 'contact';

export type BackgroundTheme =
  | 'white'
  | 'slate'
  | 'navy'
  | 'sand'
  | 'cobalt'
  | 'emerald'
  | 'sky'
  | 'amber-light'
  | 'indigo'
  | 'sunset';

export type TextSizeOption = 'sm' | 'base' | 'lg' | 'xl' | '2xl' | '3xl';

export type HeadingSizeOption = 'md' | 'lg' | 'xl' | '2xl' | '3xl';

export type ButtonStyleOption = 'primary' | 'amber' | 'outline' | 'dark';

export type CtaActionType = 'url' | 'page' | 'download';

export interface AttachmentFile {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  url: string; // data URL or workspace asset path
  uploadedAt: string;
}

export interface CtaButton {
  id: string;
  label: string;
  actionType: CtaActionType;
  target: string; // URL, PageId, or Attachment URL
  style: ButtonStyleOption;
  customBg?: string;
  customText?: string;
}

export interface StyleConfig {
  bgTheme?: BackgroundTheme;
  headingSize?: HeadingSizeOption;
  headingColor?: string;
  bodySize?: TextSizeOption;
  bodyColor?: string;
}

export interface MetricItem {
  id: string;
  value: string;
  label: string;
  detail?: string;
}

export interface SkillItem {
  id: string;
  title: string;
  description?: string;
}

export interface CardItem {
  id: string;
  kicker?: string;
  title: string;
  description: string;
  imageUrl?: string;
  imageAlt?: string;
  visualKey?: string; // maps to custom SVG/typographic card art
  document?: AttachmentFile | null;
  linkUrl?: string;
  linkLabel?: string;
  ctaButtons?: CtaButton[];
  titleColor?: string;
  textColor?: string;
  titleSize?: TextSizeOption;
  textSize?: TextSizeOption;
}

export interface ProofRow {
  id: string;
  kicker?: string;
  title: string;
  description: string;
  imageUrl?: string;
  imageAlt?: string;
  visualKey?: string;
  document?: AttachmentFile | null;
  highlights?: { label: string; value: string }[];
  externalLink?: string;
  externalLinkLabel?: string;
  ctaButtons?: CtaButton[];
  headingColor?: string;
  bodyColor?: string;
  headingSize?: HeadingSizeOption;
  bodySize?: TextSizeOption;
  uploadedAtLabel?: string;
}

export interface BrandItem {
  id: string;
  name: string;
  marketplace: 'USA' | 'UK' | 'India';
}

export interface ProductItem {
  id: string;
  name: string;
  category: string;
}

export interface SocialLinkItem {
  id: string;
  platform: 'LinkedIn' | 'YouTube' | 'Instagram' | 'Upwork' | 'Fiverr' | 'Twitter' | 'WhatsApp' | 'Email' | 'Website';
  label: string;
  handle: string;
  url: string;
  description?: string;
}

export interface ContactDetailItem {
  id: string;
  label: string;
  value: string;
  href?: string;
  copyable?: boolean;
  type: 'text' | 'email' | 'phone' | 'link' | 'meeting' | 'location';
}

export type SectionType =
  | 'hero-about'
  | 'skills'
  | 'ad-types'
  | 'brands'
  | 'products'
  | 'proof-rows'
  | 'tools-rows'
  | 'cta-banner'
  | 'services-intro'
  | 'services-grid'
  | 'contact-intro'
  | 'contact-details'
  | 'social-links'
  | 'custom-split'
  | 'custom-grid'
  | 'custom-wide';

export interface PortfolioSection {
  id: string;
  pageId: PageId;
  navLabel: string;
  sectionIndex?: string; // e.g., "01", "02"
  type: SectionType;
  kicker?: string;
  title: string;
  subtitle?: string;
  bodyParagraphs?: string[];
  badgeText?: string; // quiet unboxed text
  imageUrl?: string;
  imageAlt?: string;
  imageSide?: 'left' | 'right';
  document?: AttachmentFile | null;
  ctaButtons?: CtaButton[];
  style?: StyleConfig;
  layout?: 'split' | 'full-image';
  gridColumns?: number; // 2 to 8 columns for card grids
  // Type-specific payloads
  metrics?: MetricItem[];
  skills?: SkillItem[];
  optimizationStrategies?: string[];
  reportTypes?: string[];
  newInAmazon?: string[];
  cards?: CardItem[];
  rows?: ProofRow[];
  brands?: BrandItem[];
  products?: ProductItem[];
  contactDetails?: ContactDetailItem[];
  socialLinks?: SocialLinkItem[];
}

export interface PortfolioSettings {
  brandName: string;
  roleLine: string;
  accentColor: string;
  globalTextScale: number; // 0.9 to 1.2
  footerNote: string;
  ownerPin?: string;
  defaultResume: AttachmentFile;
}

export interface PortfolioData {
  version: number;
  updatedAt: string;
  settings: PortfolioSettings;
  sections: PortfolioSection[];
}

export interface EditTarget {
  kind: 'section' | 'card' | 'row' | 'social' | 'brand' | 'product' | 'skill';
  sectionId: string;
  itemId?: string;
}
