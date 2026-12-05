import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { MagneticButton } from '../components/MagneticButton';
import { ResilientImage } from '../components/ResilientImage';

interface AboutPageProps {
  onNavigate: (path: string) => void;
}

const PILLARS = [
  {
    index: '01',
    title: 'Hyper-Local Gujranwala Knowledge',
    body: 'Every housing society in Gujranwala carries distinct road networks, possession schedules, and utility dynamics. From Citi Housing and Master City to DC Colony, Model Town, and Wapda Town, we focus deeply on the micro-markets that matter.',
    wide: true,
  },
  {
    index: '02',
    title: 'Weightless Digital Discovery',
    body: 'We remove cluttered spreadsheets and stale classified ads. Filter homes, plots, apartments, and commercial suites by exact PKR budgets, Marla or Kanal sizing, and neighborhood in seconds.',
    wide: false,
  },
  {
    index: '03',
    title: 'Honest Representation',
    body: 'We clearly distinguish between live editable records and sample demonstration listings. Clarity around dimensions, status, and pricing builds durable trust with families and overseas investors.',
    wide: false,
  },
  {
    index: '04',
    title: 'Private, Direct Advisory',
    body: 'When you submit an inquiry, your phone number, email, and budget stay confidential. Each request is logged with a tracking reference so our consultants follow up promptly and privately.',
    wide: true,
  },
];

const SERVICES = [
  {
    num: '01.',
    name: 'Residential Buying & Selling',
    detail: 'Guided acquisition and marketing for 5-Marla to 2-Kanal modern family residences.',
  },
  {
    num: '02.',
    name: 'Plot & Land Investment',
    detail: 'Corner, park-facing, and boulevard residential plot comparisons across developing phases.',
  },
  {
    num: '03.',
    name: 'Commercial & Corporate Spaces',
    detail: 'Showrooms, retail units, and open-plan office floors positioned for high visibility.',
  },
  {
    num: '04.',
    name: 'Rental Placement & Management',
    detail: 'Curated rental options for families, executives, and relocating professionals.',
  },
];

