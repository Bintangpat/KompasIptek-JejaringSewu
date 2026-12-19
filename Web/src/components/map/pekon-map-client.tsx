"use client";

import React, { useEffect, useState, useMemo, useCallback } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Circle,
  Polyline,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import { useTheme } from "next-themes";
import { MOCK_PEKON_LIST } from "@/lib/mock-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Crosshair, RotateCcw, Check, X, Filter } from "lucide-react";

// Inisialisasi ikon bawaan Leaflet secara aman di browser
if (typeof window !== "undefined") {
  delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })._getIconUrl;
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

export interface PekonMapItem {
  id: string;
  kodeKemendagri?: string;
  namaPekon: string;
  kecamatan: string;
  kabupaten?: string;
  namaBumdes?: string | null;
  latitude: number | string;
  longitude: number | string;
  totalWarga?: number;
  totalLoansApproved?: number;
  avgCreditScore?: number;
  stuntingRiskCount?: number;
  balitaSasaran?: number;
  paketTersalurkan?: number;
  persentaseSelesai?: number;
  status?: "TERKENDALI" | "PERLU_INTERVENSI_LEBIH";
}

interface NormalizedPekon extends Omit<PekonMapItem, "latitude" | "longitude"> {
  latitude: number;
  longitude: number;
}

export type PekonMapMode = "economy" | "stunting";

export interface PekonMapProps {
  pekonList?: PekonMapItem[];
  selectedPekonId?: string | null;
  showHeatmap?: boolean;
  mode?: PekonMapMode;
  className?: string;
  activeRoutes?: CommuterLiveRoute[];
  isLive?: boolean;
  showControls?: boolean;
  editable?: boolean;
  onSelectPekon?: (pekonId: string) => void;
  onUpdateCoordinates?: (
    pekonId: string,
    latitude: number,
    longitude: number
  ) => Promise<void> | void;
}

const PRINGSEWU_DEFAULT_CENTER: [number, number] = [-5.348, 104.975];

