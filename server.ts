import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

type PropertyType = 'House' | 'Plot' | 'Apartment' | 'Commercial';
type ListingType = 'Sale' | 'Rent';
type AreaUnit = 'Marla' | 'Kanal';
type ListingStatus = 'available' | 'reserved' | 'sold' | 'draft';
type InquiryStatus = 'new' | 'contacted' | 'resolved' | 'archived';

interface PropertyRecord {
  id: string;
  title: string;
  description: string;
  propertyType: PropertyType;
  listingType: ListingType;
  location: string;
  addressDetail: string;
  price: number;
  bedrooms: number;
  bathrooms: number;
  area: number;
  areaUnit: AreaUnit;
  coveredAreaSqFt?: number;
  images: string[];
  amenities: string[];
  listingStatus: ListingStatus;
  featured: boolean;
  isDemo: boolean;
  createdAt: string;
}

interface InquiryRecord {
  id: string;
  referenceCode: string;
  fullName: string;
  phone: string;
  email: string;
  interestedIn: string;
  preferredLocation: string;
  budget: string;
  message: string;
  propertyId: string | null;
  propertyTitle: string | null;
  idempotencyKey?: string;
  fingerprint: string;
  createdAt: string;
  status: InquiryStatus;
}

interface SiteSettingsRecord {
  brandName: string;
  contactPhone: string;
  contactEmail: string;
  whatsappNumber: string;
  address: string;
  officeHours: string;
  socialLinks: {
    instagram: string;
    facebook: string;
    linkedin: string;
    youtube: string;
  };
  statistics: {
    propertiesListed: number;
    areasCovered: number;
    happyClients: number;
    yearsOfExperience: number;
    isDemoValues: boolean;
  };
  updatedAt: string;
}

interface DatabaseSchema {
  properties: PropertyRecord[];
  inquiries: InquiryRecord[];
  siteSettings: SiteSettingsRecord;
  adminCredential: {
    salt: string;
    hash: string;
    claimedAt: string;
  } | null;
}

const IMG_HERO_VILLA = '/src/assets/images/hero_modern_villa_1796461265770.jpg';
const IMG_WAPDA_HOUSE = '/src/assets/images/property_wapda_residence_1796461267186.jpg';
const IMG_INTERIOR = '/src/assets/images/property_luxury_interior_1796461267855.jpg';
const IMG_APARTMENT = '/src/assets/images/property_penthouse_apartment_1796461268180.jpg';
const IMG_COMMERCIAL = '/src/assets/images/property_commercial_plaza_1796461268192.jpg';
const IMG_PLOT = '/src/assets/images/property_residential_plot_1796461269673.jpg';

