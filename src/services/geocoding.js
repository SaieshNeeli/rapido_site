const NOMINATIM_BASE = 'https://nominatim.openstreetmap.org';
const MAX_QUERY_LENGTH = 120;

function formatReadableAddress(item) {
  const addr = item?.address;
  if (addr && typeof addr === 'object') {
    const primary =
      addr.amenity ||
      addr.building ||
      addr.road ||
      addr.neighbourhood ||
      addr.suburb ||
      addr.city_district;
    const locality =
      addr.suburb || addr.city || addr.town || addr.village || addr.state_district;
    const parts = [primary, locality, addr.state].filter(Boolean);
    const unique = [...new Set(parts)];
    if (unique.length > 0) {
      return unique.join(', ');
    }
  }

  if (typeof item?.display_name === 'string' && item.display_name.trim()) {
    return item.display_name
      .split(',')
      .slice(0, 3)
      .map((s) => s.trim())
      .filter(Boolean)
      .join(', ');
  }

  return null;
}

export async function searchLocations(rawQuery, { signal, biasPosition } = {}) {
  const query = typeof rawQuery === 'string' ? rawQuery.trim() : '';
  if (query.length < 2 || query.length > MAX_QUERY_LENGTH) {
    return [];
  }

  const params = new URLSearchParams({
    q: query,
    format: 'jsonv2',
    addressdetails: '1',
    limit: '5',
  });

  if (
    biasPosition &&
    Number.isFinite(biasPosition.lat) &&
    Number.isFinite(biasPosition.lng)
  ) {
    const delta = 0.25;
    const viewbox = [
      (biasPosition.lng - delta).toFixed(4),
      (biasPosition.lat + delta).toFixed(4),
      (biasPosition.lng + delta).toFixed(4),
      (biasPosition.lat - delta).toFixed(4),
    ].join(',');
    params.set('viewbox', viewbox);
  }

  const response = await fetch(`${NOMINATIM_BASE}/search?${params.toString()}`, {
    method: 'GET',
    signal,
    headers: {
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error('Geocoding search request failed');
  }

  const data = await response.json();
  if (!Array.isArray(data)) {
    return [];
  }

  return data
    .map((item) => {
      const lat = Number(item?.lat);
      const lng = Number(item?.lon);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
        return null;
      }

      const shortAddress = formatReadableAddress(item);
      const fullAddress =
        typeof item?.display_name === 'string' && item.display_name.trim()
          ? item.display_name.trim()
          : `${lat.toFixed(5)}, ${lng.toFixed(5)}`;

      const title =
        typeof item?.name === 'string' && item.name.trim()
          ? item.name.trim()
          : shortAddress || fullAddress.split(',')[0].trim();

      return {
        id: String(item?.place_id ?? `${lat}_${lng}`),
        lat,
        lng,
        title,
        address: shortAddress || fullAddress,
      };
    })
    .filter(Boolean);
}

export async function reverseGeocode(lat, lng, { signal } = {}) {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return null;
  }

  const params = new URLSearchParams({
    lat: String(lat),
    lon: String(lng),
    format: 'jsonv2',
    addressdetails: '1',
  });

  try {
    const response = await fetch(
      `${NOMINATIM_BASE}/reverse?${params.toString()}`,
      {
        method: 'GET',
        signal,
        headers: {
          Accept: 'application/json',
        },
      }
    );

    if (!response.ok) {
      return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
    }

    const item = await response.json();
    return formatReadableAddress(item) || `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
  } catch {
    return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
  }
}
