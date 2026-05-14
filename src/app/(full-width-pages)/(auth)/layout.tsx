import { ThemeProvider } from "@/context/ThemeContext";
import Image from "next/image";
import React from "react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ThemeProvider>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="flex min-h-screen w-full flex-col lg:flex-row">
          <div className="flex w-full items-center justify-center lg:w-1/2">
            {children}
          </div>

          <div className="relative hidden h-screen w-1/2 lg:block">
            <Image
              src="/images/authBanner.svg"
              alt="auth-bg"
              fill
              priority
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </ThemeProvider>
  );
}