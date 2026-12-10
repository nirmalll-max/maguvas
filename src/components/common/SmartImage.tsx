import React, { useEffect, useState } from 'react';

interface SmartImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  placeholderLabel?: string;
}

/**
 * Resilient image component that renders an editorial #F3EFEA Maguva's Designing Hub
 * monogram placeholder if an image URL fails to load, preventing broken image icons.
 */
export const SmartImage: React.FC<SmartImageProps> = ({
  src,
  alt,
  className = '',
  style,
  loading = 'lazy',
  placeholderLabel,
  onError,
  ...rest
}) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        style={style}
        className={`bg-[#F3EFEA] border border-[#E7E0D8] flex flex-col items-center justify-center p-4 text-center select-none ${className}`}
      >
        <div className="w-12 h-12 rounded-full border border-[#9A6B42]/60 bg-[#FAF8F5] flex items-center justify-center mb-2 shadow-2xs">
          <span className="font-editorial text-2xl font-semibold text-[#9A6B42]">M</span>
        </div>
        <span className="font-editorial text-sm font-semibold text-[#1C1917] leading-tight">
          Maguva&apos;s Designing Hub
        </span>
        {placeholderLabel && (
          <span className="text-[10px] text-[#9A6B42] mt-0.5 line-clamp-1">
            {placeholderLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      style={style}
      className={className}
      onError={(e) => {
        setFailed(true);
        if (onError) onError(e);
      }}
      {...rest}
    />
  );
};
