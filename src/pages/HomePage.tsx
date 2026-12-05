import { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  Bath,
  BedDouble,
  MapPin,
  Maximize2,
} from 'lucide-react';
import {
  GUJRANWALA_LOCATIONS,
  type Property,
  type SiteSettings,
} from '../types';
import { fetchProperties } from '../lib/api';
import { formatArea, formatPKR } from '../lib/format';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { MagneticButton } from '../components/MagneticButton';
import { PropertyCard } from '../components/PropertyCard';
import { HouseOutlineSvg, ResilientImage } from '../components/ResilientImage';

interface HomePageProps {
  settings: SiteSettings;
  onNavigate: (path: string) => void;
}

const NEIGHBORHOOD_NOTES: Record<string, string> = {
  'Citi Housing': 'Master-planned avenues, park proximity, and executive 1-Kanal residences.',
  'DC Colony': 'Established tree-lined community along G.T. Road near Rahwali Cantt.',
  'Wapda Town': 'Family-centric blocks with manicured parks, schools, and underground services.',
  'Master City': 'Wide canal-linked boulevards and contemporary residential investments.',
  'Model Town': 'Central Gujranwala prestige with high-visibility commercial corridors.',
  'Satellite Town': 'Classic residential calm connected to leading educational institutions.',
  'Peoples Colony': 'Convenient urban access with apartments and renovated family homes.',
  'Garden Town': 'Fast-growing gated enclaves with direct Gujranwala Bypass connectivity.',
};

const FALLBACK_HERO_CARDS = [
  {
    id: 'prop-citi-cantilever-1',
    title: 'Horizon Cantilever Residence',
    propertyType: 'House' as const,
    listingType: 'Sale' as const,
    location: 'Citi Housing',
    price: 78500000,
    bedrooms: 5,
    bathrooms: 6,
    area: 1,
    areaUnit: 'Kanal' as const,
    image: '/src/assets/images/hero_modern_villa_1796461265770.jpg',
    isDemo: true,
  },
  {
    id: 'prop-wapda-limestone-2',
    title: 'Aurelia Limestone Villa',
    propertyType: 'House' as const,
    listingType: 'Sale' as const,
    location: 'Wapda Town',
    price: 42000000,
    bedrooms: 4,
    bathrooms: 5,
    area: 10,
    areaUnit: 'Marla' as const,
    image: '/src/assets/images/property_wapda_residence_1796461267186.jpg',
    isDemo: true,
  },
  {
    id: 'prop-dc-colony-suites-3',
    title: 'Skyline Terrace Residences',
    propertyType: 'Apartment' as const,
    listingType: 'Sale' as const,
    location: 'DC Colony',
    price: 26500000,
    bedrooms: 3,
    bathrooms: 3,
    area: 8,
    areaUnit: 'Marla' as const,
    image: '/src/assets/images/property_penthouse_apartment_1796461268180.jpg',
    isDemo: true,
  },
];

