import { useEffect, useState } from 'react';
import CaptainHeader from './components/CaptainHeader.jsx';
import CaptainDashboard from './components/CaptainDashboard.jsx';
import BottomNavigation from './components/BottomNavigation.jsx';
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

// Default map center for Stage 3 preview before live device GPS attaches in Stage 4
const DEFAULT_PREVIEW_CENTER = {
  lat: 12.9716,
  lng: 77.5946,
};

export default function App() {
  const [captain, setCaptain] = useState(() => loadCaptainProfile());
  const [isOnline, setIsOnline] = useState(() => loadOnlineStatus());
  const [prefs, setPrefs] = useState(() => loadDashboardPrefs());

  useEffect(() => {
    saveCaptainProfile(captain);
  }, [captain]);

  useEffect(() => {
    saveOnlineStatus(isOnline);
  }, [isOnline]);

  useEffect(() => {
    saveDashboardPrefs(prefs);
  }, [prefs]);

  const handleToggleOnline = () => {
    setIsOnline((prev) => !prev);
  };

  const handleSelectTab = (tabId) => {
    setPrefs((prev) => ({ ...prev, activeTab: tabId }));
  };

  const handleToggleSheet = () => {
    setPrefs((prev) => ({ ...prev, sheetExpanded: !prev.sheetExpanded }));
  };

  const handleAutoFollowChange = (nextFollow) => {
    setPrefs((prev) => ({ ...prev, autoFollowGps: nextFollow }));
  };

  const handleResetDemo = () => {
    resetAllDemoStorage();
    setCaptain(DEFAULT_CAPTAIN_PROFILE);
    setIsOnline(true);
    setPrefs(DEFAULT_DASHBOARD_PREFS);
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
          mapPosition={DEFAULT_PREVIEW_CENTER}
          onToggleOnline={handleToggleOnline}
          onToggleSheet={handleToggleSheet}
          onAutoFollowChange={handleAutoFollowChange}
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
