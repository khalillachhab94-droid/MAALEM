import { useState } from "react";
import { LogoItem } from "../types/logo";
import { svgToDataUrl } from "../utils/canvasExport";

interface LogoArtworkProps {
  logo: LogoItem;
  className?: string;
  blendMultiply?: boolean;
  overrideSrc?: string;
}

export function LogoArtwork({
  logo,
  className = "",
  blendMultiply = false,
  overrideSrc,
}: LogoArtworkProps) {
  const [failed, setFailed] = useState(false);

  const src = overrideSrc || (logo.svgCode ? svgToDataUrl(logo.svgCode) : logo.imageSrc || "");

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-zinc-100 text-zinc-500 p-6 text-center select-none ${className}`}
      >
        <div
          className="w-12 h-12 rounded-full mb-3 border border-zinc-300"
          style={{
            background: `linear-gradient(135deg, ${logo.palette[0] || "#18181b"} 0%, ${logo.palette[1] || "#dc2626"} 100%)`,
          }}
        />
        <span className="font-display text-sm font-semibold text-zinc-900">{logo.title}</span>
        <span className="text-xs text-zinc-500 mt-0.5">{logo.niche}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={`${logo.title} — ${logo.tagline}`}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`select-none ${blendMultiply ? "mix-blend-multiply" : ""} ${className}`}
      draggable={false}
    />
  );
}
