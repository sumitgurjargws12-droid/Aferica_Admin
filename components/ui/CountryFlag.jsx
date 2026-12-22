"use client";

import { useState } from "react";
import Image from "next/image";

const SIZE_CLASSES = {
  sm: { box: "w-8 h-5.5", w: 32, h: 22 },
  md: { box: "w-10 h-7", w: 40, h: 28 },
  lg: { box: "w-14 h-9", w: 56, h: 36 },
};

export function CountryFlag({
  flagUrl = "",
  name = "",
  code = "",
  flagColors = null,
  size = "sm",
  className = "",
}) {
  const [failedUrl, setFailedUrl] = useState("");
  const dims = SIZE_CLASSES[size] || SIZE_CLASSES.sm;
  const cleanUrl = String(flagUrl || "").trim();

  if (cleanUrl && cleanUrl !== failedUrl) {
    return (
      <div
        className={`${dims.box} rounded-[5px] overflow-hidden border border-black/15 dark:border-white/15 bg-black/5 shrink-0 relative ${className}`}
      >
        <Image
          src={cleanUrl}
          alt={`${name || code || "Country"} flag`}
          width={dims.w}
          height={dims.h}
          unoptimized
          onError={() => setFailedUrl(cleanUrl)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  if (Array.isArray(flagColors) && flagColors.length >= 2) {
    return (
      <div
        className={`${dims.box} rounded-[5px] overflow-hidden border border-black/15 flex flex-col shrink-0 ${className}`}
      >
        {flagColors.slice(0, 3).map((color, idx) => (
          <span
            key={idx}
            className="flex-1 w-full"
            style={{ backgroundColor: color }}
          />
        ))}
      </div>
    );
  }

  return (
    <div
      className={`${dims.box} rounded-[5px] bg-[#E5F4F6] dark:bg-[#071F29] border border-[#DCE8EA] dark:border-white/15 flex items-center justify-center font-mono text-[10px] font-bold text-[#0A7985] dark:text-[#11B2BF] shrink-0 ${className}`}
    >
      {(code || name.slice(0, 2) || "CT").toUpperCase().slice(0, 2)}
    </div>
  );
}
