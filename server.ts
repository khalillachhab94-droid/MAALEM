import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === "production";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { "User-Agent": "aistudio-build" } },
});

function sanitizeSvgServer(rawSvg: string): string {
  if (typeof rawSvg !== "string") return "";
  let svg = rawSvg.trim();
  const match = svg.match(/<svg[\s\S]*?<\/svg>/i);
  if (!match) return "";
  svg = match[0];

  // Strip dangerous elements and event handlers / external links
  svg = svg
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, "")
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, "")
    .replace(/<object[\s\S]*?<\/object>/gi, "")
    .replace(/<embed[\s\S]*?>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/\s(?:xlink:)?href\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript:/gi, "");

  if (!/viewBox\s*=/i.test(svg)) {
    svg = svg.replace(/<svg/i, '<svg viewBox="0 0 400 400"');
  }
  if (!/xmlns\s*=/i.test(svg)) {
    svg = svg.replace(/<svg/i, '<svg xmlns="http://www.w3.org/2000/svg"');
  }
  return svg;
}

const CONCEPT_SCHEMA = {
  type: "object",
  properties: {
    title: { type: "string", description: "Short memorable original logo title (2-4 words)." },
    niche: { type: "string", description: "Category label like Apparel, Sticker, Coffee, Nature, Geometric, Retro, Streetwear, or Music." },
    tagline: { type: "string", description: "Short evocative concept subtitle (5-9 words)." },
    description: { type: "string", description: "Ready-to-paste Redbubble listing description (2-3 crisp sentences, English)." },
    redbubbleTitle: { type: "string", description: "SEO-friendly Redbubble product title (4-8 words, trademark-safe)." },
    rationale: { type: "string", description: "Why this design feels fresh, original, and copyright-safe for Redbubble." },
    bestProducts: {
      type: "array",
      items: { type: "string" },
      description: "3 to 4 Redbubble product types where this logo shines.",
    },
    palette: {
      type: "array",
      items: { type: "string" },
      description: "3 to 4 hex color codes (e.g. #1E3A8A) used in the SVG.",
    },
    tags: {
      type: "array",
      items: { type: "string" },
      description: "Exactly 15 distinct, lowercase, trademark-safe Redbubble SEO tags.",
    },
    svgCode: {
      type: "string",
      description:
        "Complete, valid, crisp standalone flat vector SVG logo emblem with xmlns='http://www.w3.org/2000/svg' and viewBox='0 0 400 400'. No background rect so it stays transparent for t-shirts and stickers. Bold clean geometric shapes, paths, circles, polygons centered within x=50..350 and y=50..350. Zero embedded text, zero scripts, zero external links, zero filters.",
    },
  },
  required: [
    "title",
    "niche",
    "tagline",
    "description",
    "redbubbleTitle",
    "rationale",
    "bestProducts",
    "palette",
    "tags",
    "svgCode",
  ],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.post("/api/generate-concept", async (req, res) => {
    try {
      const idea = typeof req.body?.idea === "string" ? req.body.idea.trim().slice(0, 300) : "";
      const style = typeof req.body?.style === "string" ? req.body.style.trim().slice(0, 60) : "Geometric";
      const targetProduct =
        typeof req.body?.targetProduct === "string" ? req.body.targetProduct.trim().slice(0, 60) : "Sticker & T-Shirt";

      if (!idea) {
        res.status(400).json({ error: "Please describe your logo idea or niche first." });
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error: "Gemini API key is not configured in Settings > Secrets yet.",
        });
        return;
      }

      const systemInstruction = `You are a master brand mark designer and Redbubble Print-on-Demand strategist.
Understand user prompts written in English, French, Arabic, or Moroccan Darija (Arabizi).
Your job is to invent a 100% BRAND-NEW, ORIGINAL, TRADEMARK-SAFE logo concept that avoids famous brands, copyrighted characters, movies, sports teams, or clichés.
Craft an extraordinary, balanced, print-ready flat vector SVG emblem (<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">):
- Transparent background (NO full-canvas background <rect>!).
- Centered cleanly inside a safe box from 55 to 345 on both axes.
- Use 10 to 26 purposeful geometric primitives (<path>, <circle>, <ellipse>, <rect>, <polygon>, <line>, <g>) with bold fills and crisp strokes to depict the actual creative subject clearly and artistically.
- Never use <text>, <image>, <script>, <style>, <filter>, gradients with broken IDs, or external URLs.
- Use a cohesive 3-color or 4-color printmaking palette that pops on both apparel and die-cut stickers.
- Always output Redbubble Title, Description, and 15 SEO tags in crisp English (since Redbubble buyers search in English).`;

      const userPrompt = `Create a fresh, never-used original Redbubble logo concept for this brief:
Idea / Niche: "${idea}"
Visual Style: ${style}
Primary Product Focus: ${targetProduct}

Make the SVG vector composition genuinely artistic, recognizable, balanced, and clean enough to print directly on a t-shirt chest or die-cut vinyl sticker.`;

      const interaction = await ai.interactions.create({
        model: "gemini-helium",
        input: userPrompt,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: "medium" },
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: CONCEPT_SCHEMA,
        },
        store: false,
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({ error: "No concept was returned. Please try again." });
        return;
      }

      let parsed: Record<string, unknown>;
      try {
        parsed = JSON.parse(rawText);
      } catch {
        res.status(502).json({ error: "Could not parse the generated concept. Please retry." });
        return;
      }

      const safeSvg = sanitizeSvgServer(String(parsed.svgCode ?? ""));
      if (!safeSvg) {
        res.status(502).json({ error: "Generated vector graphic was incomplete. Please try again." });
        return;
      }

      res.json({
        title: String(parsed.title || "Original Emblem").slice(0, 80),
        niche: String(parsed.niche || "Original").slice(0, 40),
        tagline: String(parsed.tagline || "").slice(0, 120),
        description: String(parsed.description || "").slice(0, 600),
        redbubbleTitle: String(parsed.redbubbleTitle || parsed.title || "Original Design").slice(0, 100),
        rationale: String(parsed.rationale || "").slice(0, 400),
        bestProducts: Array.isArray(parsed.bestProducts)
          ? parsed.bestProducts.slice(0, 5).map((p) => String(p).slice(0, 40))
          : ["Die-Cut Sticker", "Classic T-Shirt", "Tote Bag"],
        palette: Array.isArray(parsed.palette)
          ? parsed.palette
              .slice(0, 5)
              .map((c) => String(c))
              .filter((c) => /^#[0-9a-fA-F]{3,8}$/.test(c))
          : ["#09090B", "#DC2626", "#F4F4F5"],
        tags: Array.isArray(parsed.tags)
          ? parsed.tags.slice(0, 15).map((t) => String(t).toLowerCase().trim().slice(0, 40)).filter(Boolean)
          : [],
        svgCode: safeSvg,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to generate concept.";
      console.error("Error in /api/generate-concept:", msg);
      if (msg.includes("PERMISSION_DENIED") || msg.includes("API_KEY_INVALID")) {
        res.status(401).json({
          error: "Please check your Gemini API key in Settings > Secrets.",
        });
        return;
      }
      if (msg.includes("RESOURCE_EXHAUSTED") || msg.includes("429")) {
        res.status(429).json({
          error: "Rate limit reached. Please wait a few seconds and try again.",
        });
        return;
      }
      res.status(500).json({ error: msg });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      const indexFile = path.join(distDir, "index.html");
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send("Build not found.");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`KhatMark server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Server failed to start:", err);
  process.exit(1);
});
