"use client";

import React, { useEffect, useState, useMemo } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Circle,
  Polyline,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import { MOCK_PEKON_LIST } from "@/lib/mock-data";
import { Badge } from "@/components/ui/badge";

// Inisialisasi ikon bawaan Leaflet secara aman di browser
if (typeof window !== "undefined") {
  delete (L.Icon.Default.prototype as any)._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  });
}

export interface CommuterLiveRoute {
  id: string;
  commuterName?: string;
  originName: string;
  destinationName: string;
  currentLat: number;
  currentLng: number;
  destLat?: number;
  destLng?: number;
  isActive?: boolean;
}

export type PekonMapItem = (typeof MOCK_PEKON_LIST)[number];

export interface PekonMapProps {
  pekonList?: PekonMapItem[];
  selectedPekonId?: string;
  showHeatmap?: boolean;
  className?: string;
  activeRoutes?: CommuterLiveRoute[];
  isLive?: boolean;
  onSelectPekon?: (pekonId: string) => void;
}

const createCustomIcon = (color: string, isSelected: boolean = false) => {
  const size = isSelected ? 30 : 24;
  return L.divIcon({
    className: "custom-map-marker",
    html: `<div style="
      background-color: ${color};
      width: ${size}px;
      height: ${size}px;
      border-radius: 50%;
      border: 3px solid white;
      box-shadow: 0 2px 10px rgba(0,0,0,0.45);
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.3s ease;
    "><div style="background-color: white; width: 6px; height: 6px; border-radius: 50%;"></div></div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
};

const createCourierIcon = () => {
  return L.divIcon({
    className: "custom-courier-marker",
    html: `<div style="
      background-color: #F59E0B;
      width: 30px;
      height: 30px;
      border-radius: 50%;
      border: 3px solid white;
      box-shadow: 0 0 12px rgba(245, 158, 11, 0.7);
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
    ">
      <span style="font-size: 14px; line-height: 1;">🛵</span>
      <span style="
        position: absolute;
        top: -2px;
        right: -2px;
        width: 10px;
        height: 10px;
        background-color: #10B981;
        border-radius: 50%;
        border: 2px solid white;
      "></span>
    </div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -15],
  });
};

function MapController({
  selectedCoords,
}: {
  selectedCoords?: [number, number] | null;
}) {
  const map = useMap();

  useEffect(() => {
    if (selectedCoords) {
      map.flyTo(selectedCoords, 13, { duration: 1.2 });
    }
  }, [selectedCoords, map]);

  return null;
}

