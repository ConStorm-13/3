import { Pencil } from 'lucide-react';
import type { SiteSettings } from '../utils/bazaar';

interface InfoSectionProps {
  settings: SiteSettings;
  isAdmin: boolean;
  onEditSite: () => void;
}

export function InfoSection({ settings, isAdmin, onEditSite }: InfoSectionProps) {
  return (
    <section
      id="infos"
      className="py-14 sm:py-20 border-t border-[#E2E6EA] bg-[#F1F3F5]/65"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-5">
            <div className="flex items-center justify-between gap-4 mb-2">
              <p className="text-sm font-medium text-[#5E6C69]">
                03. Ablauf &amp; Ort
              </p>
              {isAdmin && (
                <button
                  type="button"
                  onClick={onEditSite}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B4332] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Infos bearbeiten</span>
                </button>
              )}
            </div>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#131B1A] mb-3">
              {settings.infoTitle}
            </h2>
            <p className="text-base leading-relaxed text-[#4A5654]">
              {settings.infoDescription}
            </p>
          </div>

          <div className="lg:col-span-7">
            <div className="bg-white border border-[#E2E6EA] rounded-xl px-6 sm:px-8 py-2">
              <dl className="divide-y divide-[#EDF0F2] text-sm">
                <div className="py-4 flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4">
                  <dt className="font-medium text-[#5E6C69]">Datum</dt>
                  <dd className="font-semibold text-[#131B1A] sm:text-right">
                    {settings.eventDateLong}
                  </dd>
                </div>
                <div className="py-4 flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4">
                  <dt className="font-medium text-[#5E6C69]">Standort</dt>
                  <dd className="font-semibold text-[#131B1A] sm:text-right">
                    {settings.eventLocationFull}
                  </dd>
                </div>
                <div className="py-4 flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4">
                  <dt className="font-medium text-[#5E6C69]">Verkaufszeiten</dt>
                  <dd className="font-semibold text-[#131B1A] sm:text-right tabular-nums">
                    {settings.openingHours}
                  </dd>
                </div>
                <div className="py-4 flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4">
                  <dt className="font-medium text-[#5E6C69]">Angebot</dt>
                  <dd className="font-semibold text-[#131B1A] sm:text-right">
                    Frischer Kaiserschmarrn &amp; 3D-Druck von {settings.makersLabel}
                  </dd>
                </div>
                <div className="py-4 flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4">
                  <dt className="font-medium text-[#5E6C69]">Bezahlung &amp; Erlös</dt>
                  <dd className="font-semibold text-[#131B1A] sm:text-right">
                    {settings.paymentNote}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
