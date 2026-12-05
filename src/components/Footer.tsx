import { ArrowUpRight, Lock, Mail, MapPin, Phone } from 'lucide-react';
import { GUJRANWALA_LOCATIONS, type SiteSettings } from '../types';
import { getSafeExternalHref } from '../lib/format';
import { ZeroGMark } from './Navbar';

interface FooterProps {
  settings: SiteSettings;
  onNavigate: (path: string) => void;
}

export function Footer({ settings, onNavigate }: FooterProps) {
  const year = new Date().getFullYear();

  const socialItems = [
    { label: 'Instagram', href: getSafeExternalHref(settings.socialLinks.instagram) },
    { label: 'Facebook', href: getSafeExternalHref(settings.socialLinks.facebook) },
    { label: 'LinkedIn', href: getSafeExternalHref(settings.socialLinks.linkedin) },
    { label: 'YouTube', href: getSafeExternalHref(settings.socialLinks.youtube) },
  ].filter((item): item is { label: string; href: string } => item.href !== null);

  return (
    <footer className="mt-24 px-4 pb-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1200px]">
        <div className="glass-panel p-8 sm:p-10 lg:p-12">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
            {/* Brand column */}
            <div className="lg:col-span-4 space-y-4">
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/');
                }}
                className="inline-flex items-center gap-2.5"
              >
                <ZeroGMark className="h-9 w-9" />
                <span className="font-display text-xl font-extrabold tracking-tight text-[#eef1ff]">
                  {settings.brandName}
                </span>
              </a>
              <p className="max-w-sm text-sm leading-relaxed text-[#9aa3c7]">
                Modern real estate discovery and property advisory focused on Gujranwala&apos;s
                premier residential neighborhoods and commercial corridors.
              </p>
              {socialItems.length > 0 && (
                <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-semibold text-[#9aa3c7]">
                  {socialItems.map((item) => (
                    <a
                      key={item.label}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 hover:text-[#22d3ee] transition-colors"
                    >
                      {item.label}
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  ))}
                </div>
              )}
            </div>

            {/* Navigation */}
            <div className="lg:col-span-2 space-y-3.5">
              <h3 className="font-display text-sm font-bold text-[#eef1ff]">Platform</h3>
              <ul className="space-y-2.5 text-sm text-[#9aa3c7]">
                {[
                  { label: 'Home', path: '/' },
                  { label: 'Explore Properties', path: '/properties' },
                  { label: 'About ZeroG', path: '/about' },
                  { label: 'Book a Visit', path: '/contact' },
                ].map((link) => (
                  <li key={link.path}>
                    <a
                      href={link.path}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(link.path);
                      }}
                      className="hover:text-[#eef1ff] transition-colors"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Gujranwala Communities */}
            <div className="lg:col-span-3 space-y-3.5">
              <h3 className="font-display text-sm font-bold text-[#eef1ff]">Gujranwala Areas</h3>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-[#9aa3c7]">
                {GUJRANWALA_LOCATIONS.map((area) => (
                  <li key={area}>
                    <a
                      href={`/properties?location=${encodeURIComponent(area)}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(`/properties?location=${encodeURIComponent(area)}`);
                      }}
                      className="hover:text-[#eef1ff] transition-colors"
                    >
                      {area}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Editable Contact Details */}
            <div className="lg:col-span-3 space-y-3.5">
              <h3 className="font-display text-sm font-bold text-[#eef1ff]">Office Contact</h3>
              <ul className="space-y-3 text-sm text-[#9aa3c7]">
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#22d3ee]" />
                  <span>{settings.address || 'Gujranwala, Punjab, Pakistan'}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#22d3ee]" />
                  {settings.contactPhone ? (
                    <a
                      href={`tel:${settings.contactPhone.replace(/[^\d+]/g, '')}`}
                      className="hover:text-[#eef1ff] transition-colors tabular-nums"
                    >
                      {settings.contactPhone}
                    </a>
                  ) : (
                    <span className="text-[#9aa3c7]/80">Phone editable in Admin Console</span>
                  )}
                </li>
                <li className="flex items-start gap-2.5">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#22d3ee]" />
                  {settings.contactEmail ? (
                    <a
                      href={`mailto:${settings.contactEmail}`}
                      className="hover:text-[#eef1ff] transition-colors break-all"
                    >
                      {settings.contactEmail}
                    </a>
                  ) : (
                    <span className="text-[#9aa3c7]/80">Email editable in Admin Console</span>
                  )}
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-4 border-t border-white/10 pt-6 text-xs text-[#9aa3c7] sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>© {year} {settings.brandName}. All rights reserved.</span>
              <span aria-hidden="true">·</span>
              <span>Gujranwala, Pakistan</span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => onNavigate('/admin')}
                className="inline-flex items-center gap-1 font-semibold text-[#9db8ff] hover:text-[#22d3ee] transition-colors"
              >
                <Lock className="h-3 w-3" />
                Admin Console
              </button>
            </div>

            <a
              href="https://fasttargetco.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-medium text-[#9aa3c7] hover:text-[#eef1ff] transition-colors"
            >
              <span>Designed &amp; Developed by</span>
              <span className="font-bold text-[#eef1ff]">Fast Target Co</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#22d3ee]" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
