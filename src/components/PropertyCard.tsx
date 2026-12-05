import { ArrowUpRight, Bath, BedDouble, MapPin, Maximize2 } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import type { Property } from '../types';
import { formatArea, formatPKR, statusLabel } from '../lib/format';
import { HouseOutlineSvg, ResilientImage } from './ResilientImage';

interface PropertyCardProps {
  property: Property;
  onSelect: (id: string) => void;
  onInquire?: (id: string) => void;
  floatDelay?: number;
  enableFloat?: boolean;
}

export function PropertyCard({
  property,
  onSelect,
  onInquire,
  floatDelay = 0,
  enableFloat = true,
}: PropertyCardProps) {
  const shouldReduceMotion = useReducedMotion();
  const coverImage = property.images[0] ?? '';

  const handleInquireClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (onInquire) {
      onInquire(property.id);
    } else {
      onSelect(property.id);
    }
  };

  return (
    <div
      className={enableFloat && !shouldReduceMotion ? 'listing-float h-full' : 'h-full'}
      style={
        enableFloat && !shouldReduceMotion && floatDelay
          ? { animationDelay: `-${floatDelay}s` }
          : undefined
      }
    >
      <article className="glass-card listing-card-lift group flex h-full flex-col p-3.5 text-left">
        {/* Navy-to-blue gradient media frame with local photo + inline house SVG overlay + small glass type tag */}
        <div
          role="button"
          tabIndex={0}
          onClick={() => onSelect(property.id)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onSelect(property.id);
            }
          }}
          aria-label={`View details for ${property.title}`}
          className="relative aspect-[4/3] w-full overflow-hidden rounded-[18px] bg-gradient-to-br from-[#0a1230] via-[#0d1b4c] to-[#1e40af]"
        >
          <ResilientImage
            src={coverImage}
            alt={`${property.title} — ${property.propertyType} in ${property.location}, Gujranwala`}
            fallbackTitle={property.title}
            className="h-full w-full object-cover opacity-90 transition-transform duration-500 ease-out group-hover:scale-[1.06]"
          />

          {/* Deep navy-to-transparent luxury lighting wash */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#05060a]/85 via-[#0a1230]/22 to-[#0d1b4c]/30"
          />

          {/* Subtle inline architectural house-shape SVG watermark accent */}
          <HouseOutlineSvg className="pointer-events-none absolute right-3 bottom-2.5 h-10 w-12 text-[#eef1ff]/22 transition-all duration-300 group-hover:text-[#22d3ee]/45 group-hover:-translate-y-0.5" />

          {/* Small glass type tag */}
          <span className="absolute top-3 left-3 inline-flex items-center rounded-full border border-white/20 bg-[#05060a]/55 px-3 py-1 text-[11px] font-semibold text-[#eef1ff] backdrop-blur-md">
            {property.propertyType}
          </span>

          {/* Transaction text at bottom-left */}
          <span className="absolute bottom-3 left-3.5 text-[11px] font-semibold tracking-wide text-[#9db8ff]">
            For {property.listingType}
            {property.isDemo ? ' · Demo' : ''}
          </span>
        </div>

        {/* Left-Aligned Card Content */}
        <div className="flex flex-1 flex-col px-1.5 pt-4 pb-1 text-left">
          {/* Clean metadata line */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] font-medium text-[#9aa3c7]">
            <span
              className={
                property.listingStatus === 'available'
                  ? 'font-semibold text-[#22d3ee]'
                  : property.listingStatus === 'reserved'
                    ? 'font-semibold text-[#fbbf24]'
                    : 'text-[#9aa3c7]'
              }
            >
              {statusLabel(property.listingStatus)}
            </span>
            <span aria-hidden="true">·</span>
            <span>{formatArea(property.area, property.areaUnit)}</span>
            {property.isDemo && (
              <>
                <span aria-hidden="true">·</span>
                <span>Demo Listing</span>
              </>
            )}
          </div>

          <h3 className="mt-1.5 font-display text-[19px] font-extrabold leading-snug text-[#eef1ff] line-clamp-1">
            <button
              type="button"
              onClick={() => onSelect(property.id)}
              className="text-left hover:text-[#22d3ee] transition-colors"
            >
              {property.title}
            </button>
          </h3>

          <p className="mt-1 flex items-center gap-1.5 text-[13px] font-medium text-[#9aa3c7]">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#3b6cff]" />
            <span className="truncate">{property.location}, Gujranwala</span>
          </p>

          {/* Specs row */}
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-white/10 pt-3.5 text-[12.5px] font-semibold text-[#eef1ff]/90 tabular-nums">
            {property.bedrooms > 0 && (
              <span className="inline-flex items-center gap-1.5">
                <BedDouble className="h-3.5 w-3.5 text-[#9aa3c7]" strokeWidth={1.8} />
                <span>{property.bedrooms} Beds</span>
              </span>
            )}
            {property.bathrooms > 0 && (
              <span className="inline-flex items-center gap-1.5">
                <Bath className="h-3.5 w-3.5 text-[#9aa3c7]" strokeWidth={1.8} />
                <span>{property.bathrooms} Baths</span>
              </span>
            )}
            <span className="inline-flex items-center gap-1.5">
              <Maximize2 className="h-3.5 w-3.5 text-[#9aa3c7]" strokeWidth={1.8} />
              <span>{formatArea(property.area, property.areaUnit)}</span>
            </span>
          </div>

          {/* Bottom Price + Gradient Inquire Button */}
          <div className="mt-auto flex items-center justify-between gap-3 pt-4">
            <div className="min-w-0">
              <p className="text-[10.5px] font-medium text-[#9aa3c7] leading-none">Price</p>
              <p className="mt-1 font-display text-[18px] font-extrabold tracking-tight text-gradient-main tabular-nums truncate">
                {formatPKR(property.price, property.listingType)}
              </p>
            </div>
            <button
              type="button"
              onClick={handleInquireClick}
              className="btn-primary-zerog group/btn inline-flex h-9 items-center gap-1 px-4 text-[12.5px] whitespace-nowrap shrink-0"
            >
              <span>Inquire</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
            </button>
          </div>
        </div>
      </article>
    </div>
  );
}
