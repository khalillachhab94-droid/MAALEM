import { WifiOff } from "lucide-react";
import { useOnlineStatus } from "../hooks/useOnlineStatus";
import { AppLang } from "../types/m3alem";

interface OfflineIndicatorProps {
  lang: AppLang;
}

export function OfflineIndicator({ lang }: OfflineIndicatorProps) {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  const message =
    lang === "darija"
      ? "Machi connecté — kheddam b l-cache dial l-app"
      : "Hors ligne — mode cache actif";

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-950 text-white text-xs font-medium shadow-lg border border-slate-800 whitespace-nowrap"
    >
      <WifiOff className="w-3.5 h-3.5 text-amber-400 shrink-0" />
      <span>{message}</span>
    </div>
  );
}