export function HomePage({ settings, onNavigate }: HomePageProps) {
  const shouldReduceMotion = useReducedMotion();
  const [featured, setFeatured] = useState<Property[]>([]);
  const [locationCounts, setLocationCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Smooth zero-rerender mouse parallax for the 3 floating hero cards (depths 30, -20, 50)
  const heroRef = useRef<HTMLElement | null>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 75, damping: 20, mass: 0.65 });
  const springY = useSpring(mouseY, { stiffness: 75, damping: 20, mass: 0.65 });

  const card0X = useTransform(springX, [-0.5, 0.5], [-15, 15]); // depth 30 span
  const card0Y = useTransform(springY, [-0.5, 0.5], [-15, 15]);
  const card1X = useTransform(springX, [-0.5, 0.5], [10, -10]); // depth -20 span
  const card1Y = useTransform(springY, [-0.5, 0.5], [10, -10]);
  const card2X = useTransform(springX, [-0.5, 0.5], [-25, 25]); // depth 50 span
  const card2Y = useTransform(springY, [-0.5, 0.5], [-25, 25]);

  const parallaxTransforms = [
    { x: card0X, y: card0Y, delay: '0s', offsetClass: 'lg:mt-8' },
    { x: card1X, y: card1Y, delay: '-2s', offsetClass: 'lg:mt-0' },
    { x: card2X, y: card2Y, delay: '-4s', offsetClass: 'lg:mt-12' },
  ];

  const loadFeatured = async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchProperties({ featured: true, sort: 'newest' }, signal);
      setFeatured(res.properties.slice(0, 6));
      setLocationCounts(res.locationCounts);
    } catch (err) {
      if ((err as Error).name === 'AbortError') return;
      setError((err as Error).message || 'Unable to load featured properties.');
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    void loadFeatured(controller.signal);
    return () => controller.abort();
  }, []);

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (shouldReduceMotion || !heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(Math.max(-0.5, Math.min(0.5, nx)));
    mouseY.set(Math.max(-0.5, Math.min(0.5, ny)));
  };

  const handleHeroMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const heroShowcaseCards = FALLBACK_HERO_CARDS.map((fallback, idx) => {
    const live = featured[idx];
    if (!live) return fallback;
    return {
      id: live.id,
      title: live.title,
      propertyType: live.propertyType,
      listingType: live.listingType,
      location: live.location,
      price: live.price,
      bedrooms: live.bedrooms,
      bathrooms: live.bathrooms,
      area: live.area,
      areaUnit: live.areaUnit,
      image: live.images[0] || fallback.image,
      isDemo: live.isDemo,
    };
  });

  const stats = [
    {
      label: 'Properties listed',
      value: settings.statistics.propertiesListed,
      suffix: '+',
      detail: 'Homes, plots & commercial suites',
    },
    {
      label: 'Gujranwala societies covered',
      value: settings.statistics.areasCovered,
      suffix: '',
      detail: 'Citi Housing, DC Colony, Wapda Town & more',
    },
    {
      label: 'Happy clients advised',
      value: settings.statistics.happyClients,
      suffix: '+',
      detail: 'Families & long-term investors',
    },
    {
      label: 'Years of experience',
      value: settings.statistics.yearsOfExperience,
      suffix: '+',
      detail: '24h target reply on every inquiry',
    },
  ];

  return (
    <div className="pb-6">
      {/* CENTERED ANTI-GRAVITY HERO */}
      <section
        ref={heroRef}
        onMouseMove={handleHeroMouseMove}
        onMouseLeave={handleHeroMouseLeave}
        className="relative px-4 pt-12 pb-12 sm:px-6 sm:pt-16 lg:px-8 lg:pt-20"
      >
        <div className="mx-auto max-w-[1200px]">
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="relative mx-auto flex max-w-4xl flex-col items-center text-center"
          >
            {/* Quiet location eyebrow */}
            <p className="mb-5 text-[13px] font-semibold tracking-wide text-[#9db8ff]">
              Gujranwala, Pakistan <span aria-hidden="true" className="mx-2 text-[#22d3ee]">·</span> Anti-Gravity Luxury Real Estate
            </p>

            {/* Slow 8s pulse of blurred blue light behind hero headline */}
            <div className="relative w-full">
              <div
                aria-hidden="true"
                className="hero-headline-aura pointer-events-none absolute top-1/2 left-1/2 -z-10 h-[240px] w-[92%] max-w-[780px] rounded-full"
              />
              <h1 className="hd-hero mx-auto max-w-[14ch]">
                Find Your Space Beyond Limits.
              </h1>
            </div>

            {/* Centered intro (max-width 60ch, 12px gap adjusted smoothly for giant hero scale) */}
            <p className="hd-intro mt-5 text-[16px] sm:text-[18px] leading-[1.68]">
              Discover exceptional properties in Gujranwala. From modern family homes to
              premium investment opportunities, find a place that moves you.
            </p>

            {/* Centered primary & secondary pill CTA buttons */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <MagneticButton
                onClick={() => onNavigate('/properties')}
                className="btn-primary-zerog group min-h-[50px] gap-2 px-7"
              >
                <span>Explore Properties</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </MagneticButton>

              <MagneticButton
                onClick={() => onNavigate('/contact')}
                className="btn-glass-zerog min-h-[50px] gap-2 px-7"
              >
                <span>Contact Our Team</span>
              </MagneticButton>
            </div>
          </motion.div>

          {/* 3 FLOATING GLASS PROPERTY CARDS BELOW CENTERED HERO */}
          <div className="mt-16 sm:mt-20 grid grid-cols-1 gap-10 md:grid-cols-3 lg:gap-8 items-start">
            {heroShowcaseCards.map((card, idx) => {
              const p = parallaxTransforms[idx];
              return (
                <motion.div
                  key={card.id}
                  style={shouldReduceMotion ? undefined : { x: p.x, y: p.y }}
                  className={`relative flex flex-col items-center ${p.offsetClass}`}
                >
                  <div
                    className={`w-full ${shouldReduceMotion ? '' : 'hero-float'}`}
                    style={
                      shouldReduceMotion ? undefined : { animationDelay: p.delay }
                    }
                  >
                    <button
                      type="button"
                      onClick={() => onNavigate(`/properties/${card.id}`)}
                      className="glass-card group block w-full p-3 text-left"
                    >
                      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[18px] bg-gradient-to-br from-[#0a1230] via-[#0d1b4c] to-[#1e40af]">
                        <ResilientImage
                          src={card.image}
                          alt={`${card.title} in ${card.location}, Gujranwala`}
                          loading="eager"
                          fallbackTitle={card.title}
                          className="h-full w-full object-cover opacity-90 transition-transform duration-500 group-hover:scale-[1.06]"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#05060a]/85 via-[#0a1230]/20 to-transparent"
                        />
                        <HouseOutlineSvg className="pointer-events-none absolute right-2.5 bottom-2 h-8 w-10 text-[#eef1ff]/25 group-hover:text-[#22d3ee]/50 transition-colors" />
                        <span className="absolute top-2.5 left-2.5 rounded-full border border-white/20 bg-[#05060a]/60 px-2.5 py-0.5 text-[11px] font-semibold text-[#eef1ff] backdrop-blur-md">
                          {card.propertyType}
                        </span>
                      </div>

                      <div className="px-1.5 pt-3.5 pb-1 text-left">
                        <div className="flex items-center justify-between gap-2 text-[11.5px] font-semibold text-[#9db8ff]">
                          <span className="inline-flex items-center gap-1 truncate">
                            <MapPin className="h-3 w-3 shrink-0 text-[#22d3ee]" />
                            {card.location}, Gujranwala
                          </span>
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#9aa3c7] group-hover:text-[#22d3ee] transition-colors" />
                        </div>

                        <p className="mt-1 font-display text-[17px] font-extrabold leading-snug text-[#eef1ff] truncate">
                          {card.title}
                        </p>

                        <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/10 pt-2.5">
                          <span className="font-display text-[15.5px] font-extrabold text-gradient-main tabular-nums">
                            {formatPKR(card.price, card.listingType)}
                          </span>
                          <span className="flex items-center gap-2 text-[11px] font-semibold text-[#9aa3c7] tabular-nums">
                            {card.bedrooms > 0 && (
                              <span className="inline-flex items-center gap-0.5">
                                <BedDouble className="h-3 w-3" />
                                {card.bedrooms}
                              </span>
                            )}
                            {card.bathrooms > 0 && (
                              <span className="inline-flex items-center gap-0.5">
                                <Bath className="h-3 w-3" />
                                {card.bathrooms}
                              </span>
                            )}
                            <span className="inline-flex items-center gap-0.5">
                              <Maximize2 className="h-2.5 w-2.5" />
                              {formatArea(card.area, card.areaUnit)}
                            </span>
                          </span>
                        </div>
                      </div>
                    </button>
                  </div>

                  {/* Synchronized breathing blurred blue ellipse shadow under each floating card */}
                  <div
                    aria-hidden="true"
                    className="hero-float-shadow mt-5 h-6 w-[76%] rounded-full"
                    style={
                      shouldReduceMotion ? undefined : { animationDelay: p.delay }
                    }
                  />
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FLOATING GLASS STAT BOXES */}
      <section aria-label="Platform statistics" className="px-4 pt-10 pb-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1200px]">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((item, idx) => (
              <motion.div
                key={item.label}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: 0.48,
                  delay: shouldReduceMotion ? 0 : idx * 0.06,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="glass-card p-6 sm:p-7 text-center flex flex-col items-center justify-center"
              >
                <p className="stat-number tabular-nums">
                  <AnimatedCounter value={item.value} suffix={item.suffix} />
                </p>
                <p className="mt-2.5 font-display text-[15px] font-bold text-[#eef1ff]">
                  {item.label}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#9aa3c7]">
                  {item.detail}
                </p>
              </motion.div>
            ))}
          </div>

          {settings.statistics.isDemoValues && (
            <p className="mt-4 text-center text-xs text-[#9aa3c7]">
              Statistics shown are editable demonstration figures stored in the database and
              configurable from the{' '}
              <button
                type="button"
                onClick={() => onNavigate('/admin')}
                className="font-semibold text-[#9db8ff] underline underline-offset-2 hover:text-[#22d3ee]"
              >
                Admin Console
              </button>
              .
            </p>
          )}
        </div>
      </section>

      {/* FEATURED PROPERTIES SECTION */}
      <section className="px-4 pb-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1200px]">
          <div className="section-heading-block pt-8">
            <h2 className="hd hd-section">Featured Properties</h2>
            <p className="hd-intro text-[15.5px] leading-relaxed">
              Handpicked demonstration listings across Gujranwala showcasing modern homes,
              terraced apartments, corporate floors, and boulevard corner plots.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-10 glass-panel flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6"
            >
              <p className="text-sm font-medium text-[#fca5a5]">{error}</p>
              <button
                type="button"
                onClick={() => void loadFeatured()}
                className="btn-glass-zerog px-5 py-2 text-xs"
              >
                Try Again
              </button>
            </div>
          )}

          {loading ? (
            <div className="mt-12 grid grid-cols-[repeat(auto-fill,minmax(290px,1fr))] gap-7">
              {[0, 1, 2].map((skeleton) => (
                <div key={skeleton} className="glass-panel p-3.5 animate-pulse">
                  <div className="aspect-[4/3] rounded-[18px] bg-white/8" />
                  <div className="space-y-3 px-2 pt-4 pb-2">
                    <div className="h-3 w-36 rounded bg-white/10" />
                    <div className="h-5 w-3/4 rounded bg-white/12" />
                    <div className="h-3.5 w-1/2 rounded bg-white/8" />
                    <div className="h-9 w-full rounded-full bg-white/10 mt-4" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-12 grid grid-cols-[repeat(auto-fill,minmax(290px,1fr))] gap-7">
              {featured.map((property, index) => (
                <motion.div
                  key={property.id}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{
                    duration: 0.45,
                    delay: shouldReduceMotion ? 0 : (index % 3) * 0.08,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  <PropertyCard
                    property={property}
                    enableFloat
                    floatDelay={index * 1.15}
                    onSelect={(id) => onNavigate(`/properties/${id}`)}
                    onInquire={(id) => onNavigate(`/properties/${id}#inquiry`)}
                  />
                </motion.div>
              ))}
            </div>
          )}

          <div className="mt-12 flex justify-center">
            <MagneticButton
              onClick={() => onNavigate('/properties')}
              className="btn-glass-zerog group min-h-[48px] gap-2 px-7"
            >
              <span>Browse All Listings</span>
              <ArrowUpRight className="h-4 w-4 text-[#22d3ee] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </MagneticButton>
          </div>
        </div>
      </section>

      {/* GUJRANWALA NEIGHBORHOODS SECTION */}
      <section className="px-4 pb-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1200px]">
          <div className="section-heading-block pt-6">
            <h2 className="hd hd-section">Explore by Neighborhood</h2>
            <p className="hd-intro text-[15.5px] leading-relaxed">
              Jump directly into filtered listings across Gujranwala&apos;s premier housing
              societies, avenues, and G.T. Road corridors.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {GUJRANWALA_LOCATIONS.map((area, idx) => {
              const count = locationCounts[area] ?? 0;
              const isWide = idx === 0 || idx === 5;
              return (
                <motion.button
                  key={area}
                  type="button"
                  onClick={() =>
                    onNavigate(`/properties?location=${encodeURIComponent(area)}`)
                  }
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.38,
                    delay: shouldReduceMotion ? 0 : (idx % 4) * 0.05,
                  }}
                  className={`glass-card listing-card-lift group flex flex-col justify-between p-6 text-left ${
                    isWide ? 'lg:col-span-2' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="text-xs font-semibold text-[#9db8ff] tabular-nums">
                        {String(idx + 1).padStart(2, '0')} · {count}{' '}
                        {count === 1 ? 'listing' : 'listings'}
                      </span>
                      <h3 className="mt-1.5 font-display text-xl font-extrabold text-[#eef1ff] group-hover:text-[#22d3ee] transition-colors">
                        {area}
                      </h3>
                    </div>
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/14 bg-white/6 text-[#eef1ff] group-hover:border-transparent group-hover:bg-gradient-to-r group-hover:from-[#3b6cff] group-hover:to-[#22d3ee] transition-all">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                  <p className="mt-4 text-[13.5px] leading-relaxed text-[#9aa3c7]">
                    {NEIGHBORHOOD_NOTES[area]}
                  </p>
                </motion.button>
              );
            })}
          </div>
        </div>
      </section>

      {/* CLOSING CONSULTATION PANEL */}
      <section className="px-4 pt-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1200px]">
          <div
            className="glass-panel relative overflow-hidden p-8 sm:p-14 text-center"
            style={{
              background:
                'radial-gradient(680px 320px at 50% 0%, rgba(13, 27, 76, 0.85) 0%, rgba(10, 18, 48, 0.55) 60%, rgba(255,255,255,0.04) 100%)',
            }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 left-1/2 h-60 w-[460px] -translate-x-1/2 rounded-full bg-[#3b6cff]/30 blur-3xl"
            />
            <div className="relative mx-auto max-w-2xl">
              <h2 className="hd hd-section">Ready to Elevate Your Address?</h2>
              <p className="hd-intro text-[15.5px] leading-relaxed">
                Share your preferred Gujranwala neighborhood, property type, and budget. Every
                inquiry is saved securely and logged with a private tracking reference.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <MagneticButton
                  onClick={() => onNavigate('/contact')}
                  className="btn-primary-zerog group min-h-[50px] gap-2 px-7"
                >
                  <span>Book a Visit</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </MagneticButton>
                <MagneticButton
                  onClick={() => onNavigate('/about')}
                  className="btn-glass-zerog min-h-[50px] px-7"
                >
                  About ZeroG
                </MagneticButton>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
