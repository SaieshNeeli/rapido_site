import { formatDistance } from '../services/routing.js';

function formatTripDuration(ride) {
  const start = ride.startedAt || ride.acceptedAt;
  const end = ride.completedAt || Date.now();
  if (!start || end <= start) {
    return '1 min';
  }
  const minutes = Math.max(1, Math.round((end - start) / 60000));
  if (minutes < 60) {
    return `${minutes} min`;
  }
  const hrs = Math.floor(minutes / 60);
  const rem = minutes % 60;
  return rem > 0 ? `${hrs}h ${rem}m` : `${hrs}h`;
}

export default function RideSummary({
  ride,
  captain,
  onRatePassenger,
  onDone,
}) {
  if (!ride) return null;

  const durationText = formatTripDuration(ride);
  const currentRating = ride.passengerRated || 0;

  return (
    <section className="tab-panel summary-panel" aria-label="Completed trip summary">
      <div className="summary-hero-card">
        <div className="summary-check-circle" aria-hidden="true">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
          >
            <path d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="summary-title">Ride Completed</h2>
        <p className="summary-sub">
          Collect fare from <strong>{ride.passengerName}</strong>
        </p>

        <div className="summary-fare-box">
          <span className="summary-fare-label">TOTAL FARE (CASH / UPI)</span>
          <span className="summary-fare-amount">
            &#8377;{ride.estimatedFare}
          </span>
        </div>

        <div className="summary-metrics-row">
          <div className="summary-metric">
            <span className="summary-metric-val">
              {formatDistance(ride.tripDistanceMeters)}
            </span>
            <span className="summary-metric-lbl">Distance</span>
          </div>
          <div className="metric-divider" aria-hidden="true" />
          <div className="summary-metric">
            <span className="summary-metric-val">{durationText}</span>
            <span className="summary-metric-lbl">Duration</span>
          </div>
          <div className="metric-divider" aria-hidden="true" />
          <div className="summary-metric">
            <span className="summary-metric-val">
              &#8377;{captain.todayEarnings}
            </span>
            <span className="summary-metric-lbl">Today Total</span>
          </div>
        </div>
      </div>

      <div className="panel-card">
        <h3 className="card-heading">Trip Route</h3>
        <div className="tracking-stops-box">
          <div className="tracking-stop-line">
            <span className="point-dot dot-pickup" aria-hidden="true" />
            <div className="tracking-stop-copy">
              <span className="point-label">PICKUP</span>
              <span className="tracking-address">{ride.pickup.address}</span>
            </div>
          </div>
          <div className="tracking-stop-line">
            <span className="point-dot dot-dest" aria-hidden="true" />
            <div className="tracking-stop-copy">
              <span className="point-label">DROP-OFF</span>
              <span className="tracking-address">
                {ride.destination.address}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="panel-card rating-card">
        <h3 className="card-heading">Rate Customer</h3>
        <div className="star-row" role="radiogroup" aria-label="Rate passenger">
          {[1, 2, 3, 4, 5].map((star) => {
            const active = star <= currentRating;
            return (
              <button
                key={star}
                type="button"
                className={`star-btn ${active ? 'is-selected' : ''}`}
                onClick={() => onRatePassenger(star)}
                aria-label={`Rate ${star} out of 5 stars`}
                aria-checked={currentRating === star}
                role="radio"
              >
                &#9733;
              </button>
            );
          })}
        </div>
        <p className="rating-caption">
          {currentRating > 0
            ? `Rated ${currentRating} star${currentRating > 1 ? 's' : ''}`
            : 'Tap stars to rate this trip'}
        </p>
      </div>

      <button type="button" className="btn-summary-done" onClick={onDone}>
        Done &bull; Back to Duty Map
      </button>
    </section>
  );
}