export default function PekonMapClient({
  pekonList = MOCK_PEKON_LIST,
  selectedPekonId,
  showHeatmap = false,
  className = "h-[360px] w-full rounded-xl overflow-hidden border border-border/60 relative",
  activeRoutes = [],
  isLive = true,
  onSelectPekon,
}: PekonMapProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const defaultCenter: [number, number] = useMemo(() => [-5.358, 104.975], []);

  const selectedCoords = useMemo<[number, number] | null>(() => {
    if (!selectedPekonId) return null;
    const p = pekonList.find((item) => item.id === selectedPekonId);
    return p ? [p.latitude, p.longitude] : null;
  }, [selectedPekonId, pekonList]);

  if (!mounted) {
    return (
      <div
        className={`${className} bg-muted/40 animate-pulse flex items-center justify-center text-xs text-muted-foreground`}
      >
        Memuat Peta Geospasial Kabupaten Pringsewu...
      </div>
    );
  }

  return (
    <div className={className}>
      {/* Overlay Telemetri Real-Time */}
      <div className="absolute top-3 right-3 z-[1000] flex items-center gap-2 bg-background/85 backdrop-blur-md px-2.5 py-1 rounded-md border border-border/70 text-[11px] shadow-sm pointer-events-none">
        <span className="relative flex h-2 w-2">
          {isLive && (
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          )}
          <span
            className={`relative inline-flex rounded-full h-2 w-2 ${
              isLive ? "bg-emerald-500" : "bg-muted-foreground"
            }`}
          ></span>
        </span>
        <span className="font-medium text-foreground">
          {isLive ? "Telemetri Geospasial Live" : "Data Statis"}
        </span>
      </div>

      <MapContainer
        center={defaultCenter}
        zoom={11}
        scrollWheelZoom={false}
        style={{ height: "100%", width: "100%" }}
      >
        <MapController selectedCoords={selectedCoords} />

        <TileLayer
          attribution='&copy; <a href="https://carto.com/">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />

        {/* Marker Pekon */}
        {pekonList.map((pekon) => {
          const isSelected = selectedPekonId === pekon.id;
          const markerColor = isSelected ? "#00D285" : "#0284c7";

          return (
            <React.Fragment key={pekon.id}>
              <Marker
                position={[pekon.latitude, pekon.longitude]}
                icon={createCustomIcon(markerColor, isSelected)}
                eventHandlers={{
                  click: () => onSelectPekon?.(pekon.id),
                }}
              >
                <Popup>
                  <div className="p-1.5 space-y-1.5 text-xs">
                    <div className="font-bold text-slate-900 border-b pb-1">
                      {pekon.namaPekon}
                    </div>
                    <div className="text-slate-600">
                      Kecamatan: <span className="font-medium">{pekon.kecamatan}</span>
                    </div>
                    <div className="text-slate-600">
                      BUMDes: <span className="font-medium">{pekon.namaBumdes}</span>
                    </div>
                    <div className="pt-1 flex flex-wrap gap-1">
                      <Badge
                        variant="outline"
                        className="text-[10px] bg-emerald-50 text-emerald-700 border-emerald-300"
                      >
                        {pekon.totalLoansApproved} Modal Disetujui
                      </Badge>
                      {pekon.stuntingRiskCount !== undefined && (
                        <Badge
                          variant="outline"
                          className="text-[10px] bg-rose-50 text-rose-700 border-rose-300"
                        >
                          {pekon.stuntingRiskCount} Risiko Stunting
                        </Badge>
                      )}
                    </div>
                  </div>
                </Popup>
              </Marker>

              {showHeatmap && (
                <Circle
                  center={[pekon.latitude, pekon.longitude]}
                  radius={Math.max((pekon.totalLoansApproved || 10) * 120, 800)}
                  pathOptions={{
                    fillColor: markerColor,
                    fillOpacity: 0.15,
                    color: markerColor,
                    weight: 1.5,
                  }}
                />
              )}
            </React.Fragment>
          );
        })}

        {/* Marker Rute Real-time Nebeng-Jastip Kurir */}
        {activeRoutes.map((route) => (
          <React.Fragment key={route.id}>
            <Marker
              position={[route.currentLat, route.currentLng]}
              icon={createCourierIcon()}
            >
              <Popup>
                <div className="p-1.5 space-y-1 text-xs">
                  <div className="font-bold text-amber-700 flex items-center gap-1">
                    <span>🛵</span> {route.commuterName || "Komuter Jastip"}
                  </div>
                  <div className="text-slate-600">
                    Rute: {route.originName} &rarr; {route.destinationName}
                  </div>
                  <Badge variant="outline" className="text-[10px] bg-amber-50 text-amber-700 border-amber-300">
                    Bergerak Aktif
                  </Badge>
                </div>
              </Popup>
            </Marker>

            {route.destLat && route.destLng && (
              <Polyline
                positions={[
                  [route.currentLat, route.currentLng],
                  [route.destLat, route.destLng],
                ]}
                pathOptions={{
                  color: "#F59E0B",
                  weight: 3,
                  dashArray: "6, 8",
                  opacity: 0.8,
                }}
              />
            )}
          </React.Fragment>
        ))}
      </MapContainer>
    </div>
  );
}