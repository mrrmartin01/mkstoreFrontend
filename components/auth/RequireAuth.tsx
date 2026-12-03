"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAppSelector } from "@/redux/reduxHook";
import type { UserRole } from "@/types/user";

type RequireAuthProps = {
  children: React.ReactNode;
  role?: UserRole;
  roles?: UserRole[];
};

export default function RequireAuth({
  children,
  role,
  roles,
}: RequireAuthProps) {
  const router = useRouter();
  const { isAuthenticated, isLoading, user } = useAppSelector((s) => s.auth);
  const allowed = roles ?? (role ? [role] : undefined);
  // Auth is restored from localStorage after mount - keep SSR and the first
  // client paint on the same Loading shell to avoid hydration mismatches.
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready || isLoading) return;

    if (!isAuthenticated) {
      router.replace("/auth/signin");
      return;
    }

    if (allowed && user && !allowed.includes(user.role)) {
      router.replace("/");
    }
  }, [ready, isAuthenticated, isLoading, user, allowed, router]);

  if (!ready || isLoading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-muted-foreground">
        Loading…
      </div>
    );
  }

  if (!isAuthenticated) return null;
  if (allowed && user && !allowed.includes(user.role)) return null;

  return <>{children}</>;
}
