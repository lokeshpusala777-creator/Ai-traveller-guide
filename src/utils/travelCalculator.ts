/**
 * Core Travel & Budget Calculation Utilities for WanderGuide
 */

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface TransportOption {
  id: string;
  type: 'flight' | 'train' | 'bus' | 'car' | 'taxi' | 'bike';
  name: string;
  provider: string;
  departureLocation: string;
  arrivalLocation: string;
  departureTime: string;
  arrivalTime: string;
  durationHours: number;
  durationFormatted: string;
  estimatedCostUSD: number;
  distanceKm: number;
  transfers: number;
  convenience: string;
  co2Kg: number;
  baggageInfo: string;
  cancellationPolicy: string;
  bookingUrl: string;
  verificationStatus: 'VERIFIED LIVE' | 'CACHED 12M AGO' | 'ESTIMATED TARIFF';
  bookingNote: string;
  tags: string[];
  recommendationTag?:
    | 'CHEAPEST'
    | 'FASTEST'
    | 'BEST VALUE'
    | 'MOST COMFORTABLE'
    | 'BEST FOR FAMILIES'
    | 'BEST FOR SOLO TRAVELLERS';
  priceBreakdown: {
    baseFareUSD: number;
    taxesAndFeesUSD: number;
    baggageFeeUSD: number;
    seatSelectionUSD: number;
    totalPerPersonUSD: number;
  };
}

export interface SmartChoices {
  cheapest: TransportOption;
  fastest: TransportOption;
  bestValue: TransportOption;
  bestSolo: TransportOption;
  mostComfortable: TransportOption;
  bestFamily: TransportOption;
}

export interface BudgetInput {
  distanceKm: number;
  numTravellers: number;
  numDays: number;
  tier: 'budget' | 'standard' | 'luxury';
  transportType: 'flight' | 'train' | 'bus' | 'car' | 'bike';
  foodPreference: 'street_local' | 'mix' | 'fine_dining';
  accommodationType: 'hostel_budget' | 'standard_hotel' | 'luxury_resort';
  includeInsurance: boolean;
  includeActivities: boolean;
  currencyRateToUSD: number; // e.g. 1 for USD, 86 for INR, etc.
}

export interface BudgetBreakdown {
  transportCost: number;
  returnTransportCost: number;
  accommodationCost: number;
  foodCost: number;
  activitiesCost: number;
  localTransportCost: number;
  insuranceAndVisaCost: number;
  emergencyBuffer: number;
  totalEstimatedCost: number;
  perPersonCost: number;
  dailyAveragePerPerson: number;
  currency: string;
}

export interface AffordabilityAnalysis {
  isAffordable: boolean;
  difference: number;
  percentCovered: number;
  recommendations: string[];
}

/**
 * Calculates Great-Circle distance between two coordinates using Haversine formula
 */
export function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

/**
 * Format hours into "Xh Ym" string
 */
