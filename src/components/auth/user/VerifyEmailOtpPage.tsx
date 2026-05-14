"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { authApi } from "@/api/auth";
import { SyncApi } from "@/api/syncApi";
const OTP_LENGTH = 6;
const RESEND_COUNTDOWN = 60;

export default function VerifyEmailOtpPage() {
  const router = useRouter();
  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [seconds, setSeconds] = useState(RESEND_COUNTDOWN);
  const [canResend, setCanResend] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const email =
    typeof window !== "undefined" ? sessionStorage.getItem("auth_email") || "" : "";

  // Countdown timer
  useEffect(() => {
    if (seconds <= 0) {
      setCanResend(true);
      return;
    }
    const timer = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  };

  const focusInput = (index: number) => {
    inputRefs.current[index]?.focus();
  };

  const handleChange = (index: number, value: string) => {
    // Allow only digits
    const digit = value.replace(/\D/g, "").slice(-1);
    const newOtp = [...otp];
    newOtp[index] = digit;
    setOtp(newOtp);
    if (error) setError(null);

    if (digit && index < OTP_LENGTH - 1) {
      focusInput(index + 1);
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      if (otp[index]) {
        const newOtp = [...otp];
        newOtp[index] = "";
        setOtp(newOtp);
      } else if (index > 0) {
        focusInput(index - 1);
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      focusInput(index - 1);
    } else if (e.key === "ArrowRight" && index < OTP_LENGTH - 1) {
      focusInput(index + 1);
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, OTP_LENGTH);
    if (!pasted) return;
    const newOtp = [...otp];
    pasted.split("").forEach((char, i) => {
      if (i < OTP_LENGTH) newOtp[i] = char;
    });
    setOtp(newOtp);
    focusInput(Math.min(pasted.length, OTP_LENGTH - 1));
  };

  // const handleVerify = async () => {
  //   const code = otp.join("");
  //   if (code.length < OTP_LENGTH) {
  //     setError("Please enter the complete 6-digit code.");
  //     return;
  //   }

  //   setError(null);
  //   setIsLoading(true);

  //   try {
  //     const response = await authApi.verifyEmailOtp(email, code);

  //     // Store tokens
  //     if (response?.data?.access_token) {
  //       localStorage.setItem("accessToken", response.data.access_token);
  //     }
  //     if (response?.data?.refresh_token) {
  //       localStorage.setItem("refreshToken", response.data.refresh_token);
  //     }
  //     if (response?.data?.user?.role) {
  //       localStorage.setItem("role", response.data.user.role);
  //     }

  //     // If new user → complete profile, else → home
  //     if (response?.data?.is_new_user) {
  //       router.push("/user/complete-profile");
  //     } else {
  //       router.push("/");
  //     }
  //   } catch (err) {
  //     setError(err instanceof Error ? err.message : "Invalid or expired code. Please try again.");
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };
  const handleVerify = async () => {
    const code = otp.join("");

    if (code.length < OTP_LENGTH) {
      setError("Please enter the complete 6-digit code.");
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      const response = await authApi.verifyEmailOtp(email, code);

      const accessToken = response?.data?.access_token;
      const refreshToken = response?.data?.refresh_token;
      const role = (response?.data?.user?.role || "").toUpperCase();
      const userId = response?.data?.user?.id;

      if (accessToken) localStorage.setItem("accessToken", accessToken);
      if (refreshToken) localStorage.setItem("refreshToken", refreshToken);
      if (role) localStorage.setItem("role", role);

      if (role === "CUSTOMER" && userId) {
        const syncApi = new SyncApi();

        const favouriteProductIds: number[] = JSON.parse(
          localStorage.getItem("favourite_product_ids") || "[]"
        );
        const guestOrderIds: number[] = JSON.parse(
          localStorage.getItem("guest_order_ids") || "[]"
        );

        await Promise.allSettled([
          favouriteProductIds.length > 0
            ? syncApi
              .syncFavouriteProducts({
                user_id: String(userId),
                product_ids: favouriteProductIds,
              })
              .then(() => localStorage.removeItem("favourite_product_ids"))
              .catch((e) => console.error("Favourites sync failed:", e))
            : Promise.resolve(),

          guestOrderIds.length > 0
            ? syncApi
              .syncOrders({
                user_id: String(userId),
                order_ids: guestOrderIds,
              })
              .then(() => localStorage.removeItem("guest_order_ids"))
              .catch((e) => console.error("Orders sync failed:", e))
            : Promise.resolve(),
        ]);
      }

      if (response?.data?.is_new_user) {
        router.push("/user/complete-profile");
      } else {
        router.push("/");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Invalid or expired code. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };


  const handleResend = async () => {
    if (!canResend || isResending) return;
    setIsResending(true);
    setError(null);
    try {
      await authApi.sendEmailOtp(email);
      setOtp(Array(OTP_LENGTH).fill(""));
      setSeconds(RESEND_COUNTDOWN);
      setCanResend(false);
      focusInput(0);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to resend code.");
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F2E8] flex items-start justify-center px-6 py-10 sm:px-10 sm:py-14 w-full">
      <div className="w-full min-h-[calc(100vh-160px)] flex flex-col">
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
          <h1 className="text-[#252525] text-[25px] max-w-[560px] sm:text-[40px] leading-12 tobia-normal">
            Verify your email
          </h1>
          <p className="mt-2 text-[#252525CC] text-[16px] leading-6 font-light">
            We&apos;ve sent a verification code to your email. Enter it below to continue.

          </p>
        </div>

        {/* OTP inputs */}
        <div className="mt-10">
          <div className="flex items-center gap-2 sm:gap-3">
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={(el) => { inputRefs.current[index] = el; }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                onPaste={handlePaste}
                className="flex-1 lg:h-[52px] lg:w-[86px] w-[2px] h-[30px] border border-[#D8D3C8] bg-transparent text-center text-[18px] text-[#252525] outline-none focus:border-[#252525] transition-colors"
                aria-label={`OTP digit ${index + 1}`}
              />
            ))}
          </div>

          {error && (
            <p className="mt-3 text-[13px] text-[#B91C1C]">{error}</p>
          )}

          {/* Timer */}
          <p className="mt-6 text-center text-[16px] text-[#252525] tabular-nums">
            {formatTime(seconds)}
          </p>

          {/* Resend */}
          <div className="mt-4 text-center">
            <p className="text-[14px] text-[#252525CC]">Didn&apos;t receive code?</p>
            <button
              type="button"
              onClick={handleResend}
              disabled={!canResend || isResending}
              className="mt-1 text-[14px] text-[#C1415A] disabled:opacity-40 disabled:cursor-not-allowed hover:underline"
            >
              {isResending ? "Sending..." : "Resend code"}
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-auto pt-16">
          <button
            type="button"
            onClick={handleVerify}
            disabled={isLoading}
            className="w-full h-[56px] bg-[#252525] text-white text-[16px] leading-5 font-normal transition-opacity duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? "Verifying..." : "Verify"}
          </button>
        </div>
      </div>
    </div>
  );
}