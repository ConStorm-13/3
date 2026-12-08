import { useState } from 'react';
import { Minus, Pencil, Plus, Trash2 } from 'lucide-react';
import {
  type PrintCategory,
  type PrintProduct,
  type SiteSettings,
  filterPrintProducts,
  formatEuro,
  formatStockLabel,
  getCategoryLabel,
} from '../utils/bazaar';
import { ResilientImage } from './ResilientImage';

interface PrintsSectionProps {
  settings: SiteSettings;
  products: PrintProduct[];
  loading: boolean;
  usingStarterPreview: boolean;
  isAdmin: boolean;
  onCreateNew: () => void;
  onEditProduct: (product: PrintProduct) => void;
  onAdjustStock: (product: PrintProduct, delta: number) => Promise<void>;
  onDeleteProduct: (product: PrintProduct) => Promise<void>;
  onOpenAdminLogin: () => void;
}

const FILTER_OPTIONS: { id: PrintCategory; label: string }[] = [
  { id: 'alle', label: 'Alle Stücke' },
  { id: 'deko', label: 'Weihnachtsdeko' },
  { id: 'alltag', label: 'Alltag & Geschenk' },
];

export function PrintsSection({
  settings,
  products,
  loading,
  usingStarterPreview,
  isAdmin,
  onCreateNew,
  onEditProduct,
  onAdjustStock,
  onDeleteProduct,
  onOpenAdminLogin,
}: PrintsSectionProps) {
  const [category, setCategory] = useState<PrintCategory>('alle');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [adjustingStockId, setAdjustingStockId] = useState<string | null>(null);

  const visibleProducts = filterPrintProducts(products, category);

  async function handleConfirmDelete(product: PrintProduct) {
    setDeletingId(product.id);
    try {
      await onDeleteProduct(product);
      setConfirmDeleteId(null);
    } finally {
      setDeletingId(null);
    }
  }

  async function handleStockDelta(product: PrintProduct, delta: number) {
    setAdjustingStockId(product.id);
    try {
      await onAdjustStock(product, delta);
    } finally {
      setAdjustingStockId(null);
    }
  }

  return (
    <section id="druck" className="py-14 sm:py-20 border-t border-[#E2E6EA] bg-[#F8F9FA]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#5E6C69] mb-2">
              02. Kleinserie aus PLA-Filament
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#131B1A] mb-3">
              {settings.printsTitle}
            </h2>
            <p className="text-base leading-relaxed text-[#4A5654]">
              {settings.printsDescription}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start md:self-auto">
            <div
              className="inline-flex p-1 rounded-lg bg-[#ECEFF1] border border-[#E2E6EA]"
              role="group"
              aria-label="3D-Druck Kategorie filtern"
            >
              {FILTER_OPTIONS.map((option) => {
                const active = option.id === category;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCategory(option.id)}
                    className={`min-h-[40px] px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white text-[#131B1A] shadow-xs'
                        : 'text-[#4A5654] hover:text-[#131B1A]'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>

            {isAdmin && (
              <button
                type="button"
                onClick={onCreateNew}
                className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-lg bg-[#1B4332] text-white text-sm font-semibold hover:bg-[#143326] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Neues Stück einstellen</span>
              </button>
            )}
          </div>
        </div>

        {usingStarterPreview && (
          <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5 px-4 rounded-lg bg-[#F1F3F5] border border-[#E2E6EA] text-sm text-[#4A5654]">
            <p>
              <span className="font-semibold text-[#131B1A]">Beispiel-Auswahl:</span>{' '}
              Sobald im Admin-Bereich eigene 3D-Drucke angelegt oder übernommen
              werden, lassen sich Bestand, Preis und alle Angaben live bearbeiten.
            </p>
            <button
              type="button"
              onClick={isAdmin ? onCreateNew : onOpenAdminLogin}
              className="text-sm font-semibold text-[#1B4332] hover:underline underline-offset-4 whitespace-nowrap self-start sm:self-auto cursor-pointer"
            >
              {isAdmin ? 'Eigenes Stück hinzufügen' : 'Als Admin anmelden'}
            </button>
          </div>
        )}

        {loading ? (
          <div
            className="grid grid-cols-1 md:grid-cols-2 gap-8"
            aria-label="3D-Druck-Stücke werden geladen"
          >
            {[0, 1].map((idx) => (
              <div
                key={idx}
                className="bg-white border border-[#E2E6EA] rounded-xl overflow-hidden animate-pulse"
              >
                <div className="aspect-[4/3] bg-[#ECEFF1]" />
                <div className="p-6 space-y-3">
                  <div className="h-3 w-32 bg-[#ECEFF1] rounded" />
                  <div className="h-6 w-56 bg-[#ECEFF1] rounded" />
                  <div className="h-4 w-full bg-[#ECEFF1] rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : visibleProducts.length === 0 ? (
          <div className="bg-white border border-[#E2E6EA] rounded-xl p-10 text-center space-y-3">
            <p className="text-base font-semibold text-[#131B1A]">
              Keine 3D-Druck-Stücke in dieser Kategorie
            </p>
            <p className="text-sm text-[#4A5654]">
              Wähle „Alle Stücke“ aus oder füge im Admin-Bereich neue Artikel hinzu.
            </p>
            {category !== 'alle' && (
              <button
                type="button"
                onClick={() => setCategory('alle')}
                className="inline-flex items-center min-h-[40px] px-4 py-2 rounded-lg border border-[#D3DBD8] text-sm font-semibold text-[#131B1A] hover:bg-[#F1F3F5] cursor-pointer"
              >
                Alle Stücke anzeigen
              </button>
            )}
          </div>
        ) : (
          <div
            className="grid grid-cols-1 md:grid-cols-2 gap-8"
            data-testid="prints-grid"
          >
            {visibleProducts.map((product) => {
              const isConfirming = confirmDeleteId === product.id;
              const isDeleting = deletingId === product.id;
              const isAdjusting = adjustingStockId === product.id;
              const isSoldOut = product.stockCount <= 0;

              return (
                <article
                  key={product.id}
                  className="bg-white border border-[#E2E6EA] rounded-xl overflow-hidden flex flex-col transition-transform duration-150 hover:-translate-y-0.5"
                >
                  <div className="aspect-[4/3] w-full bg-[#ECEFF1] overflow-hidden border-b border-[#E2E6EA]">
                    <ResilientImage
                      src={product.imageUrl}
                      alt={`${product.name} — 3D-Druck von ${product.makerName}`}
                      fallbackLabel={product.name}
                      className={`w-full h-full object-cover ${isSoldOut ? 'opacity-65 grayscale-[30%]' : ''}`}
                    />
                  </div>

                  <div className="p-6 flex flex-col flex-1 justify-between gap-5">
                    <div>
                      <p className="text-xs font-medium text-[#5E6C69] mb-1.5">
                        <span>{getCategoryLabel(product.category)}</span>
                        <span aria-hidden="true" className="mx-1.5 text-[#9AA6A3]">
                          ·
                        </span>
                        <span className="tabular-nums">{product.printTimeLabel}</span>
                        <span aria-hidden="true" className="mx-1.5 text-[#9AA6A3]">
                          ·
                        </span>
                        <span>{product.makerName}</span>
                      </p>

                      <div className="flex items-baseline justify-between gap-4 mb-2">
                        <h3 className="text-xl font-semibold text-[#131B1A]">
                          {product.name}
                        </h3>
                        <span className="text-lg font-semibold text-[#131B1A] tabular-nums whitespace-nowrap shrink-0">
                          {formatEuro(product.priceCents)}
                        </span>
                      </div>

                      <p className="text-sm leading-relaxed text-[#4A5654]">
                        {product.description}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-[#EDF0F2] space-y-3.5">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-xs">
                        <p className="text-[#5E6C69]">
                          <span className="font-semibold text-[#131B1A]">Farben: </span>
                          <span>{product.colors.join(' · ')}</span>
                        </p>

                        <p
                          className={`font-semibold tabular-nums whitespace-nowrap ${
                            isSoldOut ? 'text-[#8C1D18]' : 'text-[#1B4332]'
                          }`}
                          data-testid={`stock-${product.id}`}
                        >
                          {formatStockLabel(product.stockCount)}
                        </p>
                      </div>

                      {isAdmin && !product.isStarterPreview && (
                        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#F1F3F5]">
                          {isConfirming ? (
                            <div className="flex items-center gap-2 w-full justify-between">
                              <span className="text-xs font-medium text-[#8C1D18]">
                                Wirklich löschen?
                              </span>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  disabled={isDeleting}
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="min-h-[36px] px-3 py-1.5 rounded-md border border-[#D3DBD8] text-xs font-medium text-[#131B1A] hover:bg-[#F1F3F5] cursor-pointer"
                                >
                                  Abbrechen
                                </button>
                                <button
                                  type="button"
                                  disabled={isDeleting}
                                  onClick={() => void handleConfirmDelete(product)}
                                  className="min-h-[36px] px-3 py-1.5 rounded-md bg-[#8C1D18] text-white text-xs font-semibold hover:bg-[#701612] disabled:opacity-60 cursor-pointer"
                                >
                                  {isDeleting ? 'Löscht…' : 'Löschen'}
                                </button>
                              </div>
                            </div>
                          ) : (
                            <>
                              <div className="inline-flex items-center gap-1.5">
                                <span className="text-xs text-[#5E6C69] mr-1">Bestand:</span>
                                <div className="inline-flex items-center border border-[#D3DBD8] rounded-md">
                                  <button
                                    type="button"
                                    disabled={isAdjusting || product.stockCount <= 0}
                                    onClick={() => void handleStockDelta(product, -1)}
                                    aria-label={`Bestand verringern: ${product.name}`}
                                    className="w-8 h-8 inline-flex items-center justify-center text-[#131B1A] hover:bg-[#F1F3F5] disabled:opacity-40 rounded-l-md cursor-pointer"
                                  >
                                    <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                                  </button>
                                  <span className="w-8 text-center text-xs font-semibold tabular-nums">
                                    {product.stockCount}
                                  </span>
                                  <button
                                    type="button"
                                    disabled={isAdjusting || product.stockCount >= 999}
                                    onClick={() => void handleStockDelta(product, 1)}
                                    aria-label={`Bestand erhöhen: ${product.name}`}
                                    className="w-8 h-8 inline-flex items-center justify-center text-[#131B1A] hover:bg-[#F1F3F5] disabled:opacity-40 rounded-r-md cursor-pointer"
                                  >
                                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                                  </button>
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => onEditProduct(product)}
                                  aria-label={`Bearbeiten: ${product.name}`}
                                  className="inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1.5 rounded-md border border-[#D3DBD8] text-xs font-semibold text-[#131B1A] hover:bg-[#F1F3F5] transition-colors cursor-pointer"
                                >
                                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>Bearbeiten</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(product.id)}
                                  aria-label={`Löschen: ${product.name}`}
                                  className="inline-flex items-center gap-1 min-h-[34px] px-2.5 py-1.5 rounded-md text-xs font-medium text-[#5E6C69] hover:text-[#8C1D18] hover:bg-[#FDF2F2] transition-colors cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
