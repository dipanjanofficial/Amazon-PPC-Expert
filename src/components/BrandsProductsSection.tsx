import React, { useMemo, useState } from 'react';
import { Plus, Search, Trash2, X } from 'lucide-react';
import { BrandItem, ProductItem } from '../types/portfolio';
import { generateId } from '../utils/storage';

const MARKET_COLORS: Record<'USA' | 'UK' | 'India', { tab: string; stripe: string; label: string }> = {
  USA: { tab: 'bg-amber-500 text-[#0B1221]', stripe: 'border-t-amber-500', label: 'text-amber-700' },
  UK: { tab: 'bg-blue-600 text-white', stripe: 'border-t-blue-600', label: 'text-blue-700' },
  India: { tab: 'bg-emerald-600 text-white', stripe: 'border-t-emerald-600', label: 'text-emerald-700' },
};

interface BrandsBlockProps {
  brands: BrandItem[];
  isEditMode: boolean;
  onUpdateBrands: (next: BrandItem[]) => void;
  isDarkBg?: boolean;
}

export const BrandsBlock: React.FC<BrandsBlockProps> = ({
  brands,
  isEditMode,
  onUpdateBrands,
  isDarkBg = false,
}) => {
  const [marketplaceFilter, setMarketplaceFilter] = useState<'All' | 'USA' | 'UK' | 'India'>('All');
  const [query, setQuery] = useState('');
  const [newName, setNewName] = useState('');
  const [newMarket, setNewMarket] = useState<'USA' | 'UK' | 'India'>('India');

  const counts = useMemo(() => {
    const usa = brands.filter((b) => b.marketplace === 'USA').length;
    const uk = brands.filter((b) => b.marketplace === 'UK').length;
    const india = brands.filter((b) => b.marketplace === 'India').length;
    return { All: brands.length, USA: usa, UK: uk, India: india };
  }, [brands]);

  const marqueeRowA = useMemo(() => [...brands.slice(0, 28), ...brands.slice(0, 28)], [brands]);
  const marqueeRowB = useMemo(() => [...brands.slice(28), ...brands.slice(28)], [brands]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return brands.filter((b) => {
      if (marketplaceFilter !== 'All' && b.marketplace !== marketplaceFilter) return false;
      if (q && !b.name.toLowerCase().includes(q) && !b.marketplace.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [brands, marketplaceFilter, query]);

  const groupedOrder: ('USA' | 'UK' | 'India')[] =
    marketplaceFilter === 'All' ? ['USA', 'UK', 'India'] : [marketplaceFilter];

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    onUpdateBrands([{ id: generateId('brand'), name: trimmed, marketplace: newMarket }, ...brands]);
    setNewName('');
  };

  const handleRemove = (id: string) => {
    onUpdateBrands(brands.filter((b) => b.id !== id));
  };

  return (
    <div className="space-y-8">
      {/* Animated Flagship Brand Marquee */}
      <div className="rounded-2xl bg-[#0B1221] text-white py-5 overflow-hidden border border-slate-800 space-y-3 shadow-lg">
        <div className="animate-marquee gap-4 px-2">
          {marqueeRowA.map((b, i) => (
            <span
              key={`a_${b.id}_${i}`}
              className="px-4 py-1.5 rounded-lg bg-white/8 border border-white/10 font-display font-semibold text-sm text-white whitespace-nowrap tracking-tight"
            >
              {b.name}
            </span>
          ))}
        </div>
        {marqueeRowB.length > 0 && (
          <div className="animate-marquee-reverse gap-4 px-2">
            {marqueeRowB.map((b, i) => (
              <span
                key={`b_${b.id}_${i}`}
                className="px-4 py-1.5 rounded-lg bg-blue-500/10 border border-blue-400/20 font-display font-semibold text-sm text-sky-100 whitespace-nowrap tracking-tight"
              >
                {b.name}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Interactive Marketplace Filter & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div
          className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-white border border-blue-200/80 shadow-xs"
          role="tablist"
          aria-label="Filter brands by Amazon marketplace"
        >
          {(['All', 'USA', 'UK', 'India'] as const).map((mkt) => {
            const active = marketplaceFilter === mkt;
            const activeStyle =
              mkt === 'All' ? 'bg-[#0B1221] text-white' : MARKET_COLORS[mkt].tab;
            return (
              <button
                key={mkt}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMarketplaceFilter(mkt)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 ${
                  active ? `${activeStyle} shadow-sm` : 'text-slate-600 hover:text-[#0B1221] hover:bg-slate-100'
                }`}
              >
                {mkt === 'All' ? 'All Marketplaces' : `Amazon ${mkt}`} ({counts[mkt]})
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search any brand..."
            aria-label="Search brand name"
            className="w-full pl-9 pr-8 py-2.5 text-sm rounded-xl border border-blue-200/80 bg-white text-[#0B1221] placeholder:text-slate-400 shadow-xs"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear brand search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Add Brand Inline Form (Owner Studio Mode Only) */}
      {isEditMode && (
        <form
          onSubmit={handleAdd}
          className="flex flex-wrap items-center gap-3 p-4 rounded-xl bg-amber-50 border border-amber-300"
        >
          <span className="text-xs font-semibold text-amber-900">Add New Brand:</span>
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Brand name"
            className="flex-1 min-w-[180px] px-3 py-2 text-sm rounded-lg bg-white border border-amber-300 text-[#0B1221]"
          />
          <select
            value={newMarket}
            onChange={(e) => setNewMarket(e.target.value as 'USA' | 'UK' | 'India')}
            aria-label="Select marketplace"
            className="px-3 py-2 text-sm rounded-lg bg-white border border-amber-300 text-[#0B1221]"
          >
            <option value="USA">Amazon USA</option>
            <option value="UK">Amazon UK</option>
            <option value="India">Amazon India</option>
          </select>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#0B1221] text-white hover:bg-slate-800 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Brand
          </button>
        </form>
      )}

      {/* Marketplace Brand Cards */}
      {filtered.length === 0 ? (
        <div className="py-12 text-center border border-dashed border-blue-300 rounded-xl bg-white">
          <p className="text-sm text-slate-500">No brands match “{query}”.</p>
        </div>
      ) : (
        <div className="space-y-10">
          {groupedOrder.map((mkt) => {
            const list = filtered.filter((b) => b.marketplace === mkt);
            if (list.length === 0) return null;
            const marketLabel =
              mkt === 'USA' ? 'Amazon USA Brands' : mkt === 'UK' ? 'Amazon UK Brands' : 'Amazon India Brands';
            const style = MARKET_COLORS[mkt];

            return (
              <div key={mkt} className="space-y-4">
                <div className="flex items-baseline justify-between pb-3 border-b border-blue-200/80">
                  <h3 className={`font-display font-bold text-xl tracking-tight ${isDarkBg ? 'text-white' : 'text-[#0B1221]'}`}>
                    {marketLabel}
                  </h3>
                  <span className={`text-xs font-mono-num font-semibold ${style.label}`}>
                    {list.length} {list.length === 1 ? 'Brand' : 'Brands'}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
                  {list.map((brand) => (
                    <div
                      key={brand.id}
                      className={`group relative rounded-xl bg-white border border-slate-200/90 border-t-[3px] ${style.stripe} px-4 py-4 flex flex-col justify-between min-h-[78px] shadow-xs hover:-translate-y-0.5 hover:shadow-md transition-all`}
                    >
                      <div className="font-display font-bold text-sm leading-snug tracking-tight text-[#0B1221] break-words">
                        {brand.name}
                      </div>
                      <div className={`text-[11px] font-mono-num mt-2 ${style.label}`}>
                        Amazon {brand.marketplace}
                      </div>

                      {isEditMode && (
                        <button
                          type="button"
                          onClick={() => handleRemove(brand.id)}
                          aria-label={`Remove ${brand.name}`}
                          className="absolute top-2 right-2 p-1 rounded bg-red-50 text-red-600 hover:bg-red-100"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

interface ProductsBlockProps {
  products: ProductItem[];
  isEditMode: boolean;
  onUpdateProducts: (next: ProductItem[]) => void;
  isDarkBg?: boolean;
}

const PRODUCT_CATEGORY_STYLES = [
  { tab: 'bg-blue-600 text-white', stripe: 'border-t-blue-600', label: 'text-blue-700', border: 'border-blue-200/80' },
  { tab: 'bg-amber-500 text-[#0B1221]', stripe: 'border-t-amber-500', label: 'text-amber-700', border: 'border-amber-200/80' },
  { tab: 'bg-emerald-600 text-white', stripe: 'border-t-emerald-600', label: 'text-emerald-700', border: 'border-emerald-200/80' },
  { tab: 'bg-indigo-600 text-white', stripe: 'border-t-indigo-600', label: 'text-indigo-700', border: 'border-indigo-200/80' },
  { tab: 'bg-teal-600 text-white', stripe: 'border-t-teal-600', label: 'text-teal-700', border: 'border-teal-200/80' },
  { tab: 'bg-orange-600 text-white', stripe: 'border-t-orange-600', label: 'text-orange-700', border: 'border-orange-200/80' },
  { tab: 'bg-rose-600 text-white', stripe: 'border-t-rose-600', label: 'text-rose-700', border: 'border-rose-200/80' },
  { tab: 'bg-sky-600 text-white', stripe: 'border-t-sky-600', label: 'text-sky-700', border: 'border-sky-200/80' },
  { tab: 'bg-slate-800 text-white', stripe: 'border-t-slate-800', label: 'text-slate-700', border: 'border-slate-200/80' },
];

export const ProductsBlock: React.FC<ProductsBlockProps> = ({
  products,
  isEditMode,
  onUpdateProducts,
  isDarkBg = false,
}) => {
  const [selectedCat, setSelectedCat] = useState<string>('All');
  const [query, setQuery] = useState('');
  const [newName, setNewName] = useState('');
  const [newCat, setNewCat] = useState('Home, Desk & Office');

  const categories = useMemo(() => {
    const map = new Map<string, number>();
    products.forEach((p) => {
      map.set(p.category, (map.get(p.category) || 0) + 1);
    });
    return Array.from(map.entries());
  }, [products]);

  const catStyleMap = useMemo(() => {
    const map = new Map<string, typeof PRODUCT_CATEGORY_STYLES[number]>();
    categories.forEach(([cat], idx) => {
      map.set(cat, PRODUCT_CATEGORY_STYLES[idx % PRODUCT_CATEGORY_STYLES.length]);
    });
    return map;
  }, [categories]);

  // Animated dual-row product marquee matching BrandsBlock style
  const marqueeRowA = useMemo(() => {
    const slice = products.slice(0, 32);
    return [...slice, ...slice];
  }, [products]);

  const marqueeRowB = useMemo(() => {
    const slice = products.slice(32, 64);
    return [...slice, ...slice];
  }, [products]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (selectedCat !== 'All' && p.category !== selectedCat) return false;
      if (q && !p.name.toLowerCase().includes(q) && !p.category.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [products, selectedCat, query]);

  const groupedCategories = useMemo(() => {
    const map = new Map<string, ProductItem[]>();
    filtered.forEach((p) => {
      const list = map.get(p.category) || [];
      list.push(p);
      map.set(p.category, list);
    });
    return Array.from(map.entries());
  }, [filtered]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    onUpdateProducts([{ id: generateId('prod'), name: trimmed, category: newCat }, ...products]);
    setNewName('');
  };

  const handleRemove = (id: string) => {
    onUpdateProducts(products.filter((p) => p.id !== id));
  };

  return (
    <div className="space-y-8">
      {/* Animated Dual-Row Product Marquee (Same Executive Style as Amazon Brands) */}
      <div className="rounded-2xl bg-[#0B1221] text-white py-5 overflow-hidden border border-slate-800 space-y-3 shadow-lg">
        <div className="animate-marquee gap-3.5 px-2">
          {marqueeRowA.map((p, i) => (
            <span
              key={`pa_${p.id}_${i}`}
              className="px-4 py-1.5 rounded-lg bg-white/8 border border-white/10 font-display font-semibold text-sm text-white whitespace-nowrap tracking-tight"
            >
              {p.name}
            </span>
          ))}
        </div>
        {marqueeRowB.length > 0 && (
          <div className="animate-marquee-reverse gap-3.5 px-2">
            {marqueeRowB.map((p, i) => (
              <span
                key={`pb_${p.id}_${i}`}
                className="px-4 py-1.5 rounded-lg bg-amber-500/12 border border-amber-400/25 font-display font-semibold text-sm text-amber-100 whitespace-nowrap tracking-tight"
              >
                {p.name}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Category Filter Bar & Search (Same Crisp Card Container as BrandsBlock) */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className={`text-sm font-medium ${isDarkBg ? 'text-slate-300' : 'text-slate-600'}`}>
            Showing <strong className={`font-mono-num ${isDarkBg ? 'text-white' : 'text-[#0B1221]'}`}>{filtered.length}</strong> of{' '}
            <span className="font-mono-num">{products.length}</span> products across{' '}
            <span className="font-mono-num">{categories.length}</span> categories
          </div>
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search any product (e.g. Yoga, Baby, Rug)..."
              aria-label="Search products"
              className="w-full pl-9 pr-8 py-2.5 text-sm rounded-xl border border-amber-200/90 bg-white text-[#0B1221] placeholder:text-slate-400 shadow-xs"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear product search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        <div
          className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-white border border-amber-200/80 shadow-xs w-full"
          role="tablist"
          aria-label="Filter products by category"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCat === 'All'}
            onClick={() => setSelectedCat('All')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 ${
              selectedCat === 'All'
                ? 'bg-[#0B1221] text-white shadow-sm'
                : 'text-slate-600 hover:text-[#0B1221] hover:bg-slate-100'
            }`}
          >
            All Categories ({products.length})
          </button>
          {categories.map(([cat, count], idx) => {
            const st = PRODUCT_CATEGORY_STYLES[idx % PRODUCT_CATEGORY_STYLES.length];
            const active = selectedCat === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCat(cat)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-all whitespace-nowrap shrink-0 ${
                  active ? `${st.tab} shadow-sm` : 'text-slate-600 hover:text-[#0B1221] hover:bg-slate-100'
                }`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Owner Studio Add Product */}
      {isEditMode && (
        <form
          onSubmit={handleAdd}
          className="flex flex-wrap items-center gap-3 p-4 rounded-xl bg-amber-50 border border-amber-300"
        >
          <span className="text-xs font-semibold text-amber-900">Add Product:</span>
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Product name"
            className="flex-1 min-w-[180px] px-3 py-2 text-sm rounded-lg bg-white border border-amber-300 text-[#0B1221]"
          />
          <select
            value={newCat}
            onChange={(e) => setNewCat(e.target.value)}
            aria-label="Product category"
            className="px-3 py-2 text-sm rounded-lg bg-white border border-amber-300 text-[#0B1221]"
          >
            {categories.map(([cat]) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
            <option value="Other Category">Other Category</option>
          </select>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#0B1221] text-white hover:bg-slate-800 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Product
          </button>
        </form>
      )}

      {/* Elevated Top-Accent Product Cards (Matching Amazon Brands Style) */}
      {filtered.length === 0 ? (
        <div className="py-12 text-center border border-dashed border-amber-300 rounded-xl bg-white">
          <p className="text-sm text-slate-500">No products match “{query}”.</p>
        </div>
      ) : (
        <div className="space-y-10">
          {groupedCategories.map(([cat, items]) => {
            const st = catStyleMap.get(cat) || PRODUCT_CATEGORY_STYLES[0];
            return (
              <div key={cat} className="space-y-4">
                <div className="flex items-baseline justify-between pb-3 border-b border-slate-200/90">
                  <h3 className={`font-display font-bold text-xl tracking-tight ${isDarkBg ? 'text-white' : 'text-[#0B1221]'}`}>
                    {cat}
                  </h3>
                  <span className={`text-xs font-mono-num font-semibold ${st.label}`}>
                    {items.length} {items.length === 1 ? 'Product' : 'Products'}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className={`group relative rounded-xl bg-white border border-slate-200/90 border-t-[3px] ${st.stripe} px-4 py-4 flex flex-col justify-between min-h-[78px] shadow-xs hover:-translate-y-0.5 hover:shadow-md transition-all`}
                    >
                      <div className="font-display font-bold text-sm leading-snug tracking-tight text-[#0B1221] break-words">
                        {item.name}
                      </div>
                      <div className={`text-[11px] font-mono-num mt-2 truncate ${st.label}`}>
                        {cat}
                      </div>

                      {isEditMode && (
                        <button
                          type="button"
                          onClick={() => handleRemove(item.id)}
                          aria-label={`Remove ${item.name}`}
                          className="absolute top-2 right-2 p-1 rounded bg-red-50 text-red-600 hover:bg-red-100"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
