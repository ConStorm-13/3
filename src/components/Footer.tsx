import type { SiteSettings } from '../utils/bazaar';

interface FooterProps {
  settings: SiteSettings;
  onOpenAdmin: () => void;
}

export function Footer({ settings, onOpenAdmin }: FooterProps) {
  return (
    <footer className="border-t border-[#E2E6EA] bg-[#F8F9FA] py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <p className="font-display text-lg font-semibold text-[#131B1A]">
            Weihnachtsbasar · {settings.teamName}
          </p>
          <p className="text-sm text-[#5E6C69] mt-1">
            {settings.eventLocation} · {settings.eventDate} · Kaiserschmarrn &amp; 3D-Druck von{' '}
            {settings.makersLabel}
          </p>
        </div>

        <nav
          aria-label="Fußzeilen-Navigation"
          className="flex flex-wrap items-center gap-6 text-sm text-[#4A5654] shrink-0"
        >
          <a href="#oben" className="hover:text-[#131B1A] transition-colors whitespace-nowrap">
            Nach oben
          </a>
          <a href="#kaiserschmarrn" className="hover:text-[#131B1A] transition-colors whitespace-nowrap">
            Kaiserschmarrn
          </a>
          <a href="#druck" className="hover:text-[#131B1A] transition-colors whitespace-nowrap">
            3D-Druck
          </a>
          <a href="#infos" className="hover:text-[#131B1A] transition-colors whitespace-nowrap">
            Ablauf &amp; Ort
          </a>
          <button
            type="button"
            onClick={onOpenAdmin}
            className="hover:text-[#131B1A] transition-colors whitespace-nowrap cursor-pointer"
          >
            Admin
          </button>
        </nav>
      </div>
    </footer>
  );
}
