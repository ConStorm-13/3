import { ArrowRight, Pencil } from 'lucide-react';
import { HERO_IMAGE, type SiteSettings } from '../utils/bazaar';
import { ResilientImage } from './ResilientImage';

interface HeroSectionProps {
  settings: SiteSettings;
  isAdmin: boolean;
  onEditSite: () => void;
}

export function HeroSection({ settings, isAdmin, onEditSite }: HeroSectionProps) {
  return (
    <section id="oben" className="pt-8 pb-12 sm:pt-12 sm:pb-16 lg:pt-14 lg:pb-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-1">
            <div>
              <div className="flex items-center justify-between gap-4 mb-4">
                <p className="text-sm text-[#4A5654] font-medium">
                  {settings.heroKicker}
                </p>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={onEditSite}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B4332] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Texte bearbeiten</span>
                  </button>
                )}
              </div>

              <h1 className="text-[clamp(2.25rem,3.6vw,3.35rem)] font-semibold leading-[1.08] tracking-tight text-[#131B1A] mb-5">
                {settings.heroTitle}
              </h1>

              <p className="text-base leading-relaxed text-[#4A5654] max-w-[48ch] mb-8">
                {settings.heroSubtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-2">
              <a
                href="#kaiserschmarrn"
                className="inline-flex items-center gap-2 min-h-[44px] px-6 py-3 rounded-lg bg-[#1B4332] text-white text-sm font-semibold hover:bg-[#143326] transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                <span>Zum Kaiserschmarrn</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>

              <a
                href="#druck"
                className="inline-flex items-center min-h-[44px] text-sm font-semibold text-[#131B1A] hover:text-[#1B4332] hover:underline underline-offset-4 transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                3D-Druck ansehen
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="w-full aspect-[16/10] lg:aspect-auto lg:h-full min-h-[280px] rounded-xl overflow-hidden border border-[#E2E6EA] bg-[#ECEFF1]">
              <ResilientImage
                src={HERO_IMAGE.src}
                alt={HERO_IMAGE.alt}
                fallbackLabel="Frischer Kaiserschmarrn am Stand der Klasse 9c"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        <div className="mt-10 sm:mt-12 pt-6 border-t border-[#E2E6EA] grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p className="text-xs font-medium text-[#5E6C69] mb-1">Datum</p>
            <p className="text-base font-semibold text-[#131B1A] tabular-nums">
              {settings.eventDate}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#5E6C69] mb-1">Schule &amp; Ort</p>
            <p className="text-base font-semibold text-[#131B1A]">
              {settings.eventLocation}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#5E6C69] mb-1">Stand-Team</p>
            <p className="text-base font-semibold text-[#131B1A]">
              {settings.teamName}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#5E6C69] mb-1">3D-Druck-Werkstatt</p>
            <p className="text-base font-semibold text-[#131B1A]">
              {settings.makersLabel}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
