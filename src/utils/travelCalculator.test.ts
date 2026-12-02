import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateDistanceKm,
  formatDuration,
  calculateTransportOptions,
  identifySmartChoices,
  calculateTripBudget,
  canAffordTrip,
  formatCurrency,
} from './travelCalculator';

test('calculateDistanceKm computes accurate distance between Tokyo and Kyoto', () => {
  // Tokyo ~35.6762, 139.6503; Kyoto ~35.0116, 135.7681 (~370 km)
  const dist = calculateDistanceKm(35.6762, 139.6503, 35.0116, 135.7681);
  assert.ok(dist >= 350 && dist <= 400, `Expected ~370km, got ${dist}km`);
});

test('calculateDistanceKm returns 0 for identical points', () => {
  const dist = calculateDistanceKm(12.9716, 77.5946, 12.9716, 77.5946);
  assert.equal(dist, 0);
});

test('formatDuration formats fractional hours properly', () => {
  assert.equal(formatDuration(2.5), '2h 30m');
  assert.equal(formatDuration(0.75), '45m');
  assert.equal(formatDuration(4), '4h');
});

test('calculateTransportOptions returns multivariant options for medium distance', () => {
  const options = calculateTransportOptions(400, false);
  const types = options.map((o) => o.type);
  assert.ok(types.includes('flight'), 'Should include flight');
  assert.ok(types.includes('train'), 'Should include train');
  assert.ok(types.includes('bus'), 'Should include bus');
  assert.ok(types.includes('car'), 'Should include car');
  assert.ok(types.includes('bike'), 'Should include bike');
});

test('identifySmartChoices identifies cheapest and fastest correctly', () => {
  const options = calculateTransportOptions(500, false);
  const smart = identifySmartChoices(options);

  assert.ok(smart.cheapest, 'Must have a cheapest option');
  assert.ok(smart.fastest, 'Must have a fastest option');
  assert.ok(smart.bestValue, 'Must have a bestValue option');
  assert.ok(smart.bestSolo, 'Must have a bestSolo option');

  assert.ok(
    smart.cheapest.estimatedCostUSD <= smart.fastest.estimatedCostUSD,
    'Cheapest cost should be <= fastest'
  );
  assert.ok(
    smart.fastest.durationHours <= smart.cheapest.durationHours,
    'Fastest time should be <= cheapest time'
  );
});

test('calculateTripBudget produces comprehensive cost breakdown and scales with travellers and days', () => {
  const budget1Person = calculateTripBudget({
    distanceKm: 600,
    numTravellers: 1,
    numDays: 5,
    tier: 'budget',
    transportType: 'train',
    foodPreference: 'street_local',
    accommodationType: 'hostel_budget',
    includeInsurance: true,
    includeActivities: true,
    currencyRateToUSD: 1,
  });

  const budget2Persons = calculateTripBudget({
    distanceKm: 600,
    numTravellers: 2,
    numDays: 5,
    tier: 'budget',
    transportType: 'train',
    foodPreference: 'street_local',
    accommodationType: 'hostel_budget',
    includeInsurance: true,
    includeActivities: true,
    currencyRateToUSD: 1,
  });

  assert.ok(budget1Person.totalEstimatedCost > 0);
  assert.ok(budget2Persons.totalEstimatedCost > budget1Person.totalEstimatedCost);
  assert.equal(budget1Person.currency, 'USD');
  assert.ok(budget1Person.emergencyBuffer > 0);
});

test('canAffordTrip detects surpluses and deficits with actionable recommendations', () => {
  const surplus = canAffordTrip(1500, 1000, 'USD');
  assert.equal(surplus.isAffordable, true);
  assert.equal(surplus.difference, 500);
  assert.equal(surplus.percentCovered, 150);

  const deficit = canAffordTrip(600, 1000, 'USD');
  assert.equal(deficit.isAffordable, false);
  assert.equal(deficit.difference, -400);
  assert.equal(deficit.percentCovered, 60);
  assert.ok(deficit.recommendations.length >= 3);
});

test('formatCurrency formats accurately across USD, EUR, INR, JPY, KRW, MYR and NZD', () => {
  assert.equal(formatCurrency(100, 'USD'), '$100');
  assert.equal(formatCurrency(100, 'EUR'), '€92');
  assert.equal(formatCurrency(100, 'INR'), '₹8,650');
  assert.equal(formatCurrency(100, 'JPY'), '¥15,400');
  assert.equal(formatCurrency(100, 'KRW'), '₩139,000');
  assert.equal(formatCurrency(100, 'MYR'), 'RM 445');
  assert.equal(formatCurrency(100, 'NZD'), 'NZ$168');
});

test('calculateTransportOptions generates distinct options with unique recommendation tags', () => {
  const options = calculateTransportOptions(5000, true, 'London, UK', 'Tokyo, Japan');
  assert.ok(options.length >= 2, 'Should provide multiple international flight options');
  const tags = options.map((o) => o.recommendationTag).filter(Boolean);
  const uniqueTags = new Set(tags);
  assert.equal(tags.length, uniqueTags.size, 'No duplicate recommendation tags should exist across options');
});
