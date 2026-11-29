import MapView from './MapView.jsx';
import RideDetails from './RideDetails.jsx';
import { formatDistance, formatDuration } from '../services/routing.js';

export default function RideTracking({
  captain,
  ride,
  isOnline,
  captainPosition,
  hasLiveGps,
  isPreviewMode,
  autoFollowGps,
  routeInfo,
  isRouting,
  sheetExpanded,
  onToggleSheet,
  onAutoFollowChange,
  onAdvanceStatus,
  onCancelRide,
}) {
  const remainingMeters =
    routeInfo?.distanceMeters ?? ride.toPickupMeters ?? 0;
  const remainingSeconds = routeInfo?.durationSeconds ?? null;

  const navStatusLabel = isPreviewMode
    ? `Preview Tracking • ${formatDistance(remainingMeters)} to Pickup`
    : hasLiveGps
      ? `Live GPS Tracking • ${formatDistance(remainingMeters)} to Pickup`
      : 'Waiting for live GPS fix...';

  return (
    <section className="duty-view" aria-label="Live ride tracking">
      <div className="nav-turn-banner" aria-label="Navigation target banner">
        <div className="nav-turn-direction">
          <span className="nav-kicker">NAVIGATE TO PICKUP</span>
          <span className="nav-target-addr">{ride.pickup.address}</span>
        </div>
        <div className="nav-turn-stats">
          <span className="nav-stat-big">
            {formatDistance(remainingMeters)}
          </span>
          <span className="nav-stat-sub">
            {formatDuration(remainingSeconds)}
          </span>
        </div>
      </div>

      <MapView
        captainPosition={captainPosition}
        pickupLocation={ride.pickup}
        destinationLocation={ride.destination}
        routeCoordinates={routeInfo?.coordinates || null}
        routeTarget="pickup"
        hasLiveGps={hasLiveGps}
        isPreviewMode={isPreviewMode}
        isOnline={isOnline}
        autoFollow={autoFollowGps}
        onAutoFollowChange={onAutoFollowChange}
        statusLabel={navStatusLabel}
      />

      <RideDetails
        captain={captain}
        ride={ride}
        routeInfo={routeInfo}
        isRouting={isRouting}
        captainPosition={captainPosition}
        isPreviewMode={isPreviewMode}
        isExpanded={sheetExpanded}
        onToggleExpand={onToggleSheet}
        onAdvanceStatus={onAdvanceStatus}
        onCancelRide={onCancelRide}
      />
    </section>
  );
}
