import { formatDistance, formatDuration } from '../services/routing.js';

export const RIDE_WORKFLOW_STEPS = [
  { key: 'accepted', shortLabel: 'Accepted' },
  { key: 'heading_to_pickup', shortLabel: 'To Pickup' },
  { key: 'reached_pickup', shortLabel: 'Arrived' },
  { key: 'passenger_picked_up', shortLabel: 'On Board' },
  { key: 'ride_started', shortLabel: 'Started' },
  { key: 'heading_to_destination', shortLabel: 'On Trip' },
  { key: 'completed', shortLabel: 'Completed' },
];

const STATUS_META = {
  accepted: {
    badge: 'RIDE ACCEPTED',
    title: 'Head to Pickup Point',
    subtitle: 'Tap below when you start riding toward the customer.',
    prevStatus: null,
    nextStatus: 'heading_to_pickup',
    nextLabel: 'Head to Pickup',
    tone: 'pickup',
  },
  heading_to_pickup: {
    badge: 'ON THE WAY TO PICKUP',
    title: 'Navigating to Pickup',
    subtitle: 'Follow the green route to reach the pickup spot.',
    prevStatus: 'accepted',
    nextStatus: 'reached_pickup',
    nextLabel: 'Arrived at Pickup',
    tone: 'pickup',
  },
  reached_pickup: {
    badge: 'AT PICKUP LOCATION',
    title: 'Arrived at Pickup',
    subtitle: 'Confirm once the customer meets you at the pickup point.',
    prevStatus: 'heading_to_pickup',
    nextStatus: 'passenger_picked_up',
    nextLabel: 'Confirm Customer Pickup',
    tone: 'pickup',
  },
  passenger_picked_up: {
    badge: 'CUSTOMER ON BOARD',
    title: 'Ready to Start Trip',
    subtitle: 'Verify drop location and tap Start Ride.',
    prevStatus: 'reached_pickup',
    nextStatus: 'ride_started',
    nextLabel: 'Start Ride',
    tone: 'pickup',
  },
  ride_started: {
    badge: 'RIDE STARTED',
    title: 'Trip in Progress',
    subtitle: 'Navigation switched to customer drop-off location.',
    prevStatus: 'passenger_picked_up',
    nextStatus: 'heading_to_destination',
    nextLabel: 'Navigate to Drop',
    tone: 'trip',
  },
  heading_to_destination: {
    badge: 'ON TRIP',
    title: 'Heading to Drop Location',
    subtitle: 'Follow the route to the destination and complete the ride.',
    prevStatus: 'ride_started',
    nextStatus: 'completed',
    nextLabel: 'Complete Ride',
    tone: 'trip',
  },
};

export function isDestinationPhase(status) {
  return (
    status === 'ride_started' ||
    status === 'heading_to_destination' ||
    status === 'completed'
  );
}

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
  onEnablePreviewMode,
  onCancelRide,
}) {
  const meta = STATUS_META[ride.status] || STATUS_META.accepted;
  const toDestination = isDestinationPhase(ride.status);
  const activeStepIdx = RIDE_WORKFLOW_STEPS.findIndex(
    (step) => step.key === ride.status
  );

  const fallbackMeters = toDestination
    ? ride.tripDistanceMeters
    : ride.toPickupMeters;
  const remainingMeters = routeInfo?.distanceMeters ?? fallbackMeters ?? 0;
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

      {/* 7-Step Ride Progress Indicator */}
      <div className="ride-stepper" aria-label="Ride progress">
        {RIDE_WORKFLOW_STEPS.map((step, idx) => {
          const stateClass =
            idx < activeStepIdx
              ? 'is-done'
              : idx === activeStepIdx
                ? 'is-current'
                : 'is-upcoming';
          return (
            <div key={step.key} className={`stepper-node ${stateClass}`}>
              <span className="stepper-dot" aria-hidden="true" />
              <span className="stepper-label">{step.shortLabel}</span>
            </div>
          );
        })}
      </div>

      <div className="ride-status-header">
        <div className="ride-status-titles">
          <span className={`tracking-status-badge tone-${meta.tone}`}>
            {meta.badge}
          </span>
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

      <div className="active-rider-bar">
        <div className="rider-mini-avatar" aria-hidden="true">
          {ride.passengerName
            .split(' ')
            .map((w) => w[0])
            .join('')
            .slice(0, 2)
            .toUpperCase()}
        </div>
        <div className="rider-mini-info">
          <span className="rider-mini-name">{ride.passengerName}</span>
          <span className="rider-mini-sub">
            &#9733; {ride.passengerRating.toFixed(1)} &bull; Cash / UPI &#8377;
            {ride.estimatedFare}
          </span>
        </div>
        <span className="ride-id-chip">{ride.id}</span>
      </div>

      <div className="tracking-stops-box">
        <div
          className={`tracking-stop-line ${!toDestination ? 'is-active-stop' : 'is-done-stop'}`}
        >
          <span className="point-dot dot-pickup" aria-hidden="true" />
          <div className="tracking-stop-copy">
            <span className="point-label">
              {!toDestination ? 'PICKUP' : 'PICKED UP'}
            </span>
            <span className="tracking-address">{ride.pickup.address}</span>
          </div>
        </div>
        <div
          className={`tracking-stop-line ${toDestination ? 'is-active-stop' : ''}`}
        >
          <span className="point-dot dot-dest" aria-hidden="true" />
          <div className="tracking-stop-copy">
            <span className="point-label">DROP LOCATION</span>
            <span className="tracking-address">{ride.destination.address}</span>
          </div>
        </div>
      </div>

      {!captainPosition && !isPreviewMode && (
        <div className="tracking-gps-warning">
          <span>Searching for GPS signal...</span>
          <button
            type="button"
            className="text-action-btn"
            onClick={onEnablePreviewMode}
          >
            Manual Mode
          </button>
        </div>
      )}

      {isExpanded && (
        <div className="tracking-extra-meta">
          <div className="tracking-meta-row">
            <span>Captain</span>
            <strong>
              {captain.name} &bull; {captain.id}
            </strong>
          </div>
          <div className="tracking-meta-row">
            <span>{isPreviewMode ? 'Manual Position' : 'Live GPS'}</span>
            <strong className="mono-value">
              {captainPosition
                ? `${captainPosition.lat.toFixed(5)}, ${captainPosition.lng.toFixed(5)}`
                : 'Awaiting GPS'}
            </strong>
          </div>
          <p className="tracking-status-sub">{meta.subtitle}</p>
        </div>
      )}

      <div className="tracking-actions-row">
        {meta.prevStatus && (
          <button
            type="button"
            className="btn-step-back"
            onClick={() => onAdvanceStatus(meta.prevStatus)}
            aria-label="Go back one step"
          >
            &larr;
          </button>
        )}

        {meta.nextStatus && (
          <button
            type="button"
            className={`btn-advance-ride ${
              ride.status === 'heading_to_destination'
                ? 'is-complete-btn'
                : toDestination
                  ? 'is-trip-btn'
                  : ''
            }`}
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
          Cancel
        </button>
      </div>
    </div>
  );
}
