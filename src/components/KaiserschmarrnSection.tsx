import { useState } from 'react';
import { Pencil } from 'lucide-react';
import {
  type KaiserschmarrnSizeId,
  type KaiserschmarrnToppingId,
  type RaisinChoice,
  type SiteSettings,
  calculateKaiserschmarrnPriceCents,
  formatEuro,
} from '../utils/bazaar';

interface KaiserschmarrnSectionProps {
  settings: SiteSettings;
  isAdmin: boolean;
  onEditSite: () => void;
}

export function KaiserschmarrnSection({
  settings,
  isAdmin,
  onEditSite,
}: KaiserschmarrnSectionProps) {
  const [sizeId, setSizeId] = useState<KaiserschmarrnSizeId>('gross');
  const [raisins, setRaisins] = useState<RaisinChoice>('ohne');
  const [toppingId, setToppingId] = useState<KaiserschmarrnToppingId>('apfelmus');

  const sizes: { id: KaiserschmarrnSizeId; label: string; subtitle: string; priceCents: number }[] = [
    {
      id: 'klein',
      label: 'Kleine Portion',
      subtitle: 'Ideal für die Pause zwischendurch',
      priceCents: settings.kaiserschmarrnSmallPriceCents,
    },
    {
      id: 'gross',
      label: 'Große Portion',
      subtitle: 'Großzügig direkt aus der Pfanne',
      priceCents: settings.kaiserschmarrnLargePriceCents,
    },
  ];

  const toppings: { id: KaiserschmarrnToppingId; label: string; extraCents: number }[] = [
    { id: 'puderzucker', label: 'Nur Puderzucker', extraCents: 0 },
    { id: 'apfelmus', label: 'Mit Apfelmus', extraCents: settings.kaiserschmarrnToppingPriceCents },
    {
      id: 'zwetschgen',
      label: 'Mit Zwetschgenröster',
      extraCents: settings.kaiserschmarrnToppingPriceCents,
    },
  ];

  const currentPriceCents = calculateKaiserschmarrnPriceCents(sizeId, toppingId, settings);

  return (
    <section
      id="kaiserschmarrn"
      className="py-14 sm:py-18 border-t border-[#E2E6EA] bg-[#F1F3F5]/65"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-5">
            <div className="flex items-center justify-between gap-4 mb-2">
              <p className="text-sm font-medium text-[#5E6C69]">
                01. Warm aus der Pfanne
              </p>
              {isAdmin && (
                <button
                  type="button"
                  onClick={onEditSite}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B4332] hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Preise &amp; Texte bearbeiten</span>
                </button>
              )}
            </div>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#131B1A] mb-4">
              {settings.kaiserschmarrnTitle}
            </h2>
            <p className="text-base leading-relaxed text-[#4A5654] mb-6">
              {settings.kaiserschmarrnDescription}
            </p>

            <div className="space-y-3 pt-4 border-t border-[#DDE2E6] text-sm text-[#4A5654]">
              <p>
                <span className="font-semibold text-[#131B1A]">Zutaten &amp; Hinweis:</span>{' '}
                {settings.kaiserschmarrnAllergenNote}
              </p>
              <p>
                <span className="font-semibold text-[#131B1A]">Frischegarantie:</span>{' '}
                {settings.kaiserschmarrnFreshNote}
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="bg-white border border-[#E2E6EA] rounded-xl p-6 sm:p-8">
              <div className="space-y-6">
                <div>
                  <span className="block text-sm font-semibold text-[#131B1A] mb-3">
                    Portionsgrößen am Stand
                  </span>
                  <div
                    className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                    role="group"
                    aria-label="Portionsgröße anzeigen"
                  >
                    {sizes.map((size) => {
                      const active = size.id === sizeId;
                      return (
                        <button
                          key={size.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setSizeId(size.id)}
                          className={`text-left p-4 rounded-lg border transition-colors duration-150 cursor-pointer ${
                            active
                              ? 'border-[#1B4332] bg-[#EBF2EE]/70 text-[#131B1A]'
                              : 'border-[#E2E6EA] bg-white text-[#131B1A] hover:border-[#B6C2BF]'
                          }`}
                        >
                          <div className="flex items-baseline justify-between gap-3">
                            <span className="text-sm font-semibold whitespace-nowrap">
                              {size.label}
                            </span>
                            <span className="text-sm font-semibold tabular-nums text-[#1B4332] whitespace-nowrap">
                              {formatEuro(size.priceCents)}
                            </span>
                          </div>
                          <p className="text-xs text-[#5E6C69] mt-1">{size.subtitle}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className="block text-sm font-semibold text-[#131B1A] mb-3">
                    Rosinen nach Wunsch
                  </span>
                  <div
                    className="inline-flex p-1 rounded-lg bg-[#F1F3F5] border border-[#E2E6EA]"
                    role="group"
                    aria-label="Rosinen wählen"
                  >
                    {(
                      [
                        { id: 'ohne', label: 'Ohne Rosinen' },
                        { id: 'mit', label: 'Mit Rosinen' },
                      ] as const
                    ).map((opt) => {
                      const active = raisins === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setRaisins(opt.id)}
                          className={`min-h-[40px] px-4 py-2 text-sm font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                            active
                              ? 'bg-white text-[#131B1A] shadow-xs'
                              : 'text-[#4A5654] hover:text-[#131B1A]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className="block text-sm font-semibold text-[#131B1A] mb-3">
                    Beilagen
                  </span>
                  <div
                    className="grid grid-cols-1 sm:grid-cols-3 gap-3"
                    role="group"
                    aria-label="Beilage anzeigen"
                  >
                    {toppings.map((topping) => {
                      const active = topping.id === toppingId;
                      return (
                        <button
                          key={topping.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setToppingId(topping.id)}
                          className={`min-h-[44px] px-4 py-3 rounded-lg border text-left transition-colors duration-150 cursor-pointer ${
                            active
                              ? 'border-[#1B4332] bg-[#EBF2EE]/70 text-[#131B1A]'
                              : 'border-[#E2E6EA] bg-white text-[#131B1A] hover:border-[#B6C2BF]'
                          }`}
                        >
                          <span className="block text-sm font-semibold">
                            {topping.label}
                          </span>
                          <span className="block text-xs text-[#5E6C69] tabular-nums mt-0.5">
                            {topping.extraCents === 0
                              ? 'Inklusive'
                              : `+ ${formatEuro(topping.extraCents)}`}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-5 border-t border-[#E2E6EA] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium text-[#5E6C69]">
                      Standpreis für deine Kombination
                    </p>
                    <p
                      className="text-2xl font-semibold text-[#131B1A] tabular-nums"
                      data-testid="kaiserschmarrn-price"
                    >
                      {formatEuro(currentPriceCents)}
                    </p>
                  </div>

                  <p className="text-sm text-[#4A5654]">
                    Direktverkauf am Stand · {settings.teamName}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
