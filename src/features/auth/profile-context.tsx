"use client";

import { createContext, useContext } from "react";
import type { Profile, UserRole } from "@/lib/auth/session";

type ProfileContextValue = {
  profile: Profile;
  role: UserRole;
};

const ProfileContext = createContext<ProfileContextValue | null>(null);

export function ProfileProvider({
  profile,
  children,
}: {
  profile: Profile;
  children: React.ReactNode;
}) {
  return (
    <ProfileContext.Provider value={{ profile, role: profile.role }}>
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error("useProfile must be used within <ProfileProvider>");
  return ctx;
}
