import { useEffect, useMemo, useState } from "react";
import {
  Check,
  Copy,
  Heart,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  Star,
} from "lucide-react";
import { AccountPanel } from "./components/AccountPanel";
import { ArtisanDetailModal } from "./components/ArtisanDetailModal";
import { AuthModal } from "./components/AuthModal";
import { M3alemHeader } from "./components/M3alemHeader";
import { OfflineIndicator } from "./components/OfflineIndicator";
import { PWAInstallButton } from "./components/PWAInstallButton";
import {
  INITIAL_ARTISANS,
  INITIAL_REVIEWS,
  M3ALEM_COPY,
  MOROCCAN_CITIES,
  TRADES,
} from "./data/m3alemData";
import {
  AppLang,
  ArtisanProfile,
  RequestStatus,
  ReviewItem,
  ServiceRequest,
  TradeId,
  UserAccount,
  UserRole,
} from "./types/m3alem";
import {
  buildTelHref,
  buildWhatsAppHref,
  formatPhoneDisplay,
  getInitials,
} from "./utils/m3alemAuth";

const STORAGE_KEYS = {
  lang: "m3alem_lang_v1",
  accounts: "m3alem_accounts_v1",
  sessionId: "m3alem_session_id_v1",
  favorites: "m3alem_favorites_v1",
  requests: "m3alem_requests_v1",
  reviews: "m3alem_reviews_v1",
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function accountToArtisan(acc: UserAccount): ArtisanProfile {
  const trade = acc.trade || "trisien";
  return {
    id: acc.id,
    accountId: acc.id,
    fullName: acc.fullName,
    trade,
    city: acc.city,
    neighborhood: acc.neighborhood || acc.city,
    phone: acc.phone,
    experienceYears: acc.experienceYears ?? 1,
    bio: acc.bio || `Artisan ${trade} disponible à ${acc.city}.`,
    specialties: [TRADES.find((t) => t.id === trade)?.labelFr || trade, acc.city],
    available: acc.available ?? true,
    rating: 5.0,
    reviewCount: 0,
    isDemo: false,
    createdAt: acc.createdAt,
  };
}

export default function App() {
  const [lang, setLang] = useState<AppLang>(() => {
    const saved = readJson<string>(STORAGE_KEYS.lang, "darija");
    return saved === "fr" ? "fr" : "darija";
  });

  const [accounts, setAccounts] = useState<UserAccount[]>(() =>
    readJson<UserAccount[]>(STORAGE_KEYS.accounts, [])
  );
  const [sessionUserId, setSessionUserId] = useState<string | null>(() =>
    readJson<string | null>(STORAGE_KEYS.sessionId, null)
  );
  const [favorites, setFavorites] = useState<string[]>(() =>
    readJson<string[]>(STORAGE_KEYS.favorites, [])
  );
  const [requests, setRequests] = useState<ServiceRequest[]>(() =>
    readJson<ServiceRequest[]>(STORAGE_KEYS.requests, [])
  );
  const [reviews, setReviews] = useState<ReviewItem[]>(() =>
    readJson<ReviewItem[]>(STORAGE_KEYS.reviews, INITIAL_REVIEWS)
  );

  // Filters
  const [selectedTrade, setSelectedTrade] = useState<TradeId | "all" | "favorites">("all");
  const [selectedCity, setSelectedCity] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [availableOnly, setAvailableOnly] = useState<boolean>(false);

  // UI modals
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"signup" | "signin">("signup");
  const [authInitialRole, setAuthInitialRole] = useState<UserRole>("client");
  const [accountPanelOpen, setAccountPanelOpen] = useState(false);
  const [activeArtisan, setActiveArtisan] = useState<ArtisanProfile | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.lang, JSON.stringify(lang));
    } catch {
      // ignore storage errors
    }
  }, [lang]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.accounts, JSON.stringify(accounts));
    } catch {
      // ignore storage errors
    }
  }, [accounts]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.sessionId, JSON.stringify(sessionUserId));
    } catch {
      // ignore storage errors
    }
  }, [sessionUserId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(favorites));
    } catch {
      // ignore storage errors
    }
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.requests, JSON.stringify(requests));
    } catch {
      // ignore storage errors
    }
  }, [requests]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.reviews, JSON.stringify(reviews));
    } catch {
      // ignore storage errors
    }
  }, [reviews]);

  const currentUser = useMemo(
    () => accounts.find((a) => a.id === sessionUserId) || null,
    [accounts, sessionUserId]
  );

  const allArtisans = useMemo(() => {
    const userMaalems = accounts
      .filter((a) => a.role === "maalem")
      .map(accountToArtisan)
      .sort((a, b) => b.createdAt - a.createdAt);
    return [...userMaalems, ...INITIAL_ARTISANS];
  }, [accounts]);

  const filteredArtisans = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allArtisans.filter((art) => {
      if (selectedTrade === "favorites" && !favorites.includes(art.id)) return false;
      if (selectedTrade !== "all" && selectedTrade !== "favorites" && art.trade !== selectedTrade)
        return false;
      if (selectedCity !== "all" && art.city !== selectedCity) return false;
      if (availableOnly && !art.available) return false;
      if (q) {
        const hay = `${art.fullName} ${art.city} ${art.neighborhood} ${art.trade} ${art.bio} ${art.specialties.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allArtisans, selectedTrade, selectedCity, availableOnly, searchQuery, favorites]);

  const copy = M3ALEM_COPY[lang];
  const isDarija = lang === "darija";

  const handleOpenAuth = (mode: "signup" | "signin", role: UserRole = "client") => {
    setAuthMode(mode);
    setAuthInitialRole(role);
    setAuthModalOpen(true);
  };

  const handleSignUp = (account: UserAccount) => {
    setAccounts((prev) => [account, ...prev]);
    setSessionUserId(account.id);
    if (account.role === "maalem" && account.trade) {
      setSelectedTrade("all");
      setSelectedCity(account.city);
      const el = document.getElementById("annuaire");
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleSignIn = (account: UserAccount) => {
    setSessionUserId(account.id);
  };

  const handleUpdateProfile = (updated: UserAccount) => {
    setAccounts((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
  };

  const handleToggleFavorite = (id: string) => {
    setFavorites((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const handleSendRequest = (data: Omit<ServiceRequest, "id" | "status" | "createdAt">) => {
    const newReq: ServiceRequest = {
      ...data,
      id: `req-${Date.now()}`,
      status: "pending",
      createdAt: Date.now(),
    };
    setRequests((prev) => [newReq, ...prev]);
  };

  const handleUpdateRequestStatus = (reqId: string, status: RequestStatus) => {
    setRequests((prev) => prev.map((r) => (r.id === reqId ? { ...r, status } : r)));
  };

  const handleAddReview = (data: Omit<ReviewItem, "id" | "createdAt">) => {
    const newRev: ReviewItem = {
      ...data,
      id: `rev-${Date.now()}`,
      createdAt: Date.now(),
    };
    setReviews((prev) => [newRev, ...prev]);
  };

  const handleCopyPhone = async (id: string, phone: string) => {
    try {
      await navigator.clipboard.writeText(phone);
      setCopiedId(id);
      setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1800);
    } catch {
      // ignore clipboard error
    }
  };

  const scrollToDirectory = (trade?: TradeId | "all" | "favorites") => {
    if (trade) setSelectedTrade(trade);
    const el = document.getElementById("annuaire");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const handleResetFilters = () => {
    setSelectedTrade("all");
    setSelectedCity("all");
    setSearchQuery("");
    setAvailableOnly(false);
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#F7F8F9] text-slate-950">
      <M3alemHeader
        currentUser={currentUser}
        onOpenAuth={(mode) => handleOpenAuth(mode)}
        onOpenAccount={() => setAccountPanelOpen(true)}
        onFilterFavorites={() => scrollToDirectory("favorites")}
      />

      <main className="flex-1">
        {/* Hero Split */}
        <section className="max-w-[1280px] mx-auto px-5 sm:px-8 pt-10 sm:pt-14 pb-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-between gap-7">
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-medium text-slate-500">{copy.kicker}</span>
                  <div
                    className="inline-flex items-center p-1 rounded-lg bg-zinc-200/75"
                    role="group"
                    aria-label="Langue"
                  >
                    {(
                      [
                        { id: "darija", label: "Darija" },
                        { id: "fr", label: "Français" },
                      ] as { id: AppLang; label: string }[]
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setLang(opt.id)}
                        className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                          lang === opt.id
                            ? "bg-white text-slate-950 shadow-sm"
                            : "text-slate-600 hover:text-slate-950"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <h1
                  className="font-display font-bold tracking-tight text-slate-950 leading-[1.05] text-balance"
                  style={{ fontSize: "clamp(2.25rem, 4.1vw, 3.6rem)" }}
                >
                  {copy.heroTitle}
                </h1>

                <p className="text-base text-slate-600 max-w-2xl leading-relaxed">
                  {copy.heroSubtitle}
                </p>
              </div>

              {/* Unified Search Bar */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  scrollToDirectory();
                }}
                className="bg-white rounded-xl border border-zinc-200 p-2.5 shadow-sm grid grid-cols-1 sm:grid-cols-12 gap-2"
              >
                <div className="sm:col-span-5 relative flex items-center">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={copy.searchPlaceholder}
                    className="w-full pl-9 pr-3 py-2.5 text-sm bg-transparent text-slate-950 placeholder:text-slate-400 focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-3 border-t sm:border-t-0 sm:border-l border-zinc-200 pt-2 sm:pt-0 sm:pl-2">
                  <select
                    aria-label="Métier"
                    value={selectedTrade === "favorites" ? "all" : selectedTrade}
                    onChange={(e) => setSelectedTrade(e.target.value as TradeId | "all")}
                    className="w-full py-2.5 px-2 text-sm bg-transparent text-slate-800 focus:outline-none cursor-pointer"
                  >
                    <option value="all">{copy.allTrades}</option>
                    {TRADES.map((t) => (
                      <option key={t.id} value={t.id}>
                        {isDarija ? t.labelDarija : t.labelFr}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2 border-t sm:border-t-0 sm:border-l border-zinc-200 pt-2 sm:pt-0 sm:pl-2">
                  <select
                    aria-label="Ville"
                    value={selectedCity}
                    onChange={(e) => setSelectedCity(e.target.value)}
                    className="w-full py-2.5 px-2 text-sm bg-transparent text-slate-800 focus:outline-none cursor-pointer"
                  >
                    <option value="all">{copy.allCities}</option>
                    {MOROCCAN_CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    className="w-full h-full py-2.5 px-4 rounded-lg bg-[#1D4ED8] hover:bg-slate-950 text-white text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {copy.searchBtn}
                  </button>
                </div>
              </form>

              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-600">
                <span>
                  <strong className="font-mono text-slate-950 tabular-nums">
                    {allArtisans.length}
                  </strong>{" "}
                  contacts
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  <strong className="font-mono text-slate-950 tabular-nums">4</strong> métiers
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  <strong className="font-mono text-slate-950 tabular-nums">
                    {MOROCCAN_CITIES.length}
                  </strong>{" "}
                  villes
                </span>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => handleOpenAuth("signup", "maalem")}
                  className="font-medium text-[#1D4ED8] hover:underline underline-offset-4 cursor-pointer"
                >
                  {copy.signupMaalemCta} →
                </button>
                <span aria-hidden="true">·</span>
                <PWAInstallButton lang={lang} variant="inline" />
              </div>
            </div>

            {/* Right 2x2 trade documentary photo mosaic */}
            <div className="lg:col-span-5 grid grid-cols-2 gap-3 h-full min-h-[300px]">
              {TRADES.map((trade) => (
                <button
                  key={trade.id}
                  type="button"
                  onClick={() => scrollToDirectory(trade.id)}
                  className="group relative rounded-2xl overflow-hidden bg-slate-900 text-left cursor-pointer"
                >
                  <img
                    src={trade.image}
                    alt={trade.labelFr}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
                  <div className="absolute bottom-3 left-3.5 right-3.5">
                    <span className="block font-display text-sm font-semibold text-white leading-tight">
                      {trade.id === "mecanique"
                        ? "Mécanique Auto"
                        : trade.id === "trisien"
                          ? "Trisien"
                          : trade.id === "plombier"
                            ? "Plombier"
                            : "Menuisier"}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 4 Trades Overview */}
        <section id="metiers" className="py-14 border-t border-zinc-200/85 bg-white">
          <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
            <div className="max-w-2xl mb-9">
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
                {copy.tradesHeading}
              </h2>
              <p className="text-sm text-slate-600 mt-1.5">{copy.tradesSubtitle}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {TRADES.map((trade) => {
                const count = allArtisans.filter((a) => a.trade === trade.id).length;
                const isActive = selectedTrade === trade.id;
                return (
                  <button
                    key={trade.id}
                    type="button"
                    onClick={() => scrollToDirectory(trade.id)}
                    className={`group rounded-2xl border overflow-hidden text-left bg-white transition-colors cursor-pointer flex flex-col ${
                      isActive ? "border-[#1D4ED8] ring-2 ring-[#1D4ED8]/15" : "border-zinc-200 hover:border-slate-400"
                    }`}
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-zinc-100">
                      <img
                        src={trade.image}
                        alt={trade.labelFr}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                      <div>
                        <h3 className="font-display text-base font-bold text-slate-950">
                          {isDarija ? trade.labelDarija : trade.labelFr}
                        </h3>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                          {isDarija ? trade.shortDescDarija : trade.shortDescFr}
                        </p>
                      </div>
                      <p className="text-xs text-slate-500 pt-2 border-t border-zinc-100 font-mono tabular-nums">
                        {count} {count > 1 ? "contacts" : "contact"}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Directory Listing */}
        <section id="annuaire" className="py-16 sm:py-20 border-t border-zinc-200/85">
          <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div className="max-w-2xl">
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
                  {copy.directoryHeading}
                </h2>
                <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                  {copy.directorySubtitle}
                </p>
              </div>
              <div className="text-xs font-mono text-slate-500 tabular-nums whitespace-nowrap">
                {filteredArtisans.length} / {allArtisans.length} résultats
              </div>
            </div>

            {/* Interactive Filter Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={() => setSelectedTrade("all")}
                  className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedTrade === "all"
                      ? "bg-slate-950 text-white"
                      : "bg-white border border-zinc-200 text-slate-600 hover:border-slate-400"
                  }`}
                >
                  Tous
                </button>
                {TRADES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedTrade(t.id)}
                    className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      selectedTrade === t.id
                        ? "bg-slate-950 text-white"
                        : "bg-white border border-zinc-200 text-slate-600 hover:border-slate-400"
                    }`}
                  >
                    {t.id === "mecanique"
                      ? "Mécanique Auto"
                      : t.id === "trisien"
                        ? "Trisien"
                        : t.id === "plombier"
                          ? "Plombier"
                          : "Menuisier"}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setSelectedTrade("favorites")}
                  className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedTrade === "favorites"
                      ? "bg-[#1D4ED8] text-white"
                      : "bg-white border border-zinc-200 text-slate-600 hover:border-slate-400"
                  }`}
                >
                  Favoris ({favorites.length})
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <select
                  aria-label="Filtrer par ville"
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="px-3 py-2 text-xs font-medium rounded-md border border-zinc-200 bg-white text-slate-800 focus:border-[#1D4ED8] cursor-pointer"
                >
                  <option value="all">{copy.allCities}</option>
                  {MOROCCAN_CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>

                <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer whitespace-nowrap">
                  <input
                    type="checkbox"
                    checked={availableOnly}
                    onChange={(e) => setAvailableOnly(e.target.checked)}
                    className="w-4 h-4 rounded accent-[#1D4ED8]"
                  />
                  {copy.availableOnly}
                </label>

                {(selectedTrade !== "all" ||
                  selectedCity !== "all" ||
                  searchQuery !== "" ||
                  availableOnly) && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="text-xs font-medium text-[#1D4ED8] hover:underline underline-offset-4 cursor-pointer"
                  >
                    Réinitialiser
                  </button>
                )}
              </div>
            </div>

            {filteredArtisans.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-zinc-300 bg-white py-16 px-6 text-center">
                <p className="font-display text-lg font-semibold text-slate-900">
                  {copy.emptyTitle}
                </p>
                <p className="text-sm text-slate-500 mt-1.5 max-w-md mx-auto">
                  {copy.emptyBody}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 mt-5">
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="px-4 py-2 text-xs font-medium rounded-md border border-zinc-300 text-slate-800 hover:border-slate-950 cursor-pointer"
                  >
                    Voir tous les contacts
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenAuth("signup", "maalem")}
                    className="px-4 py-2 text-xs font-medium rounded-md bg-[#1D4ED8] text-white hover:bg-slate-950 cursor-pointer"
                  >
                    {copy.signupMaalemCta}
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredArtisans.map((art) => {
                  const tradeMeta = TRADES.find((t) => t.id === art.trade) || TRADES[0];
                  const isFav = favorites.includes(art.id);
                  const artReviews = reviews.filter((r) => r.artisanId === art.id).length;

                  return (
                    <article
                      key={art.id}
                      className="bg-white rounded-2xl border border-zinc-200 p-5 flex flex-col justify-between gap-4 hover:border-slate-400 transition-colors"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <button
                            type="button"
                            onClick={() => setActiveArtisan(art)}
                            className="flex items-center gap-3 text-left min-w-0 cursor-pointer"
                          >
                            <div
                              className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-display font-bold text-sm shrink-0"
                              style={{ backgroundColor: tradeMeta.accentHex }}
                            >
                              {getInitials(art.fullName)}
                            </div>
                            <div className="min-w-0">
                              <h3 className="font-display text-base font-bold text-slate-950 truncate hover:text-[#1D4ED8] transition-colors">
                                {art.fullName}
                              </h3>
                              <p className="text-xs text-slate-500 truncate">
                                {tradeMeta.id === "mecanique"
                                  ? "Mécanique Auto"
                                  : tradeMeta.id === "trisien"
                                    ? "Trisien"
                                    : tradeMeta.id === "plombier"
                                      ? "Plombier"
                                      : "Menuisier"}{" "}
                                · {art.experienceYears} ans exp.
                              </p>
                            </div>
                          </button>

                          <button
                            type="button"
                            aria-label={isFav ? "Retirer des favoris" : "Ajouter aux favoris"}
                            onClick={() => handleToggleFavorite(art.id)}
                            className="p-1.5 -mr-1 text-zinc-400 hover:text-[#1D4ED8] transition-colors cursor-pointer"
                          >
                            <Heart
                              className={`w-4 h-4 ${isFav ? "fill-[#1D4ED8] text-[#1D4ED8]" : ""}`}
                            />
                          </button>
                        </div>

                        <div className="flex items-center gap-2 text-xs text-slate-600">
                          <span className="inline-flex items-center gap-1 font-medium text-slate-900">
                            <MapPin className="w-3.5 h-3.5 text-slate-400" />
                            {art.city}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{art.neighborhood}</span>
                        </div>

                        <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">
                          {art.bio}
                        </p>

                        <div className="flex items-center gap-2 text-xs text-slate-500 pt-1">
                          <span className="inline-flex items-center gap-1 font-medium text-slate-900">
                            <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                            <span className="font-mono tabular-nums">{art.rating.toFixed(1)}</span>
                          </span>
                          <span className="font-mono tabular-nums">
                            ({art.reviewCount + artReviews})
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className={art.available ? "text-emerald-700 font-medium" : "text-slate-500"}>
                            {art.available ? "Disponible" : "Occupé"}
                          </span>
                          {!art.isDemo && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-[#1D4ED8] font-medium">Inscrit</span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="pt-3 border-t border-zinc-100 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-sm font-medium text-slate-950 tabular-nums">
                            {formatPhoneDisplay(art.phone)}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyPhone(art.id, art.phone)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-950 cursor-pointer"
                          >
                            {copiedId === art.id ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-700" /> Copié
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" /> Copier
                              </>
                            )}
                          </button>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <a
                            href={buildTelHref(art.phone)}
                            className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-slate-950 hover:bg-[#1D4ED8] text-white text-xs font-medium transition-colors"
                          >
                            <Phone className="w-3.5 h-3.5" />
                            Appeler
                          </a>
                          <a
                            href={buildWhatsAppHref(
                              art.phone,
                              `Salam ${art.fullName}, lqit l-contact dialek f M3alem (${art.city}).`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-medium transition-colors"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            WhatsApp
                          </a>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Maalem CTA Band */}
        <section className="py-16 border-t border-zinc-200/85 bg-white">
          <div className="max-w-[1280px] mx-auto px-5 sm:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="max-w-xl">
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-950">
                {copy.ctaBandTitle}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-2 leading-relaxed">
                {copy.ctaBandBody}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => handleOpenAuth("signup", "maalem")}
                className="px-5 py-3 rounded-lg bg-[#1D4ED8] hover:bg-slate-950 text-white text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
              >
                {copy.signupMaalemCta}
              </button>
              <button
                type="button"
                onClick={() => handleOpenAuth("signup", "client")}
                className="px-5 py-3 rounded-lg border border-zinc-300 bg-white hover:border-slate-950 text-slate-900 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer"
              >
                Compte Client
              </button>
              <PWAInstallButton lang={lang} variant="band" />
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-zinc-200 bg-[#F7F8F9] py-8">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span className="font-display font-semibold text-slate-950">M3alem</span>
          <span className="text-center">{copy.localNotice}</span>
          <span>Trisien · Plombier · Mécanique Auto · Menuisier</span>
        </div>
      </footer>

      <AuthModal
        open={authModalOpen}
        initialMode={authMode}
        initialRole={authInitialRole}
        lang={lang}
        accounts={accounts}
        onClose={() => setAuthModalOpen(false)}
        onSignUp={handleSignUp}
        onSignIn={handleSignIn}
      />

      <ArtisanDetailModal
        artisan={activeArtisan}
        reviews={reviews}
        currentUser={currentUser}
        isFavorite={activeArtisan ? favorites.includes(activeArtisan.id) : false}
        lang={lang}
        onClose={() => setActiveArtisan(null)}
        onToggleFavorite={handleToggleFavorite}
        onOpenSignIn={() => handleOpenAuth("signup", "client")}
        onSendRequest={handleSendRequest}
        onAddReview={handleAddReview}
      />

      {currentUser && (
        <AccountPanel
          key={currentUser.id}
          open={accountPanelOpen}
          user={currentUser}
          requests={requests}
          lang={lang}
          onClose={() => setAccountPanelOpen(false)}
          onUpdateProfile={handleUpdateProfile}
          onUpdateRequestStatus={handleUpdateRequestStatus}
          onSignOut={() => setSessionUserId(null)}
        />
      )}
      <OfflineIndicator lang={lang} />
    </div>
  );
}
