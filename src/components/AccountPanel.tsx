import { useState } from "react";
import { Check, LogOut, X } from "lucide-react";
import { MOROCCAN_CITIES, TRADES } from "../data/m3alemData";
import {
  AppLang,
  RequestStatus,
  ServiceRequest,
  TradeId,
  UserAccount,
} from "../types/m3alem";

interface AccountPanelProps {
  open: boolean;
  user: UserAccount;
  requests: ServiceRequest[];
  lang: AppLang;
  onClose: () => void;
  onUpdateProfile: (updated: UserAccount) => void;
  onUpdateRequestStatus: (reqId: string, status: RequestStatus) => void;
  onSignOut: () => void;
}

const STATUS_LABELS: Record<RequestStatus, { fr: string; color: string }> = {
  pending: { fr: "En attente", color: "text-amber-700" },
  accepted: { fr: "Acceptée", color: "text-[#1D4ED8]" },
  completed: { fr: "Terminée", color: "text-emerald-700" },
  declined: { fr: "Refusée", color: "text-slate-500" },
};

export function AccountPanel({
  open,
  user,
  requests,
  lang,
  onClose,
  onUpdateProfile,
  onUpdateRequestStatus,
  onSignOut,
}: AccountPanelProps) {
  const [fullName, setFullName] = useState(user.fullName);
  const [phone, setPhone] = useState(user.phone);
  const [city, setCity] = useState(user.city);
  const [trade, setTrade] = useState<TradeId>(user.trade || "trisien");
  const [neighborhood, setNeighborhood] = useState(user.neighborhood || "");
  const [experienceYears, setExperienceYears] = useState(user.experienceYears ?? 3);
  const [bio, setBio] = useState(user.bio || "");
  const [available, setAvailable] = useState(user.available ?? true);
  const [saved, setSaved] = useState(false);

  if (!open) return null;

  const isDarija = lang === "darija";
  const myRequests =
    user.role === "maalem"
      ? requests.filter((r) => r.artisanId === user.id || r.artisanName === user.fullName)
      : requests.filter((r) => r.clientId === user.id);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      ...user,
      fullName: fullName.trim() || user.fullName,
      phone: phone.trim() || user.phone,
      city,
      ...(user.role === "maalem"
        ? {
            trade,
            neighborhood: neighborhood.trim() || city,
            experienceYears: Number(experienceYears) || 0,
            bio: bio.trim(),
            available,
          }
        : {}),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-end bg-slate-950/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Mon espace"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[460px] h-full bg-white shadow-2xl overflow-y-auto p-6 sm:p-7 flex flex-col gap-6">
        <div className="flex items-start justify-between gap-4 border-b border-zinc-200 pb-4">
          <div>
            <p className="text-xs text-slate-500">
              {user.role === "maalem" ? "Compte Maalem" : "Compte Client"} · {user.city}
            </p>
            <h2 className="font-display text-2xl font-bold text-slate-950 mt-0.5">
              {user.fullName}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="w-9 h-9 rounded-full border border-zinc-200 text-slate-600 hover:bg-slate-950 hover:text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <h3 className="font-display text-sm font-semibold text-slate-950">
            {isDarija ? "Baddel ma3loumat dialek" : "Modifier mon profil"}
          </h3>

          <label className="block">
            <span className="text-xs text-slate-600 block mb-1">Nom complet</span>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-md border border-zinc-300 focus:border-[#1D4ED8]"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="text-xs text-slate-600 block mb-1">Téléphone</span>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-md border border-zinc-300 focus:border-[#1D4ED8] font-mono"
              />
            </label>
            <label className="block">
              <span className="text-xs text-slate-600 block mb-1">
                {isDarija ? "Mdina" : "Ville"}
              </span>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-md border border-zinc-300 bg-white focus:border-[#1D4ED8]"
              >
                {MOROCCAN_CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {user.role === "maalem" && (
            <div className="space-y-3 pt-2 border-t border-zinc-100">
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs text-slate-600 block mb-1">Métier</span>
                  <select
                    value={trade}
                    onChange={(e) => setTrade(e.target.value as TradeId)}
                    className="w-full px-3 py-2 text-sm rounded-md border border-zinc-300 bg-white focus:border-[#1D4ED8]"
                  >
                    {TRADES.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.labelFr}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs text-slate-600 block mb-1">Quartier</span>
                  <input
                    type="text"
                    value={neighborhood}
                    onChange={(e) => setNeighborhood(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-md border border-zinc-300 focus:border-[#1D4ED8]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3 items-center">
                <label className="block">
                  <span className="text-xs text-slate-600 block mb-1">Expérience (ans)</span>
                  <input
                    type="number"
                    min={0}
                    max={60}
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm rounded-md border border-zinc-300 font-mono tabular-nums"
                  />
                </label>
                <label className="flex items-center gap-2 text-xs font-medium text-slate-800 pt-4 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={available}
                    onChange={(e) => setAvailable(e.target.checked)}
                    className="w-4 h-4 accent-[#1D4ED8]"
                  />
                  Disponible
                </label>
              </div>

              <label className="block">
                <span className="text-xs text-slate-600 block mb-1">Bio courte</span>
                <textarea
                  rows={2}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-md border border-zinc-300 focus:border-[#1D4ED8] resize-none"
                />
              </label>
            </div>
          )}

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg bg-[#1D4ED8] hover:bg-slate-950 text-white text-sm font-medium transition-colors cursor-pointer"
          >
            {saved ? (
              <>
                <Check className="w-4 h-4" /> Enregistré
              </>
            ) : isDarija ? (
              "7fed t-taghyirat"
            ) : (
              "Enregistrer les modifications"
            )}
          </button>
        </form>

        {/* Requests section */}
        <div className="pt-4 border-t border-zinc-200 space-y-3">
          <h3 className="font-display text-sm font-semibold text-slate-950">
            {user.role === "maalem"
              ? isDarija
                ? "Demandes li weslouk"
                : "Demandes clients reçues"
              : isDarija
                ? "Demandes li sifetti"
                : "Mes demandes envoyées"}{" "}
            ({myRequests.length})
          </h3>

          {myRequests.length === 0 ? (
            <p className="text-xs text-slate-500">
              {isDarija ? "Mazal ma kayn 7ta talab." : "Aucune demande pour l'instant."}
            </p>
          ) : (
            <div className="space-y-3">
              {myRequests.map((req) => (
                <div
                  key={req.id}
                  className="p-3.5 rounded-xl border border-zinc-200 bg-zinc-50/60 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-950">
                      {user.role === "maalem" ? req.clientName : req.artisanName}
                    </span>
                    <span className={`font-medium ${STATUS_LABELS[req.status].color}`}>
                      {STATUS_LABELS[req.status].fr}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{req.message}</p>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono">
                    <span>
                      {user.role === "maalem" ? `${req.clientPhone} · ${req.clientCity}` : req.urgency}
                    </span>
                  </div>
                  {user.role === "maalem" && req.status === "pending" && (
                    <div className="flex gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onUpdateRequestStatus(req.id, "accepted")}
                        className="flex-1 py-1.5 rounded-md bg-[#1D4ED8] text-white text-xs font-medium cursor-pointer"
                      >
                        Accepter
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdateRequestStatus(req.id, "declined")}
                        className="flex-1 py-1.5 rounded-md border border-zinc-300 bg-white text-slate-700 text-xs font-medium cursor-pointer"
                      >
                        Refuser
                      </button>
                    </div>
                  )}
                  {user.role === "maalem" && req.status === "accepted" && (
                    <button
                      type="button"
                      onClick={() => onUpdateRequestStatus(req.id, "completed")}
                      className="w-full py-1.5 rounded-md bg-emerald-700 text-white text-xs font-medium cursor-pointer"
                    >
                      Marquer terminée
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-auto pt-4 border-t border-zinc-200">
          <button
            type="button"
            onClick={() => {
              onSignOut();
              onClose();
            }}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg border border-zinc-300 text-slate-700 hover:border-red-600 hover:text-red-700 text-sm font-medium transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            {isDarija ? "Khrej men compte" : "Se déconnecter"}
          </button>
        </div>
      </div>
    </div>
  );
}
