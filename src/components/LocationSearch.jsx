import { useEffect, useState } from 'react';
import { searchLocations } from '../services/geocoding.js';

export default function LocationSearch({
  pickup,
  destination,
  activeCaptainPosition,
  isPreviewMode,
  mapPickMode,
  isResolvingAddress,
  onSelectLocation,
  onUseCurrentAsPickup,
  onStartMapPick,
  onClearLocation,
}) {
  const [modalTarget, setModalTarget] = useState(null); // 'pickup' | 'destination' | null
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState(null);

  useEffect(() => {
    if (!modalTarget) return undefined;

    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setSearchError(null);
      setIsSearching(false);
      return undefined;
    }

    const controller = new AbortController();
    const timerId = window.setTimeout(async () => {
      setIsSearching(true);
      setSearchError(null);
      try {
        const items = await searchLocations(trimmed, {
          signal: controller.signal,
          biasPosition: activeCaptainPosition,
        });
        setResults(items);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setSearchError('Could not search locations. Check network or pick on map.');
          setResults([]);
        }
      } finally {
        setIsSearching(false);
      }
    }, 400);

    return () => {
      window.clearTimeout(timerId);
      controller.abort();
    };
  }, [query, modalTarget, activeCaptainPosition]);

  const openSearchFor = (target) => {
    setModalTarget(target);
    setQuery('');
    setResults([]);
    setSearchError(null);
  };

  const closeModal = () => {
    setModalTarget(null);
    setQuery('');
    setResults([]);
    setSearchError(null);
  };

  const handlePickResult = (item) => {
    onSelectLocation(modalTarget, {
      lat: item.lat,
      lng: item.lng,
      title: item.title,
      address: item.address,
      source: 'search',
    });
    closeModal();
  };

  return (
    <>
      <div className="trip-selector-card" aria-label="Pickup and destination selection">
        <div className="trip-point-row">
          <span className="point-dot dot-pickup" aria-hidden="true" />
          <button
            type="button"
            className="point-select-btn"
            onClick={() => openSearchFor('pickup')}
          >
            <span className="point-label">PICKUP</span>
            <span className="point-address">
              {isResolvingAddress === 'pickup'
                ? 'Resolving pickup address...'
                : pickup?.address || 'Search or tap map for pickup'}
            </span>
          </button>

          <div className="point-quick-actions">
            {activeCaptainPosition && (
              <button
                type="button"
                className="chip-action-btn"
                onClick={onUseCurrentAsPickup}
                title="Use Captain current location as pickup"
              >
                {isPreviewMode ? 'Preview' : 'GPS'}
              </button>
            )}
            <button
              type="button"
              className={`chip-action-btn ${
                mapPickMode === 'pickup' ? 'is-active' : ''
              }`}
              onClick={() =>
                onStartMapPick(mapPickMode === 'pickup' ? null : 'pickup')
              }
              title="Select pickup on map"
            >
              Map
            </button>
          </div>
        </div>

        <div className="trip-connector-line" aria-hidden="true" />

        <div className="trip-point-row">
          <span className="point-dot dot-dest" aria-hidden="true" />
          <button
            type="button"
            className="point-select-btn"
            onClick={() => openSearchFor('destination')}
          >
            <span className="point-label">DESTINATION</span>
            <span className="point-address">
              {isResolvingAddress === 'destination'
                ? 'Resolving destination address...'
                : destination?.address || 'Search or tap map for destination'}
            </span>
          </button>

          <div className="point-quick-actions">
            <button
              type="button"
              className={`chip-action-btn ${
                mapPickMode === 'destination' ? 'is-active' : ''
              }`}
              onClick={() =>
                onStartMapPick(
                  mapPickMode === 'destination' ? null : 'destination'
                )
              }
              title="Select destination on map"
            >
              Map
            </button>
            {destination && (
              <button
                type="button"
                className="chip-clear-btn"
                onClick={() => onClearLocation('destination')}
                aria-label="Clear destination"
              >
                &times;
              </button>
            )}
          </div>
        </div>
      </div>

      {modalTarget && (
        <div
          className="search-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={`Select ${modalTarget} location`}
        >
          <div className="search-modal-header">
            <button
              type="button"
              className="modal-back-btn"
              onClick={closeModal}
              aria-label="Close location search"
            >
              &larr;
            </button>
            <div className="search-target-tabs">
              <button
                type="button"
                className={`target-tab ${
                  modalTarget === 'pickup' ? 'is-active' : ''
                }`}
                onClick={() => openSearchFor('pickup')}
              >
                Pickup
              </button>
              <button
                type="button"
                className={`target-tab ${
                  modalTarget === 'destination' ? 'is-active' : ''
                }`}
                onClick={() => openSearchFor('destination')}
              >
                Destination
              </button>
            </div>
          </div>

          <div className="search-input-wrap">
            <input
              type="search"
              className="location-search-input"
              placeholder={
                modalTarget === 'pickup'
                  ? 'Search pickup landmark or street...'
                  : 'Search passenger destination...'
              }
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              maxLength={120}
              autoFocus
            />
          </div>

          <div className="search-shortcuts-row">
            {modalTarget === 'pickup' && activeCaptainPosition && (
              <button
                type="button"
                className="shortcut-btn"
                onClick={() => {
                  onUseCurrentAsPickup();
                  closeModal();
                }}
              >
                Use {isPreviewMode ? 'Preview' : 'Current GPS'} Location
              </button>
            )}
            <button
              type="button"
              className="shortcut-btn"
              onClick={() => {
                onStartMapPick(modalTarget);
                closeModal();
              }}
            >
              Select on Map
            </button>
            {(modalTarget === 'pickup' ? pickup : destination) && (
              <button
                type="button"
                className="shortcut-btn shortcut-clear"
                onClick={() => {
                  onClearLocation(modalTarget);
                  closeModal();
                }}
              >
                Clear
              </button>
            )}
          </div>

          <div className="search-results-list">
            {isSearching && (
              <div className="search-state-msg">Searching OpenStreetMap...</div>
            )}

            {searchError && (
              <div className="search-state-msg is-error">{searchError}</div>
            )}

            {!isSearching &&
              !searchError &&
              query.trim().length >= 2 &&
              results.length === 0 && (
                <div className="search-state-msg">
                  No matching locations found. Try another search or tap Map.
                </div>
              )}

            {!isSearching && query.trim().length < 2 && (
              <div className="search-state-msg">
                Type at least 2 characters to search via OpenStreetMap Nominatim.
              </div>
            )}

            {results.map((item) => (
              <button
                key={item.id}
                type="button"
                className="search-result-item"
                onClick={() => handlePickResult(item)}
              >
                <span
                  className={`result-pin ${
                    modalTarget === 'pickup' ? 'pin-pickup' : 'pin-dest'
                  }`}
                  aria-hidden="true"
                />
                <span className="result-text">
                  <span className="result-title">{item.title}</span>
                  <span className="result-address">{item.address}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
