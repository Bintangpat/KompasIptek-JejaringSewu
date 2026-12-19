"use client";

import React from "react";
import Link from "next/link";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { PekonMap } from "@/components/map/pekon-map";
import { PekonComparisonBarChart } from "@/components/charts/pekon-comparison-bar-chart";
import { MOCK_PEKON_LIST } from "@/lib/mock-data";
import { useApiQuery } from "@/hooks/use-api-query";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  MapPin,
  TrendingUp,
  Scale,
  Apple,
  Radar,
  FileSearch,
} from "lucide-react";

export default function BapperidaOverviewPage() {
  const { data: pekonListRaw, isLoading } = useApiQuery<typeof MOCK_PEKON_LIST>(
    "/authority/bapperida/regional-overview",
    {
      fallbackData: MOCK_PEKON_LIST,
    }
  );

  const pekonList = Array.isArray(pekonListRaw) ? pekonListRaw : MOCK_PEKON_LIST;

  const totalWargaKabupaten = pekonList.reduce((a, b) => a + (b.totalWarga || 0), 0);
  const totalLoansKabupaten = pekonList.reduce((a, b) => a + (b.totalLoansApproved || 0), 0);
  const totalStuntingKabupaten = pekonList.reduce((a, b) => a + (b.stuntingRiskCount || 0), 0);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-xl md:text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
              Executive Heatmap & Analitik Daerah
              <Badge variant="outline" className="text-xs bg-cyan-500/10 text-cyan-500 border-cyan-500/30 font-medium">
                BAPPERIDA Pringsewu
              </Badge>
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              Pemantauan makro sirkulasi ekonomi, inklusi sosial, dan intervensi stunting lintas 9 Pekon.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" asChild className="text-xs gap-1.5 border-primary/40 text-primary hover:bg-primary/10">
              <Link href="/bapperida/spk-radar">
                <Radar className="h-3.5 w-3.5" />
                <span>Simulasi Sensitivitas SPK</span>
              </Link>
            </Button>
            <Button size="sm" variant="outline" asChild className="text-xs gap-1.5">
              <Link href="/bapperida/audit-trail">
                <FileSearch className="h-3.5 w-3.5" />
                <span>Audit Forensik</span>
              </Link>
            </Button>
          </div>
        </div>

        {/* Macro Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {isLoading ? (
            <>
              <Skeleton className="h-28 w-full rounded-xl" />
              <Skeleton className="h-28 w-full rounded-xl" />
              <Skeleton className="h-28 w-full rounded-xl" />
              <Skeleton className="h-28 w-full rounded-xl" />
            </>
          ) : (
            <>
              <Card className="border-border/60 bg-card/60">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-xs font-medium text-muted-foreground">Total Transaksi Kabupaten</CardTitle>
                  <TrendingUp className="h-4 w-4 text-cyan-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold tracking-tight text-foreground">Rp 236.700.000</div>
                  <span className="text-[11px] text-emerald-500 font-medium">+18.5% Pertumbuhan Sirkular</span>
                </CardContent>
              </Card>

              <Card className="border-border/60 bg-card/60">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-xs font-medium text-muted-foreground">Cakupan Warga Terdaftar</CardTitle>
                  <MapPin className="h-4 w-4 text-emerald-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold tracking-tight text-foreground">
                    {totalWargaKabupaten.toLocaleString("id-ID")} Jiwa
                  </div>
                  <span className="text-[11px] text-muted-foreground">Tersebar di {pekonList.length} Pekon Pilot</span>
                </CardContent>
              </Card>

              <Card className="border-border/60 bg-card/60">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-xs font-medium text-muted-foreground">Rekomendasi Modal Terbit</CardTitle>
                  <Scale className="h-4 w-4 text-amber-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold tracking-tight text-foreground">{totalLoansKabupaten} Penerima</div>
                  <span className="text-[11px] text-muted-foreground">Rp {((totalLoansKabupaten * 1.5)).toFixed(1)} Juta Total Modal</span>
                </CardContent>
              </Card>

              <Card className="border-border/60 bg-card/60">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-xs font-medium text-muted-foreground">Intervensi Balita Stunting</CardTitle>
                  <Apple className="h-4 w-4 text-rose-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold tracking-tight text-foreground">{totalStuntingKabupaten} Sasaran</div>
                  <span className="text-[11px] text-emerald-500 font-medium">92% Paket Nutrisi Tersalurkan</span>
                </CardContent>
              </Card>
            </>
          )}
        </div>

        {/* Map & Chart Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="border-border/60 bg-card/60">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-cyan-500" />
                  Peta Sebaran Ekonomi Pekon (Kabupaten Pringsewu)
                </span>
                <Badge variant="outline" className="text-[10px]">Interaktif</Badge>
              </CardTitle>
              <CardDescription className="text-xs">
                Radius lingkaran menunjukkan intensitas transaksi dan permodalan
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-[280px] w-full rounded-xl" />
              ) : (
                <PekonMap showHeatmap={true} className="h-[280px] w-full rounded-xl overflow-hidden border border-border/60" />
              )}
            </CardContent>
          </Card>

          {isLoading ? (
            <Card className="border-border/60 bg-card/60 p-6">
              <Skeleton className="h-[280px] w-full rounded-xl" />
            </Card>
          ) : (
            <PekonComparisonBarChart
              title="Komparasi Kinerja Antar-Pekon"
              description="Total transaksi sirkular dan penerima rekomendasi modal Grade A"
            />
          )}
        </div>

        {/* Pekon Comparison Table */}
        <Card className="border-border/60 bg-card/60">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">
              Matriks Kinerja Multi-Pekon Pilot Project
            </CardTitle>
            <CardDescription className="text-xs">
              Agregasi performa BUMDes, skor rata-rata AHP-TOPSIS, dan penanganan kerentanan stunting
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-xs">Nama Pekon</TableHead>
                    <TableHead className="text-xs">Kecamatan</TableHead>
                    <TableHead className="text-xs">BUMDes Pengelola</TableHead>
                    <TableHead className="text-xs">Warga Terdaftar</TableHead>
                    <TableHead className="text-xs">Rata-rata Skor S_kredit</TableHead>
                    <TableHead className="text-xs">Modal Disetujui</TableHead>
                    <TableHead className="text-xs text-right">Sasaran Stunting</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    Array.from({ length: 5 }).map((_, idx) => (
                      <TableRow key={idx}>
                        <TableCell colSpan={7}>
                          <Skeleton className="h-8 w-full rounded-md" />
                        </TableCell>
                      </TableRow>
                    ))
                  ) : pekonList.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-6 text-muted-foreground text-xs">
                        Belum ada data pekon terdaftar.
                      </TableCell>
                    </TableRow>
                  ) : (
                    pekonList.map((pekon) => (
                      <TableRow key={pekon.id}>
                        <TableCell className="text-xs font-semibold text-foreground">{pekon.namaPekon}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{pekon.kecamatan}</TableCell>
                        <TableCell className="text-xs font-medium">{pekon.namaBumdes}</TableCell>
                        <TableCell className="text-xs font-mono">{pekon.totalWarga?.toLocaleString("id-ID") || 0}</TableCell>
                        <TableCell className="text-xs">
                          <Badge variant="outline" className="text-[10px] text-primary border-primary/30">
                            {Number(pekon.avgCreditScore || 0).toFixed(1)} Pts
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs font-semibold text-emerald-500 font-mono">
                          {pekon.totalLoansApproved || 0} Warga
                        </TableCell>
                        <TableCell className="text-xs text-right font-mono text-rose-500">
                          {pekon.stuntingRiskCount || 0} Balita
                        </TableCell>
                      </TableRow>
                    ))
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
