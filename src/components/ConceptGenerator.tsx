import { useState } from "react";
import { ArrowRight, Check, Copy, Download, Eye, Loader2 } from "lucide-react";
import { GeneratedConceptResponse, LogoItem } from "../types/logo";
import { downloadSvgFile, exportLogoAsPng, svgToDataUrl } from "../utils/canvasExport";

interface ConceptGeneratorProps {
  heading: string;
  subtitle: string;
  placeholder: string;
  onAddLogo: (logo: LogoItem) => void;
  onInspectLogo: (logo: LogoItem) => void;
}

const STYLES = ["Geometric", "Minimal Line", "Bauhaus", "Retro Emblem", "Linocut"];
const TARGET_PRODUCTS = ["Sticker & T-Shirt", "Hoodie & Streetwear", "Ceramic Mug", "Cotton Tote Bag"];

const QUICK_IDEAS = [
  "Vintage Moroccan surf club wave",
  "Minimalist cat drinking mint tea",
  "Retro cassette tape with desert sun",
  "Geometric mountain coffee compass",
];

export function ConceptGenerator({
  heading,
  subtitle,
  placeholder,
  onAddLogo,
  onInspectLogo,
}: ConceptGeneratorProps) {
  const [idea, setIdea] = useState("");
  const [style, setStyle] = useState(STYLES[0]);
  const [targetProduct, setTargetProduct] = useState(TARGET_PRODUCTS[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<LogoItem | null>(null);
  const [copiedTags, setCopiedTags] = useState(false);
  const [exporting, setExporting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = idea.trim();
    if (!trimmed) {
      setError("Write a short logo idea or click one of the prompts below.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/generate-concept", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idea: trimmed, style, targetProduct }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || "Could not generate a new concept right now.");
      }

      const concept = data as GeneratedConceptResponse;
      const newLogo: LogoItem = {
        id: `gen-${Date.now()}`,
        index: "AI",
        title: concept.title,
        niche: concept.niche,
        style,
        tagline: concept.tagline,
        description: concept.description,
        redbubbleTitle: concept.redbubbleTitle,
        rationale: concept.rationale,
        source: "generated",
        svgCode: concept.svgCode,
        palette: concept.palette,
        tags: concept.tags,
        bestProducts: concept.bestProducts,
        recommendedSize: "4500 × 4500 px",
        createdAt: Date.now(),
      };

      setResult(newLogo);
      onAddLogo(newLogo);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please retry.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopyTags = async () => {
    if (!result) return;
    await navigator.clipboard.writeText(result.tags.join(", "));
    setCopiedTags(true);
    setTimeout(() => setCopiedTags(false), 1800);
  };

  const handleDownloadPng = async () => {
    if (!result) return;
    setExporting(true);
    try {
      await exportLogoAsPng(result, { size: 4500, transparent: true });
    } finally {
      setExporting(false);
    }
  };

  return (
    <section id="generator" className="py-20 sm:py-24 border-t border-zinc-200/90 bg-white">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Brief Form */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 text-balance">
                {heading}
              </h2>
              <p className="text-sm sm:text-base text-zinc-600 mt-2.5 leading-relaxed">{subtitle}</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="concept-idea"
                  className="text-xs font-medium text-zinc-700 block mb-2"
                >
                  Describe your logo idea (English, French, or Darija)
                </label>
                <textarea
                  id="concept-idea"
                  rows={3}
                  value={idea}
                  onChange={(e) => setIdea(e.target.value)}
                  placeholder={placeholder}
                  className="w-full px-4 py-3 text-sm rounded-lg border border-zinc-300 bg-[#FAFAFA] text-zinc-950 placeholder:text-zinc-400 focus:border-zinc-950 focus:bg-white transition-colors resize-none"
                />
                <div className="flex flex-wrap gap-2 mt-2.5">
                  {QUICK_IDEAS.map((sample) => (
                    <button
                      key={sample}
                      type="button"
                      onClick={() => setIdea(sample)}
                      className="text-xs text-zinc-500 hover:text-zinc-950 underline underline-offset-4 transition-colors cursor-pointer"
                    >
                      {sample}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-xs font-medium text-zinc-700 block mb-2">Design style</span>
                <div className="flex flex-wrap gap-2">
                  {STYLES.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setStyle(item)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                        style === item
                          ? "bg-zinc-950 text-white border-zinc-950"
                          : "bg-white text-zinc-600 border-zinc-200 hover:border-zinc-400"
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="target-product"
                  className="text-xs font-medium text-zinc-700 block mb-2"
                >
                  Primary Redbubble product
                </label>
                <select
                  id="target-product"
                  value={targetProduct}
                  onChange={(e) => setTargetProduct(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-zinc-300 bg-white text-zinc-950 focus:border-zinc-950"
                >
                  {TARGET_PRODUCTS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-[#DC2626] hover:bg-zinc-950 text-white text-sm font-medium transition-colors disabled:opacity-60 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Designing original mark…
                  </>
                ) : (
                  <>
                    Generate new vector logo
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              {error && (
                <p className="text-xs text-[#DC2626] leading-relaxed" role="alert">
                  {error}
                </p>
              )}
            </form>
          </div>

          {/* Generated Result Canvas */}
          <div className="lg:col-span-7">
            {result ? (
              <div className="rounded-2xl border border-zinc-200 overflow-hidden bg-[#FAFAFA]">
                <div className="grid grid-cols-1 md:grid-cols-12">
                  <div className="md:col-span-6 checker-bg min-h-[300px] flex items-center justify-center p-8">
                    <img
                      src={svgToDataUrl(result.svgCode || "")}
                      alt={`${result.title} generated vector emblem`}
                      className="w-56 h-56 sm:w-64 sm:h-64 object-contain"
                    />
                  </div>
                  <div className="md:col-span-6 p-6 bg-white flex flex-col justify-between gap-4 border-t md:border-t-0 md:border-l border-zinc-200">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-zinc-500 mb-1.5">
                        <span>{result.niche}</span>
                        <span aria-hidden="true">·</span>
                        <span>{result.style}</span>
                        <span aria-hidden="true">·</span>
                        <span>Saved</span>
                      </div>
                      <h3 className="font-display text-2xl font-bold text-zinc-950">
                        {result.title}
                      </h3>
                      <p className="text-sm text-zinc-600 mt-1.5">{result.tagline}</p>
                      <p className="text-xs text-zinc-500 mt-3 leading-relaxed">
                        {result.rationale}
                      </p>
                    </div>

                    <div className="space-y-3 pt-2 border-t border-zinc-100">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-zinc-500">15 SEO Tags</span>
                        <button
                          type="button"
                          onClick={handleCopyTags}
                          className="inline-flex items-center gap-1 text-xs font-medium text-zinc-700 hover:text-zinc-950 cursor-pointer"
                        >
                          {copiedTags ? (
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
                      <p className="text-[11px] font-mono text-zinc-600 leading-relaxed">
                        {result.tags.join(", ")}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => onInspectLogo(result)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md bg-zinc-950 text-white hover:bg-[#DC2626] transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Mockup
                      </button>
                      <button
                        type="button"
                        disabled={exporting}
                        onClick={handleDownloadPng}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md border border-zinc-300 text-zinc-800 hover:border-zinc-950 transition-colors cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        {exporting ? "Exporting…" : "PNG 4500 px"}
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadSvgFile(result.svgCode || "", result.title)}
                        className="px-3 py-2 text-xs font-medium text-zinc-600 hover:text-zinc-950 underline underline-offset-4 cursor-pointer"
                      >
                        SVG
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-full min-h-[340px] rounded-2xl border border-dashed border-zinc-300 bg-[#FAFAFA] flex flex-col items-center justify-center p-10 text-center">
                <div className="w-16 h-16 rounded-full border border-zinc-300 bg-white flex items-center justify-center mb-4">
                  <svg viewBox="0 0 36 36" className="w-7 h-7 text-zinc-700" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                    <path d="M18 4 L30 18 L18 32 L6 18 Z" />
                    <circle cx="18" cy="18" r="4" />
                  </svg>
                </div>
                <p className="font-display text-lg font-semibold text-zinc-900">
                  Your new concept appears here
                </p>
                <p className="text-sm text-zinc-500 max-w-sm mt-1.5 leading-relaxed">
                  You receive a transparent SVG vector emblem, a trademark-safe Redbubble title, product description, and 15 ready-to-paste SEO tags.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
