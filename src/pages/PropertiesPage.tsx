import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Info,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  GUJRANWALA_LOCATIONS,
  PROPERTY_TYPES,
  type AreaUnit,
  type ListingType,
  type Property,
  type PropertyFilters,
  type PropertyType,
} from '../types';
import { fetchProperties } from '../lib/api';
import { PropertyCard } from '../components/PropertyCard';

interface PropertiesPageProps {
  initialQuery: string;
  onNavigate: (path: string) => void;
}

const DEFAULT_FILTERS: PropertyFilters = {
  type: 'All',
  location: 'All',
  listingType: 'All',
  minPrice: '',
  maxPrice: '',
  bedrooms: '',
  bathrooms: '',
  minArea: '',
  areaUnit: 'All',
  search: '',
  sort: 'newest',
};

function parseInitialFilters(searchString: string): PropertyFilters {
  const params = new URLSearchParams(searchString);
  const typeParam = params.get('type');
  const locParam = params.get('location');
  const listingParam = params.get('listingType');
  const qParam = params.get('search');

  const validType: 'All' | PropertyType =
    typeParam && PROPERTY_TYPES.includes(typeParam as PropertyType)
      ? (typeParam as PropertyType)
      : 'All';
  const validListing: 'All' | ListingType =
    listingParam === 'Sale' || listingParam === 'Rent' ? listingParam : 'All';

  return {
    ...DEFAULT_FILTERS,
    type: validType,
    location: locParam || 'All',
    listingType: validListing,
    search: qParam || '',
  };
}