const createCustomIcon = (
  color: string,
  isSelected: boolean = false,
  isEditing: boolean = false
) => {
  const size = isSelected ? 30 : 22;
  const ring = isEditing
    ? "0 0 0 4px rgba(245, 158, 11, 0.45), 0 3px 12px rgba(0,0,0,0.5)"
    : isSelected
    ? "0 0 0 4px rgba(0, 210, 133, 0.35), 0 3px 12px rgba(0,0,0,0.45)"
    : "0 2px 8px rgba(0,0,0,0.4)";

  return L.divIcon({
    className: "custom-map-marker",
    html: `<div style="
      background-color: ${color};
      width: ${size}px;
      height: ${size}px;
      border-radius: 50%;
      border: 2.5px solid white;
      box-shadow: ${ring};
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.25s ease;
    "><div style="background-color: white; width: ${isSelected ? 7 : 5}px; height: ${isSelected ? 7 : 5}px; border-radius: 50%;"></div></div>`,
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
  boundsPoints,
  fitTrigger,
}: {
  selectedCoords?: [number, number] | null;
  boundsPoints: [number, number][];
  fitTrigger: number;
}) {
  const map = useMap();

  // Auto-fit bounds agar seluruh titik pekon aktif selalu tercakup dalam viewport
  useEffect(() => {
    if (boundsPoints.length === 0) return;

    if (boundsPoints.length === 1) {
      map.flyTo(boundsPoints[0], 13, { duration: 0.9 });
      return;
    }

    const bounds = L.latLngBounds(boundsPoints);
    map.fitBounds(bounds, {
      padding: [36, 36],
      maxZoom: 13,
      animate: true,
    });
  }, [boundsPoints, fitTrigger, map]);

  // Smooth flyTo ketika satu Pekon dipilih
  useEffect(() => {
    if (selectedCoords) {
      map.flyTo(selectedCoords, 13, { duration: 1.0 });
    }
  }, [selectedCoords, map]);

  return null;
}

function MapClickPicker({
  active,
  onPick,
}: {
  active: boolean;
  onPick: (lat: number, lng: number) => void;
}) {
  useMapEvents({
    click(e) {
      if (active) {
        onPick(Number(e.latlng.lat.toFixed(6)), Number(e.latlng.lng.toFixed(6)));
      }
    },
  });
  return null;
}

export default function PekonMapClient({
  pekonList = MOCK_PEKON_LIST,
  selectedPekonId,
  showHeatmap = false,
  mode = "economy",
  className = "h-[360px] w-full rounded-xl overflow-hidden border border-border/60 relative",
  activeRoutes = [],
  isLive = true,
  showControls = true,
  editable = false,
  onSelectPekon,
  onUpdateCoordinates,
}: PekonMapProps) {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [selectedKecamatan, setSelectedKecamatan] = useState<string>("ALL");
  const [fitTrigger, setFitTrigger] = useState<number>(0);

  // State Hybrid Pinpoint Correction Mode
  const [isPinpointMode, setIsPinpointMode] = useState(false);
  const [draftCoord, setDraftCoord] = useState<{
    pekonId: string;
    lat: number;
    lng: number;
  } | null>(null);
  const [isSavingCoord, setIsSavingCoord] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Normalisasi defensif koordinat dari Prisma Decimal / string / number
  const validPekons = useMemo<NormalizedPekon[]>(() => {
    if (!Array.isArray(pekonList)) return [];
    return pekonList
      .map((item) => {
        const lat = Number(item.latitude);
        const lng = Number(item.longitude);
        if (!Number.isFinite(lat) || !Number.isFinite(lng) || (lat === 0 && lng === 0)) {
          return null;
        }
        return {
          ...item,
          latitude: lat,
          longitude: lng,
        };
      })
      .filter((item): item is NormalizedPekon => item !== null);
  }, [pekonList]);

  // Daftar unik kecamatan untuk filter cepat (mendukung 9 sampai 131+ pekon)
  const kecamatanOptions = useMemo(() => {
    const set = new Set<string>();
    for (const p of validPekons) {
      if (p.kecamatan) set.add(p.kecamatan);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [validPekons]);

  const filteredPekons = useMemo(() => {
    if (selectedKecamatan === "ALL") return validPekons;
    return validPekons.filter((p) => p.kecamatan === selectedKecamatan);
  }, [validPekons, selectedKecamatan]);

  const boundsPoints = useMemo<[number, number][]>(
    () => filteredPekons.map((p) => [p.latitude, p.longitude]),
    [filteredPekons]
  );

  const selectedPekon = useMemo(
    () => validPekons.find((item) => item.id === selectedPekonId) || null,
    [selectedPekonId, validPekons]
  );

  const selectedCoords = useMemo<[number, number] | null>(() => {
    if (!selectedPekon) return null;
    return [selectedPekon.latitude, selectedPekon.longitude];
  }, [selectedPekon]);

  const handleResetView = useCallback(() => {
    setSelectedKecamatan("ALL");
    setFitTrigger((prev) => prev + 1);
  }, []);

  const handleStartPinpoint = useCallback(() => {
    if (!selectedPekon) {
      const first = filteredPekons[0];
      if (first) {
        onSelectPekon?.(first.id);
        setDraftCoord({
          pekonId: first.id,
          lat: first.latitude,
          lng: first.longitude,
        });
      }
    } else {
      setDraftCoord({
        pekonId: selectedPekon.id,
        lat: selectedPekon.latitude,
        lng: selectedPekon.longitude,
      });
    }
    setIsPinpointMode(true);
  }, [selectedPekon, filteredPekons, onSelectPekon]);

  const handleCancelPinpoint = useCallback(() => {
    setIsPinpointMode(false);
    setDraftCoord(null);
  }, []);

  const handleSavePinpoint = useCallback(async () => {
    if (!draftCoord || !onUpdateCoordinates) return;
    setIsSavingCoord(true);
    try {
      await onUpdateCoordinates(draftCoord.pekonId, draftCoord.lat, draftCoord.lng);
      setIsPinpointMode(false);
      setDraftCoord(null);
    } finally {
      setIsSavingCoord(false);
    }
  }, [draftCoord, onUpdateCoordinates]);

  const handleMapClickPick = useCallback(
    (lat: number, lng: number) => {
      if (!isPinpointMode) return;
      const targetId = draftCoord?.pekonId || selectedPekon?.id || filteredPekons[0]?.id;
      if (!targetId) return;
      setDraftCoord({ pekonId: targetId, lat, lng });
    },
    [isPinpointMode, draftCoord, selectedPekon, filteredPekons]
  );

  const tileUrl =
    resolvedTheme === "dark"
      ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
      : "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png";

  const getMarkerColor = (pekon: NormalizedPekon, isSelected: boolean) => {
    if (isPinpointMode && draftCoord?.pekonId === pekon.id) return "#f59e0b";
    if (mode === "stunting") {
      if (pekon.status === "PERLU_INTERVENSI_LEBIH") return "#e11d48";
      return isSelected ? "#00D285" : "#10b981";
    }
    return isSelected ? "#00D285" : "#0284c7";
  };

  const getCircleRadius = (pekon: NormalizedPekon) => {
    if (mode === "stunting") {
      const target = pekon.balitaSasaran ?? pekon.stuntingRiskCount ?? 5;
      return Math.min(Math.max(target * 110, 650), 2600);
    }
    const metric = pekon.totalLoansApproved || Math.round((pekon.totalWarga || 100) / 80);
    return Math.min(Math.max(metric * 110, 750), 2600);
  };

  if (!mounted) {
    return (
      <div
        className={`${className} bg-muted/40 animate-pulse flex items-center justify-center text-xs text-muted-foreground`}
      >
        Memuat Peta Geospasial Kabupaten Pringsewu...
      </div>
    );
  }

  const editingPekonName = draftCoord
    ? validPekons.find((p) => p.id === draftCoord.pekonId)?.namaPekon
    : null;

  return (
    <div className={`relative ${className}`}>
      {/* Toolbar Atas Kiri: Filter Kecamatan & Reset View */}
      {showControls && (
        <div className="absolute top-3 left-12 z-[1000] flex flex-wrap items-center gap-1.5">
          {kecamatanOptions.length > 1 && (
            <label className="flex items-center gap-1.5 bg-background/90 backdrop-blur-md px-2 py-1 rounded-md border border-border/70 text-[11px] shadow-sm">
              <Filter className="h-3 w-3 text-muted-foreground shrink-0" />
              <select
                aria-label="Filter Kecamatan"
                value={selectedKecamatan}
                onChange={(e) => setSelectedKecamatan(e.target.value)}
                className="bg-transparent text-foreground font-medium focus:outline-none cursor-pointer pr-1"
              >
                <option value="ALL" className="bg-background text-foreground">
                  Semua Kecamatan ({validPekons.length})
                </option>
                {kecamatanOptions.map((kec) => (
                  <option key={kec} value={kec} className="bg-background text-foreground">
                    Kec. {kec}
                  </option>
                ))}
              </select>
            </label>
          )}

          <button
            type="button"
            onClick={handleResetView}
            title="Sesuaikan tampilan ke seluruh titik pekon"
            className="inline-flex items-center gap-1 bg-background/90 hover:bg-muted backdrop-blur-md px-2 py-1 rounded-md border border-border/70 text-[11px] font-medium text-foreground shadow-sm transition-colors"
          >
            <RotateCcw className="h-3 w-3" />
            <span className="hidden sm:inline">Fit Semua</span>
          </button>

          {editable && onUpdateCoordinates && !isPinpointMode && (
            <button
              type="button"
              onClick={handleStartPinpoint}
              title="Koreksi titik koordinat Balai Pekon / Posko BUMDes"
              className="inline-flex items-center gap-1 bg-amber-500/90 hover:bg-amber-500 text-slate-950 backdrop-blur-md px-2 py-1 rounded-md border border-amber-400 text-[11px] font-semibold shadow-sm transition-colors"
            >
              <Crosshair className="h-3 w-3" />
              <span>Koreksi Titik</span>
            </button>
          )}
        </div>
      )}

      {/* Overlay Telemetri Real-Time (Kanan Atas) */}
      <div className="absolute top-3 right-3 z-[1000] flex items-center gap-2 bg-background/90 backdrop-blur-md px-2.5 py-1 rounded-md border border-border/70 text-[11px] shadow-sm pointer-events-none">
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
          {filteredPekons.length} Titik Pekon
        </span>
      </div>

      {/* Overlay Bar Mode Hybrid Pinpoint (Bawah) */}
      {isPinpointMode && draftCoord && (
        <div className="absolute bottom-3 left-3 right-3 z-[1000] flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-background/95 backdrop-blur-md px-3 py-2 rounded-lg border border-amber-500/60 shadow-lg text-xs">
          <div className="space-y-0.5">
            <div className="font-semibold text-foreground flex items-center gap-1.5">
              <Crosshair className="h-3.5 w-3.5 text-amber-500" />
              <span>Mode Koreksi Titik: {editingPekonName || "Pekon Terpilih"}</span>
            </div>
            <div className="text-[11px] text-muted-foreground font-mono">
              Klik peta atau seret marker • Lat: {draftCoord.lat.toFixed(6)}, Lng:{" "}
              {draftCoord.lng.toFixed(6)}
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleCancelPinpoint}
              disabled={isSavingCoord}
              className="h-7 px-2.5 text-[11px] gap-1"
            >
              <X className="h-3 w-3" />
              Batal
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handleSavePinpoint}
              disabled={isSavingCoord}
              className="h-7 px-2.5 text-[11px] gap-1 bg-emerald-600 hover:bg-emerald-500 text-white"
            >
              <Check className="h-3 w-3" />
              {isSavingCoord ? "Menyimpan..." : "Simpan Titik"}
            </Button>
          </div>
        </div>
      )}

      {/* Legenda Ringkas (Kiri Bawah saat bukan mode pinpoint) */}
      {!isPinpointMode && showHeatmap && (
        <div className="absolute bottom-3 left-3 z-[1000] flex items-center gap-3 bg-background/85 backdrop-blur-md px-2.5 py-1 rounded-md border border-border/70 text-[10px] text-muted-foreground shadow-sm pointer-events-none">
          {mode === "stunting" ? (
            <>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                Terkendali
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-rose-600" />
                Perlu Intervensi
              </span>
            </>
          ) : (
            <>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-sky-600" />
                Pekon Aktif
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-[#00D285]" />
                Terpilih
              </span>
            </>
          )}
        </div>
      )}

      <MapContainer
        center={PRINGSEWU_DEFAULT_CENTER}
        zoom={11}
        preferCanvas={true}
        scrollWheelZoom={false}
        style={{ height: "100%", width: "100%" }}
      >
        <MapController
          selectedCoords={selectedCoords}
          boundsPoints={boundsPoints}
          fitTrigger={fitTrigger}
        />

        <MapClickPicker active={isPinpointMode} onPick={handleMapClickPick} />

        <TileLayer
          key={resolvedTheme === "dark" ? "dark-tile" : "light-tile"}
          attribution='&copy; <a href="https://carto.com/">CARTO</a>'
          url={tileUrl}
        />

        {/* Marker Pekon */}
        {filteredPekons.map((pekon) => {
          const isSelected = selectedPekonId === pekon.id;
          const isEditingThis = isPinpointMode && draftCoord?.pekonId === pekon.id;
          const lat = isEditingThis && draftCoord ? draftCoord.lat : pekon.latitude;
          const lng = isEditingThis && draftCoord ? draftCoord.lng : pekon.longitude;
          const markerColor = getMarkerColor(pekon, isSelected);

          return (
            <React.Fragment key={pekon.id}>
              <Marker
                position={[lat, lng]}
                draggable={isEditingThis}
                icon={createCustomIcon(markerColor, isSelected || isEditingThis, isEditingThis)}
                eventHandlers={{
                  click: () => {
                    onSelectPekon?.(pekon.id);
                    if (isPinpointMode) {
                      setDraftCoord({
                        pekonId: pekon.id,
                        lat: pekon.latitude,
                        lng: pekon.longitude,
                      });
                    }
                  },
                  dragend: (e) => {
                    if (!isEditingThis) return;
                    const marker = e.target as L.Marker;
                    const pos = marker.getLatLng();
                    setDraftCoord({
                      pekonId: pekon.id,
                      lat: Number(pos.lat.toFixed(6)),
                      lng: Number(pos.lng.toFixed(6)),
                    });
                  },
                }}
              >
                <Popup>
                  <div className="p-1.5 space-y-1.5 text-xs min-w-[190px]">
                    <div className="font-bold text-slate-900 border-b pb-1 flex items-center justify-between gap-2">
                      <span>{pekon.namaPekon}</span>
                      {pekon.kodeKemendagri && (
                        <span className="text-[10px] font-mono text-slate-500">
                          {pekon.kodeKemendagri}
                        </span>
                      )}
                    </div>
                    <div className="text-slate-600">
                      Kecamatan: <span className="font-medium">{pekon.kecamatan}</span>
                    </div>
                    {pekon.namaBumdes && (
                      <div className="text-slate-600">
                        BUMDes: <span className="font-medium">{pekon.namaBumdes}</span>
                      </div>
                    )}
                    <div className="text-[10px] font-mono text-slate-500">
                      {lat.toFixed(4)}, {lng.toFixed(4)}
                    </div>
                    <div className="pt-1 flex flex-wrap gap-1">
                      {mode === "stunting" ? (
                        <>
                          <Badge
                            variant="outline"
                            className="text-[10px] bg-rose-50 text-rose-700 border-rose-300"
                          >
                            {pekon.balitaSasaran ?? pekon.stuntingRiskCount ?? 0} Balita Sasaran
                          </Badge>
                          {pekon.persentaseSelesai !== undefined && (
                            <Badge
                              variant="outline"
                              className="text-[10px] bg-emerald-50 text-emerald-700 border-emerald-300"
                            >
                              Capaian {pekon.persentaseSelesai}%
                            </Badge>
                          )}
                        </>
                      ) : (
                        <>
                          {pekon.totalLoansApproved !== undefined && (
                            <Badge
                              variant="outline"
                              className="text-[10px] bg-emerald-50 text-emerald-700 border-emerald-300"
                            >
                              {pekon.totalLoansApproved} Modal Disetujui
                            </Badge>
                          )}
                          {pekon.stuntingRiskCount !== undefined && (
                            <Badge
                              variant="outline"
                              className="text-[10px] bg-rose-50 text-rose-700 border-rose-300"
                            >
                              {pekon.stuntingRiskCount} Risiko Stunting
                            </Badge>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </Popup>
              </Marker>

              {showHeatmap && (
                <Circle
                  center={[lat, lng]}
                  radius={getCircleRadius(pekon)}
                  pathOptions={{
                    fillColor: markerColor,
                    fillOpacity: isSelected ? 0.24 : 0.14,
                    color: markerColor,
                    weight: isSelected ? 2 : 1.25,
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
                  <Badge
                    variant="outline"
                    className="text-[10px] bg-amber-50 text-amber-700 border-amber-300"
                  >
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