const SEED_PROPERTIES: PropertyRecord[] = [
  {
    id: 'prop-citi-cantilever-1',
    title: 'Horizon Cantilever Residence',
    description:
      'Demonstration showcase of an architect-designed 1-Kanal minimalist villa positioned along a quiet park-facing avenue in Citi Housing. Features expansive double-glazed curtain walls, a shallow courtyard reflecting pool, double-height formal lounge, Italian-style open kitchen, basement home theatre lounge, and smart climate provisioning throughout both levels.',
    propertyType: 'House',
    listingType: 'Sale',
    location: 'Citi Housing',
    addressDetail: 'Block B Extension, Main Boulevard Link, Citi Housing, Gujranwala',
    price: 78500000,
    bedrooms: 5,
    bathrooms: 6,
    area: 1,
    areaUnit: 'Kanal',
    coveredAreaSqFt: 5400,
    images: [IMG_HERO_VILLA, IMG_INTERIOR, IMG_WAPDA_HOUSE],
    amenities: [
      'Double-Height Living Hall',
      'Courtyard Reflecting Pool',
      '24/7 Gated Security',
      'Solar Ready Wiring',
      'Servant Quarter',
      'Covered 3-Car Garage',
      'Designer Open & Dirty Kitchen',
      'Underground Utilities',
    ],
    listingStatus: 'available',
    featured: true,
    isDemo: true,
    createdAt: '2026-11-28T09:00:00.000Z',
  },
  {
    id: 'prop-wapda-limestone-2',
    title: 'Aurelia Limestone Villa',
    description:
      'Demonstration listing representing a sunlit 10-Marla double-story family residence in Wapda Town. Crafted with smooth pale stucco, vertical louver shading, frameless glass terrace balustrades, airy family lounge, solid ash wood cabinetry, and easy pedestrian access to neighborhood parks, mosque, and schools.',
    propertyType: 'House',
    listingType: 'Sale',
    location: 'Wapda Town',
    addressDetail: 'Phase 1, Block C, Near Central Park, Wapda Town, Gujranwala',
    price: 42000000,
    bedrooms: 4,
    bathrooms: 5,
    area: 10,
    areaUnit: 'Marla',
    coveredAreaSqFt: 3450,
    images: [IMG_WAPDA_HOUSE, IMG_INTERIOR, IMG_HERO_VILLA],
    amenities: [
      'Landscaped Front Lawn',
      'Floating Glass Balconies',
      'Imported Porcelain Tiles',
      'Backup Generator Changeover',
      'Park Facing Street',
      'CCTV Conduit Pre-Wired',
      'Powder Room',
      'Spacious Roof Terrace',
    ],
    listingStatus: 'available',
    featured: true,
    isDemo: true,
    createdAt: '2026-11-24T11:30:00.000Z',
  },
  {
    id: 'prop-dc-colony-suites-3',
    title: 'Skyline Terrace Residences',
    description:
      'Demonstration listing for a sweeping corner 3-bedroom luxury apartment featuring curved concrete veranda decks, integrated planter gardens, elevator access with standby power, acoustic glazing, and panoramic views over the tree-lined avenues of DC Colony.',
    propertyType: 'Apartment',
    listingType: 'Sale',
    location: 'DC Colony',
    addressDetail: 'Executive Enclave, Rahwali Cantt Link, DC Colony, Gujranwala',
    price: 26500000,
    bedrooms: 3,
    bathrooms: 3,
    area: 8,
    areaUnit: 'Marla',
    coveredAreaSqFt: 2250,
    images: [IMG_APARTMENT, IMG_INTERIOR],
    amenities: [
      'Curved Wrap-Around Terrace',
      'Dedicated Basement Parking',
      'High-Speed Passenger Lift',
      'Card-Controlled Lobby',
      'Fitness Studio Access',
      '24/7 Standby Power',
      'Central Fire Detection',
    ],
    listingStatus: 'available',
    featured: true,
    isDemo: true,
    createdAt: '2026-11-20T14:15:00.000Z',
  },
  {
    id: 'prop-master-city-plot-4',
    title: 'Grand Boulevard Corner Plot',
    description:
      'Demonstration land listing showcasing a prime possession-ready 1-Kanal corner residential plot along a wide tree-lined dual carriageway in Master City. Ideal for building a signature cantilevered residence or holding as a long-term capital appreciation asset.',
    propertyType: 'Plot',
    listingType: 'Sale',
    location: 'Master City',
    addressDetail: 'Sector A, 80ft Main Boulevard, Master City, Gujranwala',
    price: 34000000,
    bedrooms: 0,
    bathrooms: 0,
    area: 1,
    areaUnit: 'Kanal',
    images: [IMG_PLOT, IMG_HERO_VILLA],
    amenities: [
      'Corner Category Plot',
      'Possession Ready',
      'Underground Electricity',
      '80ft Wide Carpeted Road',
      'Gated Perimeter Monitoring',
      'Near Canal View Walkway',
    ],
    listingStatus: 'available',
    featured: true,
    isDemo: true,
    createdAt: '2026-11-18T08:00:00.000Z',
  },
  {
    id: 'prop-model-town-plaza-5',
    title: 'Lumina Glass Commercial Suite',
    description:
      'Demonstration commercial listing featuring a luminous modern corporate floor and retail-ready showroom inside a boutique low-iron glass plaza in Model Town. Wide granite forecourt parking, high ceilings, fiber-optic readiness, and exceptional boulevard visibility.',
    propertyType: 'Commercial',
    listingType: 'Sale',
    location: 'Model Town',
    addressDetail: 'Main Commercial Avenue, Model Town, Gujranwala',
    price: 95000000,
    bedrooms: 0,
    bathrooms: 4,
    area: 12,
    areaUnit: 'Marla',
    coveredAreaSqFt: 4800,
    images: [IMG_COMMERCIAL, IMG_INTERIOR],
    amenities: [
      'Frameless Curtain Wall Facade',
      'Forecourt Visitor Parking',
      'Dedicated Cargo & Passenger Lift',
      'Backup Commercial Generator',
      'Fiber Optic Backbone',
      'Central HVAC Provision',
    ],
    listingStatus: 'available',
    featured: true,
    isDemo: true,
    createdAt: '2026-11-15T16:45:00.000Z',
  },
  {
    id: 'prop-satellite-loft-6',
    title: 'Atrium Glass Family Home',
    description:
      'Demonstration rental listing of a freshly completed 12-Marla contemporary residence in Satellite Town. Flooded with natural daylight through double-height courtyard glazing, featuring minimalist oak-tone floating stairs, two independent kitchens, and private lawn.',
    propertyType: 'House',
    listingType: 'Rent',
    location: 'Satellite Town',
    addressDetail: 'Street 14, Main Market Link, Satellite Town, Gujranwala',
    price: 215000,
    bedrooms: 4,
    bathrooms: 5,
    area: 12,
    areaUnit: 'Marla',
    coveredAreaSqFt: 3800,
    images: [IMG_INTERIOR, IMG_WAPDA_HOUSE, IMG_HERO_VILLA],
    amenities: [
      'Floating Oak Staircase',
      'Private Inner Garden',
      'Dual Kitchen Setup',
      'Inverter AC Points Installed',
      '2-Car Covered Porch',
      'Close to Leading Schools',
    ],
    listingStatus: 'available',
    featured: true,
    isDemo: true,
    createdAt: '2026-11-12T10:20:00.000Z',
  },
  {
    id: 'prop-peoples-colony-pent-7',
    title: 'Veranda Park View Apartment',
    description:
      'Demonstration rental listing for an upscale 2-bedroom terrace apartment in Peoples Colony with abundant greenery, floor-to-ceiling sliding doors, secure basement parking, and peaceful residential surroundings minutes from GT Road.',
    propertyType: 'Apartment',
    listingType: 'Rent',
    location: 'Peoples Colony',
    addressDetail: 'Block X, Park Avenue, Peoples Colony, Gujranwala',
    price: 125000,
    bedrooms: 2,
    bathrooms: 2,
    area: 5,
    areaUnit: 'Marla',
    coveredAreaSqFt: 1450,
    images: [IMG_APARTMENT, IMG_INTERIOR],
    amenities: [
      'Private Planted Balcony',
      'Elevator with Backup',
      'Reserved Parking Bay',
      '24/7 Reception Security',
      'Water Filtration System',
    ],
    listingStatus: 'available',
    featured: false,
    isDemo: true,
    createdAt: '2026-11-08T13:10:00.000Z',
  },
  {
    id: 'prop-garden-town-plot-8',
    title: 'Garden Avenue 10-Marla Plot',
    description:
      'Demonstration land listing in Phase 2 of Garden Town, offering a level rectangular 10-Marla residential plot surrounded by completed modern homes, wide landscaped streets, and quick connectivity to the Gujranwala Bypass.',
    propertyType: 'Plot',
    listingType: 'Sale',
    location: 'Garden Town',
    addressDetail: 'Phase 2, Jasmine Block, Garden Town, Gujranwala',
    price: 16800000,
    bedrooms: 0,
    bathrooms: 0,
    area: 10,
    areaUnit: 'Marla',
    images: [IMG_PLOT],
    amenities: [
      'Level Solid Land',
      'Adjacent Completed Homes',
      'Mosque & Park Within 200m',
      'Direct Bypass Access',
      'Boundary Wall Community',
    ],
    listingStatus: 'reserved',
    featured: false,
    isDemo: true,
    createdAt: '2026-11-04T09:40:00.000Z',
  },
  {
    id: 'prop-citi-office-9',
    title: 'GT Corridor Corporate Floor',
    description:
      'Demonstration commercial lease in Citi Housing commercial zone offering an open-plan luminous office floor suitable for technology firms, architectural studios, clinics, or regional corporate headquarters.',
    propertyType: 'Commercial',
    listingType: 'Rent',
    location: 'Citi Housing',
    addressDetail: 'Commercial Hub East, Citi Housing, Gujranwala',
    price: 380000,
    bedrooms: 0,
    bathrooms: 3,
    area: 10,
    areaUnit: 'Marla',
    coveredAreaSqFt: 3100,
    images: [IMG_COMMERCIAL, IMG_INTERIOR],
    amenities: [
      'Open-Plan Column-Free Floor',
      'Dedicated Meeting Suite',
      'Reception Concierge',
      'High-Speed Lift',
      'Abundant Parking',
    ],
    listingStatus: 'available',
    featured: false,
    isDemo: true,
    createdAt: '2026-11-01T15:00:00.000Z',
  },
];

