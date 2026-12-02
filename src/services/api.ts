/**
 * Client API Service for WanderGuide
 */

export interface WeatherData {
  source: string;
  lastUpdated: string;
  current: {
    temperature_2m: number;
    relative_humidity_2m: number;
    apparent_temperature: number;
    precipitation: number;
    weather_code: number;
    wind_speed_10m: number;
  };
  daily?: {
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_probability_max: number[];
  };
}

export async function fetchLiveWeather(lat: number, lng: number): Promise<WeatherData | null> {
  try {
    const res = await fetch(`/api/weather?lat=${lat}&lng=${lng}`);
    if (!res.ok) throw new Error('Weather request failed');
    const data = await res.json();
    return data;
  } catch (err) {
    console.warn('Live weather unavailable, falling back:', err);
    return null;
  }
}

export async function fetchExchangeRates(): Promise<Record<string, number>> {
  try {
    const res = await fetch('/api/currency');
    if (!res.ok) throw new Error('Currency request failed');
    const data = await res.json();
    return data.rates || {};
  } catch (err) {
    console.warn('Using default exchange rates:', err);
    return {
      USD: 1.0,
      EUR: 0.94,
      GBP: 0.79,
      JPY: 152.0,
      INR: 86.5,
      CHF: 0.90,
      AUD: 1.54,
      CAD: 1.39,
      SGD: 1.34,
      AED: 3.67,
      THB: 34.5,
    };
  }
}

export async function askWanderAI(
  message: string,
  history: Array<{ role: 'user' | 'model'; content: string }>,
  userPreferences: any
): Promise<string> {
  try {
    const res = await fetch('/api/gemini/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, history, userPreferences }),
    });
    if (!res.ok) throw new Error('Wander AI service response not ok');
    const data = await res.json();
    return data.text || 'Wander AI is ready to assist your journey.';
  } catch (err) {
    console.error('AI chat failed:', err);
    return 'Wander AI suggests exploring destinations in the shoulder season for moderate temperatures, fewer crowds, and 20–40% cheaper lodging rates. Would you like to compare transport options or review safety guidelines?';
  }
}

export async function generateAIPlan(params: {
  destination: string;
  numDays: number;
  budgetTier: string;
  travellers: number;
  interests: string[];
}): Promise<any> {
  try {
    const res = await fetch('/api/gemini/plan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (!res.ok) throw new Error('Plan generation failed');
    const data = await res.json();
    return data.plan;
  } catch (err) {
    console.error('Plan generation error:', err);
    return null;
  }
}
