import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { MagneticButton } from './MagneticButton';

interface NavbarProps {
  currentPath: string;
  brandName: string;
  onNavigate: (path: string) => void;
  disabled?: boolean;
}

const NAV_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'Properties', path: '/properties' },
  { label: 'About', path: '/about' },
  { label: 'Contact', path: '/contact' },
];

export function ZeroGMark({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" fill="none" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id="zg-dark-mark" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3b6cff" />
          <stop offset="100%" stopColor="#22d3ee" />
        </linearGradient>
      </defs>
      <rect
        width="36"
        height="36"
        rx="18"
        fill="url(#zg-dark-mark)"
        fillOpacity="0.18"
        stroke="url(#zg-dark-mark)"
        strokeWidth="1.5"
      />
      <path
        d="M11 13H24.5L11.5 23H25"
        stroke="#eef1ff"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="24.5" cy="11.5" r="2.5" fill="#22d3ee" />
    </svg>
  );
}

export function Navbar({
  currentPath,
  brandName,
  onNavigate,
  disabled = false,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [currentPath]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const isActive = (path: string) => {
    if (path === '/') return currentPath === '/';
    return currentPath === path || currentPath.startsWith(`${path}/`);
  };

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    if (disabled) return;
    setMobileOpen(false);
    onNavigate(path);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-4 pt-3.5 sm:px-6">
      <div className="mx-auto max-w-[1100px]">
        <div className="glass-nav flex h-[60px] items-center justify-between gap-4 sm:gap-8 rounded-full px-3.5 sm:px-5">
          {/* Zone 1: Logo Left */}
          <a
            href="/"
            onClick={(e) => handleLinkClick(e, '/')}
            className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 rounded-full pr-1"
          >
            <ZeroGMark className="h-8 w-8 shrink-0" />
            <span className="font-display text-[17px] font-extrabold tracking-tight text-[#eef1ff] whitespace-nowrap shrink-0">
              {brandName}
            </span>
          </a>

          {/* Zone 2: Center Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-1.5"
          >
            {NAV_LINKS.map((link) => {
              const active = isActive(link.path);
              return (
                <a
                  key={link.path}
                  href={link.path}
                  onClick={(e) => handleLinkClick(e, link.path)}
                  aria-current={active ? 'page' : undefined}
                  className={`rounded-full px-4 py-2 text-[13.5px] font-semibold whitespace-nowrap shrink-0 transition-all duration-150 ${
                    active
                      ? 'bg-[#3b6cff]/20 text-[#9db8ff] shadow-[inset_0_0_0_1px_rgba(157,184,255,0.22)]'
                      : 'text-[#eef1ff]/80 hover:bg-white/8 hover:text-[#eef1ff]'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Gradient "Book a visit" CTA right (hidden under 820px) + Mobile Drawer Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="nav-cta-desktop">
              <MagneticButton
                disabled={disabled}
                onClick={() => onNavigate('/contact')}
                className="btn-primary-zerog group h-10 gap-1.5 px-5 text-[13.5px]"
              >
                <span>Book a visit</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </MagneticButton>
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-full text-[#eef1ff] hover:bg-white/10 transition-colors"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dark Glass Navigation Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              id="mobile-nav-drawer"
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="glass-nav mt-2.5 overflow-hidden rounded-[26px] p-4 md:hidden"
            >
              <nav aria-label="Mobile navigation" className="flex flex-col gap-1.5">
                {NAV_LINKS.map((link) => {
                  const active = isActive(link.path);
                  return (
                    <a
                      key={link.path}
                      href={link.path}
                      onClick={(e) => handleLinkClick(e, link.path)}
                      aria-current={active ? 'page' : undefined}
                      className={`flex min-h-[44px] items-center justify-between rounded-full px-4 text-[15px] font-semibold transition-colors ${
                        active
                          ? 'bg-[#3b6cff]/20 text-[#9db8ff]'
                          : 'text-[#eef1ff]/85 hover:bg-white/8 hover:text-[#eef1ff]'
                      }`}
                    >
                      <span>{link.label}</span>
                      {active && (
                        <span className="h-1.5 w-6 rounded-full bg-gradient-to-r from-[#3b6cff] to-[#22d3ee]" />
                      )}
                    </a>
                  );
                })}
                <div className="mt-3 pt-3 border-t border-white/12">
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => {
                      setMobileOpen(false);
                      onNavigate('/contact');
                    }}
                    className="btn-primary-zerog flex min-h-[46px] w-full items-center justify-center gap-2 px-5"
                  >
                    <span>Book a visit</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                </div>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
