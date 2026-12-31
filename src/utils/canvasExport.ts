import JSZip from "jszip";
import { LogoItem } from "../types/logo";

export interface ExportOptions {
  width: number;
  height?: number;
  transparent: boolean;
  tolerance?: number;
  apparelPlacement?: boolean;
  sharpen?: boolean;
}

export function sanitizeSvgClient(rawSvg: string): string {
  if (!rawSvg) return "";
  let svg = rawSvg.trim();
  const match = svg.match(/<svg[\s\S]*?<\/svg>/i);
  if (!match) return "";
  svg = match[0]
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, "")
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, "")
    .replace(/<object[\s\S]*?<\/object>/gi, "")
    .replace(/<embed[\s\S]*?>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/\s(?:xlink:)?href\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript:/gi, "");

  if (!/xmlns\s*=/i.test(svg)) {
    svg = svg.replace(/<svg/i, '<svg xmlns="http://www.w3.org/2000/svg"');
  }
  if (!/viewBox\s*=/i.test(svg)) {
    svg = svg.replace(/<svg/i, '<svg viewBox="0 0 400 400"');
  }
  return svg;
}

export function svgToDataUrl(rawSvg: string): string {
  const clean = sanitizeSvgClient(rawSvg);
  if (!clean) return "";
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(clean)}`;
}

function triggerDownload(url: string, filename: string) {
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

export function slugifyFilename(title: string): string {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "khatmark-logo"
  );
}

export function downloadSvgFile(svgCode: string, title: string) {
  const clean = sanitizeSvgClient(svgCode);
  if (!clean) return;
  const blob = new Blob([clean], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  triggerDownload(url, `${slugifyFilename(title)}-vector.svg`);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Standard CRC32 for inserting PNG pHYs (300 DPI) chunk
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

/**
 * Injects a valid PNG pHYs chunk encoding exact print DPI (default 300 DPI)
 * so Redbubble and design tools recognize the file as print-resolution artwork.
 */
async function setPngDpi(blob: Blob, dpi = 300): Promise<Blob> {
  const buf = new Uint8Array(await blob.arrayBuffer());
  // Verify PNG signature and IHDR end (8 sig + 4 len + 4 type + 13 data + 4 crc = 33 bytes)
  if (buf.length < 33 || buf[0] !== 0x89 || buf[1] !== 0x50) {
    return blob;
  }

  const ppm = Math.round(dpi / 0.0254); // pixels per meter (~11811 for 300 DPI)
  const phys = new Uint8Array(21);
  const view = new DataView(phys.buffer);
  view.setUint32(0, 9, false); // chunk data length
  phys[4] = 0x70; // p
  phys[5] = 0x48; // H
  phys[6] = 0x59; // Y
  phys[7] = 0x73; // s
  view.setUint32(8, ppm, false); // X pixels per meter
  view.setUint32(12, ppm, false); // Y pixels per meter
  phys[16] = 1; // unit = meter
  const crc = crc32(phys.subarray(4, 17));
  view.setUint32(17, crc, false);

  const out = new Uint8Array(buf.length + phys.length);
  out.set(buf.subarray(0, 33), 0);
  out.set(phys, 33);
  out.set(buf.subarray(33), 33 + phys.length);
  return new Blob([out], { type: "image/png" });
}

/**
 * Flood-fill from outer borders to remove solid light/white background
 * while keeping internal white highlights intact, plus edge color defringing
 * so zero white halo appears on black or dark shirts.
 */
function knockOutOuterBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  tolerance: number
) {
  const imgData = ctx.getImageData(0, 0, width, height);
  const data = imgData.data;
  const total = width * height;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const samples = [
    0,
    (width - 1) * 4,
    (height - 1) * width * 4,
    ((height - 1) * width + (width - 1)) * 4,
  ];
  let br = 0;
  let bg = 0;
  let bb = 0;
  for (const i of samples) {
    br += data[i];
    bg += data[i + 1];
    bb += data[i + 2];
  }
  br /= samples.length;
  bg /= samples.length;
  bb /= samples.length;

  const thresholdSq = tolerance * tolerance * 3;
  const softSq = (tolerance + 24) * (tolerance + 24) * 3;

  const isBg = (idx: number): number => {
    const p = idx * 4;
    if (data[p + 3] === 0) return 2;
    const dr = data[p] - br;
    const dg = data[p + 1] - bg;
    const db = data[p + 2] - bb;
    const distSq = dr * dr + dg * dg + db * db;
    if (distSq <= thresholdSq) return 2;
    if (distSq <= softSq) return 1;
    return 0;
  };

  const push = (idx: number) => {
    if (visited[idx]) return;
    visited[idx] = 1;
    queue[tail++] = idx;
  };

  for (let x = 0; x < width; x++) {
    push(x);
    push((height - 1) * width + x);
  }
  for (let y = 1; y < height - 1; y++) {
    push(y * width);
    push(y * width + (width - 1));
  }

  while (head < tail) {
    const idx = queue[head++];
    const state = isBg(idx);
    if (state === 0) continue;

    const p = idx * 4;
    if (state === 2) {
      data[p + 3] = 0;
      const x = idx % width;
      const y = (idx - x) / width;
      if (x > 0) push(idx - 1);
      if (x < width - 1) push(idx + 1);
      if (y > 0) push(idx - width);
      if (y < height - 1) push(idx + width);
    } else if (state === 1) {
      const dr = data[p] - br;
      const dg = data[p + 1] - bg;
      const db = data[p + 2] - bb;
      const distSq = dr * dr + dg * dg + db * db;
      const ratio = (distSq - thresholdSq) / Math.max(1, softSq - thresholdSq);
      data[p + 3] = Math.round(data[p + 3] * Math.min(1, Math.max(0, ratio)));
    }
  }

  // Defringe semi-transparent boundary pixels using nearest opaque neighbor RGB
  // so dark tees never show a faint white outline halo.
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      const p = idx * 4;
      const alpha = data[p + 3];
      if (alpha > 0 && alpha < 235) {
        let nr = 0;
        let ng = 0;
        let nb = 0;
        let count = 0;
        const neighbors = [idx - 1, idx + 1, idx - width, idx + width];
        for (const nIdx of neighbors) {
          const np = nIdx * 4;
          if (data[np + 3] >= 240) {
            nr += data[np];
            ng += data[np + 1];
            nb += data[np + 2];
            count++;
          }
        }
        if (count > 0) {
          data[p] = Math.round(nr / count);
          data[p + 1] = Math.round(ng / count);
          data[p + 2] = Math.round(nb / count);
        }
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
}

/**
 * Finds the tight opaque bounding box of a canvas so exported artwork fills
 * the Redbubble safe print area cleanly without excessive empty borders.
 */
function findContentBounds(canvas: HTMLCanvasElement): {
  x: number;
  y: number;
  w: number;
  h: number;
} {
  const ctx = canvas.getContext("2d");
  if (!ctx) return { x: 0, y: 0, w: canvas.width, h: canvas.height };
  const { width, height } = canvas;
  const data = ctx.getImageData(0, 0, width, height).data;

  let minX = width;
  let minY = height;
  let maxX = 0;
  let maxY = 0;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const a = data[(y * width + x) * 4 + 3];
      if (a > 12) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX <= minX || maxY <= minY) {
    return { x: 0, y: 0, w: width, h: height };
  }

  const pad = Math.round(Math.max(maxX - minX, maxY - minY) * 0.025);
  const x = Math.max(0, minX - pad);
  const y = Math.max(0, minY - pad);
  const w = Math.min(width - x, maxX - minX + 1 + pad * 2);
  const h = Math.min(height - y, maxY - minY + 1 + pad * 2);
  return { x, y, w, h };
}

/**
 * Subtle unsharp mask for upscaled flat screenprint logos so outlines stay
 * razor sharp at 4500 px print resolution.
 */
function sharpenPrintCanvas(ctx: CanvasRenderingContext2D, width: number, height: number, amount = 0.42) {
  const src = ctx.getImageData(0, 0, width, height);
  const data = src.data;
  const out = new Uint8ClampedArray(data);

  for (let y = 1; y < height - 1; y++) {
    const row = y * width;
    for (let x = 1; x < width - 1; x++) {
      const idx = (row + x) * 4;
      const a = data[idx + 3];
      if (a === 0) continue;

      const up = ((y - 1) * width + x) * 4;
      const dn = ((y + 1) * width + x) * 4;
      const lf = (row + x - 1) * 4;
      const rt = (row + x + 1) * 4;

      for (let c = 0; c < 3; c++) {
        const lap =
          4 * data[idx + c] -
          data[up + c] -
          data[dn + c] -
          data[lf + c] -
          data[rt + c];
        out[idx + c] = Math.min(255, Math.max(0, Math.round(data[idx + c] + lap * amount)));
      }
      // Gently tighten semi-transparent edges for crisp screenprint lines
      if (a > 10 && a < 245) {
        const norm = a / 255;
        const crisp = norm < 0.5 ? 2 * norm * norm : 1 - Math.pow(-2 * norm + 2, 2) / 2;
        out[idx + 3] = Math.round(crisp * 255);
      }
    }
  }

  ctx.putImageData(new ImageData(out, width, height), 0, 0);
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not load logo image for export."));
    img.src = src;
  });
}

function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) reject(new Error("Failed to encode PNG file."));
        else resolve(blob);
      },
      "image/png"
    );
  });
}

/**
 * Renders a logo to a print-ready high-resolution 300 DPI PNG Blob.
 * SVGs rasterize cleanly at native target resolution; raster artwork undergoes
 * full-resolution flood-fill knockout, edge defringing, auto-crop centering,
 * progressive upscaling, and print-edge sharpening.
 */
export async function renderLogoPngBlob(
  logo: LogoItem,
  options: ExportOptions
): Promise<Blob> {
  const {
    width,
    height = width,
    transparent,
    tolerance = 34,
    apparelPlacement = false,
    sharpen = true,
  } = options;

  const src = logo.svgCode ? svgToDataUrl(logo.svgCode) : logo.imageSrc;
  if (!src) throw new Error("No artwork source available.");

  const img = await loadImage(src);

  const outCanvas = document.createElement("canvas");
  outCanvas.width = width;
  outCanvas.height = height;
  const outCtx = outCanvas.getContext("2d");
  if (!outCtx) throw new Error("Canvas context unavailable.");

  if (!transparent) {
    outCtx.fillStyle = "#FFFFFF";
    outCtx.fillRect(0, 0, width, height);
  }

  const maxW = Math.round(width * 0.86);
  const maxH = apparelPlacement ? Math.round(height * 0.62) : Math.round(height * 0.86);

  if (logo.svgCode) {
    // True vector: render directly at ultra-crisp target resolution
    const aspect = img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 1;
    let drawW = maxW;
    let drawH = Math.round(maxW / aspect);
    if (drawH > maxH) {
      drawH = maxH;
      drawW = Math.round(maxH * aspect);
    }
    const drawX = Math.round((width - drawW) / 2);
    const drawY = apparelPlacement
      ? Math.round(height * 0.08 + (maxH - drawH) / 2)
      : Math.round((height - drawH) / 2);
    outCtx.imageSmoothingEnabled = true;
    outCtx.imageSmoothingQuality = "high";
    outCtx.drawImage(img, drawX, drawY, drawW, drawH);
  } else {
    // Step 1: Work at full native resolution so zero detail is lost before masking
    const natW = img.naturalWidth || 1024;
    const natH = img.naturalHeight || 1024;
    const workCanvas = document.createElement("canvas");
    workCanvas.width = natW;
    workCanvas.height = natH;
    const workCtx = workCanvas.getContext("2d");
    if (!workCtx) throw new Error("Canvas context unavailable.");
    workCtx.drawImage(img, 0, 0, natW, natH);

    let bounds = { x: 0, y: 0, w: natW, h: natH };
    if (transparent) {
      knockOutOuterBackground(workCtx, natW, natH, tolerance);
      bounds = findContentBounds(workCanvas);
    }

    // Step 2: Progressive high-quality 2x upscale to intermediate canvas + crisp sharpening
    const aspect = bounds.w / bounds.h;
    let drawW = maxW;
    let drawH = Math.round(maxW / aspect);
    if (drawH > maxH) {
      drawH = maxH;
      drawW = Math.round(maxH * aspect);
    }

    const midW = Math.min(drawW, Math.max(bounds.w * 2, 2048));
    const midH = Math.round(midW / aspect);
    const midCanvas = document.createElement("canvas");
    midCanvas.width = midW;
    midCanvas.height = midH;
    const midCtx = midCanvas.getContext("2d");
    if (midCtx) {
      midCtx.imageSmoothingEnabled = true;
      midCtx.imageSmoothingQuality = "high";
      midCtx.drawImage(workCanvas, bounds.x, bounds.y, bounds.w, bounds.h, 0, 0, midW, midH);
      if (sharpen) {
        sharpenPrintCanvas(midCtx, midW, midH, 0.36);
      }

      const drawX = Math.round((width - drawW) / 2);
      const drawY = apparelPlacement
        ? Math.round(height * 0.08 + (maxH - drawH) / 2)
        : Math.round((height - drawH) / 2);

      outCtx.imageSmoothingEnabled = true;
      outCtx.imageSmoothingQuality = "high";
      outCtx.drawImage(midCanvas, 0, 0, midW, midH, drawX, drawY, drawW, drawH);
    }
  }

  const rawBlob = await canvasToPngBlob(outCanvas);
  return setPngDpi(rawBlob, 300);
}

export async function exportLogoAsPng(
  logo: LogoItem,
  options: {
    size?: number;
    width?: number;
    height?: number;
    transparent: boolean;
    tolerance?: number;
    apparelPlacement?: boolean;
  }
): Promise<void> {
  const width = options.width ?? options.size ?? 4500;
  const height = options.height ?? width;
  const blob = await renderLogoPngBlob(logo, {
    width,
    height,
    transparent: options.transparent,
    tolerance: options.tolerance,
    apparelPlacement: options.apparelPlacement,
  });
  const url = URL.createObjectURL(blob);
  const suffix = options.transparent ? "transparent" : "white-bg";
  const label = options.apparelPlacement ? `${width}x${height}-tshirt` : `${width}x${height}`;
  triggerDownload(url, `${slugifyFilename(logo.title)}-${label}-300dpi-${suffix}.png`);
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/**
 * Bundles multiple logos into a single ZIP archive containing crisp 300 DPI
 * 4500×4500 transparent PNGs, optional SVGs, and a ready-to-paste Redbubble SEO sheet.
 */
export async function exportLogoPackZip(
  logos: LogoItem[],
  onProgress?: (current: number, total: number, label: string) => void
): Promise<void> {
  const zip = new JSZip();
  const folder = zip.folder("khatmark-redbubble-hq");
  const lines: string[] = [
    "KHATMARK — REDBUBBLE UPLOAD PACK (300 DPI TRANSPARENT PNG)",
    "===========================================================",
    "",
  ];

  for (let i = 0; i < logos.length; i++) {
    const logo = logos[i];
    onProgress?.(i + 1, logos.length, logo.title);
    const slug = `${String(i + 1).padStart(2, "0")}-${slugifyFilename(logo.title)}`;
    const blob = await renderLogoPngBlob(logo, {
      width: 4500,
      height: 4500,
      transparent: true,
      tolerance: 34,
      sharpen: true,
    });
    folder?.file(`${slug}-4500px-300dpi.png`, blob);

    if (logo.svgCode) {
      folder?.file(`${slug}-vector.svg`, sanitizeSvgClient(logo.svgCode));
    }

    lines.push(
      `${i + 1}. ${logo.title.toUpperCase()} (${logo.niche})`,
      `Redbubble Title: ${logo.redbubbleTitle}`,
      `Description: ${logo.description}`,
      `15 Tags: ${logo.tags.join(", ")}`,
      `Best Products: ${logo.bestProducts.join(", ")}`,
      `Colors: ${logo.palette.join(", ")}`,
      ""
    );
  }

  folder?.file("redbubble-titles-and-tags.txt", lines.join("\n"));

  const zipBlob = await zip.generateAsync({ type: "blob" });
  const url = URL.createObjectURL(zipBlob);
  triggerDownload(url, `khatmark-redbubble-pack-${logos.length}-logos-4500px.zip`);
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}

export async function generateTransparentPreview(imageSrc: string, tolerance = 34): Promise<string> {
  const img = await loadImage(imageSrc);
  const dim = 640;
  const canvas = document.createElement("canvas");
  canvas.width = dim;
  canvas.height = dim;
  const ctx = canvas.getContext("2d");
  if (!ctx) return imageSrc;
  ctx.drawImage(img, 0, 0, dim, dim);
  knockOutOuterBackground(ctx, dim, dim, tolerance);
  return canvas.toDataURL("image/png");
}
