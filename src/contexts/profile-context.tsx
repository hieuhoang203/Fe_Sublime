"use client";

import React, { createContext, useContext, useMemo } from "react";
import { useAuth } from "@/contexts/auth-context";

interface UserProfile {
  id: string;
  name: string;
  email: string;
  userType: "admin" | "artist" | "user";
}

interface ProfileContextType {
  profile: UserProfile | null;
  setProfile: (profile: UserProfile | null) => void;
}

const ProfileContext = createContext<ProfileContextType | undefined>(undefined);

export function ProfileProvider({
  children,
  userType = "user",
}: {
  children: React.ReactNode;
  userType?: "admin" | "artist" | "user";
}) {
  const { user } = useAuth();

  const profile = useMemo<UserProfile | null>(() => {
    if (!user) return null;
    const roleLower = (user.role || userType).toLowerCase();
    const normalizedType: "admin" | "artist" | "user" =
      roleLower === "admin"
        ? "admin"
        : roleLower === "artist"
        ? "artist"
        : "user";
    return {
      id: user.id,
      name:
        user.stageName ||
        `${user.firstName || ""} ${user.lastName || ""}`.trim() ||
        user.email,
      email: user.email,
      userType: normalizedType,
    };
  }, [user, userType]);

  return (
    <ProfileContext.Provider
      value={{
        profile,
        setProfile: () => {},
      }}
    >
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const context = useContext(ProfileContext);
  if (context === undefined) {
    throw new Error("useProfile must be used within a ProfileProvider");
  }
  return context;
}
