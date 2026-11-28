'use client';

import React, { useEffect, useMemo } from 'react';
import { MapContainer, Marker, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { CivicReport } from '@/types/civic';
import type { Coordinates } from '@/lib/geo';

// ---------------------------------------------------------------------------
// Map tile configuration
// ---------------------------------------------------------------------------
//
// Primary:  OpenStreetMap (keyless, works on localhost & production).
// Optional: CARTO dark basemap when NEXT_PUBLIC_CARTO_API_KEY is set.
//           Set NEXT_PUBLIC_MAP_PROVIDER=carto in .env.local to opt-in.
//
// NEVER put a secret key in NEXT_PUBLIC_* — only a restricted map-only key.
// ---------------------------------------------------------------------------

const CARTO_KEY = process.env.NEXT_PUBLIC_CARTO_API_KEY ?? '';
const MAP_PROVIDER = process.env.NEXT_PUBLIC_MAP_PROVIDER ?? 'osm';

type TileConfig = { url: string; attribution: string };

function getTileConfig(preferDark: boolean): TileConfig {
  if (MAP_PROVIDER === 'carto' && CARTO_KEY) {
    // CARTO dark or light basemap with explicit API key
    const style = preferDark ? 'dark_all' : 'rastertiles/voyager';
    return {
      url: `https://{s}.basemaps.cartocdn.com/${style}/{z}/{x}/{y}{r}.png?key=${CARTO_KEY}`,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
    };
  }
  // Default: OpenStreetMap — no key required, works on localhost
  return {
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
  };
}

interface LeafletCanvasProps {
  reports: CivicReport[];
  center: Coordinates;
  onSelectReport: (report: CivicReport) => void;
  compact?: boolean;
}

function MapSyncHelper({ center }: { center: Coordinates }) {
  const map = useMap();

  useEffect(() => {
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 150);
    return () => clearTimeout(timer);
  }, [map]);

  useEffect(() => {
    map.setView([center.lat, center.lng], map.getZoom(), { animate: true });
  }, [center.lat, center.lng, map]);

  return null;
}

function createPinIcon(status: CivicReport['status']) {
  const color =
    status === 'resolved'
      ? '#10B981'
      : status === 'overdue'
      ? '#F43F5E'
      : '#F59E0B';

  const pulseClass = status === 'overdue' ? 'civic-pin-pulse' : '';

  return L.divIcon({
    className: 'civicsnap-div-icon',
    html: `
      <div style="position:relative;width:24px;height:24px;display:flex;align-items:center;justify-content:center;">
        ${
          status === 'overdue'
            ? `<span class="${pulseClass}" style="position:absolute;inset:0;border-radius:9999px;background:${color};opacity:0.45;"></span>`
            : ''
        }
        <span style="position:relative;width:14px;height:14px;border-radius:9999px;background:${color};border:2px solid #FFFFFF;box-shadow:0 2px 6px rgba(0,0,0,0.45);"></span>
      </div>
    `,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
}

function createUserLocationIcon() {
  return L.divIcon({
    className: 'civicsnap-div-icon',
    html: `
      <div title="Your GPS Location" style="position:relative;width:22px;height:22px;display:flex;align-items:center;justify-content:center;">
        <span style="position:absolute;inset:0;border-radius:9999px;background:#3B82F6;opacity:0.28;"></span>
        <span style="position:relative;width:11px;height:11px;border-radius:9999px;background:#3B82F6;border:2px solid #FFFFFF;box-shadow:0 0 8px rgba(59,130,246,0.85);"></span>
      </div>
    `,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
  });
}

export default function LeafletCanvas({
  reports,
  center,
  onSelectReport,
  compact = false,
}: LeafletCanvasProps) {
  // Derive tile config: OSM by default, CARTO only when key + provider are set.
  // This runs at module evaluation time (no theme-dependent switching) so the
  // correct tiles are requested from the very first render, with no
  // "API KEY REQUIRED" flash from CARTO's keyless watermark tiles.
  const preferDark = MAP_PROVIDER === 'carto' && Boolean(CARTO_KEY);
  const { url: tileUrl, attribution } = getTileConfig(preferDark);

  const icons = useMemo(
    () => ({
      active: createPinIcon('active'),
      overdue: createPinIcon('overdue'),
      resolved: createPinIcon('resolved'),
      user: createUserLocationIcon(),
    }),
    []
  );

  return (
    <MapContainer
      center={[center.lat, center.lng]}
      zoom={compact ? 4 : 5}
      scrollWheelZoom={!compact}
      zoomControl={!compact}
      attributionControl={!compact}
      className={compact ? 'w-full h-36 z-10' : 'w-full h-[420px] md:h-[520px] rounded-xl z-10'}
    >
      <MapSyncHelper center={center} />
      <TileLayer
        attribution={attribution}
        url={tileUrl}
        maxZoom={19}
        eventHandlers={{
          tileerror: (e) => {
            console.warn('[LeafletCanvas] Tile load error:', e);
          },
        }}
      />
      <Marker
        position={[center.lat, center.lng]}
        icon={icons.user}
        interactive={false}
      />
      {reports.map((report) => (
        <Marker
          key={report.id}
          position={[report.lat, report.lng]}
          icon={icons[report.status]}
          eventHandlers={{
            click: () => onSelectReport(report),
          }}
        />
      ))}
    </MapContainer>
  );
}
