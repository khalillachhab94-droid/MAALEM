import { useEffect, useState } from "react";
import { Check, Copy, Download, Heart, Trash2, X } from "lucide-react";
import { GARMENT_COLORS } from "../data/logos";
import { LogoItem, MockupProduct } from "../types/logo";
import {
  downloadSvgFile,
  exportLogoAsPng,
  generateTransparentPreview,
} from "../utils/canvasExport";
import { ProductMockup } from "./ProductMockup";

interface LogoDetailModalProps {
  logo: LogoItem | null;
  isFavorite: boolean;
  onClose: () => void;
  onToggleFavorite: (id: string) => void;
  onDeleteCustom?: (id: string) => void;
}

const PRODUCT_OPTIONS: { id: MockupProduct; label: string }[] = [
  { id: "tshirt", label: "T-Shirt" },
  { id: "sticker", label: "Sticker" },
  { id: "hoodie", label: "Hoodie" },
  { id: "tote", label: "Tote Bag" },
  { id: "mug", label: "Mug" },
  { id: "phone", label: "Phone Case" },
];

export function LogoDetailModal({
  logo,
  isFavorite,
  onClose,
  onToggleFavorite,
  onDeleteCustom,
}: LogoDetailModalProps) {
  const [product, setProduct] = useState<MockupProduct>("tshirt");
  const [colorId, setColorId] = useState("ink");
  const [scale, setScale] = useState(1);
  const [offsetY, setOffsetY] = useState(0);
  const [removeBg, setRemoveBg] = useState(true);
  const [tolerance, setTolerance] = useState(34);
  const [previewSrc, setPreviewSrc] = useState<string | undefined>(undefined);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [exporting, setExporting] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);

  useEffect(() => {
    if (!logo) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [logo, onClose]);

  useEffect(() => {
    if (!logo || logo.svgCode || !logo.imageSrc || !removeBg) {
      setPreviewSrc(undefined);
      return;
    }
    let active = true;
    generateTransparentPreview(logo.imageSrc, tolerance)
      .then((dataUrl) => {
        if (active) setPreviewSrc(dataUrl);
      })
      .catch(() => {
        if (active) setPreviewSrc(undefined);
      });
    return () => {
      active = false;
    };
  }, [logo, removeBg, tolerance]);

  if (!logo) return null;

  const activeColor = GARMENT_COLORS.find((c) => c.id === colorId) || GARMENT_COLORS[0];

  const handleCopy = async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 1800);
    } catch {
      setExportError("Clipboard permission unavailable in this browser.");
    }
  };

  const handleDownload = async (
    width: number,
    height: number,
    transparent: boolean,
    apparelPlacement = false
  ) => {
    setExportError(null);
    setExporting(`${width}x${height}-${transparent}`);
    try {
      await exportLogoAsPng(logo, {
        width,
        height,
        transparent,
        tolerance,
        apparelPlacement,
      });
    } catch (err) {
      setExportError(err instanceof Error ? err.message : "Could not export PNG.");
    } finally {
      setExporting(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/65 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-logo-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-[1120px] max-h-[92vh] bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col lg:flex-row">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close preview"
          className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-white/95 border border-zinc-200 text-zinc-800 hover:bg-zinc-950 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left: Live Mockup Stage */}
        <div className="lg:w-[54%] bg-[#F4F4F2] p-5 sm:p-7 flex flex-col gap-5 shrink-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            {PRODUCT_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setProduct(opt.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  product === opt.id
                    ? "bg-zinc-950 text-white"
                    : "bg-white text-zinc-600 hover:text-zinc-950 border border-zinc-200/80"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="w-full h-[340px] sm:h-[400px]">
            <ProductMockup
              logo={logo}
              product={product}
              garmentHex={activeColor.hex}
              isDarkGarment={activeColor.isDark}
              scale={scale}
              offsetY={offsetY}
              processedSrc={previewSrc}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div>
              <div className="flex items-center justify-between text-xs text-zinc-600 mb-2">
                <span>Product color</span>
                <span className="font-medium text-zinc-900">{activeColor.label}</span>
              </div>
              <div className="flex items-center gap-2">
                {GARMENT_COLORS.map((swatch) => (
                  <button
                    key={swatch.id}
                    type="button"
                    aria-label={`Set color ${swatch.label}`}
                    onClick={() => setColorId(swatch.id)}
                    className={`w-7 h-7 rounded-full border transition-transform cursor-pointer ${
                      colorId === swatch.id
                        ? "border-zinc-950 ring-2 ring-zinc-950/20 scale-105"
                        : "border-zinc-300 hover:scale-105"
                    }`}
                    style={{ backgroundColor: swatch.hex }}
                  />
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="flex items-center justify-between text-xs text-zinc-600 mb-2">
                  <span>Scale</span>
                  <span className="font-mono tabular-nums text-zinc-900">
                    {Math.round(scale * 100)}%
                  </span>
                </span>
                <input
                  type="range"
                  min={0.65}
                  max={1.3}
                  step={0.05}
                  value={scale}
                  onChange={(e) => setScale(Number(e.target.value))}
                  className="studio-range w-full"
                />
              </label>

              <label className="block">
                <span className="flex items-center justify-between text-xs text-zinc-600 mb-2">
                  <span>Vertical</span>
                  <span className="font-mono tabular-nums text-zinc-900">{offsetY} px</span>
                </span>
                <input
                  type="range"
                  min={-30}
                  max={30}
                  step={2}
                  value={offsetY}
                  onChange={(e) => setOffsetY(Number(e.target.value))}
                  className="studio-range w-full"
                />
              </label>
            </div>
          </div>

          {!logo.svgCode && (
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-zinc-200 pt-4">
              <label className="flex items-center gap-2.5 text-xs font-medium text-zinc-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={removeBg}
                  onChange={(e) => setRemoveBg(e.target.checked)}
                  className="w-4 h-4 rounded accent-zinc-950"
                />
                <span>Auto-remove white background</span>
              </label>
              {removeBg && (
                <label className="flex items-center gap-2 text-xs text-zinc-600">
                  <span>Cutoff</span>
                  <input
                    type="range"
                    min={15}
                    max={65}
                    step={1}
                    value={tolerance}
                    onChange={(e) => setTolerance(Number(e.target.value))}
                    className="studio-range w-24"
                  />
                  <span className="font-mono tabular-nums text-zinc-900 w-6">{tolerance}</span>
                </label>
              )}
            </div>
          )}
        </div>

        {/* Right: Redbubble Listing Kit & Export */}
        <div className="lg:w-[46%] p-6 sm:p-8 overflow-y-auto flex flex-col gap-6">
          <div className="pr-10">
            <div className="flex items-center gap-2 text-xs text-zinc-500 mb-2">
              <span>{logo.niche}</span>
              <span aria-hidden="true">·</span>
              <span>{logo.style}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{logo.recommendedSize}</span>
            </div>
            <h2
              id="modal-logo-title"
              className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950"
            >
              {logo.title}
            </h2>
            <p className="text-sm text-zinc-600 mt-2 leading-relaxed">{logo.description}</p>
          </div>

          {/* Export buttons */}
          <div className="space-y-2.5 border-y border-zinc-200 py-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-zinc-500">
                High-quality print files · 300 DPI
              </p>
              <span className="text-[11px] font-mono text-zinc-500">Transparent PNG</span>
            </div>
            <button
              type="button"
              disabled={exporting !== null}
              onClick={() => handleDownload(4500, 5400, true, true)}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-zinc-950 text-white text-xs sm:text-sm font-medium hover:bg-[#DC2626] transition-colors disabled:opacity-60 whitespace-nowrap cursor-pointer"
            >
              <Download className="w-4 h-4" />
              {exporting === "4500x5400-true"
                ? "Enhancing & exporting…"
                : "4500 × 5400 px T-Shirt Master (300 DPI)"}
            </button>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={exporting !== null}
                onClick={() => handleDownload(4500, 4500, true, false)}
                className="flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-md border border-zinc-300 bg-white text-zinc-900 text-xs font-medium hover:border-zinc-950 transition-colors disabled:opacity-60 whitespace-nowrap cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                {exporting === "4500x4500-true" ? "Exporting…" : "4500 × 4500 Square"}
              </button>
              <button
                type="button"
                disabled={exporting !== null}
                onClick={() => handleDownload(2800, 2800, true, false)}
                className="flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-md border border-zinc-300 bg-white text-zinc-900 text-xs font-medium hover:border-zinc-950 transition-colors disabled:opacity-60 whitespace-nowrap cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                {exporting === "2800x2800-true" ? "Exporting…" : "2800 × 2800 Sticker"}
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              {logo.svgCode && (
                <button
                  type="button"
                  onClick={() => downloadSvgFile(logo.svgCode!, logo.title)}
                  className="text-xs font-medium text-zinc-700 hover:text-zinc-950 underline underline-offset-4 cursor-pointer"
                >
                  Download scalable SVG vector
                </button>
              )}
              <button
                type="button"
                onClick={() => handleDownload(4500, 4500, false, false)}
                className="text-xs font-medium text-zinc-500 hover:text-zinc-950 underline underline-offset-4 cursor-pointer"
              >
                Download on white canvas
              </button>
            </div>
            {exportError && (
              <p className="text-xs text-[#DC2626] pt-1" role="alert">
                {exportError}
              </p>
            )}
          </div>

          {/* Redbubble SEO Metadata */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-900">
                Redbubble SEO listing kit
              </span>
              <button
                type="button"
                onClick={() =>
                  handleCopy(
                    `TITLE:\n${logo.redbubbleTitle}\n\nDESCRIPTION:\n${logo.description}\n\nTAGS:\n${logo.tags.join(", ")}`,
                    "full"
                  )
                }
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-zinc-200 bg-white text-[11px] font-medium text-zinc-800 hover:border-zinc-950 transition-colors cursor-pointer"
              >
                {copiedField === "full" ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-700" /> Copied pack
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" /> Copy all
                  </>
                )}
              </button>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-zinc-500">Suggested Redbubble title</span>
                <button
                  type="button"
                  onClick={() => handleCopy(logo.redbubbleTitle, "title")}
                  className="inline-flex items-center gap-1 text-xs font-medium text-zinc-700 hover:text-zinc-950 cursor-pointer"
                >
                  {copiedField === "title" ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-700" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> Copy
                    </>
                  )}
                </button>
              </div>
              <p className="text-sm font-medium text-zinc-950 bg-zinc-50 rounded-md px-3.5 py-2.5 border border-zinc-200/80">
                {logo.redbubbleTitle}
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-zinc-500">
                  SEO description (ready to paste)
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(logo.description, "desc")}
                  className="inline-flex items-center gap-1 text-xs font-medium text-zinc-700 hover:text-zinc-950 cursor-pointer"
                >
                  {copiedField === "desc" ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-700" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> Copy
                    </>
                  )}
                </button>
              </div>
              <p className="text-xs leading-relaxed text-zinc-700 bg-zinc-50 rounded-md px-3.5 py-2.5 border border-zinc-200/80">
                {logo.description}
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-zinc-500">
                  15 trending SEO tags (comma-separated)
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(logo.tags.join(", "), "tags")}
                  className="inline-flex items-center gap-1 text-xs font-medium text-zinc-700 hover:text-zinc-950 cursor-pointer"
                >
                  {copiedField === "tags" ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-700" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> Copy all
                    </>
                  )}
                </button>
              </div>
              <p className="text-xs leading-relaxed text-zinc-700 bg-zinc-50 rounded-md px-3.5 py-2.5 border border-zinc-200/80 font-mono">
                {logo.tags.join(", ")}
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-zinc-500">Why this sells</span>
              </div>
              <p className="text-xs text-zinc-600 leading-relaxed">{logo.rationale}</p>
            </div>

            <div className="flex items-center justify-between pt-2">
              <div className="flex items-center gap-2">
                {logo.palette.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    title={`Copy ${hex}`}
                    onClick={() => handleCopy(hex, hex)}
                    className="flex items-center gap-1.5 text-[11px] font-mono text-zinc-600 hover:text-zinc-950 cursor-pointer"
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-zinc-300"
                      style={{ backgroundColor: hex }}
                    />
                    <span>{copiedField === hex ? "Copied" : hex}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-auto pt-4 border-t border-zinc-200 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onToggleFavorite(logo.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                isFavorite
                  ? "bg-red-50 border-red-200 text-[#DC2626]"
                  : "bg-white border-zinc-300 text-zinc-700 hover:border-zinc-950"
              }`}
            >
              <Heart className={`w-4 h-4 ${isFavorite ? "fill-[#DC2626]" : ""}`} />
              {isFavorite ? "Saved in collection" : "Save to collection"}
            </button>

            {logo.source !== "curated" && onDeleteCustom && (
              <button
                type="button"
                onClick={() => {
                  onDeleteCustom(logo.id);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium text-zinc-500 hover:text-[#DC2626] transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Remove
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
