import { useMemo, useState } from "react";
import { BookmarkPlus, Check, Download } from "lucide-react";
import { LogoItem } from "../types/logo";
import { downloadSvgFile, exportLogoAsPng, svgToDataUrl } from "../utils/canvasExport";
import { ProductMockup } from "./ProductMockup";

interface VectorMakerProps {
  heading: string;
  subtitle: string;
  onSaveLogo: (logo: LogoItem) => void;
}

type MotifId = "star-grid" | "horizon-wave" | "arch-sun" | "twin-peak" | "crescent-eye" | "leaf-orb" | "sound-bar" | "compass";
type FrameId = "none" | "circle" | "diamond" | "arch" | "shield";

const MOTIFS: { id: MotifId; label: string }[] = [
  { id: "star-grid", label: "Star Lattice" },
  { id: "horizon-wave", label: "Desert Wave" },
  { id: "arch-sun", label: "Sun Arch" },
  { id: "twin-peak", label: "Atlas Peaks" },
  { id: "crescent-eye", label: "Moon Compass" },
  { id: "leaf-orb", label: "Olive Orb" },
  { id: "sound-bar", label: "Vinyl Bars" },
  { id: "compass", label: "North Mark" },
];

const FRAMES: { id: FrameId; label: string }[] = [
  { id: "none", label: "Open" },
  { id: "circle", label: "Circle Stamp" },
  { id: "diamond", label: "Diamond Tile" },
  { id: "arch", label: "Portal Arch" },
  { id: "shield", label: "Crest Shield" },
];

const PALETTES: { id: string; label: string; primary: string; accent: string; ink: string }[] = [
  { id: "cobalt-ochre", label: "Cobalt & Ochre", primary: "#1B3B82", accent: "#D69E4E", ink: "#121720" },
  { id: "vermilion-navy", label: "Vermilion & Navy", primary: "#DC2626", accent: "#F2C94C", ink: "#10283A" },
  { id: "pine-gold", label: "Pine & Gold", primary: "#173E32", accent: "#B59348", ink: "#111A16" },
  { id: "mono-ink", label: "Stark Ink", primary: "#09090B", accent: "#71717A", ink: "#09090B" },
  { id: "sage-coral", label: "Sage & Coral", primary: "#5F7454", accent: "#D1664E", ink: "#1E221D" },
  { id: "indigo-teal", label: "Indigo & Teal", primary: "#222E6E", accent: "#0F766E", ink: "#111827" },
];

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildMotifSvg(motif: MotifId, p: string, a: string, ink: string, sw: number): string {
  switch (motif) {
    case "star-grid":
      return `
        <g transform="translate(200 176)">
          <rect x="-56" y="-56" width="112" height="112" fill="none" stroke="${ink}" stroke-width="${sw}" />
          <rect x="-56" y="-56" width="112" height="112" fill="none" stroke="${p}" stroke-width="${sw}" transform="rotate(45)" />
          <circle cx="0" cy="0" r="24" fill="${a}" />
          <circle cx="0" cy="0" r="9" fill="${ink}" />
        </g>`;
    case "horizon-wave":
      return `
        <g transform="translate(200 176)">
          <circle cx="0" cy="-16" r="46" fill="${a}" />
          <path d="M-86 16 Q-43 -10 0 16 T86 16" fill="none" stroke="${p}" stroke-width="${sw + 4}" stroke-linecap="round"/>
          <path d="M-80 42 Q-40 18 0 42 T80 42" fill="none" stroke="${ink}" stroke-width="${sw + 2}" stroke-linecap="round"/>
          <path d="M-64 66 Q-32 48 0 66 T64 66" fill="none" stroke="${p}" stroke-width="${sw}" stroke-linecap="round"/>
        </g>`;
    case "arch-sun":
      return `
        <g transform="translate(200 180)">
          <path d="M-64 68 L-64 -16 A64 64 0 0 1 64 -16 L64 68 Z" fill="none" stroke="${ink}" stroke-width="${sw + 1}" />
          <path d="M-40 68 L-40 -10 A40 40 0 0 1 40 -10 L40 68" fill="none" stroke="${p}" stroke-width="${sw}" />
          <circle cx="0" cy="-12" r="22" fill="${a}" />
          <line x1="-64" y1="68" x2="64" y2="68" stroke="${ink}" stroke-width="${sw + 1}" stroke-linecap="round"/>
        </g>`;
    case "twin-peak":
      return `
        <g transform="translate(200 186)">
          <circle cx="38" cy="-58" r="22" fill="${a}" />
          <polygon points="-86,58 -24,-54 38,58" fill="${p}" />
          <polygon points="-14,58 34,-28 84,58" fill="${ink}" />
          <line x1="-94" y1="58" x2="94" y2="58" stroke="${ink}" stroke-width="${sw}" stroke-linecap="round"/>
        </g>`;
    case "crescent-eye":
      return `
        <g transform="translate(200 176)">
          <path d="M-66 0 Q0 -62 66 0 Q0 62 -66 0 Z" fill="none" stroke="${ink}" stroke-width="${sw + 1}" />
          <circle cx="0" cy="0" r="28" fill="${p}" />
          <circle cx="10" cy="-6" r="21" fill="${a}" />
          <line x1="0" y1="-70" x2="0" y2="-46" stroke="${ink}" stroke-width="${sw}" stroke-linecap="round"/>
          <line x1="0" y1="46" x2="0" y2="70" stroke="${ink}" stroke-width="${sw}" stroke-linecap="round"/>
        </g>`;
    case "leaf-orb":
      return `
        <g transform="translate(200 178)">
          <circle cx="0" cy="-8" r="56" fill="none" stroke="${p}" stroke-width="${sw}" />
          <path d="M0 64 C-54 22 -42 -42 0 -64 C42 -42 54 22 0 64 Z" fill="${p}" />
          <line x1="0" y1="-58" x2="0" y2="66" stroke="#ffffff" stroke-width="${Math.max(3, sw - 2)}" stroke-linecap="round" />
          <path d="M0 -8 L26 -24 M0 16 L-28 -2 M0 32 L22 18" stroke="#ffffff" stroke-width="${Math.max(2.5, sw - 3)}" stroke-linecap="round" />
          <circle cx="0" cy="-76" r="8" fill="${a}" />
        </g>`;
    case "sound-bar":
      return `
        <g transform="translate(200 178)">
          <circle cx="0" cy="0" r="66" fill="none" stroke="${ink}" stroke-width="${sw}" />
          <rect x="-46" y="-22" width="12" height="44" rx="6" fill="${p}" />
          <rect x="-24" y="-44" width="12" height="88" rx="6" fill="${ink}" />
          <rect x="-2" y="-28" width="12" height="56" rx="6" fill="${a}" />
          <rect x="20" y="-50" width="12" height="100" rx="6" fill="${p}" />
          <rect x="42" y="-18" width="12" height="36" rx="6" fill="${ink}" />
        </g>`;
    case "compass":
    default:
      return `
        <g transform="translate(200 178)">
          <circle cx="0" cy="0" r="58" fill="none" stroke="${ink}" stroke-width="${sw}" />
          <polygon points="0,-72 16,0 0,72 -16,0" fill="${p}" />
          <polygon points="-72,0 0,-16 72,0 0,16" fill="${a}" />
          <circle cx="0" cy="0" r="11" fill="${ink}" />
        </g>`;
  }
}

