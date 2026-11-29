import { useCallback, useEffect, useState } from 'react';
import CaptainHeader from './components/CaptainHeader.jsx';
import CaptainDashboard from './components/CaptainDashboard.jsx';
import BottomNavigation from './components/BottomNavigation.jsx';
import { startWatchingLocation } from './services/geolocation.js';
import {
  DEFAULT_CAPTAIN_PROFILE,
  DEFAULT_DASHBOARD_PREFS,
  loadCaptainProfile,
  loadDashboardPrefs,
  loadOnlineStatus,
  resetAllDemoStorage,
  saveCaptainProfile,
  saveDashboardPrefs,
  saveOnlineStatus,
} from './services/storage.js';

const DEFAULT_PREVIEW_COORDS = {
  lat: 12.9756,
  lng: 77.6066,
  accuracy: null,
  timestamp: Date.now(),
};

export default function App() {
  const [captain, setCaptain] = useState(() => loadCaptainProfile());
  const [isOnline, setIsOnline] = useState(() => loadOnlineStatus());
  const [prefs, setPrefs] = useState(() => loadDashboardPrefs());

  const [gpsStatus, setGpsStatus] = useState('searching');
  const [gpsError, setGpsError] = useState(null);
  const [livePosition, setLivePosition] = useState(null);
  const [gpsRetryNonce, setGpsRetryNonce] = useState(0);

  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [previewPosition, setPreviewPosition] = useState(DEFAULT_PREVIEW_COORDS);
  const [isPickingPreviewOnMap, setIsPickingPreviewOnMap] = useState(false);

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
    setIsPickingPreviewOnMap(false);
    setGpsRetryNonce((n) => n + 1);
  };

  const handleEnablePreviewMode = () => {
    setIsPreviewMode(true);
    setIsPickingPreviewOnMap(false);
    setPreviewPosition((prev) => ({
      ...prev,
      timestamp: Date.now(),
    }));
  };

  const handleSelectPresetPreview = (loc) => {
    setIsPreviewMode(true);
    setIsPickingPreviewOnMap(false);
    setPreviewPosition({
      lat: loc.lat,
      lng: loc.lng,
      accuracy: null,
      timestamp: Date.now(),
    });
    handleAutoFollowChange(true);
  };

  const handleMapSelect = (latlng) => {
    if (!isPickingPreviewOnMap) return;
    setPreviewPosition({
      lat: latlng.lat,
      lng: latlng.lng,
      accuracy: null,
      timestamp: Date.now(),
    });
    setIsPickingPreviewOnMap(false);
  };

  const handleResetDemo = () => {
    resetAllDemoStorage();
    setCaptain(DEFAULT_CAPTAIN_PROFILE);
    setIsOnline(true);
    setPrefs(DEFAULT_DASHBOARD_PREFS);
    setIsPreviewMode(false);
    setIsPickingPreviewOnMap(false);
    setGpsRetryNonce((n) => n + 1);
  };

  return (
    <div className="app-shell">
      <div className="demo-banner" role="note">
        EDUCATIONAL UI DEMO &bull; NOT AN OFFICIAL RAPIDO ACCOUNT
      </div>

      <CaptainHeader
        captain={captain}
        isOnline={isOnline}
        onToggleOnline={handleToggleOnline}
        onAvatarClick={() => handleSelectTab('profile')}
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
          isPickingPreviewOnMap={isPickingPreviewOnMap}
          onToggleOnline={handleToggleOnline}
          onToggleSheet={handleToggleSheet}
          onAutoFollowChange={handleAutoFollowChange}
          onRetryGps={handleRetryGps}
          onEnablePreviewMode={handleEnablePreviewMode}
          onSelectPresetPreview={handleSelectPresetPreview}
          onTogglePickPreviewOnMap={() =>
            setIsPickingPreviewOnMap((prev) => !prev)
          }
          onMapSelect={handleMapSelect}
          onResetDemo={handleResetDemo}
        />
      </main>

      <BottomNavigation
        activeTab={prefs.activeTab}
        onSelectTab={handleSelectTab}
      />
    </div>
  );
}