const DEFAULT_SETTINGS: SiteSettingsRecord = {
  brandName: 'ZeroG Estates',
  contactPhone: '',
  contactEmail: '',
  whatsappNumber: '',
  address: 'Gujranwala, Punjab, Pakistan',
  officeHours: 'Monday – Saturday · 10:00 AM – 7:00 PM PKT',
  socialLinks: {
    instagram: '',
    facebook: '',
    linkedin: '',
    youtube: '',
  },
  statistics: {
    propertiesListed: 120,
    areasCovered: 8,
    happyClients: 340,
    yearsOfExperience: 6,
    isDemoValues: true,
  },
  updatedAt: new Date().toISOString(),
};

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.resolve(DATA_DIR, 'zerog-db.json');

if (!DB_PATH.startsWith(DATA_DIR + path.sep)) {
  throw new Error('Invalid database path configuration.');
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function loadDatabase(): DatabaseSchema {
  ensureDataDir();
  if (!fs.existsSync(DB_PATH)) {
    const initial: DatabaseSchema = {
      properties: SEED_PROPERTIES,
      inquiries: [],
      siteSettings: DEFAULT_SETTINGS,
      adminCredential: null,
    };
    saveDatabase(initial);
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
    return {
      properties: Array.isArray(parsed.properties) ? parsed.properties : SEED_PROPERTIES,
      inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
      siteSettings: parsed.siteSettings
        ? {
            ...DEFAULT_SETTINGS,
            ...parsed.siteSettings,
            socialLinks: {
              ...DEFAULT_SETTINGS.socialLinks,
              ...(parsed.siteSettings.socialLinks ?? {}),
            },
            statistics: {
              ...DEFAULT_SETTINGS.statistics,
              ...(parsed.siteSettings.statistics ?? {}),
            },
          }
        : DEFAULT_SETTINGS,
      adminCredential: parsed.adminCredential ?? null,
    };
  } catch {
    const fallback: DatabaseSchema = {
      properties: SEED_PROPERTIES,
      inquiries: [],
      siteSettings: DEFAULT_SETTINGS,
      adminCredential: null,
    };
    saveDatabase(fallback);
    return fallback;
  }
}

function saveDatabase(data: DatabaseSchema): void {
  ensureDataDir();
  const tmpPath = path.resolve(DATA_DIR, `zerog-db.${crypto.randomBytes(6).toString('hex')}.tmp`);
  if (!tmpPath.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid temporary file path.');
  }
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, DB_PATH);
}