function buildFrameSvg(frame: FrameId, ink: string, p: string, sw: number): string {
  switch (frame) {
    case "circle":
      return `<circle cx="200" cy="200" r="168" fill="none" stroke="${ink}" stroke-width="${sw + 1}" />
              <circle cx="200" cy="200" r="154" fill="none" stroke="${p}" stroke-width="2" />`;
    case "diamond":
      return `<polygon points="200,24 376,200 200,376 24,200" fill="none" stroke="${ink}" stroke-width="${sw + 1}" />`;
    case "arch":
      return `<path d="M56 364 L56 176 A144 144 0 0 1 344 176 L344 364 Z" fill="none" stroke="${ink}" stroke-width="${sw + 1}" />`;
    case "shield":
      return `<path d="M200 28 L340 76 L326 236 C318 308 264 352 200 374 C136 352 82 308 74 236 L60 76 Z" fill="none" stroke="${ink}" stroke-width="${sw + 1}" />`;
    case "none":
    default:
      return "";
  }
}

export function VectorMaker({ heading, subtitle, onSaveLogo }: VectorMakerProps) {
  const [brandName, setBrandName] = useState("ATLAS MARK");
  const [tagline, setTagline] = useState("ORIGINAL PRINT");
  const [motif, setMotif] = useState<MotifId>("arch-sun");
  const [frame, setFrame] = useState<FrameId>("circle");
  const [paletteId, setPaletteId] = useState("cobalt-ochre");
  const [strokeWidth, setStrokeWidth] = useState(7);
  const [showMockup, setShowMockup] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [exporting, setExporting] = useState(false);

  const palette = PALETTES.find((p) => p.id === paletteId) || PALETTES[0];

  const svgCode = useMemo(() => {
    const cleanName = escapeXml(brandName.trim().toUpperCase().slice(0, 22));
    const cleanTag = escapeXml(tagline.trim().toUpperCase().slice(0, 26));
    const motifYShift = cleanName ? -12 : 24;

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
  ${buildFrameSvg(frame, palette.ink, palette.primary, strokeWidth)}
  <g transform="translate(0 ${motifYShift})">
    ${buildMotifSvg(motif, palette.primary, palette.accent, palette.ink, strokeWidth)}
  </g>
  ${
    cleanName
      ? `<text x="200" y="284" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="${cleanName.length > 14 ? 22 : 28}" letter-spacing="4" fill="${palette.ink}">${cleanName}</text>`
      : ""
  }
  ${
    cleanTag
      ? `<text x="200" y="310" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="600" font-size="11" letter-spacing="5" fill="${palette.primary}">${cleanTag}</text>`
      : ""
  }
</svg>`;
  }, [brandName, tagline, motif, frame, palette, strokeWidth]);

  const draftLogo: LogoItem = useMemo(
    () => ({
      id: `custom-${motif}-${frame}-${paletteId}`,
      index: "VM",
      title: brandName.trim() || "Custom Vector Emblem",
      niche: "Custom Vector",
      style: `${FRAMES.find((f) => f.id === frame)?.label || "Open"} · ${MOTIFS.find((m) => m.id === motif)?.label || ""}`,
      tagline: tagline.trim() || "Original geometric mark built in KhatMark",
      description: `A custom scalable vector emblem pairing the ${MOTIFS.find((m) => m.id === motif)?.label} symbol with ${palette.label} print tones. Exported with a transparent canvas ready for Redbubble apparel and die-cut stickers.`,
      redbubbleTitle: `${brandName.trim() || "Minimal Geometric"} Emblem ${palette.label} Design`,
      rationale: "Built natively from original geometric primitives so you own clean, scalable, trademark-free vector art.",
      source: "custom",
      svgCode,
      palette: [palette.primary, palette.accent, palette.ink],
      tags: [
        "minimalist logo",
        "geometric emblem",
        "custom vector",
        "original design",
        "clean badge",
        "modern graphic",
        "flat print",
        "tshirt emblem",
        "die cut sticker",
        "north african style",
        "abstract mark",
        "bold typography",
        "indie brand",
        "print ready",
        "transparent png",
      ],
      bestProducts: ["Die-Cut Sticker", "Classic T-Shirt", "Cotton Tote Bag"],
      recommendedSize: "4500 × 4500 px",
      createdAt: Date.now(),
    }),
    [brandName, tagline, motif, frame, palette, paletteId, svgCode]
  );

  const handleSave = () => {
    onSaveLogo({
      ...draftLogo,
      id: `custom-${Date.now()}`,
      createdAt: Date.now(),
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleExportPng = async () => {
    setExporting(true);
    try {
      await exportLogoAsPng(draftLogo, { size: 4500, transparent: true });
    } finally {
      setExporting(false);
    }
  };

  return (
    <section id="maker" className="py-20 sm:py-24 border-t border-zinc-200/90">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 text-balance">
              {heading}
            </h2>
            <p className="text-sm sm:text-base text-zinc-600 mt-2.5 leading-relaxed">{subtitle}</p>
          </div>
          <div className="flex items-center gap-1 p-1 bg-zinc-200/70 rounded-lg self-start">
            <button
              type="button"
              onClick={() => setShowMockup(false)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                !showMockup ? "bg-white text-zinc-950 shadow-sm" : "text-zinc-600 hover:text-zinc-950"
              }`}
            >
              Transparent canvas
            </button>
            <button
              type="button"
              onClick={() => setShowMockup(true)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                showMockup ? "bg-white text-zinc-950 shadow-sm" : "text-zinc-600 hover:text-zinc-950"
              }`}
            >
              On T-shirt
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Preview Canvas */}
          <div className="lg:col-span-6 rounded-2xl border border-zinc-200 overflow-hidden bg-white flex flex-col">
            <div className="flex-1 min-h-[380px] sm:min-h-[440px] relative flex items-center justify-center">
              {showMockup ? (
                <div className="w-full h-full p-5 bg-[#F4F4F2]">
                  <ProductMockup
                    logo={draftLogo}
                    product="tshirt"
                    garmentHex="#FFFFFF"
                    isDarkGarment={false}
                    scale={0.95}
                  />
                </div>
              ) : (
                <div className="w-full h-full checker-bg flex items-center justify-center p-10">
                  <img
                    src={svgToDataUrl(svgCode)}
                    alt="Live custom vector logo preview"
                    className="w-72 h-72 sm:w-80 sm:h-80 object-contain drop-shadow-[0_12px_24px_rgba(9,9,11,0.08)]"
                    draggable={false}
                  />
                </div>
              )}
            </div>
            <div className="px-6 py-4 bg-white border-t border-zinc-200 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-zinc-500 font-mono tabular-nums">
                SVG Vector · 4500 × 4500 px export
              </span>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => downloadSvgFile(svgCode, brandName || "custom-logo")}
                  className="px-3.5 py-2 text-xs font-medium rounded-md border border-zinc-300 text-zinc-800 hover:border-zinc-950 transition-colors cursor-pointer"
                >
                  SVG
                </button>
                <button
                  type="button"
                  disabled={exporting}
                  onClick={handleExportPng}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-md bg-zinc-950 text-white hover:bg-[#DC2626] transition-colors disabled:opacity-60 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  {exporting ? "Exporting…" : "Export 4500 px PNG"}
                </button>
              </div>
            </div>
          </div>

          {/* Controls Panel */}
          <div className="lg:col-span-6 bg-white rounded-2xl border border-zinc-200 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block">
                  <span className="text-xs font-medium text-zinc-600 block mb-1.5">Wordmark</span>
                  <input
                    type="text"
                    value={brandName}
                    maxLength={22}
                    onChange={(e) => setBrandName(e.target.value)}
                    placeholder="Optional logo text"
                    className="w-full px-3.5 py-2.5 text-sm rounded-md border border-zinc-300 bg-zinc-50/50 text-zinc-950 focus:border-zinc-950 focus:bg-white transition-colors"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-medium text-zinc-600 block mb-1.5">Subtext</span>
                  <input
                    type="text"
                    value={tagline}
                    maxLength={26}
                    onChange={(e) => setTagline(e.target.value)}
                    placeholder="Optional subtitle"
                    className="w-full px-3.5 py-2.5 text-sm rounded-md border border-zinc-300 bg-zinc-50/50 text-zinc-950 focus:border-zinc-950 focus:bg-white transition-colors"
                  />
                </label>
              </div>

              <div>
                <span className="text-xs font-medium text-zinc-600 block mb-2.5">
                  Original geometric mark
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {MOTIFS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setMotif(item.id)}
                      className={`px-3 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap truncate cursor-pointer ${
                        motif === item.id
                          ? "bg-zinc-950 text-white border-zinc-950"
                          : "bg-white text-zinc-700 border-zinc-200 hover:border-zinc-400"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-xs font-medium text-zinc-600 block mb-2.5">Badge frame</span>
                <div className="flex flex-wrap gap-2">
                  {FRAMES.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setFrame(item.id)}
                      className={`px-3.5 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                        frame === item.id
                          ? "bg-zinc-950 text-white border-zinc-950"
                          : "bg-white text-zinc-700 border-zinc-200 hover:border-zinc-400"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-start">
                <div>
                  <span className="text-xs font-medium text-zinc-600 block mb-2.5">
                    Print color palette
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {PALETTES.map((pal) => (
                      <button
                        key={pal.id}
                        type="button"
                        onClick={() => setPaletteId(pal.id)}
                        className={`flex items-center gap-2 px-2.5 py-2 rounded-md border text-xs transition-colors cursor-pointer ${
                          paletteId === pal.id
                            ? "border-zinc-950 bg-zinc-50 font-medium text-zinc-950"
                            : "border-zinc-200 text-zinc-600 hover:border-zinc-400"
                        }`}
                      >
                        <span className="flex items-center -space-x-1 shrink-0">
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-white"
                            style={{ backgroundColor: pal.primary }}
                          />
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-white"
                            style={{ backgroundColor: pal.accent }}
                          />
                        </span>
                        <span className="truncate">{pal.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block">
                    <span className="flex items-center justify-between text-xs font-medium text-zinc-600 mb-3">
                      <span>Line weight</span>
                      <span className="font-mono tabular-nums text-zinc-950">{strokeWidth} px</span>
                    </span>
                    <input
                      type="range"
                      min={3}
                      max={12}
                      step={1}
                      value={strokeWidth}
                      onChange={(e) => setStrokeWidth(Number(e.target.value))}
                      className="studio-range w-full"
                    />
                  </label>
                  <p className="text-xs text-zinc-500 mt-3 leading-relaxed">
                    Thicker strokes (7–10 px) hold crisp ink coverage on cotton tees and hoodies.
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-zinc-200 flex items-center justify-between gap-3">
              <p className="text-xs text-zinc-500">
                Save to preview on stickers, hoodies, mugs, and totes.
              </p>
              <button
                type="button"
                onClick={handleSave}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-medium rounded-md border border-zinc-950 text-zinc-950 hover:bg-zinc-950 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {savedNotice ? (
                  <>
                    <Check className="w-4 h-4" /> Saved
                  </>
                ) : (
                  <>
                    <BookmarkPlus className="w-4 h-4" /> Save to collection
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
