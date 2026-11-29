import { useState } from 'react';
import MapView from './MapView.jsx';
import LiveLocation from './LiveLocation.jsx';
import LocationSearch from './LocationSearch.jsx';
import { formatDistance } from '../services/routing.js';

export default function CaptainDashboard({
  captain,
  isOnline,
  activeTab,
  sheetExpanded,
  autoFollowGps,
  gpsStatus,
  gpsError,
  livePosition,
  previewPosition,
  isPreviewMode,
  mapPickMode,
  pickupLocation,
  destinationLocation,
  isResolvingAddress,
  activeRide,
  isSimulatingRequest,
  onToggleOnline,
  onToggleSheet,
  onAutoFollowChange,
  onRetryGps,
  onEnablePreviewMode,
  onSelectPresetPreview,
  onSetMapPickMode,
  onMapSelect,
  onSelectLocation,
  onUseCurrentAsPickup,
  onClearLocation,
  onSimulateRideRequest,
  onCancelActiveRide,
  onResetDemo,
}) {
  const [confirmingReset, setConfirmingReset] = useState(false);

  const activeCaptainPosition = isPreviewMode ? previewPosition : livePosition;
  const canSimulateRide =
    isOnline && Boolean(pickupLocation) && Boolean(destinationLocation);

  const mapStatusLabel = (() => {
    if (isPreviewMode && previewPosition) {
      return `Preview Mode: ${previewPosition.lat.toFixed(4)}, ${previewPosition.lng.toFixed(4)}`;
    }
    if (gpsStatus === 'active' && livePosition) {
      const acc =
        livePosition.accuracy != null ? ` (±${livePosition.accuracy}m)` : '';
      return `Live GPS: ${livePosition.lat.toFixed(5)}, ${livePosition.lng.toFixed(5)}${acc}`;
    }
    if (gpsStatus === 'error') {
      return gpsError?.title || 'GPS Unavailable';
    }
    return 'Acquiring live device GPS...';
  })();

  if (activeTab === 'earnings') {
    const goalTarget = 1000;
    const progressPct = Math.min(
      100,
      Math.round((captain.todayEarnings / goalTarget) * 100)
    );

    return (
      <section className="tab-panel" aria-label="Today's demo earnings">
        <div className="panel-card earnings-hero">
          <div className="card-kicker">TODAY&apos;S EARNINGS (DEMO)</div>
          <div className="earnings-amount">
            &#8377;{captain.todayEarnings.toLocaleString('en-IN')}
          </div>
          <div className="earnings-sub">
            {captain.todayRides} demo rides completed today &bull;{' '}
            {captain.totalRides} total rides
          </div>

          <div className="goal-meter" aria-label="Daily demo earnings target">
            <div className="goal-meter-header">
              <span>Daily Demo Goal</span>
              <span>
                &#8377;{captain.todayEarnings} / &#8377;{goalTarget}
              </span>
            </div>
            <div className="goal-track">
              <div
                className="goal-fill"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>

        <div className="panel-card">
          <h2 className="card-heading">Performance Snapshot (Demo)</h2>
          <div className="stats-grid">
            <div className="stat-box">
              <span className="stat-value">
                {captain.rating.toFixed(2)} &#9733;
              </span>
              <span className="stat-label">Captain Rating</span>
            </div>
            <div className="stat-box">
              <span className="stat-value">{captain.totalRides}</span>
              <span className="stat-label">Total Rides</span>
            </div>
            <div className="stat-box">
              <span className="stat-value">
                {isOnline ? 'Active' : 'Paused'}
              </span>
              <span className="stat-label">Duty Status</span>
            </div>
          </div>
        </div>

        <p className="demo-footnote">
          All earnings, ride counts, and ratings are fictional demonstration
          values stored locally in your browser.
        </p>
      </section>
    );
  }

  if (activeTab === 'profile') {
    return (
      <section className="tab-panel" aria-label="Captain profile details">
        <div className="panel-card profile-hero-card">
          <div className="profile-avatar-lg" aria-hidden="true">
            {captain.initials}
          </div>
          <div className="profile-hero-info">
            <div className="profile-name-line">
              <h2>{captain.name}</h2>
              <span className="verified-pill">Demo Profile</span>
            </div>
            <p className="profile-id-line">Captain ID: {captain.id}</p>
            <p className="profile-rating-line">
              &#9733; {captain.rating.toFixed(2)} &bull; {captain.totalRides}{' '}
              Total Rides
            </p>
          </div>
        </div>

        <div className="panel-card">
          <h3 className="card-heading">Vehicle &amp; Account Details (Demo)</h3>
          <dl className="detail-list">
            <div className="detail-row">
              <dt>Vehicle Model</dt>
              <dd>{captain.vehicleModel}</dd>
            </div>
            <div className="detail-row">
              <dt>Registration No.</dt>
              <dd className="mono-value">{captain.vehicleNumber}</dd>
            </div>
            <div className="detail-row">
              <dt>Operating Zone</dt>
              <dd>{captain.city}</dd>
            </div>
            <div className="detail-row">
              <dt>Current Status</dt>
              <dd>
                <span
                  className={`inline-status ${
                    isOnline ? 'status-online' : 'status-offline'
                  }`}
                >
                  {isOnline ? 'Online & Ready' : 'Offline'}
                </span>
              </dd>
            </div>
            <div className="detail-row">
              <dt>Today&apos;s Earnings</dt>
              <dd>&#8377;{captain.todayEarnings} (Demo)</dd>
            </div>
          </dl>
        </div>

        <div className="panel-card disclaimer-card">
          <h3 className="card-heading">UI Demonstration Notice</h3>
          <p className="disclaimer-copy">
            SwiftBike Captain is a personal educational UI demonstration. This is
            not an official Rapido account, and no live rides or payments occur.
          </p>

          {!confirmingReset ? (
            <button
              type="button"
              className="btn-secondary-full"
              onClick={() => setConfirmingReset(true)}
            >
              Reset Local Demo State
            </button>
          ) : (
            <div className="reset-confirm-box">
              <p>Reset saved status and preferences to defaults?</p>
              <div className="reset-confirm-actions">
                <button
                  type="button"
                  className="btn-danger"
                  onClick={() => {
                    onResetDemo();
                    setConfirmingReset(false);
                  }}
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => setConfirmingReset(false)}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="duty-view" aria-label="Captain duty dashboard">
      <MapView
        captainPosition={activeCaptainPosition}
        pickupLocation={pickupLocation}
        destinationLocation={destinationLocation}
        hasLiveGps={!isPreviewMode && gpsStatus === 'active'}
        isPreviewMode={isPreviewMode}
        isOnline={isOnline}
        autoFollow={autoFollowGps}
        onAutoFollowChange={onAutoFollowChange}
        statusLabel={mapStatusLabel}
        mapPickMode={mapPickMode}
        onMapSelect={onMapSelect}
      />

      <div className={`dashboard-sheet ${sheetExpanded ? 'is-expanded' : ''}`}>
        <button
          type="button"
          className="sheet-handle-btn"
          onClick={onToggleSheet}
          aria-expanded={sheetExpanded}
          aria-label={
            sheetExpanded ? 'Collapse dashboard sheet' : 'Expand dashboard sheet'
          }
        >
          <span className="sheet-handle-bar" aria-hidden="true" />
        </button>

        {activeRide ? (
          <div className="accepted-ride-banner">
            <div className="accepted-banner-top">
              <span className="accepted-pill">RIDE ACCEPTED (DEMO)</span>
              <span className="accepted-fare">&#8377;{activeRide.estimatedFare}</span>
            </div>
            <div className="accepted-passenger">
              Passenger: <strong>{activeRide.passengerName}</strong> &bull; Trip{' '}
              {formatDistance(activeRide.tripDistanceMeters)}
            </div>
            <p className="accepted-stage-note">
              Full Captain-to-pickup live navigation &amp; route polyline unlock
              in Stage 7.
            </p>
            <button
              type="button"
              className="btn-secondary-full"
              onClick={onCancelActiveRide}
            >
              End Demo Ride &amp; Return to Duty
            </button>
          </div>
        ) : (
          <>
            <div className="sheet-status-row">
              <div>
                <div className="sheet-duty-title">
                  {isOnline ? 'You are Online' : 'You are Offline'}
                </div>
                <div className="sheet-duty-subtitle">
                  {isOnline
                    ? 'Set pickup & destination to simulate a ride request'
                    : 'Go online to receive simulated ride requests'}
                </div>
              </div>
              <button
                type="button"
                className={`quick-duty-btn ${isOnline ? 'go-offline' : 'go-online'}`}
                onClick={onToggleOnline}
              >
                {isOnline ? 'Go Offline' : 'Go Online'}
              </button>
            </div>

            <LocationSearch
              pickup={pickupLocation}
              destination={destinationLocation}
              activeCaptainPosition={activeCaptainPosition}
              isPreviewMode={isPreviewMode}
              mapPickMode={mapPickMode}
              isResolvingAddress={isResolvingAddress}
              onSelectLocation={onSelectLocation}
              onUseCurrentAsPickup={onUseCurrentAsPickup}
              onStartMapPick={onSetMapPickMode}
              onClearLocation={onClearLocation}
            />

            <button
              type="button"
              className="simulate-ride-btn"
              disabled={!canSimulateRide || isSimulatingRequest}
              onClick={onSimulateRideRequest}
            >
              {!isOnline
                ? 'Go Online to Simulate Ride'
                : !pickupLocation || !destinationLocation
                  ? 'Select Pickup & Destination First'
                  : isSimulatingRequest
                    ? 'Calculating Route & Fare...'
                    : 'Simulate Incoming Ride'}
            </button>
          </>
        )}

        {sheetExpanded && (
          <>
            <div className="metrics-strip">
              <div className="metric-item">
                <span className="metric-label">Today (Demo)</span>
                <span className="metric-value">
                  &#8377;{captain.todayEarnings}
                </span>
              </div>
              <div className="metric-divider" aria-hidden="true" />
              <div className="metric-item">
                <span className="metric-label">Total Rides</span>
                <span className="metric-value">{captain.totalRides}</span>
              </div>
              <div className="metric-divider" aria-hidden="true" />
              <div className="metric-item">
                <span className="metric-label">Rating</span>
                <span className="metric-value">
                  {captain.rating.toFixed(2)} &#9733;
                </span>
              </div>
            </div>

            <LiveLocation
              gpsStatus={gpsStatus}
              gpsError={gpsError}
              livePosition={livePosition}
              previewPosition={previewPosition}
              isPreviewMode={isPreviewMode}
              isPickingPreviewOnMap={mapPickMode === 'preview'}
              autoFollowGps={autoFollowGps}
              onToggleAutoFollow={() => onAutoFollowChange(!autoFollowGps)}
              onRetryGps={onRetryGps}
              onEnablePreviewMode={onEnablePreviewMode}
              onSelectPresetPreview={onSelectPresetPreview}
              onTogglePickPreviewOnMap={() =>
                onSetMapPickMode(mapPickMode === 'preview' ? null : 'preview')
              }
            />
          </>
        )}

        {!sheetExpanded && (
          <div className="compact-gps-strip">
            <span className="compact-gps-text">
              {isPreviewMode
                ? 'Preview Mode'
                : gpsStatus === 'active'
                  ? `GPS ±${livePosition?.accuracy ?? '--'}m`
                  : gpsError?.title || 'Searching GPS...'}
            </span>
            <button
              type="button"
              className="text-action-btn"
              onClick={onToggleSheet}
            >
              GPS &amp; Metrics &uarr;
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
