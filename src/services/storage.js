const STORAGE_KEYS = {
  CAPTAIN_PROFILE: 'swiftbike_captain_profile_v1',
  ONLINE_STATUS: 'swiftbike_captain_online_v1',
  DASHBOARD_PREFS: 'swiftbike_dashboard_prefs_v1',
  PICKUP_LOCATION: 'swiftbike_pickup_location_v1',
  DESTINATION_LOCATION: 'swiftbike_destination_location_v1',
  ACTIVE_RIDE: 'swiftbike_active_ride_v1',
};

export const DEFAULT_CAPTAIN_PROFILE = {
  id: 'SBC-48219',
  name: 'Arjun Verma',
  initials: 'AV',
  vehicleModel: 'Honda Activa 6G',
  vehicleNumber: 'KA-01-EM-4821',
  rating: 4.86,
  todayEarnings: 640,
  todayRides: 12,
  totalRides: 418,
  city: 'Bengaluru',
};

export const DEFAULT_DASHBOARD_PREFS = {
  activeTab: 'duty',
  sheetExpanded: false,
  autoFollowGps: true,
};

function safeReadJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return fallback;
    }
    return parsed;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private browsing errors cleanly
  }
}

export function loadCaptainProfile() {
  const stored = safeReadJson(STORAGE_KEYS.CAPTAIN_PROFILE, null);
  if (!stored) {
    safeWriteJson(STORAGE_KEYS.CAPTAIN_PROFILE, DEFAULT_CAPTAIN_PROFILE);
    return DEFAULT_CAPTAIN_PROFILE;
  }

  return {
    id: typeof stored.id === 'string' ? stored.id : DEFAULT_CAPTAIN_PROFILE.id,
    name:
      typeof stored.name === 'string'
        ? stored.name
        : DEFAULT_CAPTAIN_PROFILE.name,
    initials:
      typeof stored.initials === 'string'
        ? stored.initials
        : DEFAULT_CAPTAIN_PROFILE.initials,
    vehicleModel:
      typeof stored.vehicleModel === 'string'
        ? stored.vehicleModel
        : DEFAULT_CAPTAIN_PROFILE.vehicleModel,
    vehicleNumber:
      typeof stored.vehicleNumber === 'string'
        ? stored.vehicleNumber
        : DEFAULT_CAPTAIN_PROFILE.vehicleNumber,
    rating:
      typeof stored.rating === 'number'
        ? stored.rating
        : DEFAULT_CAPTAIN_PROFILE.rating,
    todayEarnings:
      typeof stored.todayEarnings === 'number'
        ? stored.todayEarnings
        : DEFAULT_CAPTAIN_PROFILE.todayEarnings,
    todayRides:
      typeof stored.todayRides === 'number'
        ? stored.todayRides
        : DEFAULT_CAPTAIN_PROFILE.todayRides,
    totalRides:
      typeof stored.totalRides === 'number'
        ? stored.totalRides
        : DEFAULT_CAPTAIN_PROFILE.totalRides,
    city:
      typeof stored.city === 'string'
        ? stored.city
        : DEFAULT_CAPTAIN_PROFILE.city,
  };
}

export function saveCaptainProfile(profile) {
  safeWriteJson(STORAGE_KEYS.CAPTAIN_PROFILE, profile);
}

export function loadOnlineStatus() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.ONLINE_STATUS);
    if (raw === 'true') return true;
    if (raw === 'false') return false;
    return true;
  } catch {
    return true;
  }
}

export function saveOnlineStatus(isOnline) {
  try {
    window.localStorage.setItem(
      STORAGE_KEYS.ONLINE_STATUS,
      Boolean(isOnline) ? 'true' : 'false'
    );
  } catch {
    // Ignore storage errors
  }
}

export function loadDashboardPrefs() {
  const stored = safeReadJson(STORAGE_KEYS.DASHBOARD_PREFS, null);
  if (!stored) return DEFAULT_DASHBOARD_PREFS;

  const validTabs = ['duty', 'earnings', 'profile'];
  return {
    activeTab: validTabs.includes(stored.activeTab)
      ? stored.activeTab
      : DEFAULT_DASHBOARD_PREFS.activeTab,
    sheetExpanded:
      typeof stored.sheetExpanded === 'boolean'
        ? stored.sheetExpanded
        : DEFAULT_DASHBOARD_PREFS.sheetExpanded,
    autoFollowGps:
      typeof stored.autoFollowGps === 'boolean'
        ? stored.autoFollowGps
        : DEFAULT_DASHBOARD_PREFS.autoFollowGps,
  };
}

