export type TradeId = "trisien" | "plombier" | "mecanique" | "menuisier";

export type UserRole = "client" | "maalem";

export type AppLang = "darija" | "fr";

export type RequestStatus = "pending" | "accepted" | "completed" | "declined";

export interface TradeMeta {
  id: TradeId;
  labelFr: string;
  labelDarija: string;
  shortDescFr: string;
  shortDescDarija: string;
  image: string;
  accentHex: string;
}

export interface ReviewItem {
  id: string;
  artisanId: string;
  authorId: string;
  authorName: string;
  authorCity: string;
  rating: number;
  comment: string;
  createdAt: number;
}

export interface ArtisanProfile {
  id: string;
  accountId?: string;
  fullName: string;
  trade: TradeId;
  city: string;
  neighborhood: string;
  phone: string;
  experienceYears: number;
  bio: string;
  specialties: string[];
  available: boolean;
  rating: number;
  reviewCount: number;
  isDemo?: boolean;
  createdAt: number;
}

export interface UserAccount {
  id: string;
  role: UserRole;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  salt: string;
  passwordHash: string;
  trade?: TradeId;
  neighborhood?: string;
  experienceYears?: number;
  bio?: string;
  available?: boolean;
  createdAt: number;
}

export interface ServiceRequest {
  id: string;
  artisanId: string;
  artisanName: string;
  artisanTrade: TradeId;
  clientId: string;
  clientName: string;
  clientPhone: string;
  clientCity: string;
  message: string;
  urgency: "normal" | "urgent";
  status: RequestStatus;
  createdAt: number;
}
