// components/landing/Navbar.tsx
export function Navbar() {
  return (
    <header className="sticky top-4 z-50 mx-auto w-fit px-4">
      <nav className="glass-strong flex items-center gap-1 rounded-full px-2 py-2 pr-2">
        <div className="px-3">
          <Logo />
        </div>
        <div className="hidden md:flex items-center gap-1 px-2 text-sm text-muted">
          {["Features", "Analyzer", "Pricing", "Docs"].map((label) => (
            <a
              key={label}
              href={`#${label.toLowerCase()}`}
              className="px-3 py-1.5 hover:text-white transition-colors rounded-lg hover:bg-white/[0.04]"
            >
              {label}
            </a>
          ))}
        </div>
        <button className="rounded-full px-4 py-1.5 text-sm text-white/80 hover:text-white hover:bg-white/5 transition-colors">
          Log In
        </button>
        <button className="rounded-full bg-gradient-to-r from-violet-500 to-cyan-400 text-white text-sm font-medium px-4 py-1.5 hover:opacity-90 transition-opacity shadow-[0_0_20px_rgba(139,92,246,0.35)]">
          Sign Up
        </button>
      </nav>
    </header>
  );
}

function Logo() {
  return (
    <div className="flex items-center gap-2">
      <div className="relative h-8 w-8">
        <div className="absolute inset-0 rounded-lg bg-gradient-to-br from-violet-500 to-cyan-400 opacity-90" />
        <div className="absolute inset-[3px] rounded-md bg-background flex items-center justify-center">
          <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
            <path
              d="M8 6L3 12L8 18M16 6L21 12L16 18M14 4L10 20"
              stroke="url(#nlg)" strokeWidth="2.2"
              strokeLinecap="round" strokeLinejoin="round"
            />
            <defs>
              <linearGradient id="nlg" x1="0" y1="0" x2="24" y2="24">
                <stop stopColor="#22d3ee" />
                <stop offset="1" stopColor="#8b5cf6" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </div>
      <span className="font-display font-semibold text-lg tracking-tight">CodeLens</span>
    </div>
  );
}
