const DEFAULT_WATCH_OPTIONS = {
  enableHighAccuracy: true,
  maximumAge: 5000,
  timeout: 15000,
};

export function isGeolocationSupported() {
  return (
    typeof window !== 'undefined' &&
    typeof navigator !== 'undefined' &&
    'geolocation' in navigator
  );
}

export function normalizePosition(geoPosition) {
  const { coords, timestamp } = geoPosition;
  if (
    !coords ||
    !Number.isFinite(coords.latitude) ||
    !Number.isFinite(coords.longitude)
  ) {
    return null;
  }

  return {
    lat: coords.latitude,
    lng: coords.longitude,
    accuracy: Number.isFinite(coords.accuracy)
      ? Math.round(coords.accuracy)
      : null,
    speed:
      Number.isFinite(coords.speed) && coords.speed >= 0
        ? coords.speed
        : null,
    heading:
      Number.isFinite(coords.heading) && coords.heading >= 0
        ? Math.round(coords.heading)
        : null,
    timestamp: Number.isFinite(timestamp) ? timestamp : Date.now(),
  };
}

export function mapGeolocationError(error) {
  if (!error) {
    return {
      code: 'unavailable',
      title: 'Location Unavailable',
      message: 'Unable to determine your device location.',
    };
  }

  switch (error.code) {
    case 1:
      return {
        code: 'denied',
        title: 'GPS Permission Denied',
        message:
          'Location access was denied. Enable location permissions in browser settings or switch to Preview Mode.',
      };
    case 2:
      return {
        code: 'unavailable',
        title: 'GPS Signal Unavailable',
        message:
          'Your device could not acquire a GPS fix. Check device location services or use Preview Mode.',
      };
    case 3:
      return {
        code: 'timeout',
        title: 'GPS Request Timed Out',
        message:
          'High-accuracy GPS timed out. Move to an open area and retry, or use Preview Mode.',
      };
    default:
      return {
        code: 'unavailable',
        title: 'Location Error',
        message: 'Could not read device coordinates. Try again or use Preview Mode.',
      };
  }
}

export function startWatchingLocation({ onPosition, onError }) {
  if (!isGeolocationSupported()) {
    onError?.({
      code: 'unsupported',
      title: 'Geolocation Not Supported',
      message:
        'This browser does not support the Geolocation API. Use Preview Mode to explore the UI.',
    });
    return () => {};
  }

  if (typeof window !== 'undefined' && !window.isSecureContext) {
    onError?.({
      code: 'insecure',
      title: 'HTTPS Required for GPS',
      message:
        'Live GPS requires HTTPS (or localhost). Open over HTTPS or use Preview Mode.',
    });
    return () => {};
  }

  const watchId = navigator.geolocation.watchPosition(
    (geoPosition) => {
      const normalized = normalizePosition(geoPosition);
      if (normalized) {
        onPosition?.(normalized);
      }
    },
    (geoError) => {
      onError?.(mapGeolocationError(geoError));
    },
    DEFAULT_WATCH_OPTIONS
  );

  return () => {
    navigator.geolocation.clearWatch(watchId);
  };
}
