import { useEffect, useState } from "react";
import { UserCheck, Wrench, X } from "lucide-react";
import { MOROCCAN_CITIES, TRADES } from "../data/m3alemData";
import { AppLang, TradeId, UserAccount, UserRole } from "../types/m3alem";
import { generateSaltHex, hashPassword } from "../utils/m3alemAuth";

interface AuthModalProps {
  open: boolean;
  initialMode: "signup" | "signin";
  initialRole?: UserRole;
  lang: AppLang;
  accounts: UserAccount[];
  onClose: () => void;
  onSignUp: (account: UserAccount) => void;
  onSignIn: (account: UserAccount) => void;
}

export function AuthModal({
  open,
  initialMode,
  initialRole = "client",
  lang,
  accounts,
  onClose,
  onSignUp,
  onSignIn,
}: AuthModalProps) {
  const [mode, setMode] = useState<"signup" | "signin">(initialMode);
  const [role, setRole] = useState<UserRole>(initialRole);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("Casablanca");

  // Maalem fields
  const [trade, setTrade] = useState<TradeId>("trisien");
  const [neighborhood, setNeighborhood] = useState("");
  const [experienceYears, setExperienceYears] = useState(3);
  const [bio, setBio] = useState("");
  const [available, setAvailable] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setMode(initialMode);
      setRole(initialRole);
      setError(null);
    }
  }, [open, initialMode, initialRole]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  const isDarija = lang === "darija";

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone.trim();

    if (cleanName.length < 2) {
      setError(isDarija ? "Kteb smiya kamla (au moins 2 lettres)." : "Veuillez saisir votre nom complet.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError(isDarija ? "L'email machi s7i7." : "Adresse email invalide.");
      return;
    }
    if (accounts.some((acc) => acc.email.toLowerCase() === cleanEmail)) {
      setError(
        isDarija
          ? "Had l'email deja m-sajjel. Dir Connexion."
          : "Un compte existe déjà avec cet email. Connectez-vous."
      );
      return;
    }
    if (password.length < 6) {
      setError(
        isDarija
          ? "Mot de passe khasso ykoun fih 6 7orouf ola kter."
          : "Le mot de passe doit contenir au moins 6 caractères."
      );
      return;
    }
    if (cleanPhone.replace(/\D/g, "").length < 9) {
      setError(
        isDarija
          ? "Kteb numéro dial téléphone s7i7 (ex: 06 12 34 56 78)."
          : "Veuillez saisir un numéro de téléphone valide."
      );
      return;
    }

    setSubmitting(true);
    try {
      const salt = generateSaltHex();
      const passwordHash = await hashPassword(password, salt);
      const account: UserAccount = {
        id: `acc-${Date.now()}`,
        role,
        fullName: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        city,
        salt,
        passwordHash,
        ...(role === "maalem"
          ? {
              trade,
              neighborhood: neighborhood.trim() || city,
              experienceYears: Math.max(0, Math.min(60, Number(experienceYears) || 1)),
              bio:
                bio.trim() ||
                (isDarija
                  ? `Maalem ${trade} disponible f ${city} l-khedma n9iya w rapide.`
                  : `Artisan ${trade} disponible à ${city} pour vos dépannages et installations.`),
              available,
            }
          : {}),
        createdAt: Date.now(),
      };
      onSignUp(account);
      setPassword("");
      onClose();
    } catch {
      setError(isDarija ? "Waqa3 mochkil, 3awed jarreb." : "Une erreur est survenue. Réessayez.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanEmail = email.trim().toLowerCase();
    const existing = accounts.find((acc) => acc.email.toLowerCase() === cleanEmail);
    if (!existing) {
      setError(
        isDarija
          ? "Ma lqinach had l'email. Dir Inscription jdid."
          : "Aucun compte trouvé avec cet email."
      );
      return;
    }

    setSubmitting(true);
    try {
      const hash = await hashPassword(password, existing.salt);
      if (hash !== existing.passwordHash) {
        setError(isDarija ? "Mot de passe ghalet." : "Mot de passe incorrect.");
        return;
      }
      onSignIn(existing);
      setPassword("");
      onClose();
    } catch {
      setError(isDarija ? "Waqa3 mochkil, 3awed jarreb." : "Une erreur est survenue. Réessayez.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-[540px] max-h-[92vh] bg-white rounded-2xl shadow-2xl overflow-y-auto p-6 sm:p-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer"
          className="absolute top-5 right-5 w-9 h-9 rounded-full border border-zinc-200 text-slate-600 hover:bg-slate-950 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="pr-10 mb-6">
          <h2 id="auth-modal-title" className="font-display text-2xl font-bold text-slate-950">
            {mode === "signup"
              ? isDarija
                ? "Créer compte jdid"
                : "Créer un compte"
              : isDarija
                ? "Dkhol l-compte dialek"
                : "Connexion"}
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            {mode === "signup"
              ? isDarija
                ? "Khtar wach nta Client ola Maalem w l-mdina li saken fiha."
                : "Choisissez votre rôle (Client ou Maalem) et votre ville."
              : isDarija
                ? "Dkhol b l'email w mot de passe dialek."
                : "Accédez à vos favoris et vos demandes de service."}
          </p>
        </div>

        {/* Mode switch */}
        <div className="grid grid-cols-2 p-1 rounded-lg bg-zinc-100 mb-6">
          <button
            type="button"
            onClick={() => {
              setMode("signup");
              setError(null);
            }}
            className={`py-2 text-xs sm:text-sm font-medium rounded-md transition-colors cursor-pointer ${
              mode === "signup" ? "bg-white text-slate-950 shadow-sm" : "text-slate-600 hover:text-slate-950"
            }`}
          >
            Inscription
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("signin");
              setError(null);
            }}
            className={`py-2 text-xs sm:text-sm font-medium rounded-md transition-colors cursor-pointer ${
              mode === "signin" ? "bg-white text-slate-950 shadow-sm" : "text-slate-600 hover:text-slate-950"
            }`}
          >
            Connexion
          </button>
        </div>

        {mode === "signup" ? (
          <form onSubmit={handleSignUpSubmit} className="space-y-4">
            {/* Role Choice: Client vs Maalem */}
            <div>
              <span className="text-xs font-medium text-slate-700 block mb-2">
                {isDarija ? "Chkon nta ?" : "Je m'inscris en tant que :"}
              </span>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole("client")}
                  className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                    role === "client"
                      ? "border-[#1D4ED8] bg-blue-50/70 text-slate-950"
                      : "border-zinc-200 bg-white text-slate-600 hover:border-zinc-400"
                  }`}
                >
                  <UserCheck
                    className={`w-5 h-5 mb-2 ${role === "client" ? "text-[#1D4ED8]" : "text-slate-400"}`}
                  />
                  <span className="block font-display text-sm font-bold text-slate-950">
                    Client
                  </span>
                  <span className="block text-[11px] text-slate-500 mt-0.5 leading-snug">
                    {isDarija ? "Kan-qelleb 3la maalem" : "Chercher des artisans"}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setRole("maalem")}
                  className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                    role === "maalem"
                      ? "border-[#1D4ED8] bg-blue-50/70 text-slate-950"
                      : "border-zinc-200 bg-white text-slate-600 hover:border-zinc-400"
                  }`}
                >
                  <Wrench
                    className={`w-5 h-5 mb-2 ${role === "maalem" ? "text-[#1D4ED8]" : "text-slate-400"}`}
                  />
                  <span className="block font-display text-sm font-bold text-slate-950">
                    Maalem
                  </span>
                  <span className="block text-[11px] text-slate-500 mt-0.5 leading-snug">
                    {isDarija ? "Bghit n-zid l-contact diali" : "Publier mon contact"}
                  </span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <label className="block">
                <span className="text-xs font-medium text-slate-700 block mb-1.5">
                  {isDarija ? "Smiya kamla" : "Nom complet"}
                </span>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="ex. Mohamed Alaoui"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-zinc-300 bg-zinc-50/50 focus:bg-white focus:border-[#1D4ED8]"
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-slate-700 block mb-1.5">
                  {isDarija ? "Mdina (Ville)" : "Ville / Médina"}
                </span>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-zinc-300 bg-white focus:border-[#1D4ED8]"
                >
                  {MOROCCAN_CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <label className="block">
                <span className="text-xs font-medium text-slate-700 block mb-1.5">
                  {isDarija ? "Téléphone / WhatsApp" : "Téléphone / WhatsApp"}
                </span>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="06 12 34 56 78"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-zinc-300 bg-zinc-50/50 focus:bg-white focus:border-[#1D4ED8] font-mono"
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-slate-700 block mb-1.5">Email</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nom@email.com"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-zinc-300 bg-zinc-50/50 focus:bg-white focus:border-[#1D4ED8]"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-xs font-medium text-slate-700 block mb-1.5">Mot de passe</span>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 caractères"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-zinc-300 bg-zinc-50/50 focus:bg-white focus:border-[#1D4ED8]"
              />
            </label>

            {/* Extra fields when role === maalem */}
            {role === "maalem" && (
              <div className="pt-3 border-t border-zinc-200 space-y-3.5">
                <p className="text-xs font-semibold text-slate-900">
                  {isDarija ? "Ma3loumat l-khedma (ghadi t-ban f l'annuaire)" : "Profil professionnel (visible dans l'annuaire)"}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <label className="block">
                    <span className="text-xs font-medium text-slate-700 block mb-1.5">
                      {isDarija ? "Métier (l-7irfa)" : "Métier"}
                    </span>
                    <select
                      value={trade}
                      onChange={(e) => setTrade(e.target.value as TradeId)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-zinc-300 bg-white focus:border-[#1D4ED8]"
                    >
                      {TRADES.map((t) => (
                        <option key={t.id} value={t.id}>
                          {isDarija ? t.labelDarija : t.labelFr}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block">
                    <span className="text-xs font-medium text-slate-700 block mb-1.5">
                      {isDarija ? "Quartier / Zone" : "Quartier / Zone"}
                    </span>
                    <input
                      type="text"
                      value={neighborhood}
                      onChange={(e) => setNeighborhood(e.target.value)}
                      placeholder="ex. Maârif, Agdal…"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-zinc-300 bg-zinc-50/50 focus:bg-white focus:border-[#1D4ED8]"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-center">
                  <label className="block">
                    <span className="text-xs font-medium text-slate-700 block mb-1.5">
                      {isDarija ? "Snin dial l-khibra" : "Années d'expérience"}
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={60}
                      value={experienceYears}
                      onChange={(e) => setExperienceYears(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-zinc-300 bg-zinc-50/50 focus:bg-white focus:border-[#1D4ED8] font-mono tabular-nums"
                    />
                  </label>

                  <label className="flex items-center gap-2.5 text-xs font-medium text-slate-800 pt-5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={available}
                      onChange={(e) => setAvailable(e.target.checked)}
                      className="w-4 h-4 rounded accent-[#1D4ED8]"
                    />
                    <span>{isDarija ? "Disponible daba" : "Disponible maintenant"}</span>
                  </label>
                </div>

                <label className="block">
                  <span className="text-xs font-medium text-slate-700 block mb-1.5">
                    {isDarija ? "Wasf qsier l-khedma dialek" : "Courte présentation"}
                  </span>
                  <textarea
                    rows={2}
                    maxLength={280}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder={
                      isDarija
                        ? "Matalan: dépannage rapide, installation complete, devis gratuit…"
                        : "Ex: Dépannage rapide, devis clair, intervention 7j/7…"
                    }
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-zinc-300 bg-zinc-50/50 focus:bg-white focus:border-[#1D4ED8] resize-none"
                  />
                </label>
              </div>
            )}

            {error && (
              <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-lg bg-[#1D4ED8] hover:bg-slate-950 text-white text-sm font-medium transition-colors disabled:opacity-60 cursor-pointer"
            >
              {submitting
                ? "Création…"
                : role === "maalem"
                  ? isDarija
                    ? "Sajjel compte w ncher la fiche diali"
                    : "Créer et publier ma fiche Maalem"
                  : isDarija
                    ? "Sajjel compte Client"
                    : "Créer mon compte Client"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleSignInSubmit} className="space-y-4">
            <label className="block">
              <span className="text-xs font-medium text-slate-700 block mb-1.5">Email</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nom@email.com"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-zinc-300 bg-zinc-50/50 focus:bg-white focus:border-[#1D4ED8]"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-slate-700 block mb-1.5">Mot de passe</span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Votre mot de passe"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-zinc-300 bg-zinc-50/50 focus:bg-white focus:border-[#1D4ED8]"
              />
            </label>

            {error && (
              <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-lg bg-slate-950 hover:bg-[#1D4ED8] text-white text-sm font-medium transition-colors disabled:opacity-60 cursor-pointer"
            >
              {submitting ? "Connexion…" : "Se connecter"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
