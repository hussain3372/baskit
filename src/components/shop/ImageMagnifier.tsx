'use client'

import { useState, useRef, useCallback } from 'react'
import Image from 'next/image'

type ImageMagnifierProps = {
  src?: string | null
  alt: string
  className?: string
  priority?: boolean
  sizes?: string
  enableMagnifier?: boolean
  magnifierSize?: number
  zoomLevel?: number
}

const ImageMagnifier = ({
  src,
  alt,
  className,
  priority = false,
  sizes,
  enableMagnifier = true,
  magnifierSize = 160,
  zoomLevel = 2.5,
}: ImageMagnifierProps) => {
  const [hasError, setHasError] = useState(false)
  const [magnifier, setMagnifier] = useState<{
    visible: boolean
    relX: number
    relY: number
  }>({ visible: false, relX: 50, relY: 50 })

  const containerRef = useRef<HTMLDivElement>(null)

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!enableMagnifier || !src || hasError) return
      const rect = containerRef.current?.getBoundingClientRect()
      if (!rect) return

      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      const relX = (x / rect.width) * 100
      const relY = (y / rect.height) * 100

      setMagnifier({ visible: true, relX, relY })
    },
    [enableMagnifier, src, hasError]
  )

  const handleMouseLeave = useCallback(() => {
    setMagnifier((prev) => ({ ...prev, visible: false }))
  }, [])

  if (!src || hasError) {
    return (
      <div className="absolute inset-0 flex items-center justify-center bg-[#F5F1E8] text-center px-6">
        <p className="text-[14px] sm:text-[16px] text-[#25252599]">
          Image arriving soon
        </p>
      </div>
    )
  }

  const zoomScale = enableMagnifier && magnifier.visible ? zoomLevel : 1

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 group"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ cursor: enableMagnifier ? 'zoom-in' : 'default' }}
    >
      <Image
        src={src}
        alt={alt}
        fill
        className={`${className ?? 'object-contain'} transition-transform duration-200 ease-out`}
        priority={priority}
        sizes={sizes || '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw'}
        onError={() => setHasError(true)}
        style={{
          transform: `scale(${zoomScale})`,
          transformOrigin: `${magnifier.relX}% ${magnifier.relY}%`,
        }}
      />
    </div>
  )
}

export default ImageMagnifier