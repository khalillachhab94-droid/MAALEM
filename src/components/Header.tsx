interface HeaderProps {
  onOpenGenerator: () => void;
}

export function Header({ onOpenGenerator }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 bg-[#FAFAFA]/92 backdrop-blur-md border-b border-zinc-200/80">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        <a
          href="#top"
          className="font-display text-lg font-bold tracking-tight text-zinc-950 whitespace-nowrap shrink-0"
        >
          KhatMark
        </a>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-600">
          <a
            href="#showcase"
            className="hover:text-zinc-950 transition-colors whitespace-nowrap shrink-0"
          >
            Showcase
          </a>
          <a
            href="#mockups"
            className="hover:text-zinc-950 transition-colors whitespace-nowrap shrink-0"
          >
            Mockups
          </a>
          <a
            href="#maker"
            className="hover:text-zinc-950 transition-colors whitespace-nowrap shrink-0"
          >
            Vector Maker
          </a>
          <a
            href="#guide"
            className="hover:text-zinc-950 transition-colors whitespace-nowrap shrink-0"
          >
            Redbubble Guide
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenGenerator}
            className="px-4 py-2 text-xs sm:text-sm font-medium text-white bg-zinc-950 hover:bg-[#DC2626] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Generate Concept
          </button>
        </div>
      </div>
    </header>
  );
}
