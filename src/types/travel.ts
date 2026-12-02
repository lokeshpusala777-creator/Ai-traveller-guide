/**
 * Types & Data Models for WanderGuide
 */

export interface Country {
  id: string;
  name: string;
  code: string; // ISO 2
  flag: string;
  capital: string;
  region: string;
  introduction: string;
  heroImage: string;
  currency: {
    code: string;
    symbol: string;
    name: string;
    rateToUSD: number;
  };
  languages: string[];
  timeZone: string;
  callingCode: string;
  plugTypes: string[];
  voltage: string;
  drivingSide: 'left' | 'right';
  bestMonths: string[];
  climateSummary: string;
  averageDailyBudgetUSD: {
    budget: number;
    standard: number;
    luxury: number;
  };
  visaSummary: string;
  safetyRating: number; // 1 to 5
  emergencyNumbers: {
    police: string;
    ambulance: string;
    fire: string;
    touristHelp?: string;
  };
  popularCities: string[];
  officialTourismUrl: string;
  categories: string[];
}

export type PhotoCategory =
  | 'Main landscape'
  | 'Aerial views'
  | 'Natural scenery'
  | 'Architecture'
  | 'Attractions'
  | 'Different viewpoints'
  | 'Cultural experiences'
  | 'Surrounding areas'
  | 'Seasonal appearances';

export interface DestinationPhoto {
  id: string;
  url: string;
  category: PhotoCategory;
  caption: string;
  photographer: string;
  source: string;
  aspectRatio?: string;
}

export interface CrowdMonthlyData {
  month: string; // 'Jan', 'Feb', etc.
  crowdLevel: 'Low' | 'Moderate' | 'High' | 'Peak';
  score: number; // 1 to 10 scale
  tempC: number;
  rainfallMm: number;
  seasonTag: 'Least Crowded' | 'Best Weather' | 'Shoulder Season' | 'Peak Season';
}

export interface ThingsToDo {
  mainActivities: string[];
  adventures: string[];
  photoSpots: string[];
  culturalExperiences: string[];
  guidedTours: string[];
  familyFriendly: string[];
  couplesExperiences: string[];
}

export interface Destination {
  id: string;
  name: string;
  countryId: string;
  countryName: string;
  region: string;
  city: string;
  address: string;
  lat: number;
  lng: number;
  category: string;
  shortIntro: string;
  description: string;
  whyVisit: string;
  uniqueHighlights: string[];
  heroImage: string;
  galleryImages: string[];
  photos?: DestinationPhoto[]; // 10-15 genuine categorized verified photographs
  imageAttribution: string;
  openingHours: string;
  entryFeeUSD: number;
  entryFeeLocalText: string;
  visitDurationHours: number;
  bestVisitingTime: string;
  crowdLevel: 'Low' | 'Moderate' | 'High' | 'Very High';
  crowdMonthly?: CrowdMonthlyData[];
  leastCrowdedPeriod?: string;
  bestTimesOfDay?: string[];
  accessibility: string;
  familyFriendly: boolean;
  photographyAllowed: boolean;
  photographyNotes: string;
  officialWebsite?: string;
  rating: number; // out of 5
  reviewCount: number;
  verificationStatus: 'VERIFIED' | 'COMMUNITY DATA' | 'ESTIMATED';
  lastUpdated: string;
  safetyPrecautions: string[];
  // Rich Section Attributes
  historySignificance?: string;
  culturalImportance?: string;
  reservationRequirements?: string;
  visitorFacilities?: string[];
  parkingInfo?: string;
  localRules?: string[];
  thingsToDo?: ThingsToDo;
  nearestAirport?: { name: string; code: string; distanceKm: number };
  nearestStation?: { name: string; code?: string; distanceKm: number };
  nearestBusStation?: { name: string; distanceKm: number };
  drivingRouteInfo?: string;
  taxiOptions?: string;
  affordableTransportTip?: string;
}

export interface Hotel {
  id: string;
  name: string;
  countryId: string;
  destinationId?: string;
  destinationName: string;
  category: 'Luxury' | 'Resort' | 'Boutique' | 'Budget' | 'Hostel' | 'Homestay';
  stars: number;
  address: string;
  lat: number;
  lng: number;
  distanceFromAttractionKm: number;
  pricePerNightUSD: number;
  image: string;
  amenities: string[];
  rating: number;
  reviewsCount: number;
  freeCancellation: boolean;
  breakfastIncluded: boolean;
  bookingUrl: string;
}

export interface FoodItem {
  id: string;
  name: string;
  countryId: string;
  countryName: string;
  region: string;
  type: 'national' | 'street' | 'dessert' | 'beverage';
  dietary: 'Vegetarian' | 'Non-Vegetarian' | 'Vegan' | 'Seafood';
  description: string;
  ingredients: string[];
  tasteProfile: string;
  allergens: string[];
  approxPriceUSD: number;
  whereToTry: string;
  culturalSignificance: string;
  image: string;
}

export interface Restaurant {
  id: string;
  name: string;
  countryId: string;
  destinationId?: string;
  city: string;
  cuisine: string;
  specialty: string;
  priceTier: '$' | '$$' | '$$$' | '$$$$';
  rating: number;
  address: string;
  lat: number;
  lng: number;
  openingHours: string;
  vegFriendly: boolean;
  image: string;
}

export interface RentalVehicle {
  id: string;
  name: string;
  category: 'Scooter' | 'Motorcycle' | 'Adventure Bike' | 'Car' | 'SUV' | 'Campervan';
  providerName: string;
  countryId: string;
  city: string;
  hourlyRateUSD: number;
  dailyRateUSD: number;
  depositUSD: number;
  fuelPolicy: string;
  includesHelmet: boolean;
  mileage: string;
  idpRequired: boolean;
  minimumAge: number;
  image: string;
  rating: number;
  contactPhone: string;
}

export interface ItineraryDay {
  day: number;
  title: string;
  morning: {
    attractionId?: string;
    title: string;
    notes: string;
    estimatedCostUSD: number;
    time: string;
  };
  lunch: {
    restaurant: string;
    dish: string;
    estimatedCostUSD: number;
  };
  afternoon: {
    attractionId?: string;
    title: string;
    notes: string;
    estimatedCostUSD: number;
    time: string;
  };
  evening: {
    viewpointOrActivity: string;
    notes: string;
    estimatedCostUSD: number;
    time: string;
  };
  nightStay: {
    hotel: string;
    location: string;
  };
}

export interface SavedTrip {
  id: string;
  title: string;
  countryId: string;
  startDate: string;
  endDate: string;
  numDays: number;
  travellers: number;
  budgetTier: 'budget' | 'standard' | 'luxury';
  totalBudgetUSD: number;
  days: ItineraryDay[];
  createdAt: string;
}

export interface UserPreferences {
  homeCity: string;
  homeCountry: string;
  homeCoords: { lat: number; lng: number };
  nationality: string;
  preferredCurrency: string;
  language: string;
  savedDestinationIds: string[];
  savedTripIds: string[];
  customExpenses: Array<{
    id: string;
    category: string;
    description: string;
    amount: number;
    date: string;
  }>;
}

export interface VisaRequirement {
  fromCountry: string;
  toCountry: string;
  status: 'Visa Free' | 'Visa on Arrival' | 'eVisa Required' | 'Embassy Visa Required';
  maxStayDays: number;
  passportValidityMonths: number;
  costUSD: number;
  requirements: string[];
  officialPortalUrl: string;
  lastVerifiedDate: string;
}
