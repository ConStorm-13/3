import { ShieldCheck, User } from 'lucide-react';

interface HeaderProps {
  isAdmin: boolean;
  isSignedIn: boolean;
  onOpenAdmin: () => void;
}

export function Header({ isAdmin, isSignedIn, onOpenAdmin }: HeaderProps) {
  const buttonLabel = isAdmin
    ? 'Admin-Bereich'
    : isSignedIn
      ? 'Account'
      : 'Admin-Login';

  return (
    <header className="sticky top-0 z-30 h-16 bg-[#F8F9FA]/95 backdrop-blur-sm border-b border-[#E2E6EA]">
      <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
        <a
          href="#oben"
          className="font-display text-xl font-semibold tracking-tight text-[#131B1A] whitespace-nowrap shrink-0"
        >
          SGG 9c
        </a>

        <nav
          aria-label="Hauptnavigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4A5654]"
        >
          <a
            href="#kaiserschmarrn"
            className="hover:text-[#131B1A] hover:underline underline-offset-4 transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            Kaiserschmarrn
          </a>
          <a
            href="#druck"
            className="hover:text-[#131B1A] hover:underline underline-offset-4 transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            3D-Druck
          </a>
          <a
            href="#infos"
            className="hover:text-[#131B1A] hover:underline underline-offset-4 transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            Ablauf &amp; Ort
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenAdmin}
            className={`inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
              isAdmin
                ? 'bg-[#1B4332] text-white hover:bg-[#143326]'
                : 'border border-[#D3DBD8] bg-white text-[#131B1A] hover:bg-[#F1F3F5]'
            }`}
          >
            {isAdmin ? (
              <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <User className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <span>{buttonLabel}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
