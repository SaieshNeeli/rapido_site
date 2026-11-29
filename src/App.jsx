import { useCallback, useEffect, useRef, useState } from 'react';
import CaptainHeader from './components/CaptainHeader.jsx';
import CaptainDashboard from './components/CaptainDashboard.jsx';
import BottomNavigation from './components/BottomNavigation.jsx';
import RideRequest from './components/RideRequest.jsx';
import { startWatchingLocation } from './services/geolocation.js';
import { reverseGeocode } from './services/geocoding.js';
import {
  estimateDemoFare,
  fetchRoadRoute,
  haversineDistanceKm,
} from './services/routing.js';
import {
  DEFAULT_CAPTAIN_PROFILE,
  DEFAULT_DASHBOARD_PREFS,
  loadActiveRide,
  loadCaptainProfile,
  loadDashboardPrefs,
  loadOnlineStatus,
  loadPreviewState,
  loadRideHistory,
  loadSelectedLocation,
  resetAllDemoStorage,
  saveActiveRide,
  saveCaptainProfile,
  saveDashboardPrefs,
  saveOnlineStatus,
  savePreviewState,
  saveRideHistory,
  saveSelectedLocation,
} from './services/storage.js';

const DEFAULT_PREVIEW_COORDS = {
  lat: 12.9756,
  lng: 77.6066,
  accuracy: null,
  timestamp: Date.now(),
};

const FICTIONAL_PASSENGERS = [
  { name: 'Rohan Sharma', rating: 4.9 },
  { name: 'Ananya Iyer', rating: 4.8 },
  { name: 'Karthik Nair', rating: 4.7 },
  { name: 'Meera Joshi', rating: 4.9 },
];

