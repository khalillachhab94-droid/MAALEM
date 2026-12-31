import { UserAccount } from "../types/m3alem";

interface M3alemHeaderProps {
  currentUser: UserAccount | null;
  onOpenAuth: (mode: "signup" | "signin") => void;
  onOpenAccount: () => void;
  onFilterFavorites: () => void;
}

export function M3alemHeader({
  currentUser,
  onOpenAuth,
  onOpenAccount,
  onFilterFavorites,
}: M3alemHeaderProps) {
  const firstName = currentUser?.fullName.trim().split(/\s+/)[0] || "Mon espace";

  return (
    <header className="sticky top-0 z-40 bg-[#F7F8F9]/92 backdrop-blur-md border-b border-zinc-200/85">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        <a
          href="#top"
          className="font-display text-lg font-bold tracking-tight text-slate-950 whitespace-nowrap shrink-0"
        >
          M3alem
        </a>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
          <a
            href="#annuaire"
            className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0"
          >
            Annuaire
          </a>
          <a
            href="#metiers"
            className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0"
          >
            Métiers
          </a>
          <button
            type="button"
            onClick={onFilterFavorites}
            className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Favoris
          </button>
          <button
            type="button"
            onClick={currentUser ? onOpenAccount : () => onOpenAuth("signin")}
            className="hover:text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {currentUser ? "Mon espace" : "Connexion"}
          </button>
        </nav>

        <div className="flex items-center shrink-0">
          {currentUser ? (
            <button
              type="button"
              onClick={onOpenAccount}
              className="px-4 py-2 text-xs sm:text-sm font-medium text-white bg-slate-950 hover:bg-[#1D4ED8] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {firstName} · {currentUser.role === "maalem" ? "Maalem" : "Client"}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onOpenAuth("signup")}
              className="px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#1D4ED8] hover:bg-slate-950 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              S'inscrire
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
