'use client'

import Image from 'next/image'
import { useState } from 'react'

export function ProductImage({ src, alt }: { src: string; alt: string }) {
  const [hasError, setHasError] = useState(false)

  if (hasError || !src) {
    return (
      <div className="h-48 bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="text-gray-400 text-4xl mb-2">📷</div>
          <span className="text-sm text-gray-400">Sin imagen</span>
        </div>
      </div>
    )
  }

  return (
    <div className="relative h-48 bg-gray-100">
      <Image
        src={src}
        alt={alt}
        fill
        className="object-cover"
        onError={() => setHasError(true)}
      />
    </div>
  )
}