export default function App() {
  const [captain, setCaptain] = useState(() => loadCaptainProfile());
  const [isOnline, setIsOnline] = useState(() => loadOnlineStatus());
  const [prefs, setPrefs] = useState(() => loadDashboardPrefs());

  const [gpsStatus, setGpsStatus] = useState('searching');
  const [gpsError, setGpsError] = useState(null);
  const [livePosition, setLivePosition] = useState(null);
  const [gpsRetryNonce, setGpsRetryNonce] = useState(0);

  const [initialPreview] = useState(() =>
    loadPreviewState(DEFAULT_PREVIEW_COORDS)
  );
  const [isPreviewMode, setIsPreviewMode] = useState(
    initialPreview.isPreviewMode
  );
  const [previewPosition, setPreviewPosition] = useState(
    initialPreview.previewPosition
  );
  const [mapPickMode, setMapPickMode] = useState(null);

  const [pickupLocation, setPickupLocation] = useState(() =>
    loadSelectedLocation('pickup')
  );
  const [destinationLocation, setDestinationLocation] = useState(() =>
    loadSelectedLocation('destination')
  );
  const [isResolvingAddress, setIsResolvingAddress] = useState(null);

  const [pendingRequest, setPendingRequest] = useState(null);
  const [isSimulatingRequest, setIsSimulatingRequest] = useState(false);
  const [passengerIndex, setPassengerIndex] = useState(0);
  const [activeRide, setActiveRide] = useState(() => loadActiveRide());
  const [rideHistory, setRideHistory] = useState(() => loadRideHistory());

  const [routeInfo, setRouteInfo] = useState(null);
  const [isRouting, setIsRouting] = useState(false);
  const lastRoutedRef = useRef({
    rideId: null,
    status: null,
    lat: null,
    lng: null,
    at: 0,
  });

  useEffect(() => {
    saveCaptainProfile(captain);
  }, [captain]);

  useEffect(() => {
    saveOnlineStatus(isOnline);
  }, [isOnline]);

  useEffect(() => {
    saveDashboardPrefs(prefs);
  }, [prefs]);

  useEffect(() => {
    saveSelectedLocation('pickup', pickupLocation);
  }, [pickupLocation]);

  useEffect(() => {
    saveSelectedLocation('destination', destinationLocation);
  }, [destinationLocation]);

  useEffect(() => {
    saveActiveRide(activeRide);
  }, [activeRide]);

  useEffect(() => {
    saveRideHistory(rideHistory);
  }, [rideHistory]);

  useEffect(() => {
    savePreviewState(isPreviewMode, previewPosition);
  }, [isPreviewMode, previewPosition]);

  useEffect(() => {
    if (isPreviewMode) return undefined;

    setGpsStatus('searching');
    setGpsError(null);

    const stopWatch = startWatchingLocation({
      onPosition: (position) => {
        setLivePosition(position);
        setGpsStatus('active');
        setGpsError(null);
      },
      onError: (err) => {
        setGpsStatus('error');
        setGpsError(err);
      },
    });

    return () => {
      stopWatch();
    };
  }, [isPreviewMode, gpsRetryNonce]);

  const activeCaptainPosition = isPreviewMode ? previewPosition : livePosition;

  // Recalculate live road route from Captain's GPS position to current target
  useEffect(() => {
    if (
      !activeRide ||
      !activeCaptainPosition ||
      activeRide.status === 'completed'
    ) {
      setRouteInfo(null);
      lastRoutedRef.current = {
        rideId: null,
        status: null,
        lat: null,
        lng: null,
        at: 0,
      };
      return undefined;
    }

    const toDestination =
      activeRide.status === 'ride_started' ||
      activeRide.status === 'heading_to_destination';
    const target = toDestination ? activeRide.destination : activeRide.pickup;
    const prev = lastRoutedRef.current;
    const isNewRideOrStage =
      prev.rideId !== activeRide.id || prev.status !== activeRide.status;

    if (!isNewRideOrStage && prev.lat != null && prev.lng != null) {
      const movedMeters =
        haversineDistanceKm(
          { lat: prev.lat, lng: prev.lng },
          activeCaptainPosition
        ) * 1000;
      const elapsedMs = Date.now() - prev.at;
      if (movedMeters < 15 && elapsedMs < 8000) {
        return undefined;
      }
    }

    const controller = new AbortController();
    setIsRouting(true);

    fetchRoadRoute(activeCaptainPosition, target, {
      signal: controller.signal,
    })
      .then((result) => {
        if (result) {
          setRouteInfo(result);
          lastRoutedRef.current = {
            rideId: activeRide.id,
            status: activeRide.status,
            lat: activeCaptainPosition.lat,
            lng: activeCaptainPosition.lng,
            at: Date.now(),
          };
        }
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setIsRouting(false);
        }
      })
      .finally(() => {
        setIsRouting(false);
      });

    return () => {
      controller.abort();
    };
  }, [activeRide, activeCaptainPosition]);

  const handleToggleOnline = () => {
    setIsOnline((prev) => !prev);
  };

  const handleSelectTab = (tabId) => {
    setPrefs((prev) => ({ ...prev, activeTab: tabId }));
  };

  const handleToggleSheet = () => {
    setPrefs((prev) => ({ ...prev, sheetExpanded: !prev.sheetExpanded }));
  };

  const handleAutoFollowChange = useCallback((nextFollow) => {
    setPrefs((prev) => ({ ...prev, autoFollowGps: nextFollow }));
  }, []);

  const handleRetryGps = () => {
    setIsPreviewMode(false);
    setMapPickMode(null);
    setGpsRetryNonce((n) => n + 1);
  };

  const handleEnablePreviewMode = () => {
    setIsPreviewMode(true);
    setMapPickMode(null);
    setPreviewPosition((prev) => ({
      ...prev,
      timestamp: Date.now(),
    }));
  };

  const handleSelectPresetPreview = (loc) => {
    setIsPreviewMode(true);
    setMapPickMode(null);
    setPreviewPosition({
      lat: loc.lat,
      lng: loc.lng,
      accuracy: null,
      timestamp: Date.now(),
    });
    handleAutoFollowChange(true);
  };

  const handleSelectLocation = (kind, location) => {
    if (kind === 'pickup') {
      setPickupLocation(location);
    } else if (kind === 'destination') {
      setDestinationLocation(location);
    }
    setMapPickMode(null);
  };

  const handleClearLocation = (kind) => {
    if (kind === 'pickup') setPickupLocation(null);
    if (kind === 'destination') setDestinationLocation(null);
  };

  const resolveAndSetLocation = async (kind, lat, lng, source) => {
    setIsResolvingAddress(kind);
    const address = await reverseGeocode(lat, lng);
    const resolved = {
      lat,
      lng,
      title: address,
      address,
      source,
    };
    if (kind === 'pickup') {
      setPickupLocation(resolved);
    } else {
      setDestinationLocation(resolved);
    }
    setIsResolvingAddress(null);
  };

  const handleUseCurrentAsPickup = () => {
    if (!activeCaptainPosition) return;
    setMapPickMode(null);
    resolveAndSetLocation(
      'pickup',
      activeCaptainPosition.lat,
      activeCaptainPosition.lng,
      isPreviewMode ? 'preview' : 'gps'
    );
  };

  const handleMapSelect = async (latlng) => {
    if (!mapPickMode) return;
    const mode = mapPickMode;
    setMapPickMode(null);

    if (mode === 'preview') {
      setPreviewPosition({
        lat: latlng.lat,
        lng: latlng.lng,
        accuracy: null,
        timestamp: Date.now(),
      });
      return;
    }

    if (mode === 'pickup' || mode === 'destination') {
      await resolveAndSetLocation(mode, latlng.lat, latlng.lng, 'map');
    }
  };

  const handleSimulateRideRequest = async () => {
    if (!isOnline || !pickupLocation || !destinationLocation) return;

    setIsSimulatingRequest(true);
    const passenger =
      FICTIONAL_PASSENGERS[passengerIndex % FICTIONAL_PASSENGERS.length];
    setPassengerIndex((idx) => idx + 1);

    const captainOrigin = activeCaptainPosition || pickupLocation;

    const [toPickupRoute, tripRoute] = await Promise.all([
      fetchRoadRoute(captainOrigin, pickupLocation),
      fetchRoadRoute(pickupLocation, destinationLocation),
    ]);

    const toPickupMeters =
      toPickupRoute?.distanceMeters ??
      haversineDistanceKm(captainOrigin, pickupLocation) * 1000;
    const tripDistanceMeters =
      tripRoute?.distanceMeters ??
      haversineDistanceKm(pickupLocation, destinationLocation) * 1000;

    setPendingRequest({
      id: `RPD-${Date.now().toString().slice(-5)}`,
      passengerName: passenger.name,
      passengerRating: passenger.rating,
      pickup: pickupLocation,
      destination: destinationLocation,
      toPickupMeters,
      tripDistanceMeters,
      estimatedFare: estimateDemoFare(tripDistanceMeters),
    });
    setIsSimulatingRequest(false);
  };

  const handleAcceptRide = () => {
    if (!pendingRequest) return;
    const accepted = {
      ...pendingRequest,
      status: 'accepted',
      acceptedAt: Date.now(),
      startedAt: null,
      completedAt: null,
      passengerRated: 0,
      earningsRecorded: false,
    };
    saveActiveRide(accepted);
    setActiveRide(accepted);
    setPendingRequest(null);
  };

  const handleRejectRide = () => {
    setPendingRequest(null);
  };

  const handleAdvanceRideStatus = (nextStatus) => {
    if (!activeRide) return;

    const completedAt =
      nextStatus === 'completed' ? Date.now() : activeRide.completedAt;

    if (nextStatus === 'completed' && !activeRide.earningsRecorded) {
      const updatedCaptain = {
        ...captain,
        todayEarnings: captain.todayEarnings + activeRide.estimatedFare,
        todayRides: captain.todayRides + 1,
        totalRides: captain.totalRides + 1,
      };
      // Persist immediately before state flush so even an instant refresh keeps totals
      saveCaptainProfile(updatedCaptain);
      setCaptain(updatedCaptain);

      const historyEntry = {
        id: activeRide.id,
        passengerName: activeRide.passengerName,
        fare: activeRide.estimatedFare,
        distanceMeters: activeRide.tripDistanceMeters,
        pickupAddress: activeRide.pickup.address,
        destinationAddress: activeRide.destination.address,
        completedAt,
        rating: activeRide.passengerRated || 0,
      };
      const updatedHistory = [
        historyEntry,
        ...rideHistory.filter((item) => item.id !== activeRide.id),
      ].slice(0, 30);
      saveRideHistory(updatedHistory);
      setRideHistory(updatedHistory);
    }

    const updatedRide = {
      ...activeRide,
      status: nextStatus,
      startedAt:
        nextStatus === 'ride_started' && !activeRide.startedAt
          ? Date.now()
          : activeRide.startedAt,
      completedAt,
      earningsRecorded:
        nextStatus === 'completed' ? true : activeRide.earningsRecorded,
    };

    saveActiveRide(updatedRide);
    setActiveRide(updatedRide);
  };

  const handleRatePassenger = (stars) => {
    if (!activeRide) return;
    const updatedRide = { ...activeRide, passengerRated: stars };
    saveActiveRide(updatedRide);
    setActiveRide(updatedRide);

    const updatedHistory = rideHistory.map((item) =>
      item.id === activeRide.id ? { ...item, rating: stars } : item
    );
    saveRideHistory(updatedHistory);
    setRideHistory(updatedHistory);
  };

  const handleCompleteSummaryDone = () => {
    saveActiveRide(null);
    setActiveRide(null);
    setRouteInfo(null);
  };

  const handleCancelActiveRide = () => {
    saveActiveRide(null);
    setActiveRide(null);
    setRouteInfo(null);
  };

  const handleResetDemo = () => {
    resetAllDemoStorage();
    setCaptain(DEFAULT_CAPTAIN_PROFILE);
    setIsOnline(true);
    setPrefs(DEFAULT_DASHBOARD_PREFS);
    setIsPreviewMode(false);
    setPreviewPosition(DEFAULT_PREVIEW_COORDS);
    setMapPickMode(null);
    setPickupLocation(null);
    setDestinationLocation(null);
    setPendingRequest(null);
    setActiveRide(null);
    setRideHistory([]);
    setRouteInfo(null);
    setGpsRetryNonce((n) => n + 1);
  };

  return (
    <div className="app-shell">
      <CaptainHeader
        captain={captain}
        isOnline={isOnline}
        onToggleOnline={handleToggleOnline}
        onAvatarClick={() => handleSelectTab('profile')}
        onEarningsClick={() => handleSelectTab('earnings')}
      />

      <main className="app-main">
        <CaptainDashboard
          captain={captain}
          isOnline={isOnline}
          activeTab={prefs.activeTab}
          sheetExpanded={prefs.sheetExpanded}
          autoFollowGps={prefs.autoFollowGps}
          gpsStatus={gpsStatus}
          gpsError={gpsError}
          livePosition={livePosition}
          previewPosition={previewPosition}
          isPreviewMode={isPreviewMode}
          mapPickMode={mapPickMode}
          pickupLocation={pickupLocation}
          destinationLocation={destinationLocation}
          isResolvingAddress={isResolvingAddress}
          activeRide={activeRide}
          rideHistory={rideHistory}
          routeInfo={routeInfo}
          isRouting={isRouting}
          isSimulatingRequest={isSimulatingRequest}
          onToggleOnline={handleToggleOnline}
          onToggleSheet={handleToggleSheet}
          onAutoFollowChange={handleAutoFollowChange}
          onRetryGps={handleRetryGps}
          onEnablePreviewMode={handleEnablePreviewMode}
          onSelectPresetPreview={handleSelectPresetPreview}
          onSetMapPickMode={setMapPickMode}
          onMapSelect={handleMapSelect}
          onSelectLocation={handleSelectLocation}
          onUseCurrentAsPickup={handleUseCurrentAsPickup}
          onClearLocation={handleClearLocation}
          onSimulateRideRequest={handleSimulateRideRequest}
          onAdvanceRideStatus={handleAdvanceRideStatus}
          onRatePassenger={handleRatePassenger}
          onCompleteSummaryDone={handleCompleteSummaryDone}
          onCancelActiveRide={handleCancelActiveRide}
          onResetDemo={handleResetDemo}
        />
      </main>

      <RideRequest
        request={pendingRequest}
        isCalculating={isSimulatingRequest}
        onAccept={handleAcceptRide}
        onReject={handleRejectRide}
      />

      <BottomNavigation
        activeTab={prefs.activeTab}
        onSelectTab={handleSelectTab}
      />
    </div>
  );
}
