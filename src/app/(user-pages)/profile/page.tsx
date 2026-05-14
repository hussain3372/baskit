"use client";

import Image from "next/image";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Calendar,
  Mail,
  Pencil,
  Phone,
  Plus,
  Trash2,
  User,
  ChevronDown,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { profileApi } from "@/api/profile";
import { addressApi } from "@/api/addresses";
import InfoField from "./InfoField";
import AddressModal from "./AddressModal";
import DeleteConfirmationModal from "./DeleteConfirmationModal";
import ProfileHeaderSkeleton from "./ProfileHeaderSkeleton";
import AddressListSkeleton from "./AddressListSkeleton";
import type { AddressFormState, AddressItem, ProfileState } from "./types";

const initialProfile: ProfileState = {
  name: "",
  email: "",
  phone: "",
  dob: "",
  gender: "",
};

const initialAddressForm: AddressFormState = {
  city: "",
  state: "",
  postal_code: "",
  country: "",
  address_line_1: "",
  address_line_2: "",
};

const Page = () => {
  const { user } = useAuth();

  const [profile, setProfile] = useState<ProfileState>(initialProfile);
  const [isProfileLoading, setIsProfileLoading] = useState(true);
  const [isEditingProfile, setIsEditingProfile] = useState(false);

  const [addresses, setAddresses] = useState<AddressItem[]>([]);
  const [isLoadingAddresses, setIsLoadingAddresses] = useState(true);

  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [isSavingAddress, setIsSavingAddress] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<number | null>(null);
  const [addressForm, setAddressForm] = useState<AddressFormState>(initialAddressForm);
  const [isGettingLocation, setIsGettingLocation] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<AddressItem | null>(null);
  const [isDeletingAddress, setIsDeletingAddress] = useState(false);

  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const modalTitle = useMemo(() => {
    return editingAddressId ? "Edit your address" : "Add your address";
  }, [editingAddressId]);
  const [genderOpen, setGenderOpen] = useState(false);

  const GENDER_OPTIONS = [
    { label: "Male", value: "MALE" },
    { label: "Female", value: "FEMALE" },
    { label: "Other", value: "OTHER" },
  ];
  const modalSubtitle = useMemo(() => {
    return editingAddressId
      ? "Update your address for accurate and timely delivery."
      : "Provide your address for accurate and timely delivery.";
  }, [editingAddressId]);

  const handleProfileChange = (key: keyof ProfileState, value: string) => {
    setProfile((prev) => ({ ...prev, [key]: value }));
  };

  const resetAddressForm = () => {
    setEditingAddressId(null);
    setAddressForm(initialAddressForm);
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploadingAvatar(true);
      const res: any = await profileApi.uploadProfileAvatar(file);
      const url = res?.data?.image_url || res?.image_url || null;
      if (url) setAvatarUrl(url);
    } catch (error) {
      console.error("Avatar upload failed:", error);
      alert("Failed to upload avatar. Please try again.");
    } finally {
      setIsUploadingAvatar(false);
      e.target.value = "";
    }
  };

  const handleSaveProfile = async () => {
    try {
      const [firstName, ...rest] = profile.name.trim().split(" ");
      const lastName = rest.join(" ");

      await profileApi.updateProfile({
        first_name: firstName || "",
        last_name: lastName || "",
        phone: profile.phone !== "Null" ? profile.phone : "",
        date_of_birth: profile.dob !== "Null" ? profile.dob : "",
        gender: profile.gender !== "Null" ? profile.gender.toUpperCase() : "",
      } as any);

      setIsEditingProfile(false);
    } catch (error) {
      console.error("Profile update failed:", error);
      alert("Failed to save profile. Please try again.");
    }
  };

  const openAddAddressModal = () => {
    resetAddressForm();
    setIsAddressModalOpen(true);
  };

  const openEditAddressModal = (item: AddressItem) => {
    setEditingAddressId(item.id);
    setAddressForm({
      city: item.city || "",
      state: item.state || "",
      postal_code: item.postal_code || "",
      country: item.country || "",
      address_line_1: item.address_line_1 || "",
      address_line_2: item.address_line_2 || "",
    });
    setIsAddressModalOpen(true);
  };

  const closeAddressModal = () => {
    setIsAddressModalOpen(false);
    setTimeout(() => {
      resetAddressForm();
    }, 180);
  };

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }

    setIsGettingLocation(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {

        const { latitude, longitude } = position.coords;

        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`,
            {
              headers: {
                "Accept-Language": "en",
                "User-Agent": "YourAppName/1.0",
              },
            }
          );

          const data = await res.json();
          const a = data.address || {};

          setAddressForm({
            city: a.city || a.town || a.village || a.county || "",
            state: a.state || a.region || "",
            postal_code: a.postcode || "",
            country: a.country || "",
            address_line_1: [a.house_number, a.road].filter(Boolean).join(" "),
            address_line_2: a.suburb || a.neighbourhood || a.district || "",
          });
        } catch (error) {
          console.error(error);
          alert("Could not fetch address details. Please enter manually.");
        } finally {
          setIsGettingLocation(false);
        }
      },
      // () => {
      //   alert("Location permission denied. Please allow access and try again.");
      //   setIsGettingLocation(false);
      // },
      (error) => {
        setIsGettingLocation(false);

        if (error.code === error.PERMISSION_DENIED) {
          alert("Location permission denied. Please allow access and try again.");
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          alert("Location information is unavailable. Please enter your address manually.");
        } else if (error.code === error.TIMEOUT) {
          alert("Location request timed out. Please try again.");
        }
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleFetchAddresses = async () => {
    try {
      setIsLoadingAddresses(true);
      const response: any = await addressApi.getAddresses();
      const addressData = response?.data || response || [];

      const mappedAddresses: AddressItem[] = addressData.map((addr: any, index: number) => ({
        ...addr,
        title: `Address ${String(index + 1).padStart(2, "0")}`,
        address: `${addr.address_line_1}${addr.address_line_2 ? `, ${addr.address_line_2}` : ""}, ${addr.city}, ${addr.state}, ${addr.country}`,
      }));

      setAddresses(mappedAddresses);
    } catch (error) {
      console.error("Failed to fetch addresses:", error);
    } finally {
      setIsLoadingAddresses(false);
    }
  };

  const handleSaveAddress = async () => {
    try {
      setIsSavingAddress(true);

      const payload = {
        city: addressForm.city,
        state: addressForm.state,
        postal_code: addressForm.postal_code,
        country: addressForm.country,
        address_line_1: addressForm.address_line_1,
        address_line_2: addressForm.address_line_2,
      };

      if (editingAddressId) {
        await addressApi.updateAddress(editingAddressId, payload);
      } else {
        await addressApi.createAddress(payload);
      }

      await handleFetchAddresses();
      closeAddressModal();
    } catch (error) {
      console.error("Address save error:", error);
      alert("Failed to save address. Please try again.");
    } finally {
      setIsSavingAddress(false);
    }
  };

  const openDeleteModal = (item: AddressItem) => {
    setDeleteTarget(item);
  };

  const closeDeleteModal = () => {
    if (isDeletingAddress) return;
    setDeleteTarget(null);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;

    try {
      setIsDeletingAddress(true);
      await addressApi.deleteAddress(deleteTarget.id);
      await handleFetchAddresses();
      setDeleteTarget(null);
    } catch (error) {
      console.error("Failed to delete address:", error);
      alert("Failed to delete address. Please try again.");
    } finally {
      setIsDeletingAddress(false);
    }
  };

  useEffect(() => {
    if (user?.data) {
      setProfile({
        name: `${user.data.first_name || ""} ${user.data.last_name || ""}`.trim(),
        email: user.data.email || "",
        phone: user.data.phone || "Null",
        dob: user.data.date_of_birth || "",
        gender: user.data.gender || "",
      });

      const existingAvatar =
        user?.data?.profile_image ||
        user?.data?.avatar ||
        user?.data?.image_url ||
        null;

      if (existingAvatar) {
        setAvatarUrl(existingAvatar);
      }

      setIsProfileLoading(false);
    } else {
      setIsProfileLoading(false);
    }
  }, [user]);

  useEffect(() => {
    handleFetchAddresses();
  }, []);

  return (
    <div className="min-h-screen bg-[#F4F1E8] text-[#44403C]">
      <div className="mx-auto max-w-[760px] px-5 py-6 sm:px-8 sm:py-8">
        <div className="rounded-none bg-[#F4F1E8]">
          {isProfileLoading ? (
            <ProfileHeaderSkeleton />
          ) : (
            <>
              <div className="flex items-start justify-between gap-4 border-b border-[#DDD8CC] pb-8">
                <div className="flex items-start gap-4">
                  <div className="relative flex h-[54px] w-[54px] shrink-0 items-center justify-center rounded-full bg-[#C9C5BC]">
                    {avatarUrl ? (
                      <Image
                        src={avatarUrl}
                        alt="Avatar"
                        fill
                        className="rounded-full object-cover"
                      />
                    ) : (
                      <User className="h-7 w-7 text-white" strokeWidth={1.8} />
                    )}

                    <button
                      onClick={() => avatarInputRef.current?.click()}
                      disabled={isUploadingAvatar}
                      className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border border-[#DDD8CC] bg-[#F4F1E8] transition hover:bg-[#ECE7DC] disabled:opacity-50"
                    >
                      <Plus className="h-3.5 w-3.5 text-[#6B665E]" strokeWidth={2} />
                    </button>

                    <input
                      ref={avatarInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleAvatarUpload}
                    />
                  </div>

                  <div className="pt-0.5">
                    {isEditingProfile ? (
                      <>
                        <input
                          value={profile.name}
                          // onChange={(e) => handleProfileChange("name", e.target.value)}
                          onChange={(e) => {
                            const lettersOnly = e.target.value.replace(/[^a-zA-Z\s]/g, "");
                            handleProfileChange("name", lettersOnly);
                          }}
                          className="w-full border-b border-[#CFC8BA] bg-transparent pb-1 font-serif text-[18px] font-normal text-[#3A342D] outline-none"
                        />
                        {!profile.name.trim().includes(" ") && profile.name.trim().length > 0 && (
                          <p className="mt-1 text-[12px] text-red-500">Please add a space between first and last name.</p>
                        )}
                        <p className="mt-1 text-[14px] leading-[18px] text-[#7B7469]">
                          {profile.email}
                        </p>
                      </>
                    ) : (
                      <>
                        <h1 className="font-serif text-[18px] leading-[24px] text-[#3A342D]">
                          {profile.name || "User"}
                        </h1>
                        <p className="mt-1 text-[14px] leading-[18px] text-[#7B7469]">
                          {profile.email || "No email available"}
                        </p>
                      </>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => setIsEditingProfile((prev) => !prev)}
                  className="mt-1 flex h-8 w-8 items-center justify-center rounded-full transition hover:bg-[#ECE7DC]"
                >
                  <Pencil className="h-[15px] w-[15px] text-[#766F64]" strokeWidth={1.8} />
                </button>
              </div>

              <div className="grid grid-cols-1 border-b border-[#DDD8CC] py-6 sm:grid-cols-2">
                <InfoField
                  label="Email"
                  value={profile.email}
                  icon={<Mail className="h-[18px] w-[18px]" strokeWidth={1.6} />}
                  isEditing={false}
                  inputValue={profile.email}
                  onChange={(value) => handleProfileChange("email", value)}
                />
                <InfoField
                  label="Phone number"

                  value={profile.phone}
                  icon={<Phone className="h-[18px] w-[18px]" strokeWidth={1.6} />}
                  isEditing={isEditingProfile}
                  inputValue={profile.phone}
                  // onChange={(value) => handleProfileChange("phone", value)}
                  onChange={(value) => {
                    const numericOnly = value.replace(/[^0-9+\-() ]/g, "");
                    handleProfileChange("phone", numericOnly);
                  }}
                />
              </div>

              <div className="grid grid-cols-1 border-b border-[#DDD8CC] py-6 sm:grid-cols-2">
                <InfoField
                  label="Date of birth"
                  type="date"
                  value={profile.dob}
                  icon={<Calendar className="h-[18px] w-[18px]" strokeWidth={1.6} />}
                  isEditing={isEditingProfile}
                  inputValue={profile.dob}
                  onChange={(value) => handleProfileChange("dob", value)}
                />

                {isEditingProfile ? (
                  <div className="flex items-start justify-between gap-4 px-0 py-4 sm:px-0 sm:py-3">
                    <div className="min-w-0">
                      <p className="text-[15px] leading-[22px] text-[#4A443C]">Gender</p>
                      {/* <select
                        value={profile.gender}
                        onChange={(e) => handleProfileChange("gender", e.target.value)}
                        className="mt-1 w-full max-w-[220px] cursor-pointer border-b border-[#D8D1C4] bg-transparent pb-1 text-[16px] text-[#7B7469] outline-none"
                      >
                        <option value="" disabled className="bg-[#F4F1E8]">
                          Select gender
                        </option>
                        <option value="MALE" className="bg-[#F4F1E8]">
                          Male
                        </option>
                        <option value="FEMALE" className="bg-[#F4F1E8]">
                          Female
                        </option>
                        <option value="OTHER" className="bg-[#F4F1E8]">
                          Other
                        </option>
                      </select> */}
                      <div className="relative mt-1 w-[120px]" >
                        <button
                          type="button"
                          onClick={() => setGenderOpen(p => !p)}
                          className="flex w-full items-center justify-between border-b border-[#D8D1C4] pb-1 text-[16px] text-[#7B7469] outline-none bg-transparent"
                        >
                          {GENDER_OPTIONS.find(o => o.value === profile.gender)?.label || "Select gender"}
                          <ChevronDown size={14} className={`transition-transform ${genderOpen ? "rotate-180" : ""}`} />
                        </button>

                        {genderOpen && (
                          <div className="absolute z-10 w-full border border-[#D8D1C4] bg-[#FFFEF2]">
                            {GENDER_OPTIONS.map(o => (
                              <button
                                key={o.value}
                                type="button"
                                onClick={() => { handleProfileChange("gender", o.value); setGenderOpen(false); }}
                                className={`w-full px-3 py-2 text-left text-[15px] hover:bg-[#ECE7DC] ${profile.gender === o.value ? "bg-[#ECE7DC] text-[#3A342D]" : "text-[#7B7469]"}`}
                              >
                                {o.label}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="mr-2 mt-[2px] shrink-0 text-[#70695E]">
                      <User className="h-[18px] w-[18px]" strokeWidth={1.6} />
                    </div>
                  </div>
                ) : (
                  <InfoField
                    label="Gender"
                    value={
                      profile.gender === "MALE"
                        ? "Male"
                        : profile.gender === "FEMALE"
                          ? "Female"
                          : profile.gender === "OTHER"
                            ? "Other"
                            : profile.gender
                    }
                    icon={<User className="h-[18px] w-[18px]" strokeWidth={1.6} />}
                  />
                )}
              </div>
            </>
          )}

          <div className="pt-10">
            <div className="mb-8 flex items-center justify-between gap-4">
              <h2 className="font-serif text-[22px] leading-[30px] text-[#3A342D]">
                Address management
              </h2>

              <button
                onClick={openAddAddressModal}
                className="flex h-[32px] min-w-[50px] items-center justify-center border border-[#6E665B] px-4 text-[18px] leading-none text-[#3F392F] transition hover:bg-[#ECE7DC]"
              >
                Add
              </button>
            </div>

            <div className="space-y-0">
              {isLoadingAddresses ? (
                <AddressListSkeleton />
              ) : addresses.length > 0 ? (
                addresses.map((item, index) => (
                  <div
                    key={item.id}
                    className={`flex items-start justify-between gap-4 py-5 ${index !== addresses.length - 1 ? "border-b border-[#DDD8CC]" : ""
                      }`}
                  >
                    <div>
                      <p className="font-serif text-[16px] leading-[28px] text-[#3F392F]">
                        {item.address}
                      </p>
                      <p className="mt-1 text-[15px] leading-[20px] text-[#7E776C]">
                        {item.title}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 pt-1">
                      <button
                        onClick={() => openEditAddressModal(item)}
                        className="transition hover:opacity-70"
                        aria-label={`Edit ${item.title}`}
                      >
                        <Pencil className="h-[16px] w-[16px] text-[#7A7368]" strokeWidth={1.7} />
                      </button>

                      <button
                        onClick={() => openDeleteModal(item)}
                        className="transition hover:opacity-70"
                        aria-label={`Delete ${item.title}`}
                      >
                        <Trash2 className="h-[16px] w-[16px] text-[#7A7368]" strokeWidth={1.7} />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-10 text-center text-[15px] text-[#7E776C]">
                  No addresses added yet.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <AddressModal
        isOpen={isAddressModalOpen}
        onClose={closeAddressModal}
        title={modalTitle}
        subtitle={modalSubtitle}
        form={addressForm}
        setForm={setAddressForm}
        onUseCurrentLocation={handleUseCurrentLocation}
        isGettingLocation={isGettingLocation}
        onSave={handleSaveAddress}
        isSaving={isSavingAddress}
      />

      <DeleteConfirmationModal
        isOpen={Boolean(deleteTarget)}
        onClose={closeDeleteModal}
        onConfirm={handleConfirmDelete}
        isDeleting={isDeletingAddress}
        title="Delete address"
        description="Are you sure you want to delete this address? This action cannot be undone."
      />

      {isEditingProfile && !isProfileLoading && (
        <div className="fixed bottom-5 right-5 z-40">
          <button
            onClick={handleSaveProfile}
            className="rounded-full bg-[#3F392F] px-5 py-3 text-sm font-medium text-white shadow-lg transition hover:opacity-90"
          >
            Save profile
          </button>
        </div>
      )}
    </div>
  );
};

export default Page;