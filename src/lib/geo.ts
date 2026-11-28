export interface Coordinates {
  lat: number;
  lng: number;
}

export interface GeocodedLocation {
  address: string;
  state?: string;
  district?: string;
  city?: string;
  suburb?: string;
}

// Default fallback location (Bhopal / Sehore corridor, MP) when geolocation is denied/unavailable
export const DEFAULT_COORDS: Coordinates = {
  lat: 23.2032,
  lng: 77.0844,
};

export function haversineDistanceMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

export function formatCoordinates(lat: number, lng: number): string {
  return `${lat.toFixed(5)}° N, ${lng.toFixed(5)}° E`;
}

export function formatDistance(meters: number): string {
  if (meters < 1000) return `${meters}m away`;
  return `${(meters / 1000).toFixed(1)}km away`;
}

let lastGeocodeTime = 0;
const geocodeCache = new Map<string, GeocodedLocation>();

export async function reverseGeocode(lat: number, lng: number): Promise<GeocodedLocation> {
  const cacheKey = `${lat.toFixed(4)},${lng.toFixed(4)}`;
  const cached = geocodeCache.get(cacheKey);
  if (cached) return cached;

  const now = Date.now();
  const elapsed = now - lastGeocodeTime;
  if (elapsed < 1100) {
    await new Promise((r) => setTimeout(r, 1100 - elapsed));
  }
  lastGeocodeTime = Date.now();

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&addressdetails=1&lat=${encodeURIComponent(
      lat
    )}&lon=${encodeURIComponent(lng)}`;
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
      },
    });
    if (!res.ok) {
      return { address: formatCoordinates(lat, lng) };
    }
    const data = (await res.json()) as {
      display_name?: string;
      address?: {
        road?: string;
        suburb?: string;
        neighbourhood?: string;
        village?: string;
        town?: string;
        city?: string;
        state_district?: string;
        county?: string;
        state?: string;
      };
    };
    const addr = data.address;
    if (addr) {
      const city = addr.city || addr.town || addr.village;
      const district = addr.state_district || addr.county;
      const suburb = addr.neighbourhood || addr.suburb;
      const parts = [addr.road, suburb, city, addr.state].filter(Boolean);
      const formatted =
        parts.length > 0
          ? parts.join(', ')
          : data.display_name?.split(',').slice(0, 3).join(',').trim() ||
            formatCoordinates(lat, lng);

      const result: GeocodedLocation = {
        address: formatted,
        state: addr.state,
        district,
        city,
        suburb,
      };
      geocodeCache.set(cacheKey, result);
      return result;
    }
    if (data.display_name) {
      const short = data.display_name.split(',').slice(0, 3).join(',').trim();
      const result: GeocodedLocation = { address: short };
      geocodeCache.set(cacheKey, result);
      return result;
    }
    return { address: formatCoordinates(lat, lng) };
  } catch {
    return { address: formatCoordinates(lat, lng) };
  } finally {
    clearTimeout(timeout);
  }
}
