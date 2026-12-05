import type { AreaUnit, ListingType } from '../types';

export function formatPKR(amount: number, listingType: ListingType = 'Sale'): string {
  if (!Number.isFinite(amount) || amount <= 0) return 'PKR —';
  const suffix = listingType === 'Rent' ? '/mo' : '';

  if (amount >= 10_000_000) {
    const crore = amount / 10_000_000;
    const formatted = Number.isInteger(crore) ? crore.toString() : crore.toFixed(2).replace(/\.?0+$/, '');
    return `PKR ${formatted} Crore${suffix}`;
  }
  if (amount >= 100_000) {
    const lakh = amount / 100_000;
    const formatted = Number.isInteger(lakh) ? lakh.toString() : lakh.toFixed(2).replace(/\.?0+$/, '');
    return `PKR ${formatted} Lakh${suffix}`;
  }
  return `PKR ${Math.round(amount).toLocaleString('en-PK')}${suffix}`;
}

export function formatExactPKR(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) return 'PKR —';
  return `PKR ${Math.round(amount).toLocaleString('en-PK')}`;
}

export function formatArea(area: number, unit: AreaUnit): string {
  const num = Number.isInteger(area) ? area.toString() : area.toFixed(1).replace(/\.0$/, '');
  return `${num} ${unit}`;
}

export function formatDateShort(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-PK', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function getSafeExternalHref(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function buildWhatsAppUrl(rawNumber: string, text: string): string | null {
  const digits = rawNumber.replace(/\D/g, '');
  if (digits.length < 7 || digits.length > 15) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

export function isValidPhone(phone: string): boolean {
  const trimmed = phone.trim();
  const digits = trimmed.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15 && /^[+\d\s().-]+$/.test(trimmed);
}

export function statusLabel(status: string): string {
  switch (status) {
    case 'available':
      return 'Available';
    case 'reserved':
      return 'Reserved';
    case 'sold':
      return 'Sold';
    case 'draft':
      return 'Draft';
    case 'new':
      return 'New';
    case 'contacted':
      return 'Contacted';
    case 'resolved':
      return 'Resolved';
    case 'archived':
      return 'Archived';
    default:
      return status;
  }
}
