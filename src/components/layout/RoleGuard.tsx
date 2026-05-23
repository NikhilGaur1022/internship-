"use client";

import { useProfile } from "@/features/auth/profile-context";
import type { UserRole } from "@/lib/auth/session";

export function RoleGuard({
  allow,
  children,
  fallback = null,
}: {
  allow: UserRole[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
}) {
  const { role } = useProfile();
  if (!allow.includes(role)) return <>{fallback}</>;
  return <>{children}</>;
}
