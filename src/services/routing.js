const OSRM_BASE = 'https://router.project-osrm.org/route/v1/driving';

function toRadians(deg) {
  return (deg * Math.PI) / 180;
}

/**
 * Straight-line distance in kilometers (fallback when road routing is unavailable).
 */
export function haversineDistanceKm(a, b) {
  if (
    !a ||
    !b ||
    !Number.isFinite(a.lat) ||
    !Number.isFinite(a.lng) ||
    !Number.isFinite(b.lat) ||
    !Number.isFinite(b.lng)
  ) {
    return 0;
  }

  const R = 6371;
  const dLat = toRadians(b.lat - a.lat);
  const dLng = toRadians(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);

  const h =
    sinLat * sinLat +
    Math.cos(toRadians(a.lat)) *
      Math.cos(toRadians(b.lat)) *
      sinLng *
      sinLng;

  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function formatDistance(distanceMeters) {
  if (!Number.isFinite(distanceMeters) || distanceMeters < 0) {
    return '--';
  }
  if (distanceMeters < 1000) {
    return `${Math.round(distanceMeters)} m`;
  }
  return `${(distanceMeters / 1000).toFixed(1)} km`;
}

export function formatDuration(durationSeconds) {
  if (!Number.isFinite(durationSeconds) || durationSeconds < 0) {
    return '--';
  }
  const minutes = Math.max(1, Math.round(durationSeconds / 60));
  if (minutes < 60) {
    return `${minutes} min`;
  }
  const hrs = Math.floor(minutes / 60);
  const rem = minutes % 60;
  return rem > 0 ? `${hrs} hr ${rem} min` : `${hrs} hr`;
}

export function estimateDemoFare(distanceMeters) {
  if (!Number.isFinite(distanceMeters) || distanceMeters <= 0) {
    return 25;
  }
  const km = distanceMeters / 1000;
  const rawFare = 20 + km * 11;
  return Math.max(25, Math.round(rawFare));
}

/**
 * Queries OSRM for a driving/bike-compatible road route between two coordinates.
 * Falls back gracefully to a straight-line estimate if OSRM cannot respond.
 */
export async function fetchRoadRoute(from, to, { signal } = {}) {
  if (
    !from ||
    !to ||
    !Number.isFinite(from.lat) ||
    !Number.isFinite(from.lng) ||
    !Number.isFinite(to.lat) ||
    !Number.isFinite(to.lng)
  ) {
    return null;
  }

  const coordsParam = `${from.lng.toFixed(6)},${from.lat.toFixed(6)};${to.lng.toFixed(6)},${to.lat.toFixed(6)}`;
  const url = `${OSRM_BASE}/${coordsParam}?overview=full&geometries=geojson`;

  try {
    const response = await fetch(url, {
      method: 'GET',
      signal,
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      throw new Error('OSRM routing error');
    }

    const data = await response.json();
    const route = Array.isArray(data?.routes) ? data.routes[0] : null;
    const rawCoords = route?.geometry?.coordinates;

    if (!route || !Array.isArray(rawCoords) || rawCoords.length === 0) {
      throw new Error('No OSRM route geometry');
    }

    // Convert GeoJSON [lng, lat] pairs to Leaflet [lat, lng] tuples
    const coordinates = rawCoords
      .filter(
        (pair) =>
          Array.isArray(pair) &&
          pair.length >= 2 &&
          Number.isFinite(pair[0]) &&
          Number.isFinite(pair[1])
      )
      .map(([lng, lat]) => [lat, lng]);

    return {
      coordinates,
      distanceMeters: Number.isFinite(route.distance)
        ? route.distance
        : haversineDistanceKm(from, to) * 1000,
      durationSeconds: Number.isFinite(route.duration)
        ? route.duration
        : (haversineDistanceKm(from, to) / 25) * 3600,
      isFallback: false,
    };
  } catch (err) {
    if (err.name === 'AbortError') {
      throw err;
    }
    const km = haversineDistanceKm(from, to);
    return {
      coordinates: [
        [from.lat, from.lng],
        [to.lat, to.lng],
      ],
      distanceMeters: km * 1000,
      durationSeconds: (km / 22) * 3600,
      isFallback: true,
    };
  }
}
