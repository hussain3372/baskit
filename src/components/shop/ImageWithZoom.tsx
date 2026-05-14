'use client'

import { useState, useRef, useCallback } from 'react'
import Image from 'next/image'

type ImageWithZoomProps = {
  src: string | null
  alt: string
  className?: string
  priority?: boolean
  sizes?: string
  zoomFactor?: number
  lensSize?: number
}

export default function ImageWithZoom({
  src,
  alt,
  className = '',
  priority = false,
  sizes,
  zoomFactor = 2.5,
  lensSize = 150,
}: ImageWithZoomProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [isHovering, setIsHovering] = useState(false)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
  const [relativePos, setRelativePos] = useState({ x: 0, y: 0 })

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const container = containerRef.current
    if (!container) return

    const rect = container.getBoundingClientRect()

    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    const xPercent = (x / rect.width) * 100
    const yPercent = (y / rect.height) * 100

    setMousePos({ x, y })
    setRelativePos({ x: xPercent, y: yPercent })
  }, [])

  const handleMouseEnter = useCallback(() => {
    if (src) setIsHovering(true)
  }, [src])

  const handleMouseLeave = useCallback(() => {
    setIsHovering(false)
  }, [])

  const halfLens = lensSize / 2

  // Clamp lens position so it doesn't go outside the container
  const lensLeft = Math.max(halfLens, Math.min(mousePos.x, (containerRef.current?.offsetWidth ?? 0) - halfLens))
  const lensTop = Math.max(halfLens, Math.min(mousePos.y, (containerRef.current?.offsetHeight ?? 0) - halfLens))

  // Background position for the zoomed image inside the lens
  const bgX = (lensLeft / (containerRef.current?.offsetWidth ?? 1)) * 100
  const bgY = (lensTop / (containerRef.current?.offsetHeight ?? 1)) * 100

  if (!src) {
    return (
      <div className={`w-full h-full flex items-center justify-center bg-[#F5F1E8] ${className}`}>
        <span className="text-[#25252540] text-sm">No image</span>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full select-none"
      style={{ cursor: isHovering ? 'crosshair' : 'default' }}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Main image */}
      <Image
        src={src}
        alt={alt}
        fill
        className={`${className} transition-opacity duration-200`}
        priority={priority}
        sizes={sizes}
        draggable={false}
      />

      {/* Zoom lens */}
      {isHovering && (
        <>
          {/* Lens circle overlay on the image */}
          <div
            className="absolute pointer-events-none z-10"
            style={{
              width: lensSize,
              height: lensSize,
              left: lensLeft - halfLens,
              top: lensTop - halfLens,
              border: '2px solid rgba(255,255,255,0.8)',
              borderRadius: '50%',
              boxShadow: '0 0 0 1px rgba(0,0,0,0.15), inset 0 0 0 1px rgba(0,0,0,0.08)',
              background: 'rgba(255,255,255,0.08)',
              backdropFilter: 'blur(0px)',
            }}
          />

          {/* Floating zoom preview box — appears to the right of the container */}
          <div
            className="absolute pointer-events-none z-20 overflow-hidden shadow-2xl"
            style={{
              width: 320,
              height: 320,
              top: Math.max(0, Math.min(lensTop - 160, (containerRef.current?.offsetHeight ?? 320) - 320)),
              left: (containerRef.current?.offsetWidth ?? 0) + 16,
              border: '1px solid rgba(0,0,0,0.1)',
              borderRadius: '4px',
              backgroundImage: `url(${src})`,
              backgroundRepeat: 'no-repeat',
              backgroundSize: `${zoomFactor * 100}%`,
              backgroundPosition: `${bgX}% ${bgY}%`,
            }}
          />
        </>
      )}
    </div>
  )
}