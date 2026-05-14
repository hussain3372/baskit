"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { authApi } from "@/api/auth";

export default function ContinueWithEmailPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleContinue = async () => {
    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      await authApi.sendEmailOtp(email.trim());
      // Store email for OTP verification page
      sessionStorage.setItem("auth_email", email.trim());
      router.push("/user/verify-otp");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send verification code. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") handleContinue();
  };

  return (
    <div className="min-h-screen flex items-start justify-center px-6 py-10 sm:px-20 sm:py-20 w-full">
      <div className="min-h-[calc(100vh-160px)] flex flex-col w-full">
        <span onClick={() => router.back()} className="text-[#252525CC] font-normal text-[17px] mb-10 underline cursor-pointer">
         Back
        </span>
        {/* Logo */}
        <div>
          <Link href="/" className="inline-block">
            <Image src="/images/auth-logo.svg" width={100} height={27} alt="Baskit logo" />
          </Link>
        </div>

        {/* Heading */}
        <div className="mt-12">
          <h1 className="text-[#252525] text-[40px] leading-[48px] tobia-normal">
            Continue with email
          </h1>
          <p className="mt-2 text-[#252525CC] text-[16px] leading-6 font-light">
            Enter your email address to receive a verification code.
          </p>
        </div>

        {/* Form */}
        <div className="mt-8">
          <label htmlFor="email" className="block text-[14px] leading-5 text-[#252525] mb-2">
            Email
          </label>
          <input
            id="email"
            type="email"
            placeholder="Enter email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError(null);
            }}
            onKeyDown={handleKeyDown}
            aria-describedby={error ? "email-error" : undefined}
            aria-invalid={!!error}
            className="w-full h-[52px] border border-[#D8D3C8] bg-transparent px-4 text-[14px] text-[#252525] placeholder-[#25252566] outline-none focus:border-[#252525] transition-colors"
          />
          {error && (
            <p id="email-error" role="alert" className="mt-2 text-[13px] text-[#B91C1C]">{error}</p>
          )}
        </div>

        {/* Footer */}
        <div className="mt-auto pt-16">
          <button
            type="button"
            onClick={handleContinue}
            disabled={isLoading}
            className="w-full h-[56px] bg-[#252525] text-white text-[16px] leading-5 font-normal transition-opacity duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? "Please wait..." : "Continue"}
          </button>

          {/* <p className="mt-4 text-center text-[14px] text-[#252525CC]">
            Already have an account?{" "}
            <Link href="/signin" className="text-[#C1415A] hover:underline">
              Sign in
            </Link>
          </p> */}
        </div>
      </div>
    </div>
  );
}