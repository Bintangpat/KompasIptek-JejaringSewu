"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Menu,
  X,
  ArrowUpRight,
  MapPin,
  ChevronDown,
  Check,
  Navigation,
  RotateCw,
} from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAuth } from "@/context/auth-context";
import { MOCK_PEKON_LIST } from "@/lib/mock-data";
import { Pekon } from "@/types";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

/**
 * Menghitung jarak antara koordinat pengguna dengan pusat Pekon
 * menggunakan rumus Haversine (hasil dalam kilometer).
 */
function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const R = 6371; // Radius bumi dalam kilometer
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { activePekon, switchPekon } = useAuth();

  // Status GPS: "detecting" | "gps" | "fallback"
  const [gpsStatus, setGpsStatus] = useState<"detecting" | "gps" | "fallback">(
    "detecting",
  );
  const [detectedPekon, setDetectedPekon] = useState<Pekon | null>(null);
  const [distanceKm, setDistanceKm] = useState<number | null>(null);

  /**
   * Deteksi otomatis lokasi pekon via GPS browser.
   * Jika berhasil dan berada dalam radius wajar Pringsewu (<= 80 km), pasang pekon terdekat.
   * Jika tidak diizinkan / timeout / error / di luar radius, gunakan fallback: [sistem kab. pringsewu].
   */
  const detectLocation = useCallback(() => {
    if (typeof window === "undefined" || !("geolocation" in navigator)) {
      setGpsStatus("fallback");
      return;
    }

    setGpsStatus("detecting");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        let closest = MOCK_PEKON_LIST[0];
        let minDistance = Infinity;

        for (const pekon of MOCK_PEKON_LIST) {
          if (pekon.latitude && pekon.longitude) {
            const d = calculateDistanceKm(
              latitude,
              longitude,
              Number(pekon.latitude),
              Number(pekon.longitude),
            );
            if (d < minDistance) {
              minDistance = d;
              closest = pekon;
            }
          }
        }

        // Radius regional Pringsewu / Lampung sekitar <= 80 km
        if (minDistance <= 80) {
          setDetectedPekon(closest);
          setDistanceKm(Math.round(minDistance * 10) / 10);
          setGpsStatus("gps");
          switchPekon(closest.id);
        } else {
          // Berada di luar jangkauan wilayah Pringsewu -> Gunakan fallback resmi
          setGpsStatus("fallback");
        }
      },
      () => {
        // Izin GPS ditolak atau timeout -> Fallback ke [sistem kab. pringsewu]
        setGpsStatus("fallback");
      },
      {
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 120000,
      },
    );
  }, [switchPekon]);

  useEffect(() => {
    detectLocation();
  }, [detectLocation]);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/80 dark:border-[#3B4A41]/40 bg-white/85 dark:bg-[#0F1416]/90 backdrop-blur-md transition-colors">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-20">
        {/* Leading Icon & Brand Anchor (#1:50) */}
        <Link
          href="/"
          className="flex items-center gap-2.5 group rounded-md p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0F1416]"
          aria-label="Jejaring Sewu — Beranda"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10 dark:bg-[#262A31]/80 border border-emerald-500/25 dark:border-[#3B4A41]/60 p-1 group-hover:border-emerald-500 dark:group-hover:border-[#00F2A9]/60 transition-colors shadow-sm">
            <Image
              src="/Main-Logo.svg"
              alt="Logo Jejaring-Sewu"
              width={28}
              height={28}
              className="h-7 w-7 object-contain"
              priority
            />
          </div>
          <span className="text-lg font-semibold tracking-[-0.025em] text-slate-900 group-hover:text-emerald-600 dark:text-[#DFE2EB] dark:group-hover:text-white transition-colors">
            Jejaring Sewu
          </span>
        </Link>

        {/* Desktop Navigation Links (Keyboard Accessible) */}
        <nav
          className="hidden md:flex items-center gap-2 text-xs font-mono font-medium text-slate-600 dark:text-[#B9CBBF]"
          aria-label="Navigasi Utama"
        >
          <a
            href="#infrastruktur"
            className="px-3 py-1.5 rounded-md hover:text-emerald-600 dark:hover:text-[#00F2A9] hover:bg-slate-100 dark:hover:bg-white/5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0F1416]"
          >
            Infrastruktur
          </a>
          <a
            href="#solusi-lapangan"
            className="px-3 py-1.5 rounded-md hover:text-emerald-600 dark:hover:text-[#00F2A9] hover:bg-slate-100 dark:hover:bg-white/5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0F1416]"
          >
            5 Solusi Lapangan
          </a>
          <a
            href="#ekonomi-terbuka"
            className="px-3 py-1.5 rounded-md hover:text-emerald-600 dark:hover:text-[#00F2A9] hover:bg-slate-100 dark:hover:bg-white/5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0F1416]"
          >
            Ekonomi Terbuka
          </a>
          <a
            href="#faq"
            className="px-3 py-1.5 rounded-md hover:text-emerald-600 dark:hover:text-[#00F2A9] hover:bg-slate-100 dark:hover:bg-white/5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0F1416]"
          >
            Konsultasi Warga
          </a>
        </nav>

        {/* Trailing Action Cluster: Theme Toggle, Dynamic GPS Pekon Badge & Portal Login */}
        <div className="hidden sm:flex items-center gap-2.5">
          {/* Theme Toggle (Dark / Light) */}
          <div className="border-r border-slate-200 dark:border-[#3B4A41]/40 pr-2.5">
            <ThemeToggle className="h-8 w-8 text-slate-700 hover:text-slate-900 hover:bg-slate-100 dark:text-[#B9CBBF] dark:hover:text-white dark:hover:bg-[#1C2026] focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0F1416]" />
          </div>

          {/* Dynamic GPS Pekon Badge & Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="flex items-center gap-2 rounded-full border border-slate-200 dark:border-[#3B4A41]/40 bg-slate-100/90 dark:bg-[#1C2026] hover:bg-slate-200/80 dark:hover:bg-[#252b33] px-3 py-1 text-[11px] font-mono text-slate-700 dark:text-[#B9CBBF] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0F1416]"
                aria-label={`Lokasi wilayah: ${gpsStatus === "gps" && detectedPekon ? detectedPekon.namaPekon : "[sistem kab. pringsewu]"}. Klik untuk opsi GPS.`}
              >
                <span className="relative flex h-2 w-2">
                  <span
                    className={cn(
                      "animate-ping absolute inline-flex h-full w-full rounded-full opacity-75",
                      gpsStatus === "gps"
                        ? "bg-emerald-500 dark:bg-[#00F2A9]"
                        : "bg-cyan-500 dark:bg-cyan-400",
                    )}
                  />
                  <span
                    className={cn(
                      "relative inline-flex rounded-full h-2 w-2",
                      gpsStatus === "gps"
                        ? "bg-emerald-500 dark:bg-[#00F2A9] shadow-[0_0_8px_rgba(16,185,129,0.8)]"
                        : "bg-cyan-500 dark:bg-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.8)]",
                    )}
                  />
                </span>

                {gpsStatus === "gps" && detectedPekon ? (
                  <>
                    <MapPin className="h-3 w-3 text-emerald-600 dark:text-[#00F2A9]" />
                    <span className="font-semibold text-slate-900 dark:text-[#DFE2EB]">
                      {detectedPekon.namaPekon}
                    </span>
                    <span className="text-emerald-600 dark:text-[#00F2A9] text-[10px]">
                      • GPS ({distanceKm} km)
                    </span>
                  </>
                ) : (
                  <>
                    <Navigation className="h-3 w-3 text-cyan-600 dark:text-cyan-400" />
                    <span className="font-semibold text-slate-900 dark:text-[#DFE2EB]">
                      [sistem kab. pringsewu]
                    </span>
                  </>
                )}

                <ChevronDown className="h-3 w-3 text-slate-400 dark:text-[#84958A] ml-0.5" />
              </button>
            </DropdownMenuTrigger>

            <DropdownMenuContent
              align="end"
              className="w-72 p-2 font-sans bg-white dark:bg-[#151C1E] border border-slate-200 dark:border-[#3B4A41]/50 shadow-xl rounded-lg z-50"
            >
              <DropdownMenuLabel className="text-xs font-semibold px-2 py-1 text-slate-500 dark:text-[#84958A] flex items-center justify-between">
                <span>Deteksi Lokasi Otomatis</span>
                <span
                  className={cn(
                    "text-[10px] font-mono px-1.5 py-0.5 rounded",
                    gpsStatus === "gps"
                      ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-[#00F2A9]"
                      : "bg-cyan-50 text-cyan-600 dark:bg-cyan-500/10 dark:text-cyan-400",
                  )}
                >
                  {gpsStatus === "gps" ? "GPS Terkunci" : "Fallback Aktif"}
                </span>
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-slate-200/80 dark:bg-[#3B4A41]/40" />

              {/* Status Banner */}
              <div className="p-2.5 my-1.5 rounded-md bg-slate-50 dark:bg-[#111618] border border-slate-200/80 dark:border-[#3B4A41]/30 text-xs space-y-1.5">
                <div className="flex items-center justify-between font-mono text-[11px]">
                  <span className="text-slate-500 dark:text-[#84958A]">
                    Status Lokasi:
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-[#DFE2EB]">
                    {gpsStatus === "gps" && detectedPekon
                      ? `${detectedPekon.namaPekon}`
                      : "[sistem kab. pringsewu]"}
                  </span>
                </div>
                {distanceKm !== null && gpsStatus === "gps" && (
                  <div className="text-[10px] font-mono text-emerald-600 dark:text-[#00F2A9]">
                    Akurasi: ±{distanceKm} km dari koordinat GPS Anda
                  </div>
                )}
                <button
                  type="button"
                  onClick={detectLocation}
                  className="w-full mt-1 py-1.5 px-2.5 rounded bg-slate-200/90 dark:bg-[#1E2528] hover:bg-slate-300 dark:hover:bg-[#283236] text-slate-800 dark:text-[#DFE2EB] text-[11px] font-mono flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <RotateCw
                    className={cn(
                      "h-3 w-3",
                      gpsStatus === "detecting" && "animate-spin",
                    )}
                  />
                  <span>
                    {gpsStatus === "detecting"
                      ? "Mendeteksi..."
                      : "Pindai Ulang Lokasi GPS"}
                  </span>
                </button>
              </div>

              <DropdownMenuLabel className="text-[11px] font-semibold px-2 py-1 text-slate-500 dark:text-[#84958A]">
                Pilih Manual Wilayah Pekon:
              </DropdownMenuLabel>

              <div className="max-h-48 overflow-y-auto space-y-0.5 py-1">
                {MOCK_PEKON_LIST.map((p) => {
                  const isSelected = p.id === activePekon.id;
                  return (
                    <DropdownMenuItem
                      key={p.id}
                      onClick={() => {
                        switchPekon(p.id);
                        setDetectedPekon(p);
                        setGpsStatus("gps");
                        setDistanceKm(0);
                      }}
                      className={cn(
                        "cursor-pointer text-xs flex items-center justify-between px-2.5 py-2 rounded-md transition-colors",
                        isSelected
                          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-[#00F2A9] font-medium"
                          : "text-slate-700 dark:text-[#DFE2EB] hover:bg-slate-100 dark:hover:bg-white/5",
                      )}
                    >
                      <div className="flex items-center gap-2">
                        <MapPin
                          className={cn(
                            "h-3.5 w-3.5",
                            isSelected
                              ? "text-emerald-600 dark:text-[#00F2A9]"
                              : "text-slate-400 dark:text-[#84958A]",
                          )}
                        />
                        <div>
                          <div className="font-medium leading-none">
                            {p.namaPekon}
                          </div>
                          <div className="text-[10px] text-slate-500 dark:text-[#84958A] mt-0.5 font-mono">
                            Kec. {p.kecamatan}
                          </div>
                        </div>
                      </div>
                      {isSelected && (
                        <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-[#00F2A9] shrink-0" />
                      )}
                    </DropdownMenuItem>
                  );
                })}
              </div>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Button Pekon Online (#1:61) */}
          <Link
            href="/login"
            className="inline-flex items-center gap-2 rounded border border-slate-300 dark:border-[#C1FFDD]/20 bg-slate-900 hover:bg-slate-800 text-white dark:bg-[#262A31] dark:hover:bg-[#31353C] dark:hover:border-[#00F2A9]/40 px-3 py-1.5 text-[11px] font-mono font-medium dark:text-[#C1FFDD] transition-all shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0F1416]"
          >
            <span className="h-2 w-2 rounded-full bg-emerald-400 dark:bg-[#00F2A9]"></span>
            <span>Pekon Online</span>
            <ArrowUpRight className="h-3 w-3 text-slate-300 dark:text-[#B9CBBF]" />
          </Link>
        </div>

        {/* Mobile Menu & Theme Toggle on Mobile */}
        <div className="flex items-center gap-1 md:hidden">
          <ThemeToggle className="h-8 w-8 text-slate-700 hover:bg-slate-100 dark:text-[#B9CBBF] dark:hover:bg-white/5" />
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-md text-slate-700 dark:text-[#B9CBBF] hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
            aria-label={
              mobileMenuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"
            }
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div
          id="mobile-navigation"
          className="md:hidden border-b border-slate-200 dark:border-[#3B4A41]/40 bg-white dark:bg-[#151C1E] px-4 pt-3 pb-5 space-y-3 transition-colors shadow-lg"
        >
          <nav className="flex flex-col space-y-1.5 text-xs font-mono text-slate-800 dark:text-[#DFE2EB]">
            <a
              href="#infrastruktur"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2.5 px-3 rounded hover:bg-slate-100 hover:text-emerald-600 dark:hover:bg-[#1C2026] dark:hover:text-[#00F2A9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              Infrastruktur
            </a>
            <a
              href="#solusi-lapangan"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2.5 px-3 rounded hover:bg-slate-100 hover:text-emerald-600 dark:hover:bg-[#1C2026] dark:hover:text-[#00F2A9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              5 Solusi Lapangan
            </a>
            <a
              href="#ekonomi-terbuka"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2.5 px-3 rounded hover:bg-slate-100 hover:text-emerald-600 dark:hover:bg-[#1C2026] dark:hover:text-[#00F2A9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              Ekonomi Terbuka
            </a>
            <a
              href="#faq"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2.5 px-3 rounded hover:bg-slate-100 hover:text-emerald-600 dark:hover:bg-[#1C2026] dark:hover:text-[#00F2A9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              Konsultasi Warga
            </a>
          </nav>

          {/* Dynamic Mobile Pekon GPS / Fallback Badge & Selector */}
          <div className="pt-3 border-t border-slate-200 dark:border-[#3B4A41]/30 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono font-semibold text-slate-500 dark:text-[#84958A]">
                Status Lokasi:
              </span>
              <div
                className={cn(
                  "flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium",
                  gpsStatus === "gps"
                    ? "bg-emerald-500/10 text-emerald-600 dark:text-[#00F2A9]"
                    : "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400",
                )}
              >
                <span
                  className={cn(
                    "h-1.5 w-1.5 rounded-full animate-pulse",
                    gpsStatus === "gps"
                      ? "bg-emerald-500 dark:bg-[#00F2A9]"
                      : "bg-cyan-500 dark:bg-cyan-400",
                  )}
                />
                <span>
                  {gpsStatus === "gps" && detectedPekon
                    ? `${detectedPekon.namaPekon}`
                    : "[sistem kab. pringsewu]"}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={detectLocation}
              className="w-full py-1.5 px-2 rounded bg-slate-100 dark:bg-[#1C2026] text-slate-700 dark:text-[#B9CBBF] hover:bg-slate-200 dark:hover:bg-[#252b33] text-[11px] font-mono flex items-center justify-center gap-1.5 border border-slate-200 dark:border-[#3B4A41]/40"
            >
              <RotateCw
                className={cn(
                  "h-3 w-3",
                  gpsStatus === "detecting" && "animate-spin",
                )}
              />
              <span>
                {gpsStatus === "detecting"
                  ? "Mencari GPS..."
                  : "Pindai Lokasi GPS"}
              </span>
            </button>

            <div className="grid grid-cols-2 gap-1.5 max-h-36 overflow-y-auto p-1 bg-slate-50 dark:bg-[#111618] rounded-md border border-slate-200/80 dark:border-[#3B4A41]/30">
              {MOCK_PEKON_LIST.map((p) => {
                const isSelected = p.id === activePekon.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      switchPekon(p.id);
                      setDetectedPekon(p);
                      setGpsStatus("gps");
                      setDistanceKm(0);
                    }}
                    className={cn(
                      "flex items-center gap-1.5 px-2 py-1.5 rounded text-[11px] font-mono text-left transition-colors",
                      isSelected
                        ? "bg-emerald-500 text-slate-950 dark:bg-[#00F2A9] dark:text-[#004d33] font-bold shadow-xs"
                        : "text-slate-700 dark:text-[#B9CBBF] hover:bg-slate-200/60 dark:hover:bg-white/5",
                    )}
                  >
                    <MapPin className="h-3 w-3 shrink-0" />
                    <span className="truncate">
                      {p.namaPekon.replace("Pekon ", "")}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-[10px] font-mono text-slate-500 dark:text-[#84958A]">
                Kab. Pringsewu • 9 Pekon
              </span>
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex items-center gap-1.5 rounded bg-emerald-500 hover:bg-emerald-400 dark:bg-[#00F2A9] dark:hover:bg-[#4EDEA3] px-3.5 py-1.5 text-xs font-semibold text-slate-950 dark:text-[#006947] shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              >
                <span>Masuk Portal</span>
                <ArrowUpRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
