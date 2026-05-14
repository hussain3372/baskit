import React from 'react'
import Button from '@/components/ui/button/Button'
type Props = {
  onClose: () => void
  onLogout: () => void
}

export default function LogOutModal({ onClose, onLogout }: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="relative bg-[#FFFEF2] w-full max-w-[600px] mx-4 p-5 text-center">
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-[#252525] text-[18px] bg-[#2525251F] h-6 w-6 leading-none hover:opacity-60 transition-opacity"
          aria-label="Close"
        >
          ✕
        </button>

        {/* Title */}
        <h2 className="text-[32px] leading-9 tobia-medium text-[#252525] mb-3">
          Logout
        </h2>

        {/* Description */}
        <p className="text-[16px] leading-6 font-light text-[#252525CC] max-w-[380px] mx-auto mb-10">
          Are you sure you want to log out of your account? You'll need to sign in again to access your data.
        </p>

        {/* Buttons */}
        <div className="flex gap-4">
          <Button
          variant="outline"
            onClick={onClose}
            className="flex-1  text-[18px] leading-6 font-normal text-[#252525] hover:bg-[#25252510] transition-colors"
          >
            Go Back
          </Button>
          <Button
            onClick={onLogout}
            variant='primary'

            className="flex-1 bg-[#C1294A]  text-[18px] leading-6 font-normal text-white hover:bg-[#a8213e] transition-colors"
          >
            Logout
          </Button>
        </div>
      </div>
    </div>
  )
}