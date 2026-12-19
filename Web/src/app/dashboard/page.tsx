"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/auth-context";
import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardGatewayPage() {
  const router = useRouter();
  const { activeRole } = useAuth();

  useEffect(() => {
    if (activeRole === "SUPER_ADMIN") {
      router.replace("/super-admin/users");
    } else if (activeRole === "ADMIN_BAPPERIDA") {
      router.replace("/bapperida/overview");
    } else if (activeRole === "ADMIN_BUMDES") {
      router.replace("/bumdes/overview");
    } else {
      router.replace("/citizen/bursa");
    }
  }, [activeRole, router]);

  return (
    <div className="flex h-screen w-full items-center justify-center p-6 bg-background">
      <div className="w-full max-w-4xl space-y-6">
        <div className="flex items-center space-x-4">
          <Skeleton className="h-12 w-12 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-[250px]" />
            <Skeleton className="h-4 w-[200px]" />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Skeleton className="h-32 w-full rounded-xl" />
          <Skeleton className="h-32 w-full rounded-xl" />
          <Skeleton className="h-32 w-full rounded-xl" />
        </div>
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    </div>
  );
}
