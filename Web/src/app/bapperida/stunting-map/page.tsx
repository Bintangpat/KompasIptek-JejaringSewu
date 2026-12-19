"use client";

import React, { useState, useMemo, useCallback } from "react";
import { toast } from "sonner";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { PekonMap, type PekonMapItem } from "@/components/map/pekon-map";
import { MOCK_PEKON_LIST } from "@/lib/mock-data";
import { useApiQuery } from "@/hooks/use-api-query";
import { api } from "@/lib/api-client";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { MapPin } from "lucide-react";

interface StuntingMetricItem {
  id?: string;
  kodeKemendagri?: string;
  pekon: string;
  namaPekon?: string;
  kecamatan?: string;
  namaBumdes?: string | null;
  latitude?: number;
  longitude?: number;
  balitaSasaran: number;
  paketTersalurkan: number;
  persentaseSelesai: number;
  status: "TERKENDALI" | "PERLU_INTERVENSI_LEBIH";
}

const FALLBACK_STUNTING_DATA: StuntingMetricItem[] = MOCK_PEKON_LIST.map((p, idx) => {
  const paket = Math.max(18, (p.stuntingRiskCount || 8) * 2 + (idx % 3 === 2 ? -6 : 8));
  const pct = Math.min(
    100,
    Math.round((paket / Math.max((p.stuntingRiskCount || 1) * 2.4, 1)) * 100)
  );
  return {
    id: p.id,
    kodeKemendagri: p.kodeKemendagri,
    pekon: p.namaPekon,
    namaPekon: p.namaPekon,
    kecamatan: p.kecamatan,
    namaBumdes: p.namaBumdes,
    latitude: p.latitude,
    longitude: p.longitude,
    balitaSasaran: p.stuntingRiskCount,
    paketTersalurkan: paket,
    persentaseSelesai: pct,
    status: pct >= 75 ? "TERKENDALI" : "PERLU_INTERVENSI_LEBIH",
  };
});

