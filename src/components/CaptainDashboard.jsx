import { useState } from 'react';
import MapView from './MapView.jsx';
import LiveLocation from './LiveLocation.jsx';
import LocationSearch from './LocationSearch.jsx';
import RideTracking from './RideTracking.jsx';
import RideSummary from './RideSummary.jsx';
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
  rideHistory = [],
  routeInfo,
  isRouting,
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
  onAdvanceRideStatus,
  onRatePassenger,
  onCompleteSummaryDone,
  onCancelActiveRide,
  onResetDemo,
}) {
  const [confirmingReset, setConfirmingReset] = useState(false);

  const activeCaptainPosition = isPreviewMode ? previewPosition : livePosition;
  const canSimulateRide =
    isOnline && Boolean(pickupLocation) && Boolean(destinationLocation);

  const mapStatusLabel = (() => {
    if (isPreviewMode && previewPosition) {
      return `Manual Pin: ${previewPosition.lat.toFixed(4)}, ${previewPosition.lng.toFixed(4)}`;
    }
    if (gpsStatus === 'active' && livePosition) {
      const acc =
        livePosition.accuracy != null ? ` (±${livePosition.accuracy}m)` : '';
      return `GPS Live: ${livePosition.lat.toFixed(5)}, ${livePosition.lng.toFixed(5)}${acc}`;
    }
    if (gpsStatus === 'error') {
      return gpsError?.title || 'GPS Unavailable';
    }
    return 'Locating your GPS...';
  })();

  if (activeTab === 'earnings') {
    const goalTarget = 1000;
    const progressPct = Math.min(
      100,
      Math.round((captain.todayEarnings / goalTarget) * 100)
    );

    return (
      <section className="tab-panel" aria-label="Today's earnings">
        <div className="panel-card earnings-hero">
          <div className="card-kicker">TODAY&apos;S EARNINGS</div>
          <div className="earnings-amount">
            &#8377;{captain.todayEarnings.toLocaleString('en-IN')}
          </div>
          <div className="earnings-sub">
            {captain.todayRides} rides completed today &bull;{' '}
            {captain.totalRides} lifetime rides
          </div>

          <div className="goal-meter" aria-label="Daily earnings incentive">
            <div className="goal-meter-header">
              <span>Daily Incentive Goal</span>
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
          <h2 className="card-heading">Captain Performance</h2>
          <div className="stats-grid">
            <div className="stat-box">
              <span className="stat-value">
                {captain.rating.toFixed(2)} &#9733;
              </span>
              <span className="stat-label">Rating</span>
            </div>
            <div className="stat-box">
              <span className="stat-value">{captain.totalRides}</span>
              <span className="stat-label">Total Rides</span>
            </div>
            <div className="stat-box">
              <span className="stat-value">
                {isOnline ? 'Online' : 'Offline'}
              </span>
              <span className="stat-label">Status</span>
            </div>
          </div>
        </div>

        <div className="panel-card">
          <h2 className="card-heading">Recent Completed Rides</h2>
          {rideHistory.length === 0 ? (
            <p className="empty-history-text">
              Completed rides will appear here and persist across refreshes.
            </p>
          ) : (
            <div className="history-list">
              {rideHistory.map((item) => (
                <div key={item.id} className="history-item">
                  <div className="history-item-top">
                    <span className="history-passenger">
                      {item.passengerName}
                    </span>
                    <span className="history-fare">
                      +&#8377;{item.fare}
                    </span>
                  </div>
                  <div className="history-route">
                    {item.pickupAddress} &rarr; {item.destinationAddress}
                  </div>
                  <div className="history-meta">
                    <span>{formatDistance(item.distanceMeters)}</span>
                    <span>
                      {item.completedAt
                        ? new Date(item.completedAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : ''}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    );
  }

  if (activeTab === 'profile') {
    return (
      <section className="tab-panel" aria-label="Captain profile">
        <div className="panel-card profile-hero-card">
          <div className="profile-avatar-lg" aria-hidden="true">
            {captain.initials}
          </div>
          <div className="profile-hero-info">
            <div className="profile-name-line">
              <h2>{captain.name}</h2>
              <span className="verified-pill">Verified Captain</span>
            </div>
            <p className="profile-id-line">Captain ID: {captain.id}</p>
            <p className="profile-rating-line">
              &#9733; {captain.rating.toFixed(2)} &bull; {captain.totalRides}{' '}
              Rides
            </p>
          </div>
        </div>

        <div className="panel-card">
          <h3 className="card-heading">Vehicle &amp; Account</h3>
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
              <dt>Operating City</dt>
              <dd>{captain.city}</dd>
            </div>
            <div className="detail-row">
              <dt>Duty Status</dt>
              <dd>
                <span
                  className={`inline-status ${
                    isOnline ? 'status-online' : 'status-offline'
                  }`}
                >
                  {isOnline ? 'On Duty' : 'Offline'}
                </span>
              </dd>
            </div>
            <div className="detail-row">
              <dt>Today&apos;s Earnings</dt>
              <dd>&#8377;{captain.todayEarnings}</dd>
            </div>
          </dl>
        </div>

        <div className="panel-card disclaimer-card">
          <h3 className="card-heading">About This Application</h3>
          <p className="disclaimer-copy">
            SwiftBike Captain is a personal educational UI demonstration project
            with fictional account details. It is not an official Rapido account
            and does not process real rides or payments.
          </p>

          {!confirmingReset ? (
            <button
              type="button"
              className="btn-secondary-full"
              onClick={() => setConfirmingReset(true)}
            >
              Reset Local App Data
            </button>
          ) : (
            <div className="reset-confirm-box">
              <p>Reset earnings, status, and saved stops to defaults?</p>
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

  if (activeRide?.status === 'completed') {
    return (
      <RideSummary
        ride={activeRide}
        captain={captain}
        onRatePassenger={onRatePassenger}
        onDone={onCompleteSummaryDone}
      />
    );
  }

  if (activeRide) {
    return (
      <RideTracking
        captain={captain}
        ride={activeRide}
        isOnline={isOnline}
        captainPosition={activeCaptainPosition}
        hasLiveGps={!isPreviewMode && gpsStatus === 'active'}
        isPreviewMode={isPreviewMode}
        autoFollowGps={autoFollowGps}
        routeInfo={routeInfo}
        isRouting={isRouting}
        sheetExpanded={sheetExpanded}
        onToggleSheet={onToggleSheet}
        onAutoFollowChange={onAutoFollowChange}
        onAdvanceStatus={onAdvanceRideStatus}
        onEnablePreviewMode={onEnablePreviewMode}
        onCancelRide={onCancelActiveRide}
      />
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

        <div className="sheet-status-row">
          <div>
            <div className="sheet-duty-title">
              {isOnline ? 'Looking for Rides' : 'You are Offline'}
            </div>
            <div className="sheet-duty-subtitle">
              {isOnline
                ? 'High demand nearby • Ready for orders'
                : 'Go on duty to start receiving ride orders'}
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
            ? 'Go On Duty to Receive Orders'
            : !pickupLocation || !destinationLocation
              ? 'Select Pickup & Drop Location'
              : isSimulatingRequest
                ? 'Finding Ride...'
                : 'Receive Ride Request'}
        </button>

        {sheetExpanded && (
          <>
            <div className="metrics-strip">
              <div className="metric-item">
                <span className="metric-label">Today</span>
                <span className="metric-value">
                  &#8377;{captain.todayEarnings}
                </span>
              </div>
              <div className="metric-divider" aria-hidden="true" />
              <div className="metric-item">
                <span className="metric-label">Rides</span>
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
                ? 'Manual Pin'
                : gpsStatus === 'active'
                  ? `GPS ±${livePosition?.accuracy ?? '--'}m`
                  : gpsError?.title || 'Locating GPS...'}
            </span>
            <button
              type="button"
              className="text-action-btn"
              onClick={onToggleSheet}
            >
              Stats &amp; GPS &uarr;
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
