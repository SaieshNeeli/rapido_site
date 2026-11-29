import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const OSM_TILE_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

function createTextNode(text) {
  const span = document.createElement('span');
  span.textContent = text;
  return span;
}

export default function MapView({
  captainPosition,
  hasLiveGps = false,
  isOnline,
  autoFollow = true,
  onAutoFollowChange,
  statusLabel,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const captainMarkerRef = useRef(null);
  const autoFollowRef = useRef(autoFollow);

  useEffect(() => {
    autoFollowRef.current = autoFollow;
  }, [autoFollow]);

  // Initialize Leaflet map once on mount
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return undefined;

    const map = L.map(containerRef.current, {
      center: [captainPosition.lat, captainPosition.lng],
      zoom: 15,
      zoomControl: false,
      attributionControl: true,
    });

    L.tileLayer(OSM_TILE_URL, {
      attribution: OSM_ATTRIBUTION,
      maxZoom: 19,
    }).addTo(map);

    const icon = L.divIcon({
      className: `captain-leaflet-marker ${
        isOnline ? 'is-online' : 'is-offline'
      }`,
      html: '',
      iconSize: [42, 42],
      iconAnchor: [21, 21],
    });

    const marker = L.marker([captainPosition.lat, captainPosition.lng], {
      icon,
      keyboard: false,
    }).addTo(map);

    marker.bindTooltip(
      createTextNode(
        hasLiveGps ? 'Captain (Live GPS)' : 'Default Map Preview Center'
      ),
      { direction: 'top', offset: [0, -18] }
    );

    map.on('dragstart', () => {
      if (autoFollowRef.current && onAutoFollowChange) {
        onAutoFollowChange(false);
      }
    });

    mapRef.current = map;
    captainMarkerRef.current = marker;

    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize();
    });
    resizeObserver.observe(containerRef.current);

    return () => {
      resizeObserver.disconnect();
      map.remove();
      mapRef.current = null;
      captainMarkerRef.current = null;
    };
  }, []);

  // Update captain marker icon & tooltip when online state or GPS flag changes
  useEffect(() => {
    const marker = captainMarkerRef.current;
    if (!marker) return;

    marker.setIcon(
      L.divIcon({
        className: `captain-leaflet-marker ${
          isOnline ? 'is-online' : 'is-offline'
        }`,
        html: '',
        iconSize: [42, 42],
        iconAnchor: [21, 21],
      })
    );

    marker.setTooltipContent(
      createTextNode(
        hasLiveGps ? 'Captain (Live GPS)' : 'Default Map Preview Center'
      )
    );
  }, [isOnline, hasLiveGps]);

  // Update marker position and pan map when autoFollow is enabled
  useEffect(() => {
    const map = mapRef.current;
    const marker = captainMarkerRef.current;
    if (!map || !marker || !captainPosition) return;

    const nextLatLng = [captainPosition.lat, captainPosition.lng];
    marker.setLatLng(nextLatLng);

    if (autoFollow) {
      map.panTo(nextLatLng, { animate: true, duration: 0.45 });
    }
  }, [captainPosition, autoFollow]);

  const handleZoomIn = () => {
    mapRef.current?.zoomIn();
  };

  const handleZoomOut = () => {
    mapRef.current?.zoomOut();
  };

  const handleRecenter = () => {
    const map = mapRef.current;
    if (!map || !captainPosition) return;
    if (onAutoFollowChange) {
      onAutoFollowChange(true);
    }
    map.setView([captainPosition.lat, captainPosition.lng], Math.max(map.getZoom(), 15), {
      animate: true,
    });
  };

  return (
    <div className="map-stage-area">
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
              hasLiveGps && isOnline ? 'is-active' : 'is-paused'
            }`}
            aria-hidden="true"
          />
          <span>{statusLabel}</span>
        </div>
      </div>

      <div className="map-controls-stack" aria-label="Map zoom and recenter controls">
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
