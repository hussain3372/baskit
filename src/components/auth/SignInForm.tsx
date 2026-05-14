"use client";
import Checkbox from "@/components/form/input/Checkbox";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import Button from "@/components/ui/button/Button";
import { ChevronLeftIcon, EyeCloseIcon, EyeIcon } from "@/icons";
import Link from "next/link";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { authApi } from "@/api/auth";
import { SyncApi } from "@/api/syncApi";

export default function SignInForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [isChecked, setIsChecked] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const GUEST_FAVOURITES_KEY = "favourite_product_ids";
  const GUEST_ORDER_IDS_KEY = "guest_order_ids";

  const optionBaseClass =
    "w-full h-[56px] border border-[#D8D3C8] bg-transparent px-5 flex items-center justify-center gap-4 transition-all duration-200";
  const optionTextClass = "text-[14px] sm:text-[18px] leading-6 text-[#252525] font-normal";

  const getNumberArrayFromLocalStorage = (key: string): number[] => {
    if (typeof window === "undefined") return [];

    try {
      const stored = localStorage.getItem(key);
      if (!stored) return [];

      const parsed = JSON.parse(stored);

      if (!Array.isArray(parsed)) return [];

      return parsed
        .map((item) => Number(item))
        .filter((item) => Number.isFinite(item));
    } catch (error) {
      console.error(`Failed to parse localStorage key: ${key}`, error);
      return [];
    }
  };

  async function handleSignIn(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      if (!email || !password) {
        setError("Please fill in all required fields");
        setIsLoading(false);
        return;
      }

      const response = await authApi.signIn({
        email,
        password,
        rememberMe: isChecked,
      });
      if (response?.data?.user?.verified === false) {
        setError("Please verify your email before signing in.");
        setIsLoading(false);
        return;
      }

      if (response?.data?.access_token) {
        const role = (response?.data?.user?.role || "").toUpperCase();
        const userId = Number(response?.data?.user?.id);

        if (role) {
          localStorage.setItem("role", role);
        }

        if (role === "CUSTOMER" && Number.isFinite(userId) && userId > 0) {
          const syncApi = new SyncApi();

          const favouriteProductIds = getNumberArrayFromLocalStorage(GUEST_FAVOURITES_KEY);
          const guestOrderIds = getNumberArrayFromLocalStorage(GUEST_ORDER_IDS_KEY);

          if (favouriteProductIds.length > 0) {
            try {
              await syncApi.syncFavouriteProducts({
                user_id: String(userId),
                product_ids: favouriteProductIds,
              });
              localStorage.removeItem(GUEST_FAVOURITES_KEY);
            } catch (syncError) {
              console.error("Failed to sync favourite products:", syncError);
            }
          }

          if (guestOrderIds.length > 0) {
            try {
              await syncApi.syncOrders({
                user_id: String(userId),
                order_ids: guestOrderIds,
              });
              localStorage.removeItem(GUEST_ORDER_IDS_KEY);
            } catch (syncError) {
              console.error("Failed to sync guest orders:", syncError);
            }
          }
        }

        if (role === "ADMIN") {
          router.push("/admin");
        } else {
          router.push("/");
        }
      } else {
        setError(response?.message || "Failed to sign in. Please try again.");
      }
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to sign in. Please try again.";
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }

  const handleGoogleLogin = async () => {
    try {
      setIsLoading(true);
      // TODO: wire this to backend Google OAuth endpoint when available.
      console.log("Google login clicked");
    } catch (googleError) {
      console.error("Google login failed:", googleError);
      setError("Google sign in is currently unavailable. Please try email sign in.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-start justify-center p-6 sm:p-10 lg:p-20">
      <div className="w-full max-w-[560px] min-h-[calc(100vh-160px)] flex flex-col">
        <div className="pt-2 sm:pt-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[14px] text-[#252525CC] transition-colors hover:text-[#252525]"
          >
            <ChevronLeftIcon />
            Back to home
          </Link>
        </div>

        <div className="mt-12 sm:mt-14">
          <div className="max-w-[560px]">
            <h1 className="text-[#252525] text-[34px] sm:text-[44px] leading-[42px] sm:leading-[52px] tobia-normal">
              Sign in to continue
            </h1>
            <p className="mt-3 text-[#252525CC] text-[16px] sm:text-[20px] leading-7 font-light">
              Access your orders, track deliveries, and save your preferences with ease.
            </p>
          </div>

          <div className="mt-10 sm:mt-12 max-w-[540px]">
            <form onSubmit={handleSignIn} className="space-y-5">
              {error && (
                <div className="p-3 text-sm text-[#B42318] bg-[#FEF3F2] border border-[#FECACA] rounded-lg">
                  {error}
                </div>
              )}
              <div>
                <Label className="text-[#252525] text-[14px] leading-5 mb-2 block"> 
                  Email <span className="text-error-500">*</span>{" "}
                </Label>
                <Input
                  placeholder="info@gmail.com"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isLoading}
                  required
                  className="h-14! border-[#D8D3C8]! bg-transparent! text-[#252525]! placeholder-[#25252580]! focus:border-[#252525]!"
                />
              </div>
              <div>
                <Label className="text-[#252525] text-[14px] leading-5 mb-2 block">
                  Password <span className="text-error-500">*</span>{" "}
                </Label>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isLoading}
                    required
                    className="h-14! border-[#D8D3C8]! bg-transparent! text-[#252525]! placeholder-[#25252580]! focus:border-[#252525]!"
                  />
                  <span
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute z-30 -translate-y-1/2 cursor-pointer right-4 top-1/2"
                  >
                    {showPassword ? (
                      <EyeIcon className="fill-gray-500 dark:fill-gray-400" />
                    ) : (
                      <EyeCloseIcon className="fill-gray-500 dark:fill-gray-400" />
                    )}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <Checkbox checked={isChecked} onChange={setIsChecked} label="Remember me" />
                <Link
                  href="/forgot-password"
                  className="text-sm text-brand-contrast hover:text-[#b94757]"
                >
                  Forgot password?
                </Link>
              </div>

              {/* <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={isLoading}
                className={`${optionBaseClass} disabled:opacity-50 disabled:cursor-not-allowed`}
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

              <div>
                <Button
                  type="submit"
                  className="text-[18px] w-full"
                  size="sm"
                  disabled={isLoading}
                >
                  {isLoading ? "Signing in..." : "Sign in"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );


}
