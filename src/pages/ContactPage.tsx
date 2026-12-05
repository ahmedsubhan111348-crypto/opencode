import { useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Loader2,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import {
  BUDGET_OPTIONS,
  GUJRANWALA_LOCATIONS,
  INTEREST_OPTIONS,
  type SiteSettings,
} from '../types';
import { submitInquiry } from '../lib/api';
import {
  buildWhatsAppUrl,
  formatDateShort,
  getSafeExternalHref,
  isValidEmail,
  isValidPhone,
} from '../lib/format';
import { MagneticButton } from '../components/MagneticButton';

interface ContactPageProps {
  settings: SiteSettings;
  onNavigate: (path: string) => void;
  onFormBusyChange: (busy: boolean) => void;
}

interface FormState {
  fullName: string;
  phone: string;
  email: string;
  interestedIn: string;
  preferredLocation: string;
  budget: string;
  message: string;
}

const INITIAL_FORM: FormState = {
  fullName: '',
  phone: '',
  email: '',
  interestedIn: INTEREST_OPTIONS[0],
  preferredLocation: GUJRANWALA_LOCATIONS[1],
  budget: BUDGET_OPTIONS[2],
  message: '',
};

type FieldErrors = Partial<Record<keyof FormState, string>>;

export function ContactPage({
  settings,
  onNavigate,
  onFormBusyChange,
}: ContactPageProps) {
  const shouldReduceMotion = useReducedMotion();
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<{
    referenceCode: string;
    createdAt: string;
    fullName: string;
    interestedIn: string;
    preferredLocation: string;
  } | null>(null);

  const idempotencyKeyRef = useRef<string>(crypto.randomUUID());

  const updateField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
    if (serverError) setServerError(null);
  };

  const validate = (): FieldErrors => {
    const next: FieldErrors = {};
    if (form.fullName.trim().length < 2) {
      next.fullName = 'Please enter your full name (at least 2 characters).';
    }
    if (!isValidPhone(form.phone)) {
      next.phone = 'Enter a valid phone number with 7 to 15 digits (e.g. +92 3XX XXXXXXX).';
    }
    if (!isValidEmail(form.email)) {
      next.email = 'Please enter a valid email address.';
    }
    if (!INTEREST_OPTIONS.includes(form.interestedIn as (typeof INTEREST_OPTIONS)[number])) {
      next.interestedIn = 'Please choose what you are interested in.';
    }
    if (!form.preferredLocation.trim()) {
      next.preferredLocation = 'Please select a preferred location.';
    }
    if (form.message.trim().length < 10) {
      next.message = 'Please share a brief message (at least 10 characters).';
    }
    return next;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setServerError('Please review the highlighted fields before sending.');
      return;
    }

    setSubmitting(true);
    setServerError(null);
    onFormBusyChange(true);

    try {
      const result = await submitInquiry({
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        interestedIn: form.interestedIn,
        preferredLocation: form.preferredLocation,
        budget: form.budget.trim(),
        message: form.message.trim(),
        propertyId: null,
        idempotencyKey: idempotencyKeyRef.current,
      });

      setReceipt({
        referenceCode: result.referenceCode,
        createdAt: result.createdAt,
        fullName: form.fullName.trim(),
        interestedIn: form.interestedIn,
        preferredLocation: form.preferredLocation,
      });
      setForm(INITIAL_FORM);
      setErrors({});
      idempotencyKeyRef.current = crypto.randomUUID();
    } catch (err) {
      const apiErr = err as Error & { fieldErrors?: Record<string, string[]> };
      if (apiErr.fieldErrors) {
        const mapped: FieldErrors = {};
        for (const [k, msgs] of Object.entries(apiErr.fieldErrors)) {
          if (msgs && msgs[0]) {
            mapped[k as keyof FormState] = msgs[0];
          }
        }
        setErrors(mapped);
      }
      setServerError(apiErr.message || 'Unable to submit your inquiry right now.');
    } finally {
      setSubmitting(false);
      onFormBusyChange(false);
    }
  };

  const whatsAppUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hello ${settings.brandName} team, I would like to discuss a property inquiry in Gujranwala.`
  );

  const socialLinks = [
    { label: 'Instagram', href: getSafeExternalHref(settings.socialLinks.instagram) },
    { label: 'Facebook', href: getSafeExternalHref(settings.socialLinks.facebook) },
    { label: 'LinkedIn', href: getSafeExternalHref(settings.socialLinks.linkedin) },
    { label: 'YouTube', href: getSafeExternalHref(settings.socialLinks.youtube) },
  ].filter((item): item is { label: string; href: string } => item.href !== null);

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
            Contact ZeroG Estates
          </p>
          <h1 className="hd hd-page">Let&apos;s Find Your Next Space.</h1>
          <p className="hd-intro text-[16px] leading-relaxed">
            Tell us what you are looking to buy, sell, rent, or evaluate in Gujranwala. Your
            inquiry is saved securely to our database with a dedicated reference code.
          </p>
        </motion.div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Inquiry Form */}
          <div className="lg:col-span-7 text-left">
            <div className="glass-panel p-6 sm:p-8 lg:p-10">
              {receipt ? (
                <motion.div
                  initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="py-6 text-center space-y-5"
                >
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#22d3ee]/40 bg-[#0d1b4c]/80 text-[#22d3ee] shadow-[0_0_32px_rgba(34,211,238,0.3)]">
                    <CheckCircle2 className="h-9 w-9" />
                  </div>
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[#22d3ee]">Inquiry Saved</p>
                    <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#eef1ff]">
                      Thank you, {receipt.fullName}.
                    </h2>
                    <p className="mx-auto max-w-md text-sm leading-relaxed text-[#9aa3c7]">
                      Your inquiry regarding{' '}
                      <strong className="text-[#eef1ff]">{receipt.interestedIn}</strong> in{' '}
                      <strong className="text-[#eef1ff]">{receipt.preferredLocation}</strong> has
                      been securely recorded.
                    </p>
                  </div>

                  <div className="mx-auto inline-flex flex-col sm:flex-row items-center gap-3 rounded-full border border-white/14 bg-white/6 px-6 py-3 text-sm">
                    <span className="text-[#9aa3c7]">Reference Code:</span>
                    <span className="font-display text-base font-extrabold text-gradient-main tabular-nums">
                      {receipt.referenceCode}
                    </span>
                    <span aria-hidden="true" className="hidden sm:inline text-[#9aa3c7]">
                      ·
                    </span>
                    <span className="text-xs text-[#9aa3c7]">
                      {formatDateShort(receipt.createdAt)}
                    </span>
                  </div>

                  <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setReceipt(null)}
                      className="btn-primary-zerog inline-flex min-h-[46px] items-center px-6"
                    >
                      Submit Another Inquiry
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('/properties')}
                      className="btn-glass-zerog inline-flex min-h-[46px] items-center px-6"
                    >
                      Explore Properties
                    </button>
                  </div>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-fullName"
                        className="block text-xs font-semibold text-[#eef1ff] mb-1.5"
                      >
                        Full Name *
                      </label>
                      <input
                        id="contact-fullName"
                        type="text"
                        required
                        autoComplete="name"
                        value={form.fullName}
                        onChange={(e) => updateField('fullName', e.target.value)}
                        aria-invalid={Boolean(errors.fullName)}
                        aria-describedby={errors.fullName ? 'err-fullName' : undefined}
                        placeholder="Enter your full name"
                        className={`glass-input h-12 w-full px-4 text-sm ${
                          errors.fullName ? '!border-[#f87171]' : ''
                        }`}
                      />
                      {errors.fullName && (
                        <p id="err-fullName" className="mt-1.5 text-xs font-medium text-[#fca5a5]">
                          {errors.fullName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-phone"
                        className="block text-xs font-semibold text-[#eef1ff] mb-1.5"
                      >
                        Phone Number *
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        required
                        autoComplete="tel"
                        value={form.phone}
                        onChange={(e) => updateField('phone', e.target.value)}
                        aria-invalid={Boolean(errors.phone)}
                        aria-describedby={errors.phone ? 'err-phone' : undefined}
                        placeholder="+92 3XX XXXXXXX"
                        className={`glass-input h-12 w-full px-4 text-sm tabular-nums ${
                          errors.phone ? '!border-[#f87171]' : ''
                        }`}
                      />
                      {errors.phone && (
                        <p id="err-phone" className="mt-1.5 text-xs font-medium text-[#fca5a5]">
                          {errors.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-semibold text-[#eef1ff] mb-1.5"
                      >
                        Email Address *
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        autoComplete="email"
                        value={form.email}
                        onChange={(e) => updateField('email', e.target.value)}
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? 'err-email' : undefined}
                        placeholder="name@example.com"
                        className={`glass-input h-12 w-full px-4 text-sm ${
                          errors.email ? '!border-[#f87171]' : ''
                        }`}
                      />
                      {errors.email && (
                        <p id="err-email" className="mt-1.5 text-xs font-medium text-[#fca5a5]">
                          {errors.email}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-interest"
                        className="block text-xs font-semibold text-[#eef1ff] mb-1.5"
                      >
                        Interested In *
                      </label>
                      <select
                        id="contact-interest"
                        value={form.interestedIn}
                        onChange={(e) => updateField('interestedIn', e.target.value)}
                        className="glass-input h-12 w-full px-4 text-sm"
                      >
                        {INTEREST_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-location"
                        className="block text-xs font-semibold text-[#eef1ff] mb-1.5"
                      >
                        Preferred Location *
                      </label>
                      <select
                        id="contact-location"
                        value={form.preferredLocation}
                        onChange={(e) => updateField('preferredLocation', e.target.value)}
                        className="glass-input h-12 w-full px-4 text-sm"
                      >
                        {GUJRANWALA_LOCATIONS.map((loc) => (
                          <option key={loc} value={loc}>
                            {loc}
                          </option>
                        ))}
                        <option value="G.T. Road">G.T. Road</option>
                        <option value="Multiple Areas / Open">Multiple Areas / Open</option>
                        <option value="Other Area in Gujranwala">Other Area in Gujranwala</option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-budget"
                        className="block text-xs font-semibold text-[#eef1ff] mb-1.5"
                      >
                        Budget (PKR)
                      </label>
                      <select
                        id="contact-budget"
                        value={form.budget}
                        onChange={(e) => updateField('budget', e.target.value)}
                        className="glass-input h-12 w-full px-4 text-sm"
                      >
                        {BUDGET_OPTIONS.map((b) => (
                          <option key={b} value={b}>
                            {b}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-semibold text-[#eef1ff] mb-1.5"
                    >
                      Message *
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      required
                      value={form.message}
                      onChange={(e) => updateField('message', e.target.value)}
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={errors.message ? 'err-message' : undefined}
                      placeholder="Share preferred property size (Marla/Kanal), bedrooms, timeline, or any specific questions..."
                      className={`glass-input w-full px-4 py-3.5 text-sm leading-relaxed resize-y ${
                        errors.message ? '!border-[#f87171]' : ''
                      }`}
                    />
                    {errors.message && (
                      <p id="err-message" className="mt-1.5 text-xs font-medium text-[#fca5a5]">
                        {errors.message}
                      </p>
                    )}
                  </div>

                  {serverError && (
                    <div
                      role="alert"
                      className="rounded-[16px] border border-[#f87171]/40 bg-[#7f1d1d]/30 px-4 py-3 text-xs font-medium text-[#fecaca]"
                    >
                      {serverError}
                    </div>
                  )}

                  <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
                    <p className="inline-flex items-center gap-1.5 text-xs text-[#9aa3c7]">
                      <Lock className="h-3.5 w-3.5 text-[#22d3ee]" />
                      Inquiries are private and accessible only to authorized staff.
                    </p>
                    <MagneticButton
                      type="submit"
                      disabled={submitting}
                      className="btn-primary-zerog min-h-[50px] gap-2 px-7 disabled:opacity-60"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Sending...
                        </>
                      ) : (
                        <>
                          <Send className="h-4 w-4" />
                          Send Inquiry
                        </>
                      )}
                    </MagneticButton>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Editable Contact Configuration Card */}
          <aside className="lg:col-span-5 text-left">
            <div className="glass-card p-6 sm:p-8 space-y-6">
              <div>
                <p className="text-xs font-semibold text-[#22d3ee]">Editable Site Settings</p>
                <h3 className="mt-1 font-display text-2xl font-extrabold text-[#eef1ff]">
                  Direct Channels
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#9aa3c7]">
                  Contact details below load directly from the database configuration—no
                  placeholder phone numbers or fabricated emails are shown.
                </p>
              </div>

              <dl className="space-y-5 border-t border-white/10 pt-5 text-sm">
                <div className="flex items-start gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/14 bg-[#3b6cff]/18 text-[#22d3ee]">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <div>
                    <dt className="text-xs font-semibold text-[#9aa3c7]">Office Address</dt>
                    <dd className="mt-0.5 font-semibold text-[#eef1ff]">
                      {settings.address || 'Gujranwala, Punjab, Pakistan'}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/14 bg-[#3b6cff]/18 text-[#22d3ee]">
                    <Phone className="h-4 w-4" />
                  </span>
                  <div>
                    <dt className="text-xs font-semibold text-[#9aa3c7]">Phone Number</dt>
                    <dd className="mt-0.5">
                      {settings.contactPhone ? (
                        <a
                          href={`tel:${settings.contactPhone.replace(/[^\d+]/g, '')}`}
                          className="font-semibold text-[#eef1ff] hover:text-[#22d3ee] tabular-nums"
                        >
                          {settings.contactPhone}
                        </a>
                      ) : (
                        <span className="text-[#9aa3c7]">
                          Not configured yet — editable in Admin Console
                        </span>
                      )}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/14 bg-[#3b6cff]/18 text-[#22d3ee]">
                    <Mail className="h-4 w-4" />
                  </span>
                  <div>
                    <dt className="text-xs font-semibold text-[#9aa3c7]">Email Address</dt>
                    <dd className="mt-0.5">
                      {settings.contactEmail ? (
                        <a
                          href={`mailto:${settings.contactEmail}`}
                          className="font-semibold text-[#eef1ff] hover:text-[#22d3ee] break-all"
                        >
                          {settings.contactEmail}
                        </a>
                      ) : (
                        <span className="text-[#9aa3c7]">
                          Not configured yet — editable in Admin Console
                        </span>
                      )}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/14 bg-[#3b6cff]/18 text-[#22d3ee]">
                    <Clock className="h-4 w-4" />
                  </span>
                  <div>
                    <dt className="text-xs font-semibold text-[#9aa3c7]">Office Hours</dt>
                    <dd className="mt-0.5 font-medium text-[#eef1ff]">
                      {settings.officeHours || 'Monday – Saturday · 10:00 AM – 7:00 PM PKT'}
                    </dd>
                  </div>
                </div>
              </dl>

              {whatsAppUrl && (
                <a
                  href={whatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border border-[#34d399]/35 bg-[#064e3b]/40 px-4 text-sm font-bold text-[#6ee7b7] hover:bg-[#065f46]/60 transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                  Message on WhatsApp
                </a>
              )}

              {socialLinks.length > 0 && (
                <div className="border-t border-white/10 pt-4">
                  <p className="text-xs font-semibold text-[#9aa3c7] mb-2.5">Social Profiles</p>
                  <div className="flex flex-wrap gap-3 text-xs font-semibold text-[#eef1ff]">
                    {socialLinks.map((item) => (
                      <a
                        key={item.label}
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 hover:text-[#22d3ee]"
                      >
                        {item.label}
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              <div className="border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={() => onNavigate('/admin')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9db8ff] hover:text-[#22d3ee] transition-colors"
                >
                  <Lock className="h-3.5 w-3.5" />
                  Update contact details in Admin Console
                </button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