export function saveDashboardPrefs(prefs) {
  safeWriteJson(STORAGE_KEYS.DASHBOARD_PREFS, prefs);
}

function validateSavedLocation(stored) {
  if (!stored || typeof stored !== 'object') return null;
  if (!Number.isFinite(stored.lat) || !Number.isFinite(stored.lng)) {
    return null;
  }
  if (typeof stored.address !== 'string' || !stored.address.trim()) {
    return null;
  }
  return {
    lat: stored.lat,
    lng: stored.lng,
    title:
      typeof stored.title === 'string' && stored.title.trim()
        ? stored.title.trim()
        : stored.address.trim(),
    address: stored.address.trim(),
    source: typeof stored.source === 'string' ? stored.source : 'saved',
  };
}

export function loadSelectedLocation(kind) {
  const key =
    kind === 'pickup'
      ? STORAGE_KEYS.PICKUP_LOCATION
      : STORAGE_KEYS.DESTINATION_LOCATION;
  const stored = safeReadJson(key, null);
  return validateSavedLocation(stored);
}

export function saveSelectedLocation(kind, location) {
  const key =
    kind === 'pickup'
      ? STORAGE_KEYS.PICKUP_LOCATION
      : STORAGE_KEYS.DESTINATION_LOCATION;
  try {
    if (!location) {
      window.localStorage.removeItem(key);
      return;
    }
    safeWriteJson(key, location);
  } catch {
    // Ignore storage errors
  }
}

const VALID_RIDE_STATES = [
  'idle',
  'requesting',
  'accepted',
  'heading_to_pickup',
  'reached_pickup',
  'passenger_picked_up',
  'ride_started',
  'heading_to_destination',
  'completed',
];

export function loadActiveRide() {
  const stored = safeReadJson(STORAGE_KEYS.ACTIVE_RIDE, null);
  if (!stored || !VALID_RIDE_STATES.includes(stored.status)) {
    return null;
  }

  const pickup = validateSavedLocation(stored.pickup);
  const destination = validateSavedLocation(stored.destination);
  if (!pickup || !destination) return null;

  return {
    id: typeof stored.id === 'string' ? stored.id : 'DEMO-RIDE-101',
    status: stored.status,
    passengerName:
      typeof stored.passengerName === 'string'
        ? stored.passengerName
        : 'Rohan Sharma',
    passengerRating:
      typeof stored.passengerRating === 'number' ? stored.passengerRating : 4.8,
    toPickupMeters:
      typeof stored.toPickupMeters === 'number' ? stored.toPickupMeters : 0,
    tripDistanceMeters:
      typeof stored.tripDistanceMeters === 'number'
        ? stored.tripDistanceMeters
        : 0,
    estimatedFare:
      typeof stored.estimatedFare === 'number' ? stored.estimatedFare : 35,
    pickup,
    destination,
    acceptedAt:
      typeof stored.acceptedAt === 'number' ? stored.acceptedAt : null,
    startedAt: typeof stored.startedAt === 'number' ? stored.startedAt : null,
    completedAt:
      typeof stored.completedAt === 'number' ? stored.completedAt : null,
    passengerRated:
      typeof stored.passengerRated === 'number' ? stored.passengerRated : 0,
    earningsRecorded: Boolean(stored.earningsRecorded),
  };
}

export function saveActiveRide(ride) {
  try {
    if (!ride) {
      window.localStorage.removeItem(STORAGE_KEYS.ACTIVE_RIDE);
      return;
    }
    safeWriteJson(STORAGE_KEYS.ACTIVE_RIDE, ride);
  } catch {
    // Ignore storage errors
  }
}

export function resetAllDemoStorage() {
  try {
    Object.values(STORAGE_KEYS).forEach((key) => {
      window.localStorage.removeItem(key);
    });
  } catch {
    // Ignore storage errors
  }
}
