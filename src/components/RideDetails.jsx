import { formatDistance, formatDuration } from '../services/routing.js';

const STATUS_META = {
  accepted: {
    badge: 'RIDE ACCEPTED',
    title: 'Ride Accepted (Demo)',
    subtitle: 'Tap below when you begin moving toward the passenger pickup.',
    nextStatus: 'heading_to_pickup',
    nextLabel: 'Start Heading to Pickup',
  },
  heading_to_pickup: {
    badge: 'HEADING TO PICKUP',
    title: 'Navigating to Pickup',
    subtitle: 'Route updates automatically as your device GPS moves.',
    nextStatus: 'reached_pickup',
    nextLabel: 'Mark Reached Pickup (Demo)',
  },
  reached_pickup: {
    badge: 'AT PICKUP',
    title: 'Reached Pickup Point (Demo)',
    subtitle: 'Manual demonstration state — passenger pickup & trip navigation unlock in Stage 8.',
    nextStatus: null,
    nextLabel: null,
  },
};

export default function RideDetails({
  captain,
  ride,
  routeInfo,
  isRouting,
  captainPosition,
  isPreviewMode,
  isExpanded,
  onToggleExpand,
  onAdvanceStatus,
  onCancelRide,
}) {
  const meta = STATUS_META[ride.status] || STATUS_META.accepted;

  const remainingMeters =
    routeInfo?.distanceMeters ?? ride.toPickupMeters ?? 0;
  const remainingSeconds = routeInfo?.durationSeconds ?? null;

  return (
    <div
      className={`ride-details-sheet ${isExpanded ? 'is-expanded' : ''}`}
      aria-label="Active ride tracking details"
    >
      <button
        type="button"
        className="sheet-handle-btn"
        onClick={onToggleExpand}
        aria-expanded={isExpanded}
        aria-label={isExpanded ? 'Collapse ride details' : 'Expand ride details'}
      >
        <span className="sheet-handle-bar" aria-hidden="true" />
      </button>

      <div className="ride-status-header">
        <div className="ride-status-titles">
          <span className="tracking-status-badge">{meta.badge}</span>
          <h2 className="tracking-status-title">{meta.title}</h2>
        </div>
        <div className="tracking-eta-pill">
          <span className="eta-time">
            {isRouting && !routeInfo
              ? '...'
              : formatDuration(remainingSeconds)}
          </span>
          <span className="eta-dist">{formatDistance(remainingMeters)}</span>
        </div>
      </div>

      <p className="tracking-status-sub">{meta.subtitle}</p>

      <div className="tracking-stops-box">
        <div className="tracking-stop-line">
          <span className="point-dot dot-pickup" aria-hidden="true" />
          <div className="tracking-stop-copy">
            <span className="point-label">PICKUP (ACTIVE TARGET)</span>
            <span className="tracking-address">{ride.pickup.address}</span>
          </div>
        </div>
        <div className="tracking-stop-line">
          <span className="point-dot dot-dest" aria-hidden="true" />
          <div className="tracking-stop-copy">
            <span className="point-label">DESTINATION</span>
            <span className="tracking-address">{ride.destination.address}</span>
          </div>
        </div>
      </div>

      {isExpanded && (
        <div className="tracking-extra-meta">
          <div className="tracking-meta-row">
            <span>Captain</span>
            <strong>
              {captain.name} ({captain.id})
            </strong>
          </div>
          <div className="tracking-meta-row">
            <span>Passenger (Demo)</span>
            <strong>
              {ride.passengerName} &bull; &#8377;{ride.estimatedFare}
            </strong>
          </div>
          <div className="tracking-meta-row">
            <span>{isPreviewMode ? 'Preview Position' : 'Live GPS'}</span>
            <strong className="mono-value">
              {captainPosition
                ? `${captainPosition.lat.toFixed(5)}, ${captainPosition.lng.toFixed(5)}`
                : 'Awaiting GPS'}
            </strong>
          </div>
          {routeInfo?.isFallback && (
            <div className="route-fallback-note">
              Using straight-line distance estimate (OSRM road service unreachable).
            </div>
          )}
        </div>
      )}

      <div className="tracking-actions-row">
        {meta.nextStatus && (
          <button
            type="button"
            className="btn-advance-ride"
            onClick={() => onAdvanceStatus(meta.nextStatus)}
          >
            {meta.nextLabel}
          </button>
        )}

        <button
          type="button"
          className="btn-cancel-ride"
          onClick={onCancelRide}
        >
          {meta.nextStatus ? 'Cancel' : 'End Demo Ride'}
        </button>
      </div>
    </div>
  );
}
