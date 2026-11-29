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
          onToggleOnline={handleToggleOnline}
          onToggleSheet={handleToggleSheet}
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