export function AboutPage({ onNavigate }: AboutPageProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="px-4 pt-10 pb-10 sm:px-6 lg:px-8 lg:pt-14">
      <div className="mx-auto max-w-[1200px] space-y-16 lg:space-y-20">
        {/* Centered Intro */}
        <section className="text-center">
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto max-w-3xl"
          >
            <p className="mb-3 text-[13px] font-semibold tracking-wide text-[#9db8ff]">
              About ZeroG Estates
            </p>
            <h1 className="hd hd-page">Real Estate, Reimagined.</h1>
            <p className="hd-intro text-[16px] sm:text-[17px] leading-[1.72]">
              ZeroG Estates is a modern property discovery and real estate advisory platform built
              for Gujranwala, Pakistan. We pair calm, glassmorphic digital tooling with grounded
              neighborhood expertise so searching for a home or investment feels effortless.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <MagneticButton
                onClick={() => onNavigate('/properties')}
                className="btn-primary-zerog group min-h-[48px] gap-2 px-7"
              >
                <span>Explore Properties</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </MagneticButton>
              <MagneticButton
                onClick={() => onNavigate('/contact')}
                className="btn-glass-zerog min-h-[48px] px-7"
              >
                Book a Visit
              </MagneticButton>
            </div>
          </motion.div>

          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="relative mx-auto mt-12 max-w-4xl"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-10 left-1/2 h-44 w-2/3 -translate-x-1/2 rounded-full bg-[#3b6cff]/28 blur-3xl"
            />
            <div className="glass-panel relative overflow-hidden p-3 sm:p-4">
              <div className="relative aspect-[16/9] overflow-hidden rounded-[20px] bg-gradient-to-br from-[#0a1230] to-[#0d1b4c]">
                <ResilientImage
                  src="/src/assets/images/property_luxury_interior_1796461267855.jpg"
                  alt="Sunlit double-height modern luxury interior representing ZeroG Estates design philosophy"
                  loading="eager"
                  className="h-full w-full object-cover opacity-90"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#05060a]/70 via-transparent to-[#0a1230]/20"
                />
              </div>
            </div>
          </motion.div>
        </section>

        {/* Story / Mission / Vision */}
        <section aria-label="Story, Mission, and Vision">
          <div className="section-heading-block">
            <h2 className="hd hd-section">Our Foundation</h2>
            <p className="hd-intro text-[15.5px]">
              Built to bring calm precision and verified transparency to property search across
              Gujranwala.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3 text-left">
            <div className="glass-card listing-card-lift p-7 space-y-3">
              <p className="text-xs font-semibold text-[#22d3ee]">01 · Foundation</p>
              <h3 className="font-display text-2xl font-extrabold text-[#eef1ff]">Our Story</h3>
              <p className="text-[14.5px] leading-[1.74] text-[#9aa3c7]">
                Property search in Gujranwala has long meant sifting through fragmented messages,
                outdated listings, and unclear prices. ZeroG Estates was founded to lift that
                weight—bringing international interface clarity and structured property records to
                local and overseas Pakistani buyers alike.
              </p>
            </div>

            <div className="glass-card listing-card-lift p-7 space-y-3">
              <p className="text-xs font-semibold text-[#7aa2ff]">02 · Purpose</p>
              <h3 className="font-display text-2xl font-extrabold text-[#eef1ff]">Our Mission</h3>
              <p className="text-[14.5px] leading-[1.74] text-[#9aa3c7]">
                To make discovering, evaluating, and inquiring about residential and commercial
                real estate fast, transparent, and calm—supported by honest communication and
                responsive local consultation at every step.
              </p>
            </div>

            <div className="glass-card listing-card-lift p-7 space-y-3">
              <p className="text-xs font-semibold text-[#a599ff]">03 · Horizon</p>
              <h3 className="font-display text-2xl font-extrabold text-[#eef1ff]">Our Vision</h3>
              <p className="text-[14.5px] leading-[1.74] text-[#9aa3c7]">
                To set the benchmark for modern real estate platforms across Punjab—where design
                craft, verified data discipline, and human service come together around spaces that
                improve daily life.
              </p>
            </div>
          </div>
        </section>

        {/* Why Choose ZeroG */}
        <section>
          <div className="section-heading-block">
            <h2 className="hd hd-section">Why ZeroG Estates</h2>
            <p className="hd-intro text-[15.5px]">
              Four core principles shaping every interaction across our platform.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
            {PILLARS.map((item, idx) => (
              <motion.div
                key={item.index}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: shouldReduceMotion ? 0 : idx * 0.06 }}
                className={`glass-card listing-card-lift p-7 flex flex-col justify-between text-left ${
                  item.wide ? 'md:col-span-2' : 'md:col-span-1'
                }`}
              >
                <span className="font-display text-sm font-extrabold text-gradient-main tabular-nums">
                  {item.index}
                </span>
                <div className="mt-5 space-y-2.5">
                  <h3 className="font-display text-xl font-extrabold text-[#eef1ff]">
                    {item.title}
                  </h3>
                  <p className="text-[14.5px] leading-[1.72] text-[#9aa3c7] max-w-2xl">
                    {item.body}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Service Highlights */}
        <section>
          <div className="section-heading-block">
            <h2 className="hd hd-section">End-to-End Support</h2>
            <p className="hd-intro text-[15.5px]">
              Focused property services covering residential living, land appreciation, and
              commercial growth.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <div className="glass-panel overflow-hidden p-3">
                <div className="relative aspect-[4/3] overflow-hidden rounded-[20px] bg-gradient-to-br from-[#0a1230] to-[#0d1b4c]">
                  <ResilientImage
                    src="/src/assets/images/property_commercial_plaza_1796461268192.jpg"
                    alt="Modern glass commercial plaza architecture"
                    className="h-full w-full object-cover opacity-90"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#05060a]/65 via-transparent to-transparent"
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6 text-left">
              <div className="glass-panel divide-y divide-white/10 p-6 sm:p-8">
                {SERVICES.map((svc) => (
                  <div
                    key={svc.num}
                    className="flex flex-col gap-1.5 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-baseline sm:gap-6"
                  >
                    <span className="font-display text-sm font-extrabold text-[#22d3ee] tabular-nums shrink-0 w-8">
                      {svc.num}
                    </span>
                    <div className="flex-1">
                      <h3 className="font-display text-[17px] font-bold text-[#eef1ff]">
                        {svc.name}
                      </h3>
                      <p className="mt-1 text-sm text-[#9aa3c7]">{svc.detail}</p>
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => onNavigate('/contact')}
                className="btn-primary-zerog group inline-flex min-h-[46px] items-center gap-2 px-6"
              >
                <span>Schedule a Consultation</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
