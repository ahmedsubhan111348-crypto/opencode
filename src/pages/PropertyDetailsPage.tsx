import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  Bath,
  BedDouble,
  Building2,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Expand,
  Info,
  Loader2,
  MapPin,
  Maximize2,
  MessageCircle,
  Send,
  X,
} from 'lucide-react';
import type { Property, SiteSettings } from '../types';
import { fetchPropertyById, submitInquiry } from '../lib/api';
import {
  buildWhatsAppUrl,
  formatArea,
  formatDateShort,
  formatExactPKR,
  formatPKR,
  isValidEmail,
  isValidPhone,
  statusLabel,
} from '../lib/format';
import { PropertyCard } from '../components/PropertyCard';
import { ResilientImage } from '../components/ResilientImage';
import { MagneticButton } from '../components/MagneticButton';

interface PropertyDetailsPageProps {
  propertyId: string;
  settings: SiteSettings;
  onNavigate: (path: string) => void;
  onFormBusyChange: (busy: boolean) => void;
}

export function PropertyDetailsPage({
  propertyId,
  settings,
  onNavigate,
  onFormBusyChange,
}: PropertyDetailsPageProps) {
  const shouldReduceMotion = useReducedMotion();
  const [property, setProperty] = useState<Property | null>(null);
  const [related, setRelated] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeImage, setActiveImage] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [whatsappNotice, setWhatsappNotice] = useState(false);
  const idempotencyRef = useRef<string>(crypto.randomUUID());

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    setActiveImage(0);
    setSubmittedRef(null);
    setFormError(null);
    setWhatsappNotice(false);
    idempotencyRef.current = crypto.randomUUID();

    fetchPropertyById(propertyId, controller.signal)
      .then((res) => {
        setProperty(res.property);
        setRelated(res.related);
        setMessage(
          `Hello ZeroG Estates team, I would like more information about ${res.property.title} in ${res.property.location}, Gujranwala.`
        );
      })
      .catch((err) => {
        if ((err as Error).name === 'AbortError') return;
        setError((err as Error).message || 'Property listing could not be loaded.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [propertyId]);

  const images = useMemo(() => property?.images ?? [], [property]);

  const goPrev = () => {
    if (images.length <= 1) return;
    setActiveImage((i) => (i - 1 + images.length) % images.length);
  };

  const goNext = () => {
    if (images.length <= 1) return;
    setActiveImage((i) => (i + 1) % images.length);
  };

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'ArrowRight') goNext();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!property || submitting) return;

    if (fullName.trim().length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!isValidPhone(phone)) {
      setFormError('Please enter a valid phone number (7–15 digits).');
      return;
    }
    if (!isValidEmail(email)) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < 10) {
      setFormError('Please enter a brief message (at least 10 characters).');
      return;
    }

    setFormError(null);
    setSubmitting(true);
    onFormBusyChange(true);
    try {
      const result = await submitInquiry({
        fullName: fullName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        interestedIn:
          property.listingType === 'Rent' ? 'Renting Property' : 'Buying Property',
        preferredLocation: property.location,
        budget: formatPKR(property.price, property.listingType),
        message: message.trim(),
        propertyId: property.id,
        idempotencyKey: idempotencyRef.current,
      });
      setSubmittedRef(result.referenceCode);
      setFullName('');
      setPhone('');
      setEmail('');
      idempotencyRef.current = crypto.randomUUID();
    } catch (err) {
      setFormError((err as Error).message || 'Could not submit inquiry. Please try again.');
    } finally {
      setSubmitting(false);
      onFormBusyChange(false);
    }
  };

  const whatsAppHref = property
    ? buildWhatsAppUrl(
        settings.whatsappNumber,
        `Hello ${settings.brandName}, I'm inquiring about "${property.title}" (${formatArea(
          property.area,
          property.areaUnit
        )}, ${property.location}, Gujranwala — ${formatPKR(
          property.price,
          property.listingType
        )}).`
      )
    : null;

  if (loading) {
    return (
      <div className="px-4 pt-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1200px] space-y-6 animate-pulse">
          <div className="h-5 w-44 rounded bg-white/10" />
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8 space-y-6">
              <div className="aspect-[16/10] rounded-[28px] bg-white/8" />
              <div className="h-44 rounded-[28px] bg-white/8" />
            </div>
            <div className="lg:col-span-4 h-[460px] rounded-[28px] bg-white/8" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="px-4 pt-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-lg glass-panel p-10 text-center space-y-4">
          <h1 className="hd text-3xl">Property not found</h1>
          <p className="text-sm text-[#9aa3c7]">
            {error || 'This listing may have been removed or is not publicly available.'}
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/properties')}
            className="btn-primary-zerog inline-flex min-h-[46px] items-center gap-2 px-6"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Properties
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 pt-8 pb-10 sm:px-6 lg:px-8 lg:pt-10">
      <div className="mx-auto max-w-[1200px]">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-sm text-[#9aa3c7]">
          <button
            type="button"
            onClick={() => onNavigate('/properties')}
            className="inline-flex items-center gap-1.5 font-semibold text-[#eef1ff] hover:text-[#22d3ee] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            All Properties
          </button>
          <span aria-hidden="true">/</span>
          <button
            type="button"
            onClick={() =>
              onNavigate(`/properties?location=${encodeURIComponent(property.location)}`)
            }
            className="hover:text-[#eef1ff] transition-colors"
          >
            {property.location}
          </button>
          <span aria-hidden="true" className="hidden sm:inline">/</span>
          <span className="hidden sm:inline truncate max-w-[280px] text-[#9aa3c7]">
            {property.title}
          </span>
        </nav>

        {/* Centered Shining Property Header */}
        <div className="mb-10 text-center">
          <p className="mb-3 text-xs font-semibold tracking-wide text-[#9db8ff]">
            {property.propertyType} · For {property.listingType} ·{' '}
            <span
              className={
                property.listingStatus === 'available'
                  ? 'text-[#22d3ee]'
                  : property.listingStatus === 'reserved'
                    ? 'text-[#fbbf24]'
                    : 'text-[#9aa3c7]'
              }
            >
              {statusLabel(property.listingStatus)}
            </span>
            {property.isDemo ? ' · Demo Listing' : ''}
          </p>
          <h1 className="hd" style={{ fontSize: 'clamp(32px, 5vw, 60px)' }}>
            {property.title}
          </h1>
          <p className="hd-intro inline-flex items-center justify-center gap-1.5 text-sm sm:text-base">
            <MapPin className="h-4 w-4 shrink-0 text-[#22d3ee]" />
            <span>{property.addressDetail}</span>
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* LEFT MAIN COLUMN */}
          <div className="lg:col-span-8 space-y-7">
            {/* Image Gallery */}
            <div className="glass-panel p-3 sm:p-4">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[20px] bg-gradient-to-br from-[#0a1230] to-[#0d1b4c]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={images[activeImage] || activeImage}
                    initial={shouldReduceMotion ? false : { opacity: 0.25, scale: 1.015 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0.2 }}
                    transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                    className="h-full w-full"
                  >
                    <ResilientImage
                      src={images[activeImage] ?? ''}
                      alt={`${property.title} — photo ${activeImage + 1} of ${images.length}`}
                      loading="eager"
                      fallbackTitle={property.title}
                      className="h-full w-full object-cover"
                    />
                  </motion.div>
                </AnimatePresence>

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#05060a]/75 to-transparent"
                />

                {images.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={goPrev}
                      aria-label="Previous property photo"
                      className="glass-nav absolute left-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full text-[#eef1ff] hover:border-[#22d3ee]/50 transition-colors"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={goNext}
                      aria-label="Next property photo"
                      className="glass-nav absolute right-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full text-[#eef1ff] hover:border-[#22d3ee]/50 transition-colors"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}

                <div className="absolute right-3 bottom-3 flex items-center gap-2">
                  <span className="rounded-full border border-white/18 bg-[#05060a]/75 px-3 py-1 text-xs font-semibold text-[#eef1ff] backdrop-blur-md tabular-nums">
                    {activeImage + 1} / {Math.max(1, images.length)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    aria-label="Expand image gallery"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-white/18 bg-[#05060a]/75 text-[#eef1ff] backdrop-blur-md hover:border-[#22d3ee] transition-colors"
                  >
                    <Expand className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {images.length > 1 && (
                <div className="mt-3 flex items-center gap-2.5 overflow-x-auto pb-1">
                  {images.map((imgUrl, idx) => (
                    <button
                      key={`${imgUrl}-${idx}`}
                      type="button"
                      onClick={() => setActiveImage(idx)}
                      aria-label={`View photo ${idx + 1}`}
                      aria-current={idx === activeImage}
                      className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-[12px] border-2 transition-all ${
                        idx === activeImage
                          ? 'border-[#22d3ee] opacity-100 shadow-[0_0_16px_rgba(34,211,238,0.4)]'
                          : 'border-white/10 opacity-60 hover:opacity-100'
                      }`}
                    >
                      <ResilientImage
                        src={imgUrl}
                        alt={`${property.title} thumbnail ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Price, Specs, Description & Amenities (left-aligned inside card) */}
            <div className="glass-panel p-6 sm:p-8 space-y-6 text-left">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#9aa3c7]">Listing Price</p>
                  <p className="mt-1 font-display text-3xl sm:text-4xl font-extrabold text-gradient-main tabular-nums">
                    {formatPKR(property.price, property.listingType)}
                  </p>
                  <p className="mt-1 text-xs font-medium text-[#9aa3c7] tabular-nums">
                    {formatExactPKR(property.price)}
                    {property.listingType === 'Rent' ? ' per month' : ''}
                  </p>
                </div>
                <span className="inline-flex self-start sm:self-auto rounded-full border border-white/14 bg-white/6 px-3.5 py-1.5 text-xs font-semibold text-[#9db8ff]">
                  ID: {property.id}
                </span>
              </div>

              {property.isDemo && (
                <div className="flex items-start gap-2.5 rounded-[16px] border border-white/12 bg-[#0a1230]/75 px-4 py-3 text-xs text-[#9aa3c7]">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#22d3ee]" />
                  <span>
                    Sample demonstration listing for showcasing ZeroG Estates. Details, price, and
                    availability can be replaced with verified property records via the Admin
                    Console.
                  </span>
                </div>
              )}

              {/* Metrics Divider Row */}
              <div className="grid grid-cols-2 gap-5 border-y border-white/10 py-5 sm:grid-cols-4">
                <div>
                  <span className="flex items-center gap-1.5 text-xs font-medium text-[#9aa3c7]">
                    <Maximize2 className="h-3.5 w-3.5 text-[#22d3ee]" />
                    Land / Size
                  </span>
                  <p className="mt-1 font-display text-lg font-extrabold text-[#eef1ff] tabular-nums">
                    {formatArea(property.area, property.areaUnit)}
                  </p>
                </div>

                <div>
                  <span className="flex items-center gap-1.5 text-xs font-medium text-[#9aa3c7]">
                    <Building2 className="h-3.5 w-3.5 text-[#22d3ee]" />
                    Covered Area
                  </span>
                  <p className="mt-1 font-display text-lg font-extrabold text-[#eef1ff] tabular-nums">
                    {property.coveredAreaSqFt
                      ? `${property.coveredAreaSqFt.toLocaleString('en-PK')} sq ft`
                      : 'Open Plot'}
                  </p>
                </div>

                <div>
                  <span className="flex items-center gap-1.5 text-xs font-medium text-[#9aa3c7]">
                    <BedDouble className="h-3.5 w-3.5 text-[#22d3ee]" />
                    Bedrooms
                  </span>
                  <p className="mt-1 font-display text-lg font-extrabold text-[#eef1ff] tabular-nums">
                    {property.bedrooms > 0 ? property.bedrooms : '—'}
                  </p>
                </div>

                <div>
                  <span className="flex items-center gap-1.5 text-xs font-medium text-[#9aa3c7]">
                    <Bath className="h-3.5 w-3.5 text-[#22d3ee]" />
                    Bathrooms
                  </span>
                  <p className="mt-1 font-display text-lg font-extrabold text-[#eef1ff] tabular-nums">
                    {property.bathrooms > 0 ? property.bathrooms : '—'}
                  </p>
                </div>
              </div>

              {/* Description */}
              <div>
                <h3 className="font-display text-xl font-extrabold text-[#eef1ff]">
                  Property Overview
                </h3>
                <p className="mt-3 text-[15px] leading-[1.78] text-[#9aa3c7] whitespace-pre-line">
                  {property.description}
                </p>
                <p className="mt-4 text-xs font-medium text-[#9aa3c7]/80">
                  Listed {formatDateShort(property.createdAt)}
                </p>
              </div>

              {/* Amenities */}
              {property.amenities.length > 0 && (
                <div className="border-t border-white/10 pt-6">
                  <h3 className="font-display text-xl font-extrabold text-[#eef1ff]">
                    Features &amp; Amenities
                  </h3>
                  <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {property.amenities.map((amenity) => (
                      <li
                        key={amenity}
                        className="flex items-center gap-2.5 text-sm font-medium text-[#eef1ff]"
                      >
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#3b6cff]/25 text-[#22d3ee]">
                          <Check className="h-3 w-3" strokeWidth={2.6} />
                        </span>
                        <span>{amenity}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT STICKY FLOATING GLASS INQUIRY CARD */}
          <aside id="inquiry" className="lg:col-span-4 lg:sticky lg:top-24 scroll-mt-28">
            <div className="glass-card p-6 space-y-5 text-left">
              <div>
                <p className="text-xs font-semibold text-[#22d3ee]">Direct Inquiry</p>
                <h3 className="mt-1 font-display text-xl font-extrabold text-[#eef1ff]">
                  Request Details or Viewing
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#9aa3c7]">
                  Linked directly to <strong className="text-[#eef1ff]">{property.title}</strong>.
                  Your contact details remain private.
                </p>
              </div>

              {submittedRef ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="rounded-[20px] border border-[#22d3ee]/30 bg-[#0a1230]/80 p-5 text-center space-y-3"
                >
                  <CheckCircle2 className="mx-auto h-10 w-10 text-[#22d3ee]" />
                  <h4 className="font-display text-lg font-extrabold text-[#eef1ff]">
                    Inquiry Recorded
                  </h4>
                  <p className="text-xs leading-relaxed text-[#9aa3c7]">
                    Reference code:{' '}
                    <span className="font-bold text-[#eef1ff] tabular-nums">{submittedRef}</span>.
                    Our Gujranwala advisory team will follow up with you shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmittedRef(null)}
                    className="btn-glass-zerog inline-flex h-9 items-center px-4 text-xs"
                  >
                    Send Another Note
                  </button>
                </motion.div>
              ) : (
                <form onSubmit={handleInquirySubmit} noValidate className="space-y-3.5">
                  <div>
                    <label
                      htmlFor="detail-name"
                      className="block text-xs font-semibold text-[#eef1ff] mb-1.5"
                    >
                      Full Name *
                    </label>
                    <input
                      id="detail-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your full name"
                      className="glass-input h-11 w-full px-4 text-sm"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="detail-phone"
                      className="block text-xs font-semibold text-[#eef1ff] mb-1.5"
                    >
                      Phone Number *
                    </label>
                    <input
                      id="detail-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+92 3XX XXXXXXX"
                      className="glass-input h-11 w-full px-4 text-sm tabular-nums"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="detail-email"
                      className="block text-xs font-semibold text-[#eef1ff] mb-1.5"
                    >
                      Email Address *
                    </label>
                    <input
                      id="detail-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="glass-input h-11 w-full px-4 text-sm"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="detail-msg"
                      className="block text-xs font-semibold text-[#eef1ff] mb-1.5"
                    >
                      Message *
                    </label>
                    <textarea
                      id="detail-msg"
                      rows={3}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="glass-input w-full px-4 py-3 text-sm leading-relaxed resize-y"
                    />
                  </div>

                  {formError && (
                    <p
                      role="alert"
                      className="rounded-[14px] border border-[#f87171]/40 bg-[#7f1d1d]/30 px-3.5 py-2.5 text-xs font-medium text-[#fecaca]"
                    >
                      {formError}
                    </p>
                  )}

                  <MagneticButton
                    type="submit"
                    disabled={submitting}
                    className="btn-primary-zerog flex min-h-[46px] w-full items-center justify-center gap-2 px-5 disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Sending Inquiry...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        Send Inquiry
                      </>
                    )}
                  </MagneticButton>
                </form>
              )}

              <div className="border-t border-white/10 pt-4 space-y-2.5">
                {whatsAppHref ? (
                  <a
                    href={whatsAppHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[#34d399]/35 bg-[#064e3b]/40 px-4 text-sm font-bold text-[#6ee7b7] hover:bg-[#065f46]/60 transition-colors"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Contact via WhatsApp
                  </a>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => setWhatsappNotice((v) => !v)}
                      className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-[#34d399]/30 bg-[#064e3b]/30 px-4 text-sm font-bold text-[#6ee7b7] hover:bg-[#065f46]/50 transition-colors"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Contact via WhatsApp
                    </button>
                    {whatsappNotice && (
                      <p className="rounded-[14px] border border-white/12 bg-[#0a1230]/80 p-3 text-[11.5px] leading-relaxed text-[#9aa3c7]">
                        WhatsApp number is not configured yet. Please submit the inquiry form
                        above, or add your official WhatsApp number inside the{' '}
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
                  </>
                )}
              </div>
            </div>
          </aside>
        </div>

        {/* Related Properties */}
        {related.length > 0 && (
          <section className="section-heading-block pt-10">
            <h2 className="hd hd-section">Similar Opportunities</h2>
            <p className="hd-intro text-[15px]">
              Other listings in nearby Gujranwala communities and matching categories.
            </p>
            <div className="mt-10 grid grid-cols-[repeat(auto-fill,minmax(290px,1fr))] gap-7">
              {related.map((item, idx) => (
                <PropertyCard
                  key={item.id}
                  property={item}
                  enableFloat
                  floatDelay={idx * 1.4}
                  onSelect={(id) => onNavigate(`/properties/${id}`)}
                  onInquire={(id) => onNavigate(`/properties/${id}#inquiry`)}
                />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Dark Lightbox Modal */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`${property.title} photo gallery`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-[95] flex items-center justify-center bg-[#05060a]/94 p-4 backdrop-blur-2xl"
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close gallery lightbox"
              className="absolute top-4 right-4 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-[#eef1ff] hover:bg-white/20 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[85vh] max-w-5xl w-full flex items-center justify-center"
            >
              <ResilientImage
                src={images[activeImage] ?? ''}
                alt={`${property.title} full view ${activeImage + 1}`}
                loading="eager"
                className="max-h-[82vh] w-auto rounded-[22px] border border-white/15 object-contain shadow-2xl"
              />
              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous photo"
                    className="absolute left-2 sm:left-4 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-[#05060a]/70 text-[#eef1ff] backdrop-blur-md hover:border-[#22d3ee]"
                  >
                    <ChevronLeft className="h-6 w-6" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next photo"
                    className="absolute right-2 sm:right-4 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-[#05060a]/70 text-[#eef1ff] backdrop-blur-md hover:border-[#22d3ee]"
                  >
                    <ChevronRight className="h-6 w-6" />
                  </button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