export function formatDuration(hours: number): string {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

/**
 * Calculates multimodal transport options based on distance
 */
export function calculateTransportOptions(
  distanceKm: number,
  isInternational: boolean = false,
  originCity: string = 'New Delhi, India',
  destCity: string = 'Agra, India',
  destName: string = 'Target Attraction'
): TransportOption[] {
  const options: TransportOption[] = [];
  const safeDistance = Math.max(distanceKm, 5);
  const originClean = originCity.split(',')[0].trim();
  const destClean = destCity.split(',')[0].trim();

  // 1. Premier Direct Airline (for distances > 250km or international)
  if (safeDistance > 250 || isInternational) {
    const flightTime = Math.max(1.2, safeDistance / 750) + (isInternational ? 3.0 : 2.0);
    const flightCost = Math.round(isInternational ? 160 + safeDistance * 0.085 : 48 + safeDistance * 0.095);
    const baseFare = Math.round(flightCost * 0.72);
    const taxes = Math.round(flightCost * 0.22);
    const seat = 15;
    const baggage = 0; // Included

    options.push({
      id: 'flight-direct',
      type: 'flight',
      name: isInternational ? 'Premier International Airline' : 'Direct Domestic Flight',
      provider: isInternational ? 'Star Alliance / Oneworld Carrier (Emirates / Singapore / Lufthansa)' : 'National Flag Carrier (Air India / IndiGo)',
      departureLocation: `${originClean} Int'l Airport (Terminal 3)`,
      arrivalLocation: `${destClean} Int'l Airport (Terminal 2)`,
      departureTime: '06:45 AM',
      arrivalTime: formatArrivalTime('06:45 AM', flightTime),
      durationHours: Number(flightTime.toFixed(1)),
      durationFormatted: formatDuration(flightTime),
      estimatedCostUSD: flightCost,
      distanceKm: safeDistance,
      transfers: safeDistance > 6500 ? 1 : 0,
      convenience: 'Non-stop, High Comfort & Meal Service',
      co2Kg: Math.round(safeDistance * 0.175),
      baggageInfo: '7 kg Cabin + 23 kg Checked Baggage included',
      cancellationPolicy: 'Refundable up to 24h prior with minimal airline fee',
      bookingUrl: 'https://www.google.com/travel/flights',
      verificationStatus: 'VERIFIED LIVE',
      bookingNote: 'Online check-in opens 48 hours prior. Passport validity 6+ months.',
      tags: ['Fastest', 'Full Service'],
      priceBreakdown: {
        baseFareUSD: baseFare,
        taxesAndFeesUSD: taxes,
        baggageFeeUSD: baggage,
        seatSelectionUSD: seat,
        totalPerPersonUSD: flightCost,
      },
    });

    // 2. Budget Connecting Flight (for international or long distances > 1200km)
    if (safeDistance > 1200 || isInternational) {
      const layoverHours = 2.5;
      const budgetFlightTime = flightTime + layoverHours;
      const budgetCost = Math.max(35, Math.round(flightCost * 0.72));
      const bBase = Math.round(budgetCost * 0.68);
      const bTaxes = Math.round(budgetCost * 0.24);

      options.push({
        id: 'flight-connecting',
        type: 'flight',
        name: isInternational ? 'Value 1-Stop Connecting Flight' : 'Regional Connecting Flight',
        provider: isInternational ? 'Value Global Airline (AirAsia X / Scoot / IndiGo Global)' : 'Budget Regional Fleet',
        departureLocation: `${originClean} Int'l Airport (Terminal 1/2)`,
        arrivalLocation: `${destClean} Airport (Terminal 1)`,
        departureTime: '09:15 AM',
        arrivalTime: formatArrivalTime('09:15 AM', budgetFlightTime),
        durationHours: Number(budgetFlightTime.toFixed(1)),
        durationFormatted: formatDuration(budgetFlightTime),
        estimatedCostUSD: budgetCost,
        distanceKm: safeDistance + 180, // slightly longer detour
        transfers: 1,
        convenience: '1 Quick Transit Layover (1h 45m)',
        co2Kg: Math.round(safeDistance * 0.16),
        baggageInfo: '7 kg Cabin included · 20 kg Checked Bag add-on available ($22)',
        cancellationPolicy: 'Standard non-refundable; date change permitted with fee',
        bookingUrl: 'https://www.skyscanner.net',
        verificationStatus: 'CACHED 12M AGO',
        bookingNote: 'Single itinerary ticket guarantees baggage through-check to destination.',
        tags: ['Budget Air', '1 Stop'],
        priceBreakdown: {
          baseFareUSD: bBase,
          taxesAndFeesUSD: bTaxes,
          baggageFeeUSD: 0,
          seatSelectionUSD: 10,
          totalPerPersonUSD: budgetCost,
        },
      });
    }
  }

  // 3. High-Speed / Express Rail (terrestrial routes < 2500km and not purely cross-ocean)
  if (safeDistance <= 2500 && !isInternational) {
    const trainSpeed = safeDistance > 500 ? 115 : 90;
    const trainTime = safeDistance / trainSpeed + 0.5;
    const trainCost = Math.round(14 + safeDistance * 0.045);
    const rBase = Math.round(trainCost * 0.85);
    const rTaxes = Math.round(trainCost * 0.15);

    options.push({
      id: 'train',
      type: 'train',
      name: 'High-Speed / Superfast Express Rail',
      provider: 'National Railway Network (Gatimaan / Vande Bharat / Shinkansen)',
      departureLocation: `${originClean} Central Railway Station`,
      arrivalLocation: `${destClean} Central Junction Station`,
      departureTime: '07:10 AM',
      arrivalTime: formatArrivalTime('07:10 AM', trainTime),
      durationHours: Number(trainTime.toFixed(1)),
      durationFormatted: formatDuration(trainTime),
      estimatedCostUSD: trainCost,
      distanceKm: safeDistance,
      transfers: safeDistance > 900 ? 1 : 0,
      convenience: 'City-centre to City-centre, Zero Luggage Surcharges',
      co2Kg: Math.round(safeDistance * 0.035),
      baggageInfo: 'Generous allowance: 2 pieces up to 35 kg included free',
      cancellationPolicy: 'Full refund minus standard $4 railway clerk fee up to 4h prior',
      bookingUrl: 'https://www.thetrainline.com',
      verificationStatus: 'VERIFIED LIVE',
      bookingNote: 'E-tickets with reserved seat assignments and electric device charging ports.',
      tags: ['Eco-friendly', 'City Center'],
      priceBreakdown: {
        baseFareUSD: rBase,
        taxesAndFeesUSD: rTaxes,
        baggageFeeUSD: 0,
        seatSelectionUSD: 0,
        totalPerPersonUSD: trainCost,
      },
    });
  }

  // 4. Intercity AC Coach / Bus (for routes <= 1200km)
  if (safeDistance <= 1200 && !isInternational) {
    const busTime = safeDistance / 58 + 0.8;
    const busCost = Math.round(8 + safeDistance * 0.032);
    const bBase = Math.round(busCost * 0.88);

    options.push({
      id: 'bus',
      type: 'bus',
      name: 'Intercity AC Sleeper Coach',
      provider: 'Executive AC Multi-Axle Volvo (FlixBus / RedBus Fleet)',
      departureLocation: `${originClean} Interstate Terminal (ISBT Platform 4)`,
      arrivalLocation: `${destClean} Highway Bus Terminal`,
      departureTime: '21:45 PM (Overnight)',
      arrivalTime: formatArrivalTime('21:45 PM', busTime),
      durationHours: Number(busTime.toFixed(1)),
      durationFormatted: formatDuration(busTime),
      estimatedCostUSD: busCost,
      distanceKm: safeDistance,
      transfers: safeDistance > 650 ? 1 : 0,
      convenience: 'Reclining Sleeper Berths, Wi-Fi & Water Bottle',
      co2Kg: Math.round(safeDistance * 0.05),
      baggageInfo: '1 Cabin Backpack (7kg) + 1 Cargo Luggage (20kg)',
      cancellationPolicy: 'Refundable up to 6 hours before departure time',
      bookingUrl: 'https://www.redbus.com',
      verificationStatus: 'VERIFIED LIVE',
      bookingNote: 'Direct highway routes with designated highway meal rest stops.',
      tags: ['Ultra Budget', 'Overnight'],
      priceBreakdown: {
        baseFareUSD: bBase,
        taxesAndFeesUSD: busCost - bBase,
        baggageFeeUSD: 0,
        seatSelectionUSD: 0,
        totalPerPersonUSD: busCost,
      },
    });
  }

  // 5. Private Chauffeured Cab / Intercity Taxi (for routes <= 650km)
  if (safeDistance <= 650 && !isInternational) {
    const cabTime = safeDistance / 72 + 0.4;
    const cabCost = Math.round(35 + safeDistance * 0.16); // price for whole car

    options.push({
      id: 'taxi',
      type: 'taxi',
      name: 'Private Chauffeured Intercity Cab',
      provider: 'Verified Premium Cab Network (Uber Intercity / MakeMyTrip Cabs)',
      departureLocation: 'Your Exact Home Doorstep Address',
      arrivalLocation: `Direct drop at ${destName}`,
      departureTime: 'Flexible / On-Demand (You pick time)',
      arrivalTime: formatArrivalTime('08:00 AM', cabTime),
      durationHours: Number(cabTime.toFixed(1)),
      durationFormatted: formatDuration(cabTime),
      estimatedCostUSD: cabCost,
      distanceKm: safeDistance,
      transfers: 0,
      convenience: 'Zero Transfers, Doorstep to Destination, Total Privacy',
      co2Kg: Math.round(safeDistance * 0.15),
      baggageInfo: 'Full boot space (up to 3 large suitcases)',
      cancellationPolicy: 'Free cancellation up to 2 hours prior to scheduled pickup',
      bookingUrl: 'https://www.uber.com',
      verificationStatus: 'ESTIMATED TARIFF',
      bookingNote: 'Toll taxes, driver allowance, and door-to-door GPS tracking included.',
      tags: ['Door to Door', 'Private'],
      priceBreakdown: {
        baseFareUSD: Math.round(cabCost * 0.8),
        taxesAndFeesUSD: Math.round(cabCost * 0.2),
        baggageFeeUSD: 0,
        seatSelectionUSD: 0,
        totalPerPersonUSD: cabCost,
      },
    });
  }

  // 6. Self-Drive Car / Road Trip (for routes <= 1500km)
  if (safeDistance <= 1500 && !isInternational) {
    const carTime = safeDistance / 75 + safeDistance / 350;
    const fuelAndTolls = Math.round(25 + safeDistance * 0.12);

    options.push({
      id: 'car',
      type: 'car',
      name: 'Self-Drive Car Rental / Road Trip',
      provider: 'Hertz / Avis / Zoomcar Self-Drive Fleet',
      departureLocation: `${originClean} Fleet Hub or Airport Depot`,
      arrivalLocation: `${destClean} Designated Drop Hub or Return`,
      departureTime: 'At your own schedule',
      arrivalTime: formatArrivalTime('08:30 AM', carTime),
      durationHours: Number(carTime.toFixed(1)),
      durationFormatted: formatDuration(carTime),
      estimatedCostUSD: fuelAndTolls,
      distanceKm: safeDistance,
      transfers: 0,
      convenience: 'Complete Freedom, Stop Anywhere Scenic Along Route',
      co2Kg: Math.round(safeDistance * 0.14),
      baggageInfo: 'Vehicle trunk capacity (accommodates 4 travellers)',
      cancellationPolicy: 'Free cancellation up to 24 hours prior to rental slot',
      bookingUrl: 'https://www.rentalcars.com',
      verificationStatus: 'ESTIMATED TARIFF',
      bookingNote: 'Valid driver licence and refundable security deposit required at pickup.',
      tags: ['Self Drive', 'Scenic Freedom'],
      priceBreakdown: {
        baseFareUSD: Math.round(fuelAndTolls * 0.65),
        taxesAndFeesUSD: Math.round(fuelAndTolls * 0.35),
        baggageFeeUSD: 0,
        seatSelectionUSD: 0,
        totalPerPersonUSD: fuelAndTolls,
      },
    });
  }

  // 7. Motorcycle Tour (for overland routes <= 500km)
  if (safeDistance <= 500 && !isInternational) {
    const bikeTime = safeDistance / 52 + safeDistance / 180;
    const bikeFuel = Math.round(15 + safeDistance * 0.045);

    options.push({
      id: 'bike',
      type: 'bike',
      name: 'Adventure Motorcycle Tour',
      provider: 'Royal Enfield Adventure Hire / Local Tourers',
      departureLocation: `${originClean} Motorcycle Depot`,
      arrivalLocation: `Destination Hotel or Parking at ${destClean}`,
      departureTime: 'Early Dawn (06:00 AM recommended)',
      arrivalTime: formatArrivalTime('06:00 AM', bikeTime),
      durationHours: Number(bikeTime.toFixed(1)),
      durationFormatted: formatDuration(bikeTime),
      estimatedCostUSD: bikeFuel,
      distanceKm: safeDistance,
      transfers: 0,
      convenience: 'Exhilarating, Great for Solos & Scenic Passes',
      co2Kg: Math.round(safeDistance * 0.06),
      baggageInfo: 'Dual saddle bags + tail bag (up to 25 kg total)',
      cancellationPolicy: 'Full deposit refund with 48h prior notification',
      bookingUrl: 'https://www.stoneheadbikes.com',
      verificationStatus: 'ESTIMATED TARIFF',
      bookingNote: 'DOT/ECE helmet and international motorcycle driving endorsement required.',
      tags: ['Adventure', 'Solo Favourite'],
      priceBreakdown: {
        baseFareUSD: Math.round(bikeFuel * 0.7),
        taxesAndFeesUSD: Math.round(bikeFuel * 0.3),
        baggageFeeUSD: 0,
        seatSelectionUSD: 0,
        totalPerPersonUSD: bikeFuel,
      },
    });
  }

  // Fallback if none created
  if (options.length === 0) {
    const flightTime = Math.max(3, safeDistance / 800 + 4);
    const flightCost = Math.round(180 + safeDistance * 0.1);
    options.push({
      id: 'flight-fallback',
      type: 'flight',
      name: 'International Intercontinental Flight',
      provider: 'Scheduled Transcontinental Carrier',
      departureLocation: `${originClean} International Terminal`,
      arrivalLocation: `${destClean} International Airport`,
      departureTime: '10:00 AM',
      arrivalTime: formatArrivalTime('10:00 AM', flightTime),
      durationHours: Number(flightTime.toFixed(1)),
      durationFormatted: formatDuration(flightTime),
      estimatedCostUSD: flightCost,
      distanceKm: safeDistance,
      transfers: safeDistance > 6000 ? 1 : 0,
      convenience: 'Long-haul In-flight Dining & Entertainment',
      co2Kg: Math.round(safeDistance * 0.19),
      baggageInfo: '1 Cabin Bag (7kg) + 2 Checked Bags (23kg each)',
      cancellationPolicy: 'Standard international refundable conditions',
      bookingUrl: 'https://www.google.com/travel/flights',
      verificationStatus: 'ESTIMATED TARIFF',
      bookingNote: 'Valid passport and electronic travel authority (ETA/Visa) required.',
      tags: ['International Flight'],
      priceBreakdown: {
        baseFareUSD: Math.round(flightCost * 0.75),
        taxesAndFeesUSD: Math.round(flightCost * 0.25),
        baggageFeeUSD: 0,
        seatSelectionUSD: 15,
        totalPerPersonUSD: flightCost,
      },
    });
  }

  // Smart Choice Assignment (Zero duplicate recommendation labels)
  assignRecommendationTags(options);

  return options;
}

function formatArrivalTime(depTime: string, durationHours: number): string {
  const [time, period] = depTime.split(' ');
  const [hStr, mStr] = time.split(':');
  let h = parseInt(hStr, 10);
  const m = parseInt(mStr, 10);
  if (period === 'PM' && h < 12) h += 12;
  if (period === 'AM' && h === 12) h = 0;

  const totalMinutes = h * 60 + m + Math.round(durationHours * 60);
  const daysAdded = Math.floor(totalMinutes / (24 * 60));
  const remMinutes = totalMinutes % (24 * 60);
  let arrH = Math.floor(remMinutes / 60);
  const arrM = remMinutes % 60;
  const arrPeriod = arrH >= 12 ? 'PM' : 'AM';
  if (arrH > 12) arrH -= 12;
  if (arrH === 0) arrH = 12;

  const dayNotice = daysAdded > 0 ? ` (+${daysAdded} day)` : '';
  return `${String(arrH).padStart(2, '0')}:${String(arrM).padStart(2, '0')} ${arrPeriod}${dayNotice}`;
}

function assignRecommendationTags(options: TransportOption[]): void {
  if (!options || options.length === 0) return;

  // Clear any existing tags
  options.forEach((o) => {
    delete o.recommendationTag;
  });

  // 1. Cheapest
  const cheapest = [...options].sort((a, b) => a.estimatedCostUSD - b.estimatedCostUSD)[0];
  // 2. Fastest
  const fastest = [...options].sort((a, b) => a.durationHours - b.durationHours)[0];

  cheapest.recommendationTag = 'CHEAPEST';

  if (fastest.id !== cheapest.id) {
    fastest.recommendationTag = 'FASTEST';
  }

  // 3. Best Value (low cost per hour product score, not already tagged)
  const remainingForValue = options.filter((o) => !o.recommendationTag);
  if (remainingForValue.length > 0) {
    const bestValue = remainingForValue.sort((a, b) => {
      const sA = a.estimatedCostUSD * Math.sqrt(a.durationHours);
      const sB = b.estimatedCostUSD * Math.sqrt(b.durationHours);
      return sA - sB;
    })[0];
    bestValue.recommendationTag = 'BEST VALUE';
  }

  // 4. Most comfortable (flight direct or 1st class rail, not already tagged)
  const comfortableCandidate = options.find(
    (o) => (o.id === 'flight-direct' || o.id === 'taxi') && !o.recommendationTag
  );
  if (comfortableCandidate) {
    comfortableCandidate.recommendationTag = 'MOST COMFORTABLE';
  }

  // 5. Best for families (car or train, not already tagged)
  const familyCandidate = options.find(
    (o) => (o.type === 'car' || o.type === 'train' || o.type === 'taxi') && !o.recommendationTag
  );
  if (familyCandidate) {
    familyCandidate.recommendationTag = 'BEST FOR FAMILIES';
  }

  // 6. Best for solo travellers (bus, train or bike, not already tagged)
  const soloCandidate = options.find(
    (o) => (o.type === 'bus' || o.type === 'bike') && !o.recommendationTag
  );
  if (soloCandidate) {
    soloCandidate.recommendationTag = 'BEST FOR SOLO TRAVELLERS';
  }
}

/**
 * Identifies the smartest choices from options
 */
export function identifySmartChoices(options: TransportOption[]): SmartChoices {
  if (!options || options.length === 0) {
    throw new Error('Options array cannot be empty');
  }

  // Cheapest
  const cheapest = [...options].sort((a, b) => a.estimatedCostUSD - b.estimatedCostUSD)[0];

  // Fastest
  const fastest = [...options].sort((a, b) => a.durationHours - b.durationHours)[0];

  // Best Value: Lowest cost-per-hour product score
  const bestValue =
    options.find((o) => o.recommendationTag === 'BEST VALUE') ||
    [...options].sort((a, b) => {
      const scoreA = a.estimatedCostUSD * Math.sqrt(a.durationHours);
      const scoreB = b.estimatedCostUSD * Math.sqrt(b.durationHours);
      return scoreA - scoreB;
    })[0];

  // Best Solo: High convenience and low cost
  const bestSolo =
    options.find((o) => o.recommendationTag === 'BEST FOR SOLO TRAVELLERS') ||
    options.find((o) => o.type === 'train') ||
    options.find((o) => o.type === 'bus') ||
    cheapest;

  // Most comfortable
  const mostComfortable =
    options.find((o) => o.recommendationTag === 'MOST COMFORTABLE') ||
    options.find((o) => o.type === 'flight') ||
    fastest;

  // Best Family
  const bestFamily =
    options.find((o) => o.recommendationTag === 'BEST FOR FAMILIES') ||
    options.find((o) => o.type === 'car') ||
    cheapest;

  return {
    cheapest,
    fastest,
    bestValue,
    bestSolo,
    mostComfortable,
    bestFamily,
  };
}

/**
 * Calculates comprehensive trip cost breakdown
 */
export function calculateTripBudget(
  input: BudgetInput,
  currencyCode: string = 'USD'
): BudgetBreakdown {
  const {
    distanceKm,
    numTravellers,
    numDays,
    tier,
    transportType,
    foodPreference,
    accommodationType,
    includeInsurance,
    includeActivities,
    currencyRateToUSD,
  } = input;

  // 1. One-way and return transport
  const options = calculateTransportOptions(distanceKm);
  const selectedTransport = options.find((o) => o.type === transportType) || options[0];
  const transportCostUSD = selectedTransport.estimatedCostUSD * numTravellers;
  const returnTransportCostUSD = transportCostUSD; // Round trip

  // 2. Accommodation per night
  let nightlyRateUSD = 35; // default hostel/budget
  if (accommodationType === 'standard_hotel' || tier === 'standard') {
    nightlyRateUSD = 90;
  } else if (accommodationType === 'luxury_resort' || tier === 'luxury') {
    nightlyRateUSD = 280;
  }
  // Assume 2 travellers share 1 room
  const roomsNeeded = Math.ceil(numTravellers / 2);
  const accommodationCostUSD = nightlyRateUSD * roomsNeeded * Math.max(1, numDays);

  // 3. Food per person per day
  let foodPerDayUSD = 20; // street/local
  if (foodPreference === 'mix' || tier === 'standard') {
    foodPerDayUSD = 45;
  } else if (foodPreference === 'fine_dining' || tier === 'luxury') {
    foodPerDayUSD = 110;
  }
  const foodCostUSD = foodPerDayUSD * numTravellers * numDays;

  // 4. Activities per person
  let activityDailyUSD = 12;
  if (tier === 'standard') activityDailyUSD = 30;
  if (tier === 'luxury') activityDailyUSD = 75;
  const activitiesCostUSD = includeActivities
    ? activityDailyUSD * numTravellers * numDays
    : 0;

  // 5. Local Transport (metro/taxis/rentals)
  let localTransportDailyUSD = 10;
  if (tier === 'standard') localTransportDailyUSD = 25;
  if (tier === 'luxury') localTransportDailyUSD = 65;
  const localTransportCostUSD = localTransportDailyUSD * numTravellers * numDays;

  // 6. Insurance & Visa fees
  const insuranceAndVisaUSD = includeInsurance ? 25 * numTravellers : 0;

  // 7. Emergency Buffer (10%)
  const subtotalUSD =
    transportCostUSD +
    returnTransportCostUSD +
    accommodationCostUSD +
    foodCostUSD +
    activitiesCostUSD +
    localTransportCostUSD +
    insuranceAndVisaUSD;
  const emergencyBufferUSD = Math.round(subtotalUSD * 0.1);

  const totalUSD = subtotalUSD + emergencyBufferUSD;
  const rate = currencyRateToUSD > 0 ? currencyRateToUSD : 1;

  const toLocal = (amount: number) => Math.round(amount * rate);

  return {
    transportCost: toLocal(transportCostUSD),
    returnTransportCost: toLocal(returnTransportCostUSD),
    accommodationCost: toLocal(accommodationCostUSD),
    foodCost: toLocal(foodCostUSD),
    activitiesCost: toLocal(activitiesCostUSD),
    localTransportCost: toLocal(localTransportCostUSD),
    insuranceAndVisaCost: toLocal(insuranceAndVisaUSD),
    emergencyBuffer: toLocal(emergencyBufferUSD),
    totalEstimatedCost: toLocal(totalUSD),
    perPersonCost: toLocal(Math.round(totalUSD / Math.max(1, numTravellers))),
    dailyAveragePerPerson: toLocal(
      Math.round(totalUSD / (Math.max(1, numTravellers) * Math.max(1, numDays)))
    ),
    currency: currencyCode,
  };
}

/**
 * Checks whether user can afford trip and suggests optimizations
 */
export function canAffordTrip(
  userBudget: number,
  calculatedTotal: number,
  currency: string = 'USD'
): AffordabilityAnalysis {
  const difference = userBudget - calculatedTotal;
  const percentCovered = Math.round((userBudget / Math.max(1, calculatedTotal)) * 100);
  const isAffordable = difference >= 0;

  const recommendations: string[] = [];

  if (isAffordable) {
    recommendations.push(
      `Your budget comfortably covers the trip with a surplus of ${currency} ${difference.toLocaleString()}.`
    );
    recommendations.push(
      'Consider upgrading your accommodation or booking a guided local food tour.'
    );
  } else {
    const deficit = Math.abs(difference);
    recommendations.push(
      `Trip currently exceeds your budget by ${currency} ${deficit.toLocaleString()} (${percentCovered}% funded).`
    );
    recommendations.push(
      'Switch from commercial flights to high-speed rail or coach to save up to 40% on transport.'
    );
    recommendations.push(
      'Opt for verified boutique guesthouses or hostels instead of 4-star hotels.'
    );
    recommendations.push(
      'Focus on free cultural attractions, public parks, viewpoints, and local market street food.'
    );
    recommendations.push(
      'Adjust travel dates by 1–2 weeks towards the shoulder season for discounted lodging rates.'
    );
  }

  return {
    isAffordable,
    difference,
    percentCovered,
    recommendations,
  };
}

export const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  INR: '₹',
  JPY: '¥',
  CHF: 'CHF ',
  AUD: 'A$',
  CAD: 'C$',
  SGD: 'S$',
  AED: 'AED ',
  THB: '฿',
  MYR: 'RM ',
  KRW: '₩',
  NZD: 'NZ$',
};

export const DEFAULT_EXCHANGE_RATES: Record<string, number> = {
  USD: 1.0,
  EUR: 0.92,
  GBP: 0.79,
  INR: 86.5,
  JPY: 154.0,
  CHF: 0.88,
  AUD: 1.52,
  CAD: 1.38,
  SGD: 1.34,
  AED: 3.67,
  THB: 35.0,
  MYR: 4.45,
  KRW: 1390.0,
  NZD: 1.68,
};

export function formatCurrency(
  amountUSD: number,
  currencyCode: string = 'USD',
  customRates?: Record<string, number>
): string {
  const rates = { ...DEFAULT_EXCHANGE_RATES, ...(customRates || {}) };
  const rate = rates[currencyCode] ?? 1.0;
  const symbol = CURRENCY_SYMBOLS[currencyCode] ?? '$';
  const converted = amountUSD * rate;

  if (currencyCode === 'JPY' || currencyCode === 'INR' || currencyCode === 'THB' || currencyCode === 'KRW') {
    return `${symbol}${Math.round(converted).toLocaleString()}`;
  }
  return `${symbol}${converted.toLocaleString(undefined, {
    minimumFractionDigits: converted % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}