let db: DatabaseSchema = loadDatabase();

// URL safety helper blocking javascript:, data:, vbscript:, etc.
function isSafeImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/src/assets/images/') && !trimmed.includes('..')) {
    return /^\/src\/assets\/images\/[a-zA-Z0-9_.-]+\.(jpg|jpeg|png|webp|avif)$/.test(trimmed);
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function isSafeExternalUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

// Validation Schemas
const InquiryInputSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name (at least 2 characters).').max(120),
  phone: z
    .string()
    .trim()
    .min(7, 'Please enter a valid phone number.')
    .max(24)
    .refine((val) => {
      const digits = val.replace(/\D/g, '');
      return digits.length >= 7 && digits.length <= 15 && /^[+\d\s().-]+$/.test(val);
    }, 'Phone number format is invalid. Use digits, spaces, dashes, or + prefix.'),
  email: z.string().trim().email('Please enter a valid email address.').max(160),
  interestedIn: z.enum([
    'Buying Property',
    'Selling Property',
    'Renting Property',
    'Investment Consultation',
    'General Inquiry',
  ]),
  preferredLocation: z.string().trim().min(1, 'Please select or enter a preferred location.').max(100),
  budget: z.string().trim().max(100).optional().default(''),
  message: z
    .string()
    .trim()
    .min(10, 'Please include a short message (at least 10 characters).')
    .max(2000),
  propertyId: z.string().trim().max(80).nullable().optional().default(null),
  idempotencyKey: z.string().trim().max(100).optional(),
});

const PropertyInputSchema = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().min(15).max(3000),
  propertyType: z.enum(['House', 'Plot', 'Apartment', 'Commercial']),
  listingType: z.enum(['Sale', 'Rent']),
  location: z.string().trim().min(2).max(80),
  addressDetail: z.string().trim().min(3).max(200),
  price: z.number().finite().positive().max(50_000_000_000),
  bedrooms: z.number().int().min(0).max(30),
  bathrooms: z.number().int().min(0).max(30),
  area: z.number().finite().positive().max(10000),
  areaUnit: z.enum(['Marla', 'Kanal']),
  coveredAreaSqFt: z.number().finite().positive().max(500000).optional(),
  images: z
    .array(z.string().trim().refine(isSafeImageUrl, 'Only valid HTTPS or project asset image URLs are allowed.'))
    .min(1, 'At least one property image is required.')
    .max(10),
  amenities: z.array(z.string().trim().min(1).max(80)).max(25).default([]),
  listingStatus: z.enum(['available', 'reserved', 'sold', 'draft']).default('available'),
  featured: z.boolean().default(false),
  isDemo: z.boolean().default(false),
});

const SiteSettingsUpdateSchema = z.object({
  brandName: z.string().trim().min(2).max(80),
  contactPhone: z
    .string()
    .trim()
    .max(30)
    .refine((v) => v === '' || /^[+\d\s().-]{7,30}$/.test(v), 'Invalid phone format.'),
  contactEmail: z
    .string()
    .trim()
    .max(160)
    .refine((v) => v === '' || z.string().email().safeParse(v).success, 'Invalid email format.'),
  whatsappNumber: z
    .string()
    .trim()
    .max(30)
    .refine((v) => v === '' || /^[+\d\s()-]{7,30}$/.test(v), 'Invalid WhatsApp number format.'),
  address: z.string().trim().min(2).max(220),
  officeHours: z.string().trim().max(140),
  socialLinks: z.object({
    instagram: z.string().trim().max(220).refine(isSafeExternalUrl, 'Invalid URL'),
    facebook: z.string().trim().max(220).refine(isSafeExternalUrl, 'Invalid URL'),
    linkedin: z.string().trim().max(220).refine(isSafeExternalUrl, 'Invalid URL'),
    youtube: z.string().trim().max(220).refine(isSafeExternalUrl, 'Invalid URL'),
  }),
  statistics: z.object({
    propertiesListed: z.number().int().min(0).max(100000),
    areasCovered: z.number().int().min(0).max(1000),
    happyClients: z.number().int().min(0).max(1000000),
    yearsOfExperience: z.number().int().min(0).max(200),
    isDemoValues: z.boolean(),
  }),
});

// Simple in-memory rate limiter
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = rateBuckets.get(key);
  if (!entry || entry.resetAt <= now) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxRequests) {
    return false;
  }
  entry.count += 1;
  return true;
}

function getClientIp(req: express.Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) {
    return fwd.split(',')[0].trim();
  }
  return req.socket.remoteAddress ?? 'unknown';
}

// In-memory admin sessions (Authorization: Bearer <token>)
const SESSION_TTL_MS = 1000 * 60 * 60 * 6; // 6 hours
const adminSessions = new Map<string, number>();

function createSessionToken(): string {
  const token = crypto.randomBytes(32).toString('base64url');
  adminSessions.set(token, Date.now() + SESSION_TTL_MS);
  return token;
}

