// Frontend/src/components/MapboxMap.tsx
import { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';

// Get token from environment variable
mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN;

// Vaniyambadi coordinates
const VANIYAMBADI_CENTER: [number, number] = [78.6197, 12.6819]; // [lng, lat]

interface MapboxMapProps {
  buses?: any[];
  playerPosition?: { lat: number; lng: number } | null;
  playerStop?: number | null;
}

const MapboxMap = ({ buses = [], playerPosition, playerStop }: MapboxMapProps) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const busMarkersRef = useRef<Map<string, mapboxgl.Marker>>(new Map());
  const playerMarkerRef = useRef<mapboxgl.Marker | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);

  // Initialize map
  useEffect(() => {
    if (!mapContainer.current) return;
    if (map.current) return; // Initialize only once

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/streets-v12', // or 'light-v11', 'dark-v11', 'satellite-v9'
      center: VANIYAMBADI_CENTER,
      zoom: 13,
    });

    // Add navigation controls
    map.current.addControl(new mapboxgl.NavigationControl(), 'top-right');

    // Wait for map to load
    map.current.on('load', () => {
      setMapLoaded(true);
      console.log('✅ Mapbox loaded successfully');
    });

    return () => {
      map.current?.remove();
    };
  }, []);

  // Update bus markers
  useEffect(() => {
    if (!map.current || !mapLoaded) return;

    // Remove old markers that are no longer in the list
    const currentBusIds = new Set(buses.map(b => b.bus_id));
    busMarkersRef.current.forEach((marker, busId) => {
      if (!currentBusIds.has(busId)) {
        marker.remove();
        busMarkersRef.current.delete(busId);
      }
    });

    // Update or create markers
    buses.forEach(bus => {
      const busId = bus.bus_id;
      const position = gridToLatLng(bus.position.x, bus.position.y);

      let marker = busMarkersRef.current.get(busId);

      if (marker) {
        // Update existing marker position
        marker.setLngLat([position.lng, position.lat]);
      } else {
        // Create new marker
        const el = document.createElement('div');
        el.className = 'bus-marker';
        el.style.width = '20px';
        el.style.height = '20px';
        el.style.borderRadius = '50%';
        el.style.backgroundColor = bus.color || '#3b82f6';
        el.style.border = '2px solid white';
        el.style.cursor = 'pointer';
        el.style.boxShadow = '0 2px 4px rgba(0,0,0,0.3)';

        // Create popup
        const popup = new mapboxgl.Popup({ offset: 25 }).setHTML(`
          <div style="padding: 8px; min-width: 150px;">
            <strong style="font-size: 14px;">${bus.bus_name}</strong><br/>
            <span style="font-size: 12px;">
              Occupancy: ${bus.occupancy}/${bus.capacity}<br/>
              Stop: ${bus.current_stop}
            </span>
          </div>
        `);

        marker = new mapboxgl.Marker(el)
          .setLngLat([position.lng, position.lat])
          .setPopup(popup)
          .addTo(map.current!);

        busMarkersRef.current.set(busId, marker);
      }
    });
  }, [buses, mapLoaded]);

  // Update player marker
  useEffect(() => {
    if (!map.current || !mapLoaded || !playerPosition) return;

    if (playerMarkerRef.current) {
      // Update position
      playerMarkerRef.current.setLngLat([playerPosition.lng, playerPosition.lat]);
    } else {
      // Create player marker
      const el = document.createElement('div');
      el.className = 'player-marker';
      el.style.width = '24px';
      el.style.height = '24px';
      el.style.borderRadius = '50%';
      el.style.backgroundColor = '#a855f7';
      el.style.border = '3px solid white';
      el.style.boxShadow = '0 0 10px rgba(168, 85, 247, 0.6)';
      el.style.animation = 'pulse 2s infinite';

      const popup = new mapboxgl.Popup({ offset: 25 }).setHTML(`
        <div style="padding: 8px;">
          <strong>Your Location</strong><br/>
          <span style="font-size: 12px;">Bus Stop ${playerStop || 'Unknown'}</span>
        </div>
      `);

      playerMarkerRef.current = new mapboxgl.Marker(el)
        .setLngLat([playerPosition.lng, playerPosition.lat])
        .setPopup(popup)
        .addTo(map.current);

      // Center map on player
      map.current.flyTo({
        center: [playerPosition.lng, playerPosition.lat],
        zoom: 15,
        duration: 1500,
      });
    }
  }, [playerPosition, playerStop, mapLoaded]);

  return (
    <>
      <div ref={mapContainer} className="w-full h-full" />
      
      {/* Add pulse animation */}
      <style>{`
        @keyframes pulse {
          0%, 100% {
            transform: scale(1);
            opacity: 1;
          }
          50% {
            transform: scale(1.1);
            opacity: 0.8;
          }
        }
      `}</style>
    </>
  );
};

// Convert mini world grid coordinates to real lat/lng
const gridToLatLng = (gridX: number, gridY: number) => {
  const cellSize = 150;
  const gridWidth = 12;
  const gridHeight = 8;

  // Normalize to 0-1
  const normX = gridX / (gridWidth * cellSize);
  const normY = gridY / (gridHeight * cellSize);

  // Convert to lat/lng offset (approximate 2km x 2km area)
  const latOffset = (0.5 - normY) * 0.018; // Inverted Y (grid Y increases downward)
  const lngOffset = (normX - 0.5) * 0.018;

  return {
    lat: VANIYAMBADI_CENTER[1] + latOffset,
    lng: VANIYAMBADI_CENTER[0] + lngOffset,
  };
};

export default MapboxMap;