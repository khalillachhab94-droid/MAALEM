import { LogoItem, MockupProduct } from "../types/logo";
import { LogoArtwork } from "./LogoArtwork";

interface ProductMockupProps {
  logo: LogoItem;
  product: MockupProduct;
  garmentHex: string;
  isDarkGarment: boolean;
  scale?: number;
  offsetY?: number;
  processedSrc?: string;
}

export function ProductMockup({
  logo,
  product,
  garmentHex,
  isDarkGarment,
  scale = 1,
  offsetY = 0,
  processedSrc,
}: ProductMockupProps) {
  const isRaster = !logo.svgCode && !processedSrc;
  const shouldMultiply = !isDarkGarment && isRaster && product !== "sticker";

  const logoStyle = {
    transform: `translate(-50%, calc(-50% + ${offsetY}px)) scale(${scale})`,
  };

  if (product === "sticker") {
    return (
      <div className="relative w-full h-full flex items-center justify-center overflow-hidden rounded-xl bg-zinc-200/75 p-6">
        <div
          className="absolute inset-0 opacity-35"
          style={{
            backgroundImage: "radial-gradient(#a1a1aa 0.8px, transparent 0.8px)",
            backgroundSize: "18px 18px",
          }}
        />
        <div className="relative w-56 h-56 sm:w-64 sm:h-64 flex items-center justify-center transition-transform duration-200">
          <div className="w-full h-full flex items-center justify-center bg-white rounded-[2.25rem] p-4 shadow-[0_22px_40px_rgba(9,9,11,0.16)] border-4 border-white">
            <LogoArtwork
              logo={logo}
              overrideSrc={processedSrc}
              blendMultiply={isRaster}
              className="w-full h-full object-contain"
            />
          </div>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-2 -right-2 w-8 h-8 rounded-full bg-white/60 blur-md"
          />
        </div>
        <span className="absolute bottom-3 right-4 text-[11px] font-mono text-zinc-500 tabular-nums">
          Kiss-cut · Matte vinyl
        </span>
      </div>
    );
  }

  if (product === "tshirt") {
    return (
      <div className="relative w-full h-full flex items-center justify-center overflow-hidden rounded-xl bg-[#EAEAE6] p-4">
        <div className="relative w-[290px] sm:w-[320px] aspect-[4/4.2]">
          <svg
            viewBox="0 0 360 380"
            className="w-full h-full drop-shadow-[0_20px_28px_rgba(0,0,0,0.16)]"
            aria-hidden="true"
          >
            <path
              d="M116 32 C136 52, 224 52, 244 32 L302 58 L344 128 L292 154 L268 118 L268 348 C268 354 264 358 258 358 L102 358 C96 358 92 354 92 348 L92 118 L68 154 L16 128 L58 58 Z"
              fill={garmentHex}
              stroke={isDarkGarment ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)"}
              strokeWidth="2"
            />
            <path
              d="M118 32 C140 60, 220 60, 242 32"
              fill="none"
              stroke={isDarkGarment ? "rgba(255,255,255,0.18)" : "rgba(0,0,0,0.12)"}
              strokeWidth="4"
            />
            <path
              d="M132 35 C150 48, 210 48, 228 35"
              fill="none"
              stroke={isDarkGarment ? "rgba(0,0,0,0.45)" : "rgba(0,0,0,0.07)"}
              strokeWidth="12"
            />
            <path
              d="M92 118 L108 165 M268 118 L252 165"
              fill="none"
              stroke={isDarkGarment ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)"}
              strokeWidth="2"
            />
          </svg>
          <div
            className="absolute left-1/2 top-[44%] w-[44%] h-[42%] flex items-center justify-center transition-transform duration-150 pointer-events-none"
            style={logoStyle}
          >
            <div
              className={`w-full h-full flex items-center justify-center ${
                isDarkGarment && isRaster ? "rounded-lg bg-white p-2 shadow-sm" : ""
              }`}
            >
              <LogoArtwork
                logo={logo}
                overrideSrc={processedSrc}
                blendMultiply={shouldMultiply}
                className="w-full h-full object-contain"
              />
            </div>
          </div>
        </div>
        <span className="absolute bottom-3 right-4 text-[11px] font-mono text-zinc-500 tabular-nums">
          4500 × 5400 px
        </span>
      </div>
    );
  }

  if (product === "hoodie") {
    return (
      <div className="relative w-full h-full flex items-center justify-center overflow-hidden rounded-xl bg-[#E6E6E2] p-4">
        <div className="relative w-[290px] sm:w-[320px] aspect-[4/4.2]">
          <svg
            viewBox="0 0 360 380"
            className="w-full h-full drop-shadow-[0_22px_30px_rgba(0,0,0,0.18)]"
            aria-hidden="true"
          >
            <path
              d="M124 22 C150 6, 210 6, 236 22 L252 64 L306 84 L344 218 L302 232 L272 146 L272 344 C272 350 268 354 262 354 L98 354 C92 354 88 350 88 344 L88 146 L58 232 L16 218 L54 84 L108 64 Z"
              fill={garmentHex}
              stroke={isDarkGarment ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)"}
              strokeWidth="2"
            />
            <path
              d="M116 58 C144 86, 216 86, 244 58 C236 28, 216 14, 180 14 C144 14, 124 28, 116 58 Z"
              fill={isDarkGarment ? "rgba(0,0,0,0.3)" : "rgba(0,0,0,0.06)"}
            />
            <line
              x1="164"
              y1="76"
              x2="160"
              y2="122"
              stroke={isDarkGarment ? "rgba(255,255,255,0.55)" : "rgba(0,0,0,0.28)"}
              strokeWidth="3"
              strokeLinecap="round"
            />
            <line
              x1="196"
              y1="76"
              x2="200"
              y2="122"
              stroke={isDarkGarment ? "rgba(255,255,255,0.55)" : "rgba(0,0,0,0.28)"}
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M118 260 L242 260 L252 318 L108 318 Z"
              fill={isDarkGarment ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)"}
              stroke={isDarkGarment ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)"}
              strokeWidth="1.5"
            />
            <rect
              x="92"
              y="336"
              width="176"
              height="18"
              rx="4"
              fill={isDarkGarment ? "rgba(0,0,0,0.28)" : "rgba(0,0,0,0.06)"}
            />
          </svg>
          <div
            className="absolute left-1/2 top-[44%] w-[40%] h-[36%] flex items-center justify-center transition-transform duration-150 pointer-events-none"
            style={logoStyle}
          >
            <div
              className={`w-full h-full flex items-center justify-center ${
                isDarkGarment && isRaster ? "rounded-lg bg-white p-1.5 shadow-sm" : ""
              }`}
            >
              <LogoArtwork
                logo={logo}
                overrideSrc={processedSrc}
                blendMultiply={shouldMultiply}
                className="w-full h-full object-contain"
              />
            </div>
          </div>
        </div>
        <span className="absolute bottom-3 right-4 text-[11px] font-mono text-zinc-500 tabular-nums">
          Pullover Hoodie
        </span>
      </div>
    );
  }

  if (product === "tote") {
    return (
      <div className="relative w-full h-full flex items-center justify-center overflow-hidden rounded-xl bg-[#EAEAE6] p-4">
        <div className="relative w-[250px] sm:w-[270px] aspect-[3/3.6]">
          <svg viewBox="0 0 280 340" className="w-full h-full drop-shadow-[0_22px_28px_rgba(0,0,0,0.14)]" aria-hidden="true">
            <path
              d="M92 108 L92 52 C92 22 188 22 188 52 L188 108"
              fill="none"
              stroke={garmentHex === "#FFFFFF" ? "#ECE8DE" : garmentHex}
              strokeWidth="16"
              strokeLinecap="round"
            />
            <path
              d="M92 108 L92 52 C92 22 188 22 188 52 L188 108"
              fill="none"
              stroke="rgba(0,0,0,0.1)"
              strokeWidth="1"
            />
            <path
              d="M42 104 L238 104 L250 314 C250 320 245 326 238 326 L42 326 C35 326 30 320 30 314 Z"
              fill={garmentHex === "#FFFFFF" ? "#F5F2EA" : garmentHex}
              stroke={isDarkGarment ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.09)"}
              strokeWidth="1.5"
            />
            <line
              x1="40"
              y1="118"
              x2="240"
              y2="118"
              stroke={isDarkGarment ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.08)"}
              strokeDasharray="4 4"
            />
          </svg>
          <div
            className="absolute left-1/2 top-[62%] w-[58%] h-[46%] flex items-center justify-center transition-transform duration-150 pointer-events-none"
            style={logoStyle}
          >
            <div
              className={`w-full h-full flex items-center justify-center ${
                isDarkGarment && isRaster ? "rounded-md bg-white p-2" : ""
              }`}
            >
              <LogoArtwork
                logo={logo}
                overrideSrc={processedSrc}
                blendMultiply={shouldMultiply}
                className="w-full h-full object-contain"
              />
            </div>
          </div>
        </div>
        <span className="absolute bottom-3 right-4 text-[11px] font-mono text-zinc-500 tabular-nums">
          2400 × 3200 px
        </span>
      </div>
    );
  }

  if (product === "mug") {
    return (
      <div className="relative w-full h-full flex items-center justify-center overflow-hidden rounded-xl bg-[#ECECE8] p-6">
        <div className="relative flex items-center">
          <div className="relative w-52 h-56 sm:w-56 sm:h-60 rounded-b-[1.75rem] rounded-t-md bg-gradient-to-r from-zinc-200 via-white to-zinc-100 shadow-[0_24px_38px_rgba(9,9,11,0.16)] border border-zinc-200/80 overflow-hidden flex items-center justify-center">
            <div className="absolute top-0 inset-x-0 h-3 bg-zinc-100 border-b border-zinc-200/70" />
            <div className="w-[74%] h-[72%] flex items-center justify-center mt-2">
              <LogoArtwork
                logo={logo}
                overrideSrc={processedSrc}
                blendMultiply={isRaster}
                className="w-full h-full object-contain"
              />
            </div>
            <div
              className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-black/10 to-transparent"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-black/6 to-transparent"
              aria-hidden="true"
            />
          </div>
          <div
            className="w-12 h-32 -ml-2 rounded-r-full border-[14px] border-l-0 border-zinc-100 shadow-[6px_12px_20px_rgba(9,9,11,0.12)]"
            aria-hidden="true"
          />
        </div>
        <span className="absolute bottom-3 right-4 text-[11px] font-mono text-zinc-500 tabular-nums">
          11 oz Ceramic Mug
        </span>
      </div>
    );
  }

  // Phone case
  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden rounded-xl bg-[#EAEAE6] p-6">
      <div
        className="relative w-[176px] h-[338px] rounded-[2.2rem] shadow-[0_26px_42px_rgba(9,9,11,0.22)] border-[5px] border-zinc-800/15 overflow-hidden flex items-center justify-center"
        style={{ backgroundColor: garmentHex }}
      >
        <div className="absolute top-3.5 left-3.5 w-14 h-16 rounded-2xl bg-zinc-950/90 p-2 flex flex-col justify-between shadow-inner">
          <div className="flex justify-between">
            <span className="w-4 h-4 rounded-full bg-zinc-700 border border-zinc-500/60" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-100/80 self-center" />
          </div>
          <div className="flex justify-start">
            <span className="w-4 h-4 rounded-full bg-zinc-700 border border-zinc-500/60" />
          </div>
        </div>
        <div
          className="absolute left-1/2 top-[58%] w-[78%] h-[50%] flex items-center justify-center transition-transform duration-150 pointer-events-none"
          style={logoStyle}
        >
          <div
            className={`w-full h-full flex items-center justify-center ${
              isDarkGarment && isRaster ? "rounded-xl bg-white p-2 shadow-sm" : ""
            }`}
          >
            <LogoArtwork
              logo={logo}
              overrideSrc={processedSrc}
              blendMultiply={shouldMultiply}
              className="w-full h-full object-contain"
            />
          </div>
        </div>
      </div>
      <span className="absolute bottom-3 right-4 text-[11px] font-mono text-zinc-500 tabular-nums">
        Tough Case · Matte
      </span>
    </div>
  );
}
