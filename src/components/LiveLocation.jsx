const PRESET_PREVIEW_LOCATIONS = [
  { label: 'MG Road, Bengaluru', lat: 12.9756, lng: 77.6066 },
  { label: 'Indiranagar, Bengaluru', lat: 12.9784, lng: 77.6408 },
  { label: 'Connaught Place, Delhi', lat: 28.6315, lng: 77.2167 },
];

function formatTime(timestamp) {
  if (!timestamp) return '--';
  try {
    return new Date(timestamp).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return '--';
  }
}

export default function LiveLocation({
  gpsStatus,
  gpsError,
  livePosition,
  previewPosition,
  isPreviewMode,
  isPickingPreviewOnMap,
  autoFollowGps,
  onToggleAutoFollow,
  onRetryGps,
  onEnablePreviewMode,
  onSelectPresetPreview,
  onTogglePickPreviewOnMap,
}) {
  const activePosition = isPreviewMode ? previewPosition : livePosition;

  const badgeConfig = (() => {
    if (isPreviewMode) {
      return { text: 'PREVIEW MODE (MANUAL)', tone: 'warn' };
    }
    switch (gpsStatus) {
      case 'active':
        return { text: 'LIVE GPS', tone: 'ok' };
      case 'searching':
        return { text: 'ACQUIRING GPS...', tone: 'pending' };
      case 'error':
        return {
          text: gpsError?.title?.toUpperCase() || 'GPS ERROR',
          tone: 'error',
        };
      default:
        return { text: 'GPS IDLE', tone: 'pending' };
    }
  })();

  return (
    <div className="live-location-card" aria-label="Live GPS location details">
      <div className="live-location-header">
        <span className={`gps-status-badge tone-${badgeConfig.tone}`}>
          {badgeConfig.text}
        </span>

        <button
          type="button"
          className={`follow-pill-btn ${autoFollowGps ? 'is-on' : 'is-off'}`}
          onClick={onToggleAutoFollow}
          aria-pressed={autoFollowGps}
        >
          {autoFollowGps ? 'Auto-Follow: ON' : 'Auto-Follow: OFF'}
        </button>
      </div>

      {activePosition ? (
        <div className="coords-grid">
          <div className="coord-cell">
            <span className="coord-label">Latitude</span>
            <span className="coord-value mono-value">
              {activePosition.lat.toFixed(6)}
            </span>
          </div>
          <div className="coord-cell">
            <span className="coord-label">Longitude</span>
            <span className="coord-value mono-value">
              {activePosition.lng.toFixed(6)}
            </span>
          </div>
          <div className="coord-cell">
            <span className="coord-label">
              {isPreviewMode ? 'Source' : 'Accuracy'}
            </span>
            <span className="coord-value">
              {isPreviewMode
                ? 'Manual Preview'
                : activePosition.accuracy != null
                  ? `±${activePosition.accuracy} m`
                  : '--'}
            </span>
          </div>
          <div className="coord-cell">
            <span className="coord-label">Updated</span>
            <span className="coord-value">
              {formatTime(activePosition.timestamp)}
            </span>
          </div>
        </div>
      ) : (
        <p className="gps-waiting-text">
          {gpsStatus === 'searching'
            ? 'Waiting for high-accuracy coordinates from your device...'
            : 'No GPS coordinates received yet.'}
        </p>
      )}

      {!isPreviewMode && gpsStatus === 'error' && gpsError && (
        <div className="gps-error-box" role="alert">
          <p className="gps-error-msg">{gpsError.message}</p>
          <div className="gps-error-actions">
            <button
              type="button"
              className="btn-inline-primary"
              onClick={onRetryGps}
            >
              Retry Live GPS
            </button>
            <button
              type="button"
              className="btn-inline-secondary"
              onClick={onEnablePreviewMode}
            >
              Use Preview Mode
            </button>
          </div>
        </div>
      )}

      {!isPreviewMode && gpsStatus !== 'error' && (
        <div className="gps-toolbar-row">
          <button
            type="button"
            className="text-action-btn"
            onClick={onRetryGps}
          >
            Refresh GPS Watch
          </button>
          {gpsStatus === 'searching' && (
            <button
              type="button"
              className="text-action-btn"
              onClick={onEnablePreviewMode}
            >
              Switch to Manual Preview
            </button>
          )}
        </div>
      )}

      {isPreviewMode && (
        <div className="preview-controls-box">
          <p className="preview-notice">
            Preview Mode active (not real device GPS). Tap a preset or tap the
            map to place your Captain position.
          </p>
          <div className="preview-chip-row">
            {PRESET_PREVIEW_LOCATIONS.map((loc) => (
              <button
                key={loc.label}
                type="button"
                className="preset-chip"
                onClick={() => onSelectPresetPreview(loc)}
              >
                {loc.label}
              </button>
            ))}
          </div>
          <div className="gps-error-actions">
            <button
              type="button"
              className={`btn-inline-secondary ${
                isPickingPreviewOnMap ? 'is-picking' : ''
              }`}
              onClick={onTogglePickPreviewOnMap}
            >
              {isPickingPreviewOnMap
                ? 'Tap Map Now...'
                : 'Tap Map to Set Position'}
            </button>
            <button
              type="button"
              className="btn-inline-primary"
              onClick={onRetryGps}
            >
              Resume Live GPS
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
