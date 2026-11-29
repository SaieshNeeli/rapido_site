import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const OSM_TILE_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

const FALLBACK_VIEW_CENTER = [20.5937, 78.9629];

function createTextNode(text) {
  const span = document.createElement('span');
  span.textContent = text;
  return span;
}

export default function MapView({
  captainPosition,
  pickupLocation = null,
  destinationLocation = null,
  routeCoordinates = null,
  routeTarget = null,
  hasLiveGps = false,
  isPreviewMode = false,
  isOnline,
  autoFollow = true,
  onAutoFollowChange,
  statusLabel,
  mapPickMode = null,
  onMapSelect,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const captainMarkerRef = useRef(null);
  const accuracyCircleRef = useRef(null);
  const pickupMarkerRef = useRef(null);
  const destinationMarkerRef = useRef(null);
  const routeCasingRef = useRef(null);
  const routeLineRef = useRef(null);
  const hasCenteredInitialFixRef = useRef(false);
  const autoFollowRef = useRef(autoFollow);
  const mapPickModeRef = useRef(mapPickMode);
  const onMapSelectRef = useRef(onMapSelect);

  useEffect(() => {
    autoFollowRef.current = autoFollow;
  }, [autoFollow]);

  useEffect(() => {
    mapPickModeRef.current = mapPickMode;
  }, [mapPickMode]);

  useEffect(() => {
    onMapSelectRef.current = onMapSelect;
  }, [onMapSelect]);

  // Initialize Leaflet map once on mount
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return undefined;

    const initialCenter = captainPosition
      ? [captainPosition.lat, captainPosition.lng]
      : FALLBACK_VIEW_CENTER;
    const initialZoom = captainPosition ? 16 : 5;

    const map = L.map(containerRef.current, {
      center: initialCenter,
      zoom: initialZoom,
      zoomControl: false,
      attributionControl: true,
    });

    L.tileLayer(OSM_TILE_URL, {
      attribution: OSM_ATTRIBUTION,
      maxZoom: 19,
    }).addTo(map);

    map.on('dragstart', () => {
      if (autoFollowRef.current && onAutoFollowChange) {
        onAutoFollowChange(false);
      }
    });

    map.on('click', (event) => {
      if (mapPickModeRef.current && onMapSelectRef.current) {
        onMapSelectRef.current({
          lat: event.latlng.lat,
          lng: event.latlng.lng,
        });
      }
    });

    mapRef.current = map;

    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize();
    });
    resizeObserver.observe(containerRef.current);

    return () => {
      resizeObserver.disconnect();
      map.remove();
      mapRef.current = null;
      captainMarkerRef.current = null;
      accuracyCircleRef.current = null;
      pickupMarkerRef.current = null;
      destinationMarkerRef.current = null;
      routeCasingRef.current = null;
      routeLineRef.current = null;
      hasCenteredInitialFixRef.current = false;
    };
  }, []);

  // Keep Captain marker and GPS accuracy ring synced
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!captainPosition) {
      if (captainMarkerRef.current) {
        captainMarkerRef.current.remove();
        captainMarkerRef.current = null;
      }
      if (accuracyCircleRef.current) {
        accuracyCircleRef.current.remove();
        accuracyCircleRef.current = null;
      }
      hasCenteredInitialFixRef.current = false;
      return;
    }

    const nextLatLng = [captainPosition.lat, captainPosition.lng];
    const markerClass = `captain-leaflet-marker ${
      isOnline ? 'is-online' : 'is-offline'
    } ${isPreviewMode ? 'is-preview' : ''}`;
    const tooltipLabel = isPreviewMode
      ? 'Captain (Manual Preview)'
      : 'Captain (Live GPS)';

    if (!captainMarkerRef.current) {
      const marker = L.marker(nextLatLng, {
        icon: L.divIcon({
          className: markerClass,
          html: '',
          iconSize: [42, 42],
          iconAnchor: [21, 21],
        }),
        zIndexOffset: 500,
        keyboard: false,
      }).addTo(map);
      marker.bindTooltip(createTextNode(tooltipLabel), {
        direction: 'top',
        offset: [0, -18],
      });
      captainMarkerRef.current = marker;
    } else {
      captainMarkerRef.current.setLatLng(nextLatLng);
      captainMarkerRef.current.setIcon(
        L.divIcon({
          className: markerClass,
          html: '',
          iconSize: [42, 42],
          iconAnchor: [21, 21],
        })
      );
      captainMarkerRef.current.setTooltipContent(createTextNode(tooltipLabel));
    }

    if (hasLiveGps && !isPreviewMode && captainPosition.accuracy) {
      const clampedRadius = Math.min(captainPosition.accuracy, 250);
      if (!accuracyCircleRef.current) {
        accuracyCircleRef.current = L.circle(nextLatLng, {
          radius: clampedRadius,
          color: '#2563eb',
          weight: 1.5,
          fillColor: '#3b82f6',
          fillOpacity: 0.12,
        }).addTo(map);
      } else {
        accuracyCircleRef.current.setLatLng(nextLatLng);
        accuracyCircleRef.current.setRadius(clampedRadius);
      }
    } else if (accuracyCircleRef.current) {
      accuracyCircleRef.current.remove();
      accuracyCircleRef.current = null;
    }

    if (!hasCenteredInitialFixRef.current) {
      hasCenteredInitialFixRef.current = true;
      map.setView(nextLatLng, 16, { animate: true });
    } else if (autoFollow) {
      map.panTo(nextLatLng, { animate: true, duration: 0.45 });
    }
  }, [captainPosition, hasLiveGps, isPreviewMode, isOnline, autoFollow]);

  // Keep Pickup marker synced
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!pickupLocation) {
      if (pickupMarkerRef.current) {
        pickupMarkerRef.current.remove();
        pickupMarkerRef.current = null;
      }
      return;
    }

    const latLng = [pickupLocation.lat, pickupLocation.lng];
    const label = `Pickup: ${pickupLocation.address}`;

    if (!pickupMarkerRef.current) {
      const marker = L.marker(latLng, {
        icon: L.divIcon({
          className: 'trip-leaflet-marker is-pickup',
          html: '',
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        }),
        keyboard: false,
      }).addTo(map);
      marker.bindTooltip(createTextNode(label), {
        direction: 'top',
        offset: [0, -14],
      });
      pickupMarkerRef.current = marker;
    } else {
      pickupMarkerRef.current.setLatLng(latLng);
      pickupMarkerRef.current.setTooltipContent(createTextNode(label));
    }
  }, [pickupLocation]);

  // Keep Destination marker synced
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!destinationLocation) {
      if (destinationMarkerRef.current) {
        destinationMarkerRef.current.remove();
        destinationMarkerRef.current = null;
      }
      return;
    }

    const latLng = [destinationLocation.lat, destinationLocation.lng];
    const label = `Destination: ${destinationLocation.address}`;

    if (!destinationMarkerRef.current) {
      const marker = L.marker(latLng, {
        icon: L.divIcon({
          className: 'trip-leaflet-marker is-destination',
          html: '',
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        }),
        keyboard: false,
      }).addTo(map);
      marker.bindTooltip(createTextNode(label), {
        direction: 'top',
        offset: [0, -14],
      });
      destinationMarkerRef.current = marker;
    } else {
      destinationMarkerRef.current.setLatLng(latLng);
      destinationMarkerRef.current.setTooltipContent(createTextNode(label));
    }
  }, [destinationLocation]);

  // Draw or update OSRM road route polyline
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!Array.isArray(routeCoordinates) || routeCoordinates.length < 2) {
      if (routeCasingRef.current) {
        routeCasingRef.current.remove();
        routeCasingRef.current = null;
      }
      if (routeLineRef.current) {
        routeLineRef.current.remove();
        routeLineRef.current = null;
      }
      return;
    }

    const lineColor = routeTarget === 'destination' ? '#2563eb' : '#16a34a';

    if (!routeCasingRef.current) {
      routeCasingRef.current = L.polyline(routeCoordinates, {
        color: '#ffffff',
        weight: 9,
        opacity: 0.9,
        lineJoin: 'round',
      }).addTo(map);
    } else {
      routeCasingRef.current.setLatLngs(routeCoordinates);
    }

    if (!routeLineRef.current) {
      routeLineRef.current = L.polyline(routeCoordinates, {
        color: lineColor,
        weight: 5,
        opacity: 0.95,
        lineJoin: 'round',
      }).addTo(map);
    } else {
      routeLineRef.current.setLatLngs(routeCoordinates);
      routeLineRef.current.setStyle({ color: lineColor });
    }
  }, [routeCoordinates, routeTarget]);

  const handleZoomIn = () => {
    mapRef.current?.zoomIn();
  };

  const handleZoomOut = () => {
    mapRef.current?.zoomOut();
  };

  const handleRecenter = () => {
    const map = mapRef.current;
    if (!map) return;
    if (onAutoFollowChange) {
      onAutoFollowChange(true);
    }
    if (captainPosition) {
      map.setView(
        [captainPosition.lat, captainPosition.lng],
        Math.max(map.getZoom(), 16),
        { animate: true }
      );
    }
  };

  const handleFitRoute = () => {
    const map = mapRef.current;
    if (!map || !routeCoordinates || routeCoordinates.length < 2) return;
    if (onAutoFollowChange) {
      onAutoFollowChange(false);
    }
    const bounds = L.latLngBounds(routeCoordinates);
    map.fitBounds(bounds, { padding: [44, 44], animate: true });
  };

  const pickPromptText = (() => {
    if (mapPickMode === 'preview') {
      return 'Tap anywhere on the map to set preview position';
    }
    if (mapPickMode === 'pickup') {
      return 'Tap anywhere on the map to set passenger Pickup';
    }
    if (mapPickMode === 'destination') {
      return 'Tap anywhere on the map to set passenger Destination';
    }
    return null;
  })();

  return (
    <div
      className={`map-stage-area ${mapPickMode ? 'is-pick-cursor' : ''}`}
    >
      <div
        ref={containerRef}
        className="leaflet-map-container"
        role="region"
        aria-label="Interactive OpenStreetMap view"
      />

      <div className="map-floating-top">
        <div className="location-chip">
          <span
            className={`gps-pulse ${
              hasLiveGps && isOnline
                ? 'is-active'
                : isPreviewMode
                  ? 'is-preview'
                  : 'is-paused'
            }`}
            aria-hidden="true"
          />
          <span>{statusLabel}</span>
        </div>

        {pickPromptText && (
          <div className="pick-mode-banner">{pickPromptText}</div>
        )}
      </div>

      <div
        className="map-controls-stack"
        aria-label="Map zoom and recenter controls"
      >
        {routeCoordinates && routeCoordinates.length >= 2 && (
          <button
            type="button"
            className="map-ctrl-btn map-fit-btn"
            onClick={handleFitRoute}
            aria-label="Fit entire route on screen"
            title="Fit route"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              aria-hidden="true"
            >
              <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
            </svg>
          </button>
        )}
        <button
          type="button"
          className="map-ctrl-btn"
          onClick={handleZoomIn}
          aria-label="Zoom in"
        >
          +
        </button>
        <button
          type="button"
          className="map-ctrl-btn"
          onClick={handleZoomOut}
          aria-label="Zoom out"
        >
          &minus;
        </button>
        <button
          type="button"
          className={`map-ctrl-btn map-recenter-btn ${
            autoFollow ? 'is-following' : ''
          }`}
          onClick={handleRecenter}
          aria-label={
            autoFollow ? 'Auto-centering active' : 'Recenter map on Captain'
          }
          title={autoFollow ? 'Auto-following' : 'Recenter map'}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
          </svg>
        </button>
      </div>
    </div>
  );
}
