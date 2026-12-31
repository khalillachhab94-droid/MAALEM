import { useEffect, useState } from "react";
import { Check, Copy, Heart, MapPin, MessageCircle, Phone, Star, X } from "lucide-react";
import { TRADES } from "../data/m3alemData";
import { AppLang, ArtisanProfile, ReviewItem, ServiceRequest, UserAccount } from "../types/m3alem";
import {
  buildTelHref,
  buildWhatsAppHref,
  formatPhoneDisplay,
  getInitials,
} from "../utils/m3alemAuth";

interface ArtisanDetailModalProps {
  artisan: ArtisanProfile | null;
  reviews: ReviewItem[];
  currentUser: UserAccount | null;
  isFavorite: boolean;
  lang: AppLang;
  onClose: () => void;
  onToggleFavorite: (id: string) => void;
  onOpenSignIn: () => void;
  onSendRequest: (req: Omit<ServiceRequest, "id" | "status" | "createdAt">) => void;
  onAddReview: (review: Omit<ReviewItem, "id" | "createdAt">) => void;
}

export function ArtisanDetailModal({
  artisan,
  reviews,
  currentUser,
  isFavorite,
  lang,
  onClose,
  onToggleFavorite,
  onOpenSignIn,
  onSendRequest,
  onAddReview,
}: ArtisanDetailModalProps) {
  const [copied, setCopied] = useState(false);
  const [requestMsg, setRequestMsg] = useState("");
  const [urgency, setUrgency] = useState<"normal" | "urgent">("normal");
  const [requestSent, setRequestSent] = useState(false);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewSent, setReviewSent] = useState(false);

  useEffect(() => {
    if (!artisan) return;
    setRequestSent(false);
    setReviewSent(false);
    setRequestMsg("");
    setReviewComment("");
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [artisan, onClose]);

  if (!artisan) return null;

  const isDarija = lang === "darija";
  const tradeMeta = TRADES.find((t) => t.id === artisan.trade) || TRADES[0];
  const artisanReviews = reviews.filter((r) => r.artisanId === artisan.id);

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(artisan.phone);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !requestMsg.trim()) return;
    onSendRequest({
      artisanId: artisan.id,
      artisanName: artisan.fullName,
      artisanTrade: artisan.trade,
      clientId: currentUser.id,
      clientName: currentUser.fullName,
      clientPhone: currentUser.phone,
      clientCity: currentUser.city,
      message: requestMsg.trim(),
      urgency,
    });
    setRequestMsg("");
    setRequestSent(true);
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !reviewComment.trim()) return;
    onAddReview({
      artisanId: artisan.id,
      authorId: currentUser.id,
      authorName: currentUser.fullName,
      authorCity: currentUser.city,
      rating: reviewRating,
      comment: reviewComment.trim(),
    });
    setReviewComment("");
    setReviewSent(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="artisan-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-[920px] max-h-[92vh] bg-white rounded-2xl shadow-2xl overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer"
          className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-white/95 border border-zinc-200 text-slate-800 hover:bg-slate-950 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Top banner */}
        <div className="relative h-44 sm:h-52 w-full bg-slate-900 overflow-hidden">
          <img
            src={tradeMeta.image}
            alt={tradeMeta.labelFr}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent" />
          <div className="absolute bottom-5 left-6 right-16 flex items-end gap-4">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-white font-display text-xl font-bold shrink-0 shadow-lg border-2 border-white/80"
              style={{ backgroundColor: tradeMeta.accentHex }}
            >
              {getInitials(artisan.fullName)}
            </div>
            <div className="min-w-0">
              <p className="text-xs text-white/80 flex items-center gap-2">
                <span>{isDarija ? tradeMeta.labelDarija : tradeMeta.labelFr}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  {artisan.city} ({artisan.neighborhood})
                </span>
              </p>
              <h2
                id="artisan-modal-title"
                className="font-display text-2xl sm:text-3xl font-bold text-white truncate mt-0.5"
              >
                {artisan.fullName}
              </h2>
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left column: details & contact actions */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-600 border-b border-zinc-200 pb-4">
              <span className="inline-flex items-center gap-1 font-medium text-slate-900">
                <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                <span className="font-mono tabular-nums">{artisan.rating.toFixed(1)}</span>
                <span className="text-slate-500 font-normal">
                  ({artisan.reviewCount + artisanReviews.length} avis)
                </span>
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{artisan.experienceYears} ans exp.</span>
              <span aria-hidden="true">·</span>
              <span className={artisan.available ? "text-emerald-700 font-medium" : "text-slate-500"}>
                {artisan.available
                  ? isDarija
                    ? "Disponible daba"
                    : "Disponible maintenant"
                  : isDarija
                    ? "Mechgoul chwiya"
                    : "Occupé actuellement"}
              </span>
              {artisan.isDemo && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-slate-400">Contact exemple</span>
                </>
              )}
            </div>

            <div>
              <h3 className="font-display text-base font-semibold text-slate-950 mb-1.5">
                {isDarija ? "3la l-maalem" : "Présentation"}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">{artisan.bio}</p>
              {artisan.specialties.length > 0 && (
                <p className="text-xs text-slate-500 mt-3">
                  {artisan.specialties.join(" · ")}
                </p>
              )}
            </div>

            {/* Direct Contact Strip */}
            <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <span className="text-xs text-slate-500 block">Téléphone & WhatsApp</span>
                  <span className="font-mono text-lg font-semibold text-slate-950 tabular-nums">
                    {formatPhoneDisplay(artisan.phone)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyPhone}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-zinc-300 bg-white text-xs font-medium text-slate-700 hover:border-slate-950 transition-colors cursor-pointer"
                >
                  {copied ? (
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
              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href={buildTelHref(artisan.phone)}
                  className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg bg-slate-950 hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-medium transition-colors"
                >
                  <Phone className="w-4 h-4" />
                  Appeler
                </a>
                <a
                  href={buildWhatsAppHref(
                    artisan.phone,
                    `Salam ${artisan.fullName}, lqit l-contact dialek f M3alem (${artisan.city}).`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-medium transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp
                </a>
              </div>
            </div>

            {/* Client Reviews */}
            <div className="space-y-4 pt-2">
              <h3 className="font-display text-base font-semibold text-slate-950">
                {isDarija ? "Ara2 dial clients" : "Avis clients"} ({artisanReviews.length})
              </h3>
              {artisanReviews.length === 0 ? (
                <p className="text-xs text-slate-500">
                  {isDarija ? "Mazal ma kayn 7ta ra2y. Koun awel wa7ed!" : "Aucun avis pour le moment."}
                </p>
              ) : (
                <div className="space-y-3">
                  {artisanReviews.map((rev) => (
                    <div key={rev.id} className="border-b border-zinc-100 pb-3">
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-medium text-slate-900">
                          {rev.authorName} · <span className="text-slate-500 font-normal">{rev.authorCity}</span>
                        </span>
                        <span className="font-mono text-amber-600 tabular-nums">
                          {"★".repeat(rev.rating)}
                        </span>
                      </div>
                      <p className="text-sm text-slate-600 leading-relaxed">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              )}

              {currentUser && !reviewSent && (
                <form onSubmit={handleReviewSubmit} className="space-y-2.5 pt-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-600">
                      {isDarija ? "Taqyim :" : "Note :"}
                    </span>
                    {[1, 2, 3, 4, 5].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setReviewRating(num)}
                        aria-label={`${num} étoiles`}
                        className="p-0.5 cursor-pointer"
                      >
                        <Star
                          className={`w-4 h-4 ${
                            num <= reviewRating ? "fill-amber-500 text-amber-500" : "text-zinc-300"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      maxLength={220}
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder={isDarija ? "Kteb ra2yek 3la l-khedma…" : "Partagez votre avis…"}
                      className="flex-1 px-3 py-2 text-xs rounded-md border border-zinc-300 focus:border-[#1D4ED8]"
                    />
                    <button
                      type="submit"
                      className="px-3.5 py-2 text-xs font-medium rounded-md bg-slate-950 text-white hover:bg-[#1D4ED8] transition-colors cursor-pointer"
                    >
                      Publier
                    </button>
                  </div>
                </form>
              )}
              {reviewSent && (
                <p className="text-xs text-emerald-700 font-medium">
                  {isDarija ? "Chokran! Ra2yek t-zadt." : "Merci, votre avis a été publié."}
                </p>
              )}
            </div>
          </div>

          {/* Right column: Request a service / devis */}
          <div className="lg:col-span-5 space-y-4">
            <div className="p-5 rounded-xl border border-zinc-200 bg-[#F7F8F9] space-y-4">
              <h3 className="font-display text-base font-semibold text-slate-950">
                {isDarija ? "Sifet talab dial khedma" : "Envoyer une demande"}
              </h3>

              {requestSent ? (
                <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 leading-relaxed">
                  {isDarija
                    ? "Talab dialek t-sifet w m-sajjel f Mon espace."
                    : "Votre demande a bien été enregistrée dans Mon espace."}
                </div>
              ) : currentUser ? (
                <form onSubmit={handleRequestSubmit} className="space-y-3">
                  <div className="text-xs text-slate-600">
                    De : <strong className="text-slate-900">{currentUser.fullName}</strong> ·{" "}
                    {currentUser.city}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setUrgency("normal")}
                      className={`py-2 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                        urgency === "normal"
                          ? "bg-slate-950 text-white border-slate-950"
                          : "bg-white text-slate-600 border-zinc-300"
                      }`}
                    >
                      Normal
                    </button>
                    <button
                      type="button"
                      onClick={() => setUrgency("urgent")}
                      className={`py-2 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                        urgency === "urgent"
                          ? "bg-[#1D4ED8] text-white border-[#1D4ED8]"
                          : "bg-white text-slate-600 border-zinc-300"
                      }`}
                    >
                      Urgent (24h)
                    </button>
                  </div>
                  <textarea
                    required
                    rows={4}
                    maxLength={400}
                    value={requestMsg}
                    onChange={(e) => setRequestMsg(e.target.value)}
                    placeholder={
                      isDarija
                        ? "Wessaf l-panne ola l-khedma li bghiti (l-weqt, quartier…)"
                        : "Décrivez le besoin (type de panne, quartier, créneau souhaité…)"
                    }
                    className="w-full px-3 py-2.5 text-sm rounded-lg border border-zinc-300 bg-white focus:border-[#1D4ED8] resize-none"
                  />
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-lg bg-[#1D4ED8] hover:bg-slate-950 text-white text-sm font-medium transition-colors cursor-pointer"
                  >
                    {isDarija ? "Sifet l-maalem" : "Envoyer la demande"}
                  </button>
                </form>
              ) : (
                <div className="space-y-3">
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {isDarija
                      ? "Dir Sign up ola Connexion (Client) bach t-sifet talab direct l had l-maalem w t-khelli avis."
                      : "Connectez-vous ou inscrivez-vous comme Client pour envoyer une demande de devis."}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenSignIn();
                    }}
                    className="w-full py-2.5 rounded-lg bg-slate-950 hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-medium transition-colors cursor-pointer"
                  >
                    {isDarija ? "S'inscrire / Connexion" : "Se connecter / S'inscrire"}
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => onToggleFavorite(artisan.id)}
              className={`w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg border text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                isFavorite
                  ? "bg-blue-50 border-blue-200 text-[#1D4ED8]"
                  : "bg-white border-zinc-300 text-slate-700 hover:border-slate-950"
              }`}
            >
              <Heart className={`w-4 h-4 ${isFavorite ? "fill-[#1D4ED8]" : ""}`} />
              {isFavorite ? "Sauvegardé dans les favoris" : "Ajouter aux favoris"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
