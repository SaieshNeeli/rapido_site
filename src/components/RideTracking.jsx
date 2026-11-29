import MapView from './MapView.jsx';
import RideDetails, { isDestinationPhase } from './RideDetails.jsx';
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
  onEnablePreviewMode,
  onCancelRide,
}) {
  const toDestination = isDestinationPhase(ride.status);
  const routeTarget = toDestination ? 'destination' : 'pickup';
  const targetLocation = toDestination ? ride.destination : ride.pickup;
  const targetLabel = toDestination ? 'Drop' : 'Pickup';

  const fallbackMeters = toDestination
    ? ride.tripDistanceMeters
    : ride.toPickupMeters;
  const remainingMeters = routeInfo?.distanceMeters ?? fallbackMeters ?? 0;
  const remainingSeconds = routeInfo?.durationSeconds ?? null;

  const navStatusLabel = isPreviewMode
    ? `Manual Map • ${formatDistance(remainingMeters)} to ${targetLabel}`
    : hasLiveGps
      ? `GPS Live • ${formatDistance(remainingMeters)} to ${targetLabel}`
      : 'Acquiring GPS...';

  return (
    <section className="duty-view" aria-label="Live ride tracking">
      <div
        className={`nav-turn-banner ${toDestination ? 'is-destination-leg' : ''}`}
        aria-label="Turn-by-turn navigation header"
      >
        <div className="nav-arrow-box" aria-hidden="true">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          >
            <path d="M12 19V5" />
            <path d="M6 11l6-6 6 6" />
          </svg>
        </div>

        <div className="nav-turn-direction">
          <span className="nav-kicker">
            {toDestination ? 'HEAD TO DROP LOCATION' : 'HEAD TO PICKUP'}
          </span>
          <span className="nav-target-addr">{targetLocation.address}</span>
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
        routeTarget={routeTarget}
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
        onEnablePreviewMode={onEnablePreviewMode}
        onCancelRide={onCancelRide}
      />
    </section>
  );
}
