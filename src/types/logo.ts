export type Language = "en" | "darija" | "fr";

export type MockupProduct = "tshirt" | "hoodie" | "sticker" | "mug" | "tote" | "phone";

export interface LogoItem {
  id: string;
  index: string;
  title: string;
  niche: string;
  style: string;
  tagline: string;
  description: string;
  redbubbleTitle: string;
  rationale: string;
  source: "curated" | "custom" | "generated";
  imageSrc?: string;
  svgCode?: string;
  palette: string[];
  tags: string[];
  bestProducts: string[];
  recommendedSize: string;
  createdAt: number;
}

export interface GeneratedConceptResponse {
  title: string;
  niche: string;
  tagline: string;
  description: string;
  redbubbleTitle: string;
  rationale: string;
  bestProducts: string[];
  palette: string[];
  tags: string[];
  svgCode: string;
}

export interface GarmentOption {
  id: string;
  label: string;
  hex: string;
  isDark: boolean;
}