export function PropertiesPage({ initialQuery, onNavigate }: PropertiesPageProps) {
  const shouldReduceMotion = useReducedMotion();
  const [filters, setFilters] = useState<PropertyFilters>(() =>
    parseInitialFilters(initialQuery)
  );
  const [debouncedSearch, setDebouncedSearch] = useState(filters.search);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const [properties, setProperties] = useState<Property[]>([]);
  const [totalPublished, setTotalPublished] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    const parsed = parseInitialFilters(initialQuery);
    setFilters(parsed);
    setDebouncedSearch(parsed.search);
  }, [initialQuery]);

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedSearch(filters.search), 220);
    return () => window.clearTimeout(t);
  }, [filters.search]);

  useEffect(() => {
    const controller = new AbortController();
    const run = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetchProperties(
          {
            ...filters,
            search: debouncedSearch,
          },
          controller.signal
        );
        setProperties(res.properties);
        setTotalPublished(res.totalPublished);
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        setError((err as Error).message || 'Could not load property listings.');
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    void run();
    return () => controller.abort();
  }, [
    filters.type,
    filters.location,
    filters.listingType,
    filters.minPrice,
    filters.maxPrice,
    filters.bedrooms,
    filters.bathrooms,
    filters.minArea,
    filters.areaUnit,
    filters.sort,
    debouncedSearch,
    reloadTick,
  ]);

  const activeAdvancedCount = useMemo(() => {
    let count = 0;
    if (filters.minPrice) count++;
    if (filters.maxPrice) count++;
    if (filters.bedrooms) count++;
    if (filters.bathrooms) count++;
    if (filters.minArea) count++;
    if (filters.areaUnit !== 'All') count++;
    return count;
  }, [filters]);

  const hasAnyFilter = useMemo(() => {
    return (
      filters.type !== 'All' ||
      filters.location !== 'All' ||
      filters.listingType !== 'All' ||
      filters.search.trim() !== '' ||
      activeAdvancedCount > 0
    );
  }, [filters, activeAdvancedCount]);

  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setDebouncedSearch('');
    window.history.replaceState({}, '', '/properties');
  };

  const hasDemoItems = properties.some((p) => p.isDemo);

  return (
    <div className="px-4 pt-10 pb-10 sm:px-6 lg:px-8 lg:pt-14">
      <div className="mx-auto max-w-[1200px]">
        {/* Centered Shining Heading */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="text-center"
        >
          <p className="mb-3 text-[13px] font-semibold tracking-wide text-[#9db8ff]">
            Gujranwala Property Directory
          </p>
          <h1 className="hd hd-page">Explore Properties.</h1>
          <p className="hd-intro text-[16px] leading-relaxed">
            Discover your next opportunity in Gujranwala across DC Colony, Citi Housing, Wapda
            Town, Model Town, Master City, and Satellite Town.
          </p>
          <p className="mt-4 text-xs font-semibold text-[#9aa3c7] tabular-nums">
            {loading
              ? 'Searching database...'
              : `Showing ${properties.length} of ${totalPublished} published ${
                  totalPublished === 1 ? 'listing' : 'listings'
                }`}
          </p>
        </motion.div>

        {/* Transparent Demonstration Disclosure */}
        {hasDemoItems && (
          <div className="mt-7 flex items-start gap-3 rounded-[20px] border border-white/14 bg-[#0a1230]/70 px-4 py-3 text-[13px] text-[#9aa3c7] backdrop-blur-xl">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#22d3ee]" />
            <p className="text-left">
              Listings marked <strong className="font-semibold text-[#eef1ff]">Demo Listing</strong>{' '}
              are sample demonstration properties stored in the database for preview purposes and
              are not verified third-party real-world listings. Manage or replace them in the{' '}
              <button
                type="button"
                onClick={() => onNavigate('/admin')}
                className="font-semibold text-[#9db8ff] underline underline-offset-2 hover:text-[#22d3ee]"
              >
                Admin Console
              </button>
              .
            </p>
          </div>
        )}

        {/* Glass Pill Category Chips (Centered) */}
        <div
          role="group"
          aria-label="Property categories"
          className="mt-8 flex flex-wrap items-center justify-center gap-2.5"
        >
          {(['All', ...PROPERTY_TYPES] as const).map((cat) => {
            const active = filters.type === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setFilters((f) => ({ ...f, type: cat }))}
                aria-pressed={active}
                className={`min-h-[42px] px-5 text-[13.5px] font-bold whitespace-nowrap ${
                  active ? 'chip-glass-active' : 'chip-glass'
                }`}
              >
                {cat === 'All' ? 'All Properties' : cat}
              </button>
            );
          })}
        </div>

        {/* Filter Console */}
        <section
          aria-label="Property filters"
          className="glass-panel mt-6 p-4 sm:p-6 space-y-5"
        >
          {/* Row 1: Search + Sale/Rent + Sort + Advanced Toggle */}
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
            <div className="relative lg:col-span-5">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9aa3c7]"
              />
              <input
                type="search"
                value={filters.search}
                onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
                placeholder="Search title, area, amenity (e.g. corner plot, pool)..."
                aria-label="Search properties"
                className="glass-input h-12 w-full pl-11 pr-10 text-sm"
              />
              {filters.search && (
                <button
                  type="button"
                  onClick={() => setFilters((f) => ({ ...f, search: '' }))}
                  aria-label="Clear search text"
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#9aa3c7] hover:text-[#eef1ff]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Sale / Rent segmented selector */}
            <div
              role="group"
              aria-label="Listing transaction type"
              className="lg:col-span-3 flex h-12 items-center rounded-[18px] border border-white/14 bg-white/5 p-1"
            >
              {(['All', 'Sale', 'Rent'] as const).map((mode) => {
                const active = filters.listingType === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setFilters((f) => ({ ...f, listingType: mode }))}
                    aria-pressed={active}
                    className={`flex-1 h-full rounded-[14px] text-xs font-bold transition-all whitespace-nowrap ${
                      active
                        ? 'bg-gradient-to-r from-[#3b6cff] to-[#22d3ee] text-white shadow-[0_6px_18px_-6px_rgba(59,108,255,0.7)]'
                        : 'text-[#9aa3c7] hover:text-[#eef1ff]'
                    }`}
                  >
                    {mode === 'All' ? 'Buy & Rent' : `For ${mode}`}
                  </button>
                );
              })}
            </div>

            {/* Sort dropdown */}
            <div className="lg:col-span-2">
              <label htmlFor="property-sort" className="sr-only">
                Sort properties
              </label>
              <select
                id="property-sort"
                value={filters.sort}
                onChange={(e) =>
                  setFilters((f) => ({
                    ...f,
                    sort: e.target.value as PropertyFilters['sort'],
                  }))
                }
                className="glass-input h-12 w-full px-3.5 text-sm font-medium"
              >
                <option value="newest">Sort: Newest</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="area_desc">Area: Largest</option>
              </select>
            </div>

            {/* Advanced filters toggle */}
            <div className="lg:col-span-2">
              <button
                type="button"
                onClick={() => setShowAdvanced((v) => !v)}
                aria-expanded={showAdvanced}
                className={`flex h-12 w-full items-center justify-center gap-2 rounded-[18px] border text-sm font-bold transition-all whitespace-nowrap ${
                  showAdvanced || activeAdvancedCount > 0
                    ? 'border-[#3b6cff]/60 bg-[#3b6cff]/20 text-[#9db8ff] shadow-[0_0_24px_rgba(59,108,255,0.28)]'
                    : 'border-white/14 bg-white/6 text-[#eef1ff] hover:bg-white/10'
                }`}
              >
                <SlidersHorizontal className="h-4 w-4 text-[#22d3ee]" />
                <span>Filters{activeAdvancedCount > 0 ? ` (${activeAdvancedCount})` : ''}</span>
              </button>
            </div>
          </div>

          {/* Row 2: Gujranwala Neighborhood Glass Pill Chips */}
          <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-white/10">
            <span className="mr-1 text-xs font-semibold text-[#9aa3c7]">Location:</span>
            {(['All', ...GUJRANWALA_LOCATIONS] as const).map((loc) => {
              const active = filters.location === loc;
              return (
                <button
                  key={loc}
                  type="button"
                  onClick={() => setFilters((f) => ({ ...f, location: loc }))}
                  aria-pressed={active}
                  className={`min-h-[36px] px-3.5 text-xs font-semibold whitespace-nowrap ${
                    active ? 'chip-glass-active' : 'chip-glass'
                  }`}
                >
                  {loc === 'All' ? 'All Areas' : loc}
                </button>
              );
            })}

            {hasAnyFilter && (
              <button
                type="button"
                onClick={resetFilters}
                className="ml-auto inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3.5 text-xs font-bold text-[#22d3ee] hover:bg-white/8 transition-colors whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset all
              </button>
            )}
          </div>

          {/* Collapsible Advanced Filters */}
          <AnimatePresence initial={false}>
            {showAdvanced && (
              <motion.div
                initial={shouldReduceMotion ? false : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="overflow-hidden"
              >
                <div className="grid grid-cols-1 gap-4 border-t border-white/10 pt-5 sm:grid-cols-2 lg:grid-cols-6 text-left">
                  <div>
                    <label
                      htmlFor="min-price"
                      className="block text-xs font-semibold text-[#9aa3c7] mb-1.5"
                    >
                      Min Price (PKR)
                    </label>
                    <input
                      id="min-price"
                      type="number"
                      min={0}
                      step={50000}
                      placeholder="e.g. 10000000"
                      value={filters.minPrice}
                      onChange={(e) => setFilters((f) => ({ ...f, minPrice: e.target.value }))}
                      className="glass-input h-11 w-full px-3.5 text-sm tabular-nums"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="max-price"
                      className="block text-xs font-semibold text-[#9aa3c7] mb-1.5"
                    >
                      Max Price (PKR)
                    </label>
                    <input
                      id="max-price"
                      type="number"
                      min={0}
                      step={50000}
                      placeholder="e.g. 80000000"
                      value={filters.maxPrice}
                      onChange={(e) => setFilters((f) => ({ ...f, maxPrice: e.target.value }))}
                      className="glass-input h-11 w-full px-3.5 text-sm tabular-nums"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="filter-beds"
                      className="block text-xs font-semibold text-[#9aa3c7] mb-1.5"
                    >
                      Bedrooms
                    </label>
                    <select
                      id="filter-beds"
                      value={filters.bedrooms}
                      onChange={(e) => setFilters((f) => ({ ...f, bedrooms: e.target.value }))}
                      className="glass-input h-11 w-full px-3.5 text-sm"
                    >
                      <option value="">Any</option>
                      <option value="1">1+ Beds</option>
                      <option value="2">2+ Beds</option>
                      <option value="3">3+ Beds</option>
                      <option value="4">4+ Beds</option>
                      <option value="5">5+ Beds</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="filter-baths"
                      className="block text-xs font-semibold text-[#9aa3c7] mb-1.5"
                    >
                      Bathrooms
                    </label>
                    <select
                      id="filter-baths"
                      value={filters.bathrooms}
                      onChange={(e) => setFilters((f) => ({ ...f, bathrooms: e.target.value }))}
                      className="glass-input h-11 w-full px-3.5 text-sm"
                    >
                      <option value="">Any</option>
                      <option value="1">1+ Baths</option>
                      <option value="2">2+ Baths</option>
                      <option value="3">3+ Baths</option>
                      <option value="4">4+ Baths</option>
                      <option value="5">5+ Baths</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="filter-min-area"
                      className="block text-xs font-semibold text-[#9aa3c7] mb-1.5"
                    >
                      Min Size
                    </label>
                    <input
                      id="filter-min-area"
                      type="number"
                      min={0}
                      step={1}
                      placeholder={filters.areaUnit === 'Kanal' ? 'e.g. 1' : 'e.g. 10'}
                      value={filters.minArea}
                      onChange={(e) => setFilters((f) => ({ ...f, minArea: e.target.value }))}
                      className="glass-input h-11 w-full px-3.5 text-sm tabular-nums"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="filter-unit"
                      className="block text-xs font-semibold text-[#9aa3c7] mb-1.5"
                    >
                      Area Unit
                    </label>
                    <select
                      id="filter-unit"
                      value={filters.areaUnit}
                      onChange={(e) =>
                        setFilters((f) => ({
                          ...f,
                          areaUnit: e.target.value as 'All' | AreaUnit,
                        }))
                      }
                      className="glass-input h-11 w-full px-3.5 text-sm"
                    >
                      <option value="All">Marla &amp; Kanal</option>
                      <option value="Marla">Marla</option>
                      <option value="Kanal">Kanal</option>
                    </select>
                  </div>
                </div>

                {/* Quick PKR Budget Shortcuts */}
                <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-semibold text-[#9aa3c7]">Quick ranges:</span>
                  {[
                    { label: 'Under 3 Lakh/mo', min: '', max: '300000', listing: 'Rent' as const },
                    { label: 'Under 3 Crore', min: '1000000', max: '30000000', listing: 'Sale' as const },
                    { label: '3 – 6 Crore', min: '30000000', max: '60000000', listing: 'Sale' as const },
                    { label: '6 Crore+', min: '60000000', max: '', listing: 'Sale' as const },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() =>
                        setFilters((f) => ({
                          ...f,
                          listingType: preset.listing,
                          minPrice: preset.min,
                          maxPrice: preset.max,
                        }))
                      }
                      className="chip-glass px-3 py-1.5 font-semibold"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* Results Grid (auto-fill, min 290px) */}
        <section aria-label="Property listings" className="mt-12">
          {error ? (
            <div role="alert" className="glass-panel p-10 text-center space-y-4">
              <p className="font-display text-lg font-bold text-[#fca5a5]">
                Unable to load properties
              </p>
              <p className="text-sm text-[#9aa3c7]">{error}</p>
              <button
                type="button"
                onClick={() => setReloadTick((n) => n + 1)}
                className="btn-primary-zerog inline-flex min-h-[44px] items-center px-6"
              >
                Retry Request
              </button>
            </div>
          ) : loading ? (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(290px,1fr))] gap-7">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="glass-panel p-3.5 animate-pulse">
                  <div className="aspect-[4/3] rounded-[18px] bg-white/8" />
                  <div className="space-y-3 px-2 pt-4 pb-2">
                    <div className="h-3 w-32 rounded bg-white/10" />
                    <div className="h-5 w-4/5 rounded bg-white/12" />
                    <div className="h-3.5 w-1/2 rounded bg-white/8" />
                    <div className="h-9 w-full rounded-full bg-white/10 mt-4" />
                  </div>
                </div>
              ))}
            </div>
          ) : properties.length === 0 ? (
            <div className="glass-panel px-6 py-16 text-center">
              <div className="loader-orb mx-auto mb-6 opacity-80" />
              <h2 className="font-display text-2xl font-extrabold text-[#eef1ff]">
                No matching properties found
              </h2>
              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#9aa3c7]">
                Try broadening your price range, switching the neighborhood filter, or clearing
                advanced criteria to explore all available spaces in Gujranwala.
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="btn-primary-zerog inline-flex min-h-[46px] items-center gap-2 px-6"
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset All Filters
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/contact')}
                  className="btn-glass-zerog inline-flex min-h-[46px] items-center px-6"
                >
                  Request Custom Search
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(290px,1fr))] gap-7">
              {properties.map((property, index) => (
                <motion.div
                  key={property.id}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.35,
                    delay: shouldReduceMotion ? 0 : Math.min(index * 0.04, 0.24),
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  <PropertyCard
                    property={property}
                    enableFloat
                    floatDelay={(index % 6) * 1.1}
                    onSelect={(id) => onNavigate(`/properties/${id}`)}
                    onInquire={(id) => onNavigate(`/properties/${id}#inquiry`)}
                  />
                </motion.div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