export default function StuntingMapPage() {
  const [selectedPekonId, setSelectedPekonId] = useState<string | null>(null);

  const {
    data: rawData,
    isLoading,
    refetch,
    setData,
  } = useApiQuery<StuntingMetricItem[]>("/authority/bapperida/stunting-map", {
    fallbackData: FALLBACK_STUNTING_DATA,
  });

  const stuntingData = Array.isArray(rawData) ? rawData : FALLBACK_STUNTING_DATA;

  // Konversi data stunting ke format PekonMapItem (mencocokkan koordinat fallback bila belum tersedia)
  const mapPekonList = useMemo<PekonMapItem[]>(() => {
    return stuntingData
      .map((item, idx) => {
        const fallbackRef = MOCK_PEKON_LIST.find(
          (m) =>
            (item.id && m.id === item.id) ||
            m.namaPekon.toLowerCase().includes(item.pekon.toLowerCase()) ||
            item.pekon.toLowerCase().includes(m.kecamatan.toLowerCase())
        );

        const lat = item.latitude ?? fallbackRef?.latitude;
        const lng = item.longitude ?? fallbackRef?.longitude;
        if (lat === undefined || lng === undefined) return null;

        return {
          id: item.id || fallbackRef?.id || `stunting-${idx}`,
          kodeKemendagri: item.kodeKemendagri || fallbackRef?.kodeKemendagri,
          namaPekon: item.namaPekon || item.pekon,
          kecamatan: item.kecamatan || fallbackRef?.kecamatan || "Pringsewu",
          namaBumdes: item.namaBumdes ?? fallbackRef?.namaBumdes,
          latitude: lat,
          longitude: lng,
          stuntingRiskCount: item.balitaSasaran,
          balitaSasaran: item.balitaSasaran,
          paketTersalurkan: item.paketTersalurkan,
          persentaseSelesai: item.persentaseSelesai,
          status: item.status,
        } as PekonMapItem;
      })
      .filter((x): x is PekonMapItem => x !== null);
  }, [stuntingData]);

  const handleUpdateCoordinates = useCallback(
    async (pekonId: string, latitude: number, longitude: number) => {
      try {
        await api.patch(`/authority/pekon/${pekonId}/coordinates`, {
          latitude,
          longitude,
        });
        setData((prev) =>
          Array.isArray(prev)
            ? prev.map((item) =>
                item.id === pekonId ? { ...item, latitude, longitude } : item
              )
            : prev
        );
        toast.success("Titik koordinat Posko Nutrisi Pekon berhasil diperbarui.");
        await refetch();
      } catch (err: any) {
        toast.error(
          err?.message || "Gagal memperbarui titik koordinat pekon."
        );
      }
    },
    [refetch, setData]
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
              Peta Sebaran Kerentanan Gizi & Intervensi Stunting
              <Badge variant="outline" className="text-xs bg-rose-500/10 text-rose-500 border-rose-500/30 font-medium">
                Geospasial BAPPERIDA
              </Badge>
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              Pemetaan intervensi nutrisi lokal tepat sasaran terintegrasi poin sirkular warga.
            </p>
          </div>
        </div>

        {/* Map Container */}
        <Card className="border-border/60 bg-card/60">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold flex items-center justify-between">
              <span className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-rose-500" />
                Sebaran Titik Kerentanan Balita & Posko BUMDes Nutrisi
              </span>
              <Badge variant="outline" className="text-[10px] text-emerald-500 border-emerald-500/40">
                Data Realtime Sinkron
              </Badge>
            </CardTitle>
            <CardDescription className="text-xs">
              Radius lingkaran merah/hijau menunjukkan tingkat kerentanan & capaian intervensi paket nutrisi per Pekon
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-[380px] w-full rounded-xl" />
            ) : (
              <PekonMap
                pekonList={mapPekonList}
                selectedPekonId={selectedPekonId}
                onSelectPekon={setSelectedPekonId}
                mode="stunting"
                showHeatmap={true}
                editable={true}
                onUpdateCoordinates={handleUpdateCoordinates}
                className="h-[380px] w-full rounded-xl overflow-hidden border border-border/60"
              />
            )}
          </CardContent>
        </Card>

        {/* Table of Intervention Matrix */}
        <Card className="border-border/60 bg-card/60">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">
              Matriks Capaian Intervensi Stunting per Pekon
            </CardTitle>
            <CardDescription className="text-xs">
              Klik salah satu baris untuk menyorot posisi pekon pada peta di atas
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-xs">Nama Pekon</TableHead>
                    <TableHead className="text-xs">Balita Sasaran</TableHead>
                    <TableHead className="text-xs">Paket Tersalurkan</TableHead>
                    <TableHead className="text-xs">Capaian Pemenuhan</TableHead>
                    <TableHead className="text-xs text-right">Status Evaluasi BAPPERIDA</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    Array.from({ length: 5 }).map((_, idx) => (
                      <TableRow key={idx}>
                        <TableCell colSpan={5}>
                          <Skeleton className="h-8 w-full rounded-md" />
                        </TableCell>
                      </TableRow>
                    ))
                  ) : stuntingData.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-6 text-muted-foreground text-xs">
                        Belum ada data intervensi stunting tercatat.
                      </TableCell>
                    </TableRow>
                  ) : (
                    stuntingData.map((item, idx) => {
                      const rowId = item.id || mapPekonList[idx]?.id || item.pekon;
                      const isSelected = selectedPekonId === rowId;
                      return (
                        <TableRow
                          key={rowId}
                          onClick={() => setSelectedPekonId(rowId)}
                          className={`cursor-pointer transition-colors ${
                            isSelected ? "bg-rose-500/10 hover:bg-rose-500/15" : "hover:bg-muted/50"
                          }`}
                        >
                          <TableCell className="text-xs font-semibold text-foreground">
                            <div className="flex items-center gap-1.5">
                              <MapPin
                                className={`h-3.5 w-3.5 shrink-0 ${
                                  isSelected ? "text-rose-500" : "text-muted-foreground"
                                }`}
                              />
                              <span>{item.pekon}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-xs font-mono text-rose-500 font-medium">
                            {item.balitaSasaran} Balita
                          </TableCell>
                          <TableCell className="text-xs font-mono">{item.paketTersalurkan} Paket Gizi</TableCell>
                          <TableCell className="text-xs">
                            <div className="flex items-center gap-2">
                              <Progress value={item.persentaseSelesai} className="w-24 h-2" />
                              <span className="text-[11px] font-mono">{item.persentaseSelesai}%</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-xs text-right">
                            {item.status === "TERKENDALI" ? (
                              <Badge className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 text-[10px]">
                                Terkendali Baik
                              </Badge>
                            ) : (
                              <Badge className="bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30 text-[10px]">
                                Prioritas Tambah Stok
                              </Badge>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
