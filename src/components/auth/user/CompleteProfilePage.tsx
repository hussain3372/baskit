"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { authApi } from "@/api/auth";

const GENDER_OPTIONS = [
  { value: "MALE", label: "Male" },
  { value: "FEMALE", label: "Female" },
  { value: "OTHER", label: "Other" },
  { value: "PREFER_NOT_TO_SAY", label: "Prefer not to say" },
];

export default function CompleteProfilePage() {
  const router = useRouter();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [dob, setDob] = useState("");
  const [gender, setGender] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    setError(null);
    setIsLoading(true);

    try {
      await authApi.completeProfile({
        first_name: firstName.trim() || undefined,
        last_name: lastName.trim() || undefined,
        date_of_birth: dob || undefined,
        gender: gender || undefined,
      });
      router.push("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save profile. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F2E8] flex items-start justify-center px-6 py-10 sm:px-10 sm:py-14 w-full">
      <div className="w-full min-h-[calc(100vh-160px)] flex flex-col">
        {/* Logo */}
        <div>
          <Link href="/" className="inline-block">
            <Image src="/images/auth-logo.svg" width={100} height={27} alt="Baskit logo" />
          </Link>
        </div>

        {/* Heading */}
        <div className="mt-12">
          <h1 className="text-[#252525] text-[40px] leading-[48px] tobia-normal">
            Complete your profile
          </h1>
          <p className="mt-2 text-[#252525CC] text-[16px] leading-6 font-light">
            Tell us a little about yourself to personalize your experience.
          </p>
        </div>

        {/* Form */}
        <div className="mt-8 space-y-4">
          {/* First name + Last name */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="firstName" className="block text-[13px] leading-5 text-[#252525] mb-1.5">
                First name
              </label>
              <input
                id="firstName"
                type="text"
                placeholder="Enter name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="w-full h-[52px] border border-[#D8D3C8] bg-transparent px-4 text-[14px] text-[#252525] placeholder-[#25252566] outline-none focus:border-[#252525] transition-colors"
              />
            </div>
            <div>
              <label htmlFor="lastName" className="block text-[13px] leading-5 text-[#252525] mb-1.5">
                Last name
              </label>
              <input
                id="lastName"
                type="text"
                placeholder="Enter name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="w-full h-[52px] border border-[#D8D3C8] bg-transparent px-4 text-[14px] text-[#252525] placeholder-[#25252566] outline-none focus:border-[#252525] transition-colors"
              />
            </div>
          </div>

          {/* Date of birth + Gender */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="dob" className="block text-[13px] leading-5 text-[#252525] mb-1.5">
                Date of birth
              </label>
              <div className="relative">
                <input
                  id="dob"
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="w-full h-[52px] border border-[#D8D3C8] bg-transparent px-4 text-[14px] text-[#252525] placeholder-[#25252566] outline-none focus:border-[#252525] transition-colors appearance-none [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:cursor-pointer"
                  placeholder="Select date"
                />
                {/* Calendar icon */}
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#25252580" strokeWidth="1.5">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                    <line x1="16" y1="2" x2="16" y2="6" />
                    <line x1="8" y1="2" x2="8" y2="6" />
                    <line x1="3" y1="10" x2="21" y2="10" />
                  </svg>
                </span>
              </div>
            </div>

            <div>
              <label htmlFor="gender" className="block text-[13px] leading-5 text-[#252525] mb-1.5">
                Gender
              </label>
              <div className="relative">
                <select
                  id="gender"
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full h-[52px] border border-[#D8D3C8] bg-transparent px-4 text-[14px] text-[#252525] outline-none focus:border-[#252525] transition-colors appearance-none cursor-pointer"
                >
                  <option value="" disabled>Select gender</option>
                  {GENDER_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2">
                  <svg width="12" height="8" viewBox="0 0 12 8" fill="none">
                    <path d="M1 1L6 6L11 1" stroke="#25252580" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </div>
            </div>
          </div>

          {error && (
            <p className="text-[13px] text-[#B91C1C]">{error}</p>
          )}
        </div>

        {/* Footer */}
        <div className="mt-auto pt-16">
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isLoading}
            className="w-full h-[56px] bg-[#252525] text-white text-[16px] leading-5 font-normal transition-opacity duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? "Saving..." : "Continue to home"}
          </button>
        </div>
      </div>
    </div>
  );
}