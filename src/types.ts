export type PropertyType = 'House' | 'Plot' | 'Apartment' | 'Commercial';
export type ListingType = 'Sale' | 'Rent';
export type AreaUnit = 'Marla' | 'Kanal';
export type ListingStatus = 'available' | 'reserved' | 'sold' | 'draft';
export type InquiryStatus = 'new' | 'contacted' | 'resolved' | 'archived';

export const GUJRANWALA_LOCATIONS = [
  'DC Colony',
  'Citi Housing',
  'Wapda Town',
  'Model Town',
  'Master City',
  'Satellite Town',
  'Peoples Colony',
  'Garden Town',
] as const;

export type GujranwalaLocation = (typeof GUJRANWALA_LOCATIONS)[number];

export const PROPERTY_TYPES: PropertyType[] = ['House', 'Plot', 'Apartment', 'Commercial'];

export const INTEREST_OPTIONS = [
  'Buying Property',
  'Selling Property',
  'Renting Property',
  'Investment Consultation',
  'General Inquiry',
] as const;

export type InterestOption = (typeof INTEREST_OPTIONS)[number];

export const BUDGET_OPTIONS = [
  'Under PKR 1 Crore',
  'PKR 1 – 2.5 Crore',
  'PKR 2.5 – 5 Crore',
  'PKR 5 – 10 Crore',
  'Above PKR 10 Crore',
  'Monthly Rent: Under PKR 1 Lakh',
  'Monthly Rent: PKR 1 – 3 Lakh',
  'Monthly Rent: Above PKR 3 Lakh',
  'Flexible / Open to Consultation',
] as const;

export const GENERATED_GALLERY_ASSETS = [
  {
    label: 'Cantilevered Villa Exterior',
    url: '/src/assets/images/hero_modern_villa_1796461265770.jpg',
  },
  {
    label: 'Contemporary Family Residence',
    url: '/src/assets/images/property_wapda_residence_1796461267186.jpg',
  },
  {
    label: 'Double-Height Living Interior',
    url: '/src/assets/images/property_luxury_interior_1796461267855.jpg',
  },
  {
    label: 'Curved Glass Apartment Tower',
    url: '/src/assets/images/property_penthouse_apartment_1796461268180.jpg',
  },
  {
    label: 'Modern Commercial Plaza',
    url: '/src/assets/images/property_commercial_plaza_1796461268192.jpg',
  },
  {
    label: 'Gated Boulevard Corner Plot',
    url: '/src/assets/images/property_residential_plot_1796461269673.jpg',
  },
] as const;

export interface Property {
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

export interface Inquiry {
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
  createdAt: string;
  status: InquiryStatus;
}

export interface SiteStatistics {
  propertiesListed: number;
  areasCovered: number;
  happyClients: number;
  yearsOfExperience: number;
  isDemoValues: boolean;
}

export interface SocialLinks {
  instagram: string;
  facebook: string;
  linkedin: string;
  youtube: string;
}

export interface SiteSettings {
  brandName: string;
  contactPhone: string;
  contactEmail: string;
  whatsappNumber: string;
  address: string;
  officeHours: string;
  socialLinks: SocialLinks;
  statistics: SiteStatistics;
  updatedAt: string;
}

export interface PropertyFilters {
  type: 'All' | PropertyType;
  location: string;
  listingType: 'All' | ListingType;
  minPrice: string;
  maxPrice: string;
  bedrooms: string;
  bathrooms: string;
  minArea: string;
  areaUnit: 'All' | AreaUnit;
  search: string;
  sort: 'newest' | 'price_asc' | 'price_desc' | 'area_desc';
}

export interface AdminStatus {
  envPasscodeConfigured: boolean;
  claimed: boolean;
  authenticated: boolean;
}
