'use client';

import React, { useEffect, useMemo, useState } from "react";
import { profileApi } from "@/api/profile";
import AvatarText from "@/components/ui/avatar/AvatarText";
import type { GetProfileResponse, ProfileResponseData } from "@/api/profile/types";

const formatValue = (value?: string | null) => value?.trim() || "Not provided";

export default function Profile() {
  const [profileData, setProfileData] = useState<ProfileResponseData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const response = await profileApi.getProfile<GetProfileResponse>();
        setProfileData(response?.data ?? null);
      } catch (fetchError) {
        console.error("Error fetching profile:", fetchError);
        setProfileData(null);
        setError("Failed to load profile information.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const displayName = useMemo(() => {
    const firstName = profileData?.user?.first_name?.trim() || "";
    const lastName = profileData?.user?.last_name?.trim() || "";
    const fullName = `${firstName} ${lastName}`.trim();
    return fullName || profileData?.user?.email || "Admin profile";
  }, [profileData]);

  const avatarName = displayName === "Admin profile" ? "Admin profile" : displayName;

  const detailCards = [
    { label: "Email", value: profileData?.user?.email },
    { label: "Phone", value: profileData?.user?.phone },
    { label: "Gender", value: profileData?.profile?.gender },
    { label: "Date of birth", value: profileData?.profile?.date_of_birth },
    { label: "Country", value: profileData?.profile?.country },
    { label: "City", value: profileData?.profile?.city },
    { label: "Timezone", value: profileData?.profile?.timezone },
    { label: "Language", value: profileData?.profile?.language },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3 lg:p-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
            {isLoading ? (
              <div className="h-20 w-20 animate-pulse rounded-full bg-gray-100 dark:bg-white/5" />
            ) : (
              <AvatarText name={avatarName} className="h-20 w-20" />
            )}

            <div>
              <h3 className="text-xl font-semibold text-gray-800 dark:text-white/90">{isLoading ? "Loading profile..." : displayName}</h3>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{formatValue(profileData?.user?.email)}</p>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                {profileData?.profile?.bio ? profileData.profile.bio : "No bio added yet."}
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:min-w-[320px] lg:max-w-xl lg:grid-cols-2">
            <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 dark:border-white/5 dark:bg-white/5">
              <p className="text-xs uppercase tracking-wide text-gray-400 dark:text-gray-500">User ID</p>
              <p className="mt-1 text-sm font-medium text-gray-800 dark:text-white/90">{formatValue(profileData?.user?.id?.toString())}</p>
            </div>
            <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 dark:border-white/5 dark:bg-white/5">
              <p className="text-xs uppercase tracking-wide text-gray-400 dark:text-gray-500">Profile ID</p>
              <p className="mt-1 text-sm font-medium text-gray-800 dark:text-white/90">{formatValue(profileData?.profile?.id?.toString())}</p>
            </div>
          </div>
        </div>

        {error && (
          <div className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400">
            {error}
          </div>
        )}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3 lg:p-6">
          <h4 className="mb-5 text-lg font-semibold text-gray-800 dark:text-white/90">Personal Information</h4>
          <div className="grid gap-4 sm:grid-cols-2">
            {detailCards.slice(0, 4).map((item) => (
              <div key={item.label} className="rounded-xl bg-gray-50 px-4 py-3 dark:bg-white/5">
                <p className="text-xs uppercase tracking-wide text-gray-400 dark:text-gray-500">{item.label}</p>
                <p className="mt-1 text-sm font-medium text-gray-800 dark:text-white/90">{formatValue(item.value)}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3 lg:p-6">
          <h4 className="mb-5 text-lg font-semibold text-gray-800 dark:text-white/90">Location & Preferences</h4>
          <div className="grid gap-4 sm:grid-cols-2">
            {detailCards.slice(4).map((item) => (
              <div key={item.label} className="rounded-xl bg-gray-50 px-4 py-3 dark:bg-white/5">
                <p className="text-xs uppercase tracking-wide text-gray-400 dark:text-gray-500">{item.label}</p>
                <p className="mt-1 text-sm font-medium text-gray-800 dark:text-white/90">{formatValue(item.value)}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {profileData?.profile?.bio && (
        <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3 lg:p-6">
          <h4 className="mb-3 text-lg font-semibold text-gray-800 dark:text-white/90">Bio</h4>
          <p className="text-sm leading-6 text-gray-600 dark:text-gray-300">{profileData.profile.bio}</p>
        </div>
      )}
    </div>
  );
}
