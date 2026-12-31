import { useState } from "react";
import { Download, PlusSquare, Share, Smartphone, X } from "lucide-react";
import { usePWAInstall } from "../hooks/usePWAInstall";
import { AppLang } from "../types/m3alem";

interface PWAInstallButtonProps {
  lang: AppLang;
  variant?: "inline" | "band";
}

type GuideTab = "android" | "ios" | "stores";

export function PWAInstallButton({
  lang,
  variant = "inline",
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [modalOpen, setModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<GuideTab>(
    isIOS ? "ios" : "android"
  );

  if (isInstalled) return null;

  const isDarija = lang === "darija";

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setActiveTab(isIOS ? "ios" : "android");
    setModalOpen(true);
  };

  const buttonLabel = isInstallable
    ? isDarija
      ? "Installer l-app"
      : "Installer l'app"
    : isDarija
      ? "Android & iOS"
      : "App Android & iOS";

  return (
    <>
      {variant === "band" ? (
        <button
          type="button"
          onClick={handleClick}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-950 hover:bg-[#1D4ED8] text-white text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
        >
          {isInstallable ? (
            <Download className="w-3.5 h-3.5" />
          ) : (
            <Smartphone className="w-3.5 h-3.5" />
          )}
          <span>{buttonLabel}</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          className="inline-flex items-center gap-1.5 font-medium text-slate-900 hover:text-[#1D4ED8] transition-colors cursor-pointer whitespace-nowrap"
        >
          {isInstallable ? (
            <Download className="w-3.5 h-3.5 text-[#1D4ED8]" />
          ) : (
            <Smartphone className="w-3.5 h-3.5 text-[#1D4ED8]" />
          )}
          <span className="underline underline-offset-4 decoration-zinc-300 hover:decoration-[#1D4ED8]">
            {buttonLabel}
          </span>
        </button>
      )}

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-modal-title"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white border border-zinc-200 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 px-6 pt-5 pb-4 border-b border-zinc-100">
              <div className="flex items-center gap-3">
                <img
                  src="/pwa-192x192.png"
                  alt="M3alem"
                  className="w-11 h-11 rounded-xl shrink-0"
                />
                <div>
                  <h2
                    id="install-modal-title"
                    className="font-display text-lg font-bold text-slate-950 leading-tight"
                  >
                    {isDarija
                      ? "Dir M3alem f télifoun"
                      : "Installer M3alem sur mobile"}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {isDarija
                      ? "Khdem biha bhal app f Android w iPhone"
                      : "Fonctionne comme une app native hors ligne"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Fermer"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-950 hover:bg-zinc-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-6 pt-4">
              <div
                className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-zinc-100"
                role="tablist"
              >
                {(
                  [
                    { id: "android", label: "Android" },
                    { id: "ios", label: "iPhone (iOS)" },
                    { id: "stores", label: "Play / App Store" },
                  ] as { id: GuideTab; label: string }[]
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`py-2 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      activeTab === tab.id
                        ? "bg-white text-slate-950 shadow-sm"
                        : "text-slate-600 hover:text-slate-950"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="px-6 py-5 space-y-4 text-sm text-slate-700 leading-relaxed">
              {activeTab === "android" && (
                <ol className="space-y-3 list-decimal list-inside">
                  <li>
                    {isDarija ? (
                      <>
                        Hell lien dyal l-app f{" "}
                        <strong className="text-slate-950">Chrome</strong>.
                      </>
                    ) : (
                      <>
                        Ouvrez l&apos;application publiée dans{" "}
                        <strong className="text-slate-950">Chrome</strong>.
                      </>
                    )}
                  </li>
                  <li>
                    {isDarija ? (
                      <>
                        Werek 3la l-menu{" "}
                        <strong className="text-slate-950">⋮</strong> l-foq 3la
                        limen.
                      </>
                    ) : (
                      <>
                        Appuyez sur le menu{" "}
                        <strong className="text-slate-950">⋮</strong> en haut à
                        droite.
                      </>
                    )}
                  </li>
                  <li>
                    {isDarija ? (
                      <>
                        Khtar{" "}
                        <strong className="text-slate-950">
                          Installer l&apos;application
                        </strong>{" "}
                        aw{" "}
                        <strong className="text-slate-950">
                          Ajouter à l&apos;écran d&apos;accueil
                        </strong>
                        .
                      </>
                    ) : (
                      <>
                        Sélectionnez{" "}
                        <strong className="text-slate-950">
                          Installer l&apos;application
                        </strong>
                        .
                      </>
                    )}
                  </li>
                </ol>
              )}

              {activeTab === "ios" && (
                <ol className="space-y-3">
                  <li className="flex items-start gap-2.5">
                    <span className="font-mono text-xs font-semibold text-[#1D4ED8] mt-0.5 tabular-nums">
                      1.
                    </span>
                    <span>
                      {isDarija ? (
                        <>
                          Hell l-app f{" "}
                          <strong className="text-slate-950">Safari</strong>{" "}
                          (darori Safari machi Chrome).
                        </>
                      ) : (
                        <>
                          Ouvrez l&apos;app dans{" "}
                          <strong className="text-slate-950">Safari</strong>.
                        </>
                      )}
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="font-mono text-xs font-semibold text-[#1D4ED8] mt-0.5 tabular-nums">
                      2.
                    </span>
                    <span className="inline-flex flex-wrap items-center gap-1.5">
                      {isDarija ? "Werek 3la" : "Appuyez sur"}
                      <Share className="w-4 h-4 text-[#1D4ED8] inline" />
                      <strong className="text-slate-950">Partager</strong>{" "}
                      {isDarija ? "l-teht." : "en bas de l'écran."}
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="font-mono text-xs font-semibold text-[#1D4ED8] mt-0.5 tabular-nums">
                      3.
                    </span>
                    <span className="inline-flex flex-wrap items-center gap-1.5">
                      {isDarija ? "Khtar" : "Choisissez"}
                      <PlusSquare className="w-4 h-4 text-slate-900 inline" />
                      <strong className="text-slate-950">
                        Sur l&apos;écran d&apos;accueil
                      </strong>{" "}
                      → <strong className="text-slate-950">Ajouter</strong>.
                    </span>
                  </li>
                </ol>
              )}

              {activeTab === "stores" && (
                <div className="space-y-3 text-xs leading-relaxed text-slate-600">
                  <p>
                    {isDarija
                      ? "L-app daba wajda b format PWA (t-installa direct b bla Store). Bach t-publiha f Google Play w App Store:"
                      : "L'application est prête en PWA. Pour la publier sur Google Play et l'App Store :"}
                  </p>
                  <ol className="space-y-2 list-decimal list-inside text-slate-700">
                    <li>
                      {isDarija
                        ? "Dir Publish l l-app aw exportiha l GitHub."
                        : "Publiez l'app en HTTPS ou poussez-la sur GitHub."}
                    </li>
                    <li>
                      {isDarija
                        ? "Ghllef l-dossier dist/ b Capacitor (Android + iOS)."
                        : "Empaquetez le dossier dist/ avec Capacitor."}
                    </li>
                    <li>
                      {isDarija
                        ? "Android: Android Studio (APK/AAB). iOS: Mac + Xcode (w compte Apple Developer)."
                        : "Android via Android Studio ; iOS via Xcode sur Mac."}
                    </li>
                  </ol>
                </div>
              )}
            </div>

            <div className="px-6 py-4 bg-zinc-50 border-t border-zinc-100 flex justify-end">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-lg bg-slate-950 hover:bg-[#1D4ED8] text-white text-xs font-medium transition-colors cursor-pointer"
              >
                {isDarija ? "Fhemt" : "Fermer"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
