"use client";

import Link from "next/link";
import Image from "next/image";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { authApi } from "@/api/auth";

type AuthMethod = "email" | "phone" | "google" | null;

export default function SignInForm() {
  const router = useRouter();
  const [selectedMethod, setSelectedMethod] = useState<AuthMethod>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleContinue = () => {
    if (!selectedMethod) return;

    if (selectedMethod === "email") {
      router.push("/user/email");
      return;
    }

    if (selectedMethod === "phone") {
      router.push("/user/phone");
      return;
    }

    if (selectedMethod === "google") {
      handleGoogleLogin();
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setIsLoading(true);

      // Replace this with your actual Google auth integration.
      // Example:
      // const response = await authApi.googleSignIn();
      // if (response?.data?.auth_url) {
      //   window.location.href = response.data.auth_url;
      // }

      console.log("Google login clicked");
    } catch (error) {
      console.error("Google login failed:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const optionBaseClass =
    "w-full h-[56px] border border-[#D8D3C8] bg-transparent px-5 flex items-center justify-center gap-4 transition-all duration-200";
  const optionSelectedClass = "border-[#252525] bg-[#F5F1E8]";
  const optionTextClass = "text-[14px] sm:text-[18px] leading-6 text-[#252525] font-normal";

  return (
    <div className="min-h-screen flex items-start justify-center sm:p-10 p-6 lg:p-20">
      <div className="w-full mt-10 sm:mt-0 min-h-[calc(100vh-160px)] flex flex-col">
        <span onClick={() => router.back()} className="text-[#252525CC] font-normal text-[17px] mb-10 underline cursor-pointer">
          Back
        </span>
        <div className="pt-2 sm:pt-4">
          <Link href="/" className="inline-block">
            <Image src="/images/auth-logo.svg" width={100} height={27} alt="logo" />
          </Link>
        </div>

        <div className="mt-14 sm:mt-15 max-w-[560px]">
          <h1 className="text-[#252525] text-[32px] sm:text-[44px] leading-10 sm:leading-[52px] tobia-normal">
            Sign in or create an account to continue
          </h1>

          <p className="mt-3 text-[#252525CC] text-[18px] sm:text-[20px] leading-7 font-light">
            Access your orders, track deliveries, and save your preferences with ease.
          </p>
        </div>

        <div className="mt-14 sm:mt-16 space-y-3 max-w-[540px]">
          <button
            type="button"
            onClick={() => {
              router.push("/user/email");
              setSelectedMethod("email")
            }}
            className={`${optionBaseClass} ${selectedMethod === "email" ? optionSelectedClass : ""
              }`}
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              className="shrink-0"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M4 7.5C4 6.67157 4.67157 6 5.5 6H18.5C19.3284 6 20 6.67157 20 7.5V16.5C20 17.3284 19.3284 18 18.5 18H5.5C4.67157 18 4 17.3284 4 16.5V7.5Z"
                stroke="#252525"
                strokeWidth="1.5"
              />
              <path
                d="M5 7L12 12.25L19 7"
                stroke="#252525"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            <span className={optionTextClass}>Continue with email</span>
          </button>

          {/* <button
            type="button"
            onClick={() => setSelectedMethod("google")}
            className={`${optionBaseClass} ${selectedMethod === "google" ? optionSelectedClass : ""
              }`}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              className="shrink-0"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M18.7511 10.1944C18.7511 9.47495 18.6915 8.94995 18.5626 8.40552H10.1797V11.6527H15.1003C15.0011 12.4597 14.4654 13.675 13.2749 14.4916L13.2582 14.6003L15.9087 16.6126L16.0924 16.6305C17.7788 15.1041 18.7511 12.8583 18.7511 10.1944Z"
                fill="#4285F4"
              />
              <path
                d="M10.1788 18.75C12.5895 18.75 14.6133 17.9722 16.0915 16.6305L13.274 14.4916C12.5201 15.0068 11.5081 15.3666 10.1788 15.3666C7.81773 15.3666 5.81379 13.8402 5.09944 11.7305L4.99473 11.7392L2.23868 13.8295L2.20264 13.9277C3.67087 16.786 6.68674 18.75 10.1788 18.75Z"
                fill="#34A853"
              />
              <path
                d="M5.10014 11.7305C4.91165 11.186 4.80257 10.6027 4.80257 9.99992C4.80257 9.3971 4.91165 8.81379 5.09022 8.26935L5.08523 8.1534L2.29464 6.02954L2.20333 6.0721C1.5982 7.25823 1.25098 8.5902 1.25098 9.99992C1.25098 11.4096 1.5982 12.7415 2.20333 13.9277L5.10014 11.7305Z"
                fill="#FBBC05"
              />
              <path
                d="M10.1789 4.63331C11.8554 4.63331 12.9864 5.34303 13.6312 5.93612L16.1511 3.525C14.6035 2.11528 12.5895 1.25 10.1789 1.25C6.68676 1.25 3.67088 3.21387 2.20264 6.07218L5.08953 8.26943C5.81381 6.15972 7.81776 4.63331 10.1789 4.63331Z"
                fill="#EB4335"
              />
            </svg>

            <span className={optionTextClass}>Continue with Google</span>
          </button> */}
        </div>

        <div className="mt-auto pt-16 max-w-[540px]">
          <button
            type="button"
            onClick={handleContinue}
            disabled={!selectedMethod || isLoading}
            className="w-full h-[56px] bg-[#252525] text-white text-[16px] leading-5 font-normal transition-opacity duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? "Please wait..." : "Continue"}
          </button>
        </div>
      </div>
    </div>
  );
}