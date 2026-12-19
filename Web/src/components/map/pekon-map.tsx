"use client";

import React from "react";
import dynamic from "next/dynamic";
import type {
  PekonMapProps,
  PekonMapItem,
  PekonMapMode,
  CommuterLiveRoute,
} from "./pekon-map-client";

const PekonMapClient = dynamic(() => import("./pekon-map-client"), {
  ssr: false,
  loading: () => (
    <div className="h-[360px] w-full rounded-xl border border-border/60 bg-muted/40 animate-pulse flex items-center justify-center text-xs text-muted-foreground">
      Memuat Peta Geospasial Kabupaten Pringsewu...
    </div>
  ),
});

export function PekonMap(props: PekonMapProps) {
  return <PekonMapClient {...props} />;
}

export default PekonMap;
export type { PekonMapProps, PekonMapItem, PekonMapMode, CommuterLiveRoute };
