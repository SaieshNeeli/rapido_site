export default function CaptainHeader({
  captain,
  isOnline,
  onToggleOnline,
  onAvatarClick,
  onEarningsClick,
}) {
  return (
    <header className="captain-header">
      <button
        type="button"
        className="captain-identity-btn"
        onClick={onAvatarClick}
        aria-label={`View profile for ${captain.name}`}
      >
        <div className="captain-avatar" aria-hidden="true">
          <span>{captain.initials}</span>
          <span
            className={`avatar-status-dot ${isOnline ? 'online' : 'offline'}`}
          />
        </div>
        <div className="captain-identity-text">
          <div className="captain-name-row">
            <span className="captain-name">{captain.name}</span>
            <span className="header-rating-badge">
              &#9733; {captain.rating.toFixed(1)}
            </span>
          </div>
          <span className="captain-id">{captain.id}</span>
        </div>
      </button>

      <div className="header-right-cluster">
        <button
          type="button"
          className="header-earnings-pill"
          onClick={onEarningsClick}
          aria-label="View today's earnings"
        >
          &#8377;{captain.todayEarnings}
        </button>

        <button
          type="button"
          role="switch"
          aria-checked={isOnline}
          className={`duty-toggle ${isOnline ? 'is-online' : 'is-offline'}`}
          onClick={onToggleOnline}
        >
          <span className="duty-toggle-dot" aria-hidden="true" />
          <span className="duty-toggle-label">
            {isOnline ? 'ON DUTY' : 'OFFLINE'}
          </span>
        </button>
      </div>
    </header>
  );
}
