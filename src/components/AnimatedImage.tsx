"use client";

import React, { useState, useRef, useEffect } from "react";

interface AnimatedImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  containerClassName?: string;
  fallbackSrc?: string;
  priority?: boolean;
}

export function AnimatedImage({
  src,
  alt,
  className = "",
  containerClassName = "",
  fallbackSrc = "/images/products/hyaluronic-serum.jpg",
  priority = false,
  ...rest
}: AnimatedImageProps) {
  const [loaded, setLoaded] = useState(false);
  const [imgSrc, setImgSrc] = useState(src);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    setImgSrc(src);
    if (imgRef.current?.complete && imgRef.current.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [src]);

  return (
    <div className={`relative overflow-hidden ${containerClassName}`}>
      {/* Warm champagne shimmer skeleton while loading */}
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[#FFE0E6] overflow-hidden"
        >
          <div className="absolute inset-0 lxfx-shimmer" />
        </div>
      )}

      <img
        ref={imgRef}
        src={imgSrc}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => {
          if (imgSrc !== fallbackSrc) {
            setImgSrc(fallbackSrc);
          }
          setLoaded(true);
        }}
        className={`transition-all duration-700 ease-out will-change-transform ${
          loaded ? "opacity-100 scale-100 blur-0" : "opacity-0 scale-[1.03] blur-[2px]"
        } ${className}`}
        {...rest}
      />
    </div>
  );
}
