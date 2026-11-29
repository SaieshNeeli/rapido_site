import { formatDistance } from '../services/routing.js';

export default function RideRequest({
  request,
  isCalculating,
  onAccept,
  onReject,
}) {
  if (!request) return null;

  return (
    <div
      className="ride-request-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Incoming bike ride request"
    >
      <div className="ride-request-card">
        <div className="request-yellow-header">
          <div className="request-service-pill">
            <span className="bike-dot" aria-hidden="true" />
            <span>Bike Ride</span>
          </div>
          <div className="request-fare-wrap">
            <span className="request-pay-tag">Cash / UPI</span>
            <span className="request-fare-pill">
              &#8377;{request.estimatedFare}
            </span>
          </div>
        </div>

        <div className="request-card-body">
          <div className="passenger-row">
            <div className="passenger-avatar" aria-hidden="true">
              {request.passengerName
                .split(' ')
                .map((w) => w[0])
                .join('')
                .slice(0, 2)
                .toUpperCase()}
            </div>
            <div className="passenger-meta">
              <div className="passenger-name">{request.passengerName}</div>
              <div className="passenger-rating">
                &#9733; {request.passengerRating.toFixed(1)} &bull; Verified Rider
              </div>
            </div>
            <div className="request-dist-badge">
              {isCalculating
                ? '...'
                : `${formatDistance(request.toPickupMeters)} away`}
            </div>
          </div>

          <div className="request-metrics-grid">
            <div className="request-metric-box">
              <span className="req-metric-label">Pickup Distance</span>
              <span className="req-metric-value">
                {isCalculating ? '...' : formatDistance(request.toPickupMeters)}
              </span>
            </div>
            <div className="request-metric-box">
              <span className="req-metric-label">Trip Distance</span>
              <span className="req-metric-value">
                {isCalculating
                  ? '...'
                  : formatDistance(request.tripDistanceMeters)}
              </span>
            </div>
            <div className="request-metric-box">
              <span className="req-metric-label">Est. Earning</span>
              <span className="req-metric-value">
                &#8377;{request.estimatedFare}
              </span>
            </div>
          </div>

          <div className="request-stops">
            <div className="request-stop-row">
              <span className="point-dot dot-pickup" aria-hidden="true" />
              <div className="request-stop-text">
                <span className="point-label">PICKUP</span>
                <span className="stop-address">{request.pickup.address}</span>
              </div>
            </div>
            <div className="request-stop-row">
              <span className="point-dot dot-dest" aria-hidden="true" />
              <div className="request-stop-text">
                <span className="point-label">DROP LOCATION</span>
                <span className="stop-address">
                  {request.destination.address}
                </span>
              </div>
            </div>
          </div>

          <div className="request-actions">
            <button
              type="button"
              className="btn-reject-ride"
              onClick={onReject}
            >
              Decline
            </button>
            <button
              type="button"
              className="btn-accept-ride"
              onClick={onAccept}
            >
              Accept Ride
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