function verifyBearerToken(req: express.Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  if (!token) return null;
  const expiresAt = adminSessions.get(token);
  if (!expiresAt) return null;
  if (expiresAt <= Date.now()) {
    adminSessions.delete(token);
    return null;
  }
  return token;
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function timingSafeCompareStrings(a: string, b: string): boolean {
  const digestA = crypto.createHash('sha256').update(a).digest();
  const digestB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

function getEnvPasscode(): string {
  return (process.env.ADMIN_PASSCODE ?? '').trim();
}

function requireAdmin(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
): void {
  const token = verifyBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required. Please sign in to the Admin Console.' });
    return;
  }
  next();
}

function toMarla(area: number, unit: AreaUnit): number {
  return unit === 'Kanal' ? area * 20 : area;
}

async function startServer(): Promise<void> {
  const app = express();
  const PORT = Number(process.env.PORT ?? 3000);

  app.disable('x-powered-by');
  app.use(express.json({ limit: '512kb' }));

  // Basic security headers compatible with iframe preview
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, timestamp: new Date().toISOString() });
  });

  // Public site settings (never exposes credentials or inquiries)
  app.get('/api/settings', (_req, res) => {
    res.json({ settings: db.siteSettings });
  });

  // Public properties discovery endpoint with full dynamic filtering
  app.get('/api/properties', (req, res) => {
    const q = req.query;
    const type = typeof q.type === 'string' ? q.type.trim() : '';
    const location = typeof q.location === 'string' ? q.location.trim() : '';
    const listingType = typeof q.listingType === 'string' ? q.listingType.trim() : '';
    const search = typeof q.search === 'string' ? q.search.trim().toLowerCase() : '';
    const sort = typeof q.sort === 'string' ? q.sort.trim() : 'newest';
    const featured = q.featured === 'true';
    const areaUnit = typeof q.areaUnit === 'string' ? q.areaUnit.trim() : '';

    const minPrice = typeof q.minPrice === 'string' && q.minPrice !== '' ? Number(q.minPrice) : null;
    const maxPrice = typeof q.maxPrice === 'string' && q.maxPrice !== '' ? Number(q.maxPrice) : null;
    const bedrooms = typeof q.bedrooms === 'string' && q.bedrooms !== '' ? Number(q.bedrooms) : null;
    const bathrooms = typeof q.bathrooms === 'string' && q.bathrooms !== '' ? Number(q.bathrooms) : null;
    const minArea = typeof q.minArea === 'string' && q.minArea !== '' ? Number(q.minArea) : null;

    let items = db.properties.filter((p) => p.listingStatus !== 'draft');

    if (featured) {
      items = items.filter((p) => p.featured);
    }
    if (type && type !== 'All') {
      items = items.filter((p) => p.propertyType.toLowerCase() === type.toLowerCase());
    }
    if (location && location !== 'All') {
      items = items.filter((p) => p.location.toLowerCase() === location.toLowerCase());
    }
    if (listingType && listingType !== 'All') {
      items = items.filter((p) => p.listingType.toLowerCase() === listingType.toLowerCase());
    }
    if (minPrice !== null && Number.isFinite(minPrice) && minPrice >= 0) {
      items = items.filter((p) => p.price >= minPrice);
    }
    if (maxPrice !== null && Number.isFinite(maxPrice) && maxPrice >= 0) {
      items = items.filter((p) => p.price <= maxPrice);
    }
    if (bedrooms !== null && Number.isFinite(bedrooms) && bedrooms > 0) {
      items = items.filter((p) => p.bedrooms >= bedrooms);
    }
    if (bathrooms !== null && Number.isFinite(bathrooms) && bathrooms > 0) {
      items = items.filter((p) => p.bathrooms >= bathrooms);
    }
    if (areaUnit && areaUnit !== 'All') {
      items = items.filter((p) => p.areaUnit.toLowerCase() === areaUnit.toLowerCase());
    }
    if (minArea !== null && Number.isFinite(minArea) && minArea > 0) {
      if (areaUnit === 'Kanal') {
        items = items.filter((p) => toMarla(p.area, p.areaUnit) >= minArea * 20);
      } else {
        items = items.filter((p) => toMarla(p.area, p.areaUnit) >= minArea);
      }
    }
    if (search) {
      items = items.filter(
        (p) =>
          p.title.toLowerCase().includes(search) ||
          p.location.toLowerCase().includes(search) ||
          p.addressDetail.toLowerCase().includes(search) ||
          p.description.toLowerCase().includes(search) ||
          p.propertyType.toLowerCase().includes(search) ||
          p.amenities.some((a) => a.toLowerCase().includes(search))
      );
    }

    const sorted = [...items];
    switch (sort) {
      case 'price_asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price_desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'area_desc':
        sorted.sort((a, b) => toMarla(b.area, b.areaUnit) - toMarla(a.area, a.areaUnit));
        break;
      default:
        sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
    }

    const locationCounts: Record<string, number> = {};
    for (const p of db.properties) {
      if (p.listingStatus !== 'draft') {
        locationCounts[p.location] = (locationCounts[p.location] ?? 0) + 1;
      }
    }

    res.json({
      properties: sorted,
      total: sorted.length,
      totalPublished: db.properties.filter((p) => p.listingStatus !== 'draft').length,
      locationCounts,
    });
  });

  // Public single property detail
  app.get('/api/properties/:id', (req, res) => {
    const id = String(req.params.id ?? '').trim();
    const property = db.properties.find((p) => p.id === id && p.listingStatus !== 'draft');
    if (!property) {
      res.status(404).json({ error: 'Property listing not found.' });
      return;
    }
    const related = db.properties
      .filter(
        (p) =>
          p.id !== property.id &&
          p.listingStatus !== 'draft' &&
          (p.location === property.location || p.propertyType === property.propertyType)
      )
      .slice(0, 3);
    res.json({ property, related });
  });

  // Public inquiry submission (write-only for visitors; protected against duplicates & spam)
  app.post('/api/inquiries', (req, res) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(`inq:${ip}`, 15, 15 * 60 * 1000)) {
      res.status(429).json({
        error: 'Too many inquiries submitted recently. Please wait a few minutes and try again.',
      });
      return;
    }

    const parsed = InquiryInputSchema.safeParse(req.body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      res.status(400).json({
        error: firstIssue?.message ?? 'Please check the form fields and try again.',
        fieldErrors: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const data = parsed.data;
    const normalizedFingerprint = crypto
      .createHash('sha256')
      .update(
        [
          data.email.toLowerCase(),
          data.phone.replace(/\D/g, ''),
          data.propertyId ?? '',
          data.message.toLowerCase().replace(/\s+/g, ' '),
        ].join('|')
      )
      .digest('hex');

    const tenMinutesAgo = Date.now() - 10 * 60 * 1000;
    const duplicate = db.inquiries.find((inq) => {
      if (data.idempotencyKey && inq.idempotencyKey === data.idempotencyKey) return true;
      return (
        inq.fingerprint === normalizedFingerprint &&
        new Date(inq.createdAt).getTime() >= tenMinutesAgo
      );
    });

    if (duplicate) {
      res.status(409).json({
        error: `This inquiry was already received (Reference: ${duplicate.referenceCode}). Our team has your details.`,
        referenceCode: duplicate.referenceCode,
      });
      return;
    }

    let propertyTitle: string | null = null;
    if (data.propertyId) {
      const matchedProp = db.properties.find((p) => p.id === data.propertyId);
      propertyTitle = matchedProp ? matchedProp.title : null;
    }

    const id = `inq-${crypto.randomUUID()}`;
    const referenceCode = `ZG-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const record: InquiryRecord = {
      id,
      referenceCode,
      fullName: data.fullName,
      phone: data.phone,
      email: data.email,
      interestedIn: data.interestedIn,
      preferredLocation: data.preferredLocation,
      budget: data.budget || 'Not specified',
      message: data.message,
      propertyId: data.propertyId ?? null,
      propertyTitle,
      idempotencyKey: data.idempotencyKey,
      fingerprint: normalizedFingerprint,
      createdAt: new Date().toISOString(),
      status: 'new',
    };

    db.inquiries.unshift(record);
    saveDatabase(db);

    res.status(201).json({
      success: true,
      inquiry: {
        id: record.id,
        referenceCode: record.referenceCode,
        createdAt: record.createdAt,
      },
    });
  });

  // Admin auth status
  app.get('/api/admin/status', (req, res) => {
    const envConfigured = getEnvPasscode().length > 0;
    const claimed = db.adminCredential !== null;
    const authenticated = verifyBearerToken(req) !== null;
    res.json({
      envPasscodeConfigured: envConfigured,
      claimed,
      authenticated,
    });
  });

  // First-run one-time admin passcode claim (locked once claimed or when ADMIN_PASSCODE env is set)
  app.post('/api/admin/setup', (req, res) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(`admin-setup:${ip}`, 10, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many requests. Please try again later.' });
      return;
    }
    if (getEnvPasscode().length > 0) {
      res.status(403).json({
        error: 'Admin passcode is managed via server environment configuration.',
      });
      return;
    }
    if (db.adminCredential !== null) {
      res.status(409).json({
        error: 'Admin access has already been claimed. Please sign in with your password.',
      });
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Choose an admin password between 8 and 128 characters.' });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPassword(password, salt);
    db.adminCredential = {
      salt,
      hash,
      claimedAt: new Date().toISOString(),
    };
    saveDatabase(db);

    const token = createSessionToken();
    res.status(201).json({ token, claimed: true });
  });

  // Admin sign-in
  app.post('/api/admin/login', (req, res) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(`admin-login:${ip}`, 10, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many sign-in attempts. Wait 15 minutes and try again.' });
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!password) {
      res.status(400).json({ error: 'Please enter the admin passcode.' });
      return;
    }

    const envPasscode = getEnvPasscode();
    let valid = false;
    if (envPasscode.length > 0) {
      // Configured environment passcode always overrides claimed fallback hash
      valid = timingSafeCompareStrings(password, envPasscode);
    } else if (db.adminCredential) {
      const candidate = hashPassword(password, db.adminCredential.salt);
      valid = timingSafeCompareStrings(candidate, db.adminCredential.hash);
    } else {
      res.status(400).json({ error: 'Admin access has not been claimed yet. Complete setup first.' });
      return;
    }

    if (!valid) {
      res.status(401).json({ error: 'Incorrect passcode. Please try again.' });
      return;
    }

    const token = createSessionToken();
    res.json({ token });
  });

  app.post('/api/admin/logout', (req, res) => {
    const token = verifyBearerToken(req);
    if (token) {
      adminSessions.delete(token);
    }
    res.json({ ok: true });
  });

  // Protected: read customer inquiries
  app.get('/api/admin/inquiries', requireAdmin, (_req, res) => {
    const sanitized = db.inquiries.map(({ fingerprint: _fp, idempotencyKey: _ik, ...rest }) => rest);
    res.json({ inquiries: sanitized });
  });

  // Protected: update inquiry status
  app.patch('/api/admin/inquiries/:id', requireAdmin, (req, res) => {
    const id = String(req.params.id ?? '').trim();
    const statusSchema = z.object({
      status: z.enum(['new', 'contacted', 'resolved', 'archived']),
    });
    const parsed = statusSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid inquiry status.' });
      return;
    }
    const target = db.inquiries.find((inq) => inq.id === id);
    if (!target) {
      res.status(404).json({ error: 'Inquiry not found.' });
      return;
    }
    target.status = parsed.data.status;
    saveDatabase(db);
    const { fingerprint: _fp, idempotencyKey: _ik, ...rest } = target;
    res.json({ inquiry: rest });
  });

  // Protected: admin list all properties (including draft)
  app.get('/api/admin/properties', requireAdmin, (_req, res) => {
    const sorted = [...db.properties].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    res.json({ properties: sorted });
  });

  // Protected: create property
  app.post('/api/admin/properties', requireAdmin, (req, res) => {
    const parsed = PropertyInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message ?? 'Invalid property fields.',
        fieldErrors: parsed.error.flatten().fieldErrors,
      });
      return;
    }
    const record: PropertyRecord = {
      id: `prop-${crypto.randomUUID().slice(0, 8)}`,
      ...parsed.data,
      createdAt: new Date().toISOString(),
    };
    db.properties.unshift(record);
    saveDatabase(db);
    res.status(201).json({ property: record });
  });

  // Protected: update property
  app.patch('/api/admin/properties/:id', requireAdmin, (req, res) => {
    const id = String(req.params.id ?? '').trim();
    const index = db.properties.findIndex((p) => p.id === id);
    if (index === -1) {
      res.status(404).json({ error: 'Property not found.' });
      return;
    }
    const parsed = PropertyInputSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message ?? 'Invalid update values.',
      });
      return;
    }
    db.properties[index] = {
      ...db.properties[index],
      ...parsed.data,
    };
    saveDatabase(db);
    res.json({ property: db.properties[index] });
  });

  // Protected: delete property
  app.delete('/api/admin/properties/:id', requireAdmin, (req, res) => {
    const id = String(req.params.id ?? '').trim();
    const prevLen = db.properties.length;
    db.properties = db.properties.filter((p) => p.id !== id);
    if (db.properties.length === prevLen) {
      res.status(404).json({ error: 'Property not found.' });
      return;
    }
    saveDatabase(db);
    res.json({ ok: true });
  });

  // Protected: update site settings
  app.put('/api/admin/settings', requireAdmin, (req, res) => {
    const parsed = SiteSettingsUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message ?? 'Invalid settings values.',
        fieldErrors: parsed.error.flatten().fieldErrors,
      });
      return;
    }
    db.siteSettings = {
      ...parsed.data,
      updatedAt: new Date().toISOString(),
    };
    saveDatabase(db);
    res.json({ settings: db.siteSettings });
  });

  // Deny unknown API routes cleanly
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(process.cwd(), 'dist');

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distDir)) {
    app.use(express.static(distDir, { index: false }));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ZeroG Estates server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start ZeroG Estates server:', err);
  process.exit(1);
});
