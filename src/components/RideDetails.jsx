import { formatDistance, formatDuration } from '../services/routing.js';

export const RIDE_WORKFLOW_STEPS = [
  { key: 'accepted', shortLabel: 'Accepted' },
  { key: 'heading_to_pickup', shortLabel: 'To Pickup' },
  { key: 'reached_pickup', shortLabel: 'At Pickup' },
  { key: 'passenger_picked_up', shortLabel: 'Picked Up' },
  { key: 'ride_started', shortLabel: 'Started' },
  { key: 'heading_to_destination', shortLabel: 'To Drop' },
  { key: 'completed', shortLabel: 'Completed' },
];

const STATUS_META = {
  accepted: {
    badge: '1. RIDE ACCEPTED',
    title: 'Ride Accepted (Demo)',
    subtitle: 'Tap below when heading toward the passenger pickup point.',
    prevStatus: null,
    nextStatus: 'heading_to_pickup',
    nextLabel: 'Head Towards Pickup',
    tone: 'pickup',
  },
  heading_to_pickup: {
    badge: '2. HEADING TO PICKUP',
    title: 'Navigating to Pickup',
    subtitle: 'Road route updates live as your GPS coordinates change.',
    prevStatus: 'accepted',
    nextStatus: 'reached_pickup',
    nextLabel: 'Mark Reached Pickup (Demo)',
    tone: 'pickup',
  },
  reached_pickup: {
    badge: '3. REACHED PICKUP',
    title: 'Arrived at Pickup (Demo)',
    subtitle: 'Manual confirmation — confirm once demo passenger boards.',
    prevStatus: 'heading_to_pickup',
    nextStatus: 'passenger_picked_up',
    nextLabel: 'Passenger Picked Up (Demo)',
    tone: 'pickup',
  },
  passenger_picked_up: {
    badge: '4. PASSENGER PICKED UP',
    title: 'Passenger On Board (Demo)',
    subtitle: 'Start the ride to switch navigation to passenger destination.',
    prevStatus: 'reached_pickup',
    nextStatus: 'ride_started',
    nextLabel: 'Start Ride to Destination',
    tone: 'pickup',
  },
  ride_started: {
    badge: '5. RIDE STARTED',
    title: 'Trip Started — Drop Navigation',
    subtitle: 'Navigation target is now updated to passenger destination.',
    prevStatus: 'passenger_picked_up',
    nextStatus: 'heading_to_destination',
    nextLabel: 'Heading Towards Destination',
    tone: 'trip',
  },
  heading_to_destination: {
    badge: '6. HEADING TO DESTINATION',
    title: 'Navigating to Destination',
    subtitle: 'Live GPS route to passenger drop-off. Completion summary unlocks in Stage 9.',
    prevStatus: 'ride_started',
    nextStatus: null,
    nextLabel: null,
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
      <div className="ride-stepper" aria-label="Ride progress stages">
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

      <p className="tracking-status-sub">{meta.subtitle}</p>

      <div className="tracking-stops-box">
        <div
          className={`tracking-stop-line ${!toDestination ? 'is-active-stop' : 'is-done-stop'}`}
        >
          <span className="point-dot dot-pickup" aria-hidden="true" />
          <div className="tracking-stop-copy">
            <span className="point-label">
              {!toDestination ? 'PICKUP (ACTIVE TARGET)' : 'PICKUP (COMPLETED)'}
            </span>
            <span className="tracking-address">{ride.pickup.address}</span>
          </div>
        </div>
        <div
          className={`tracking-stop-line ${toDestination ? 'is-active-stop' : ''}`}
        >
          <span className="point-dot dot-dest" aria-hidden="true" />
          <div className="tracking-stop-copy">
            <span className="point-label">
              {toDestination ? 'DESTINATION (ACTIVE TARGET)' : 'DESTINATION'}
            </span>
            <span className="tracking-address">{ride.destination.address}</span>
          </div>
        </div>
      </div>

      {!captainPosition && !isPreviewMode && (
        <div className="tracking-gps-warning">
          <span>Waiting for live GPS signal.</span>
          <button
            type="button"
            className="text-action-btn"
            onClick={onEnablePreviewMode}
          >
            Use Preview Mode
          </button>
        </div>
      )}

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
        {meta.prevStatus && (
          <button
            type="button"
            className="btn-step-back"
            onClick={() => onAdvanceStatus(meta.prevStatus)}
            aria-label="Go back one demo state"
          >
            &larr; Back
          </button>
        )}

        {meta.nextStatus && (
          <button
            type="button"
            className={`btn-advance-ride ${
              toDestination ? 'is-trip-btn' : ''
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
          {meta.nextStatus ? 'Cancel' : 'End Demo Ride'}
        </button>
      </div>
    </div>
  );
}
