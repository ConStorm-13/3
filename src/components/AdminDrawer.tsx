import { useEffect, useState, type FormEvent } from 'react';
import type { User as FirebaseUser } from 'firebase/auth';
import {
  LogIn,
  LogOut,
  PackagePlus,
  RotateCcw,
  ShieldCheck,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { PRIMARY_ADMIN_EMAIL } from '../lib/firebase';
import {
  PRESET_PRINT_IMAGES,
  type AdminRecord,
  type PrintFormInput,
  type PrintItemCategory,
  type PrintProduct,
  type SiteSettings,
  type SiteSettingsFormInput,
  type ValidatedPrintPayload,
  formatCentsForInput,
  siteSettingsToFormInput,
  validateAdminForm,
  validatePrintForm,
  validateSiteSettingsForm,
} from '../utils/bazaar';

export type AdminTab = 'prints' | 'site' | 'admins';

interface AdminDrawerProps {
  open: boolean;
  initialTab: AdminTab;
  authReady: boolean;
  user: FirebaseUser | null;
  isAdmin: boolean;
  adminCheckLoading: boolean;
  siteSettings: SiteSettings;
  editingProduct: PrintProduct | null;
  hasCustomPrints: boolean;
  admins: AdminRecord[];
  adminsLoading: boolean;
  onClose: () => void;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onSavePrint: (payload: ValidatedPrintPayload, editingId?: string) => Promise<void>;
  onImportStarters: () => Promise<void>;
  onSaveSiteSettings: (payload: SiteSettings & { isPublic: true }) => Promise<void>;
  onResetSiteSettings: () => Promise<void>;
  onAddAdmin: (id: string, email: string, displayName: string) => Promise<void>;
  onRemoveAdmin: (adminId: string) => Promise<void>;
  onCancelEdit: () => void;
}

const EMPTY_PRINT_FORM: PrintFormInput = {
  name: '',
  category: 'deko',
  description: '',
  priceEuroText: '4,00',
  stockCountText: '10',
  colorsText: 'Tannengrün, Schneeweiß, Gold-Seide',
  printTimeLabel: '1,5 Std. Druckzeit',
  makerName: 'Bastian & Constantin',
  imageUrl: PRESET_PRINT_IMAGES[0].url,
};

export function AdminDrawer({
  open,
  initialTab,
  authReady,
  user,
  isAdmin,
  adminCheckLoading,
  siteSettings,
  editingProduct,
  hasCustomPrints,
  admins,
  adminsLoading,
  onClose,
  onSignIn,
  onSignOut,
  onSavePrint,
  onImportStarters,
  onSaveSiteSettings,
  onResetSiteSettings,
  onAddAdmin,
  onRemoveAdmin,
  onCancelEdit,
}: AdminDrawerProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>(initialTab);
  const [form, setForm] = useState<PrintFormInput>(EMPTY_PRINT_FORM);
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof PrintFormInput, string>>>({});
  const [savingPrint, setSavingPrint] = useState(false);
  const [printSuccessMsg, setPrintSuccessMsg] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);

  const [siteForm, setSiteForm] = useState<SiteSettingsFormInput>(() =>
    siteSettingsToFormInput(siteSettings)
  );
  const [siteErrors, setSiteErrors] = useState<
    Partial<Record<keyof SiteSettingsFormInput, string>>
  >({});
  const [savingSite, setSavingSite] = useState(false);
  const [resettingSite, setResettingSite] = useState(false);
  const [siteSuccessMsg, setSiteSuccessMsg] = useState<string | null>(null);

  const [adminEmail, setAdminEmail] = useState('');
  const [adminDisplayName, setAdminDisplayName] = useState('');
  const [adminFormErrors, setAdminFormErrors] = useState<{
    email?: string;
    displayName?: string;
  }>({});
  const [savingAdmin, setSavingAdmin] = useState(false);
  const [removingAdminId, setRemovingAdminId] = useState<string | null>(null);
  const [adminSuccessMsg, setAdminSuccessMsg] = useState<string | null>(null);

  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  useEffect(() => {
    if (open) {
      setActiveTab(editingProduct ? 'prints' : initialTab);
      setSiteForm(siteSettingsToFormInput(siteSettings));
      setSiteErrors({});
      setSiteSuccessMsg(null);
    }
  }, [open, initialTab, editingProduct, siteSettings]);

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (editingProduct) {
      setActiveTab('prints');
      setForm({
        name: editingProduct.name,
        category: editingProduct.category,
        description: editingProduct.description,
        priceEuroText: formatCentsForInput(editingProduct.priceCents),
        stockCountText: String(editingProduct.stockCount),
        colorsText: editingProduct.colors.join(', '),
        printTimeLabel: editingProduct.printTimeLabel,
        makerName: editingProduct.makerName,
        imageUrl: editingProduct.imageUrl,
      });
      setFormErrors({});
      setPrintSuccessMsg(null);
    } else {
      setForm(EMPTY_PRINT_FORM);
      setFormErrors({});
    }
  }, [editingProduct]);

  if (!open) return null;

  async function handleGoogleSignIn() {
    setAuthError(null);
    setSigningIn(true);
    try {
      await onSignIn();
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('popup-closed-by-user')) {
        setAuthError('Anmeldefenster wurde geschlossen.');
      } else {
        setAuthError('Anmeldung fehlgeschlagen. Bitte versuche es erneut.');
      }
    } finally {
      setSigningIn(false);
    }
  }

  async function handleSubmitPrint(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPrintSuccessMsg(null);
    const result = validatePrintForm(form);
    if (!result.valid || !result.payload) {
      setFormErrors(result.errors);
      return;
    }
    setFormErrors({});
    setSavingPrint(true);
    try {
      await onSavePrint(result.payload, editingProduct?.id);
      setPrintSuccessMsg(
        editingProduct
          ? `„${result.payload.name}“ wurde aktualisiert.`
          : `„${result.payload.name}“ ist jetzt live sichtbar.`
      );
      if (editingProduct) {
        onCancelEdit();
      } else {
        setForm({ ...EMPTY_PRINT_FORM, imageUrl: form.imageUrl });
      }
    } catch {
      setFormErrors({
        name: 'Speichern fehlgeschlagen. Prüfe bitte deine Admin-Rechte.',
      });
    } finally {
      setSavingPrint(false);
    }
  }

  async function handleImportClick() {
    setImporting(true);
    setPrintSuccessMsg(null);
    try {
      await onImportStarters();
      setPrintSuccessMsg('4 Beispiel-Stücke wurden übernommen — Bestand & Preise sind jetzt bearbeitbar.');
    } finally {
      setImporting(false);
    }
  }

  async function handleSubmitSite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSiteSuccessMsg(null);
    const result = validateSiteSettingsForm(siteForm);
    if (!result.valid || !result.payload) {
      setSiteErrors(result.errors);
      return;
    }
    setSiteErrors({});
    setSavingSite(true);
    try {
      await onSaveSiteSettings(result.payload);
      setSiteSuccessMsg('Alle Website-Texte und Preise wurden live gespeichert.');
    } catch {
      setSiteErrors({
        heroTitle: 'Speichern fehlgeschlagen. Prüfe bitte deine Admin-Rechte.',
      });
    } finally {
      setSavingSite(false);
    }
  }

  async function handleResetSite() {
    setResettingSite(true);
    setSiteSuccessMsg(null);
    try {
      await onResetSiteSettings();
      setSiteSuccessMsg('Standard-Texte und Standard-Preise wurden wiederhergestellt.');
    } finally {
      setResettingSite(false);
    }
  }

  async function handleSubmitAdmin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAdminSuccessMsg(null);
    const result = validateAdminForm(adminEmail, adminDisplayName);
    if (!result.valid || !result.normalized) {
      setAdminFormErrors(result.errors);
      return;
    }
    if (result.normalized.email === PRIMARY_ADMIN_EMAIL) {
      setAdminFormErrors({
        email: 'Diese Haupt-Admin-E-Mail ist bereits fest freigeschaltet.',
      });
      return;
    }
    setAdminFormErrors({});
    setSavingAdmin(true);
    try {
      await onAddAdmin(
        result.normalized.id,
        result.normalized.email,
        result.normalized.displayName
      );
      setAdminSuccessMsg(
        `${result.normalized.displayName} (${result.normalized.email}) hat jetzt Admin-Rechte.`
      );
      setAdminEmail('');
      setAdminDisplayName('');
    } catch {
      setAdminFormErrors({
        email: 'Admin konnte nicht gespeichert werden.',
      });
    } finally {
      setSavingAdmin(false);
    }
  }

  async function handleDeleteAdmin(adminId: string) {
    setRemovingAdminId(adminId);
    try {
      await onRemoveAdmin(adminId);
    } finally {
      setRemovingAdminId(null);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-[#131B1A]/40 transition-opacity"
        aria-hidden="true"
        onClick={onClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-drawer-title"
        className="relative z-10 w-full max-w-xl bg-white h-full border-l border-[#E2E6EA] flex flex-col"
      >
        <div className="px-6 py-4 border-b border-[#E2E6EA] flex items-center justify-between gap-4">
          <div>
            <h2
              id="admin-drawer-title"
              className="text-xl font-semibold text-[#131B1A]"
            >
              Admin-Bereich
            </h2>
            <p className="text-xs text-[#5E6C69] mt-0.5">
              3D-Drucke, Bestand, Preise &amp; Website-Texte verwalten
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Admin-Bereich schließen"
            className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-[#4A5654] hover:bg-[#F1F3F5] hover:text-[#131B1A] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          {!authReady || adminCheckLoading ? (
            <p className="text-sm text-[#5E6C69] py-8 text-center">
              Anmeldestatus wird geprüft…
            </p>
          ) : !user ? (
            <div className="space-y-5 py-4" data-testid="admin-login-panel">
              <div className="space-y-2">
                <h3 className="text-lg font-semibold text-[#131B1A]">
                  Mit Admin-Account anmelden
                </h3>
                <p className="text-sm leading-relaxed text-[#4A5654]">
                  Melde dich mit deinem Google-Konto an, um 3D-Druck-Stücke,
                  verbleibende Stückzahlen, Kaiserschmarrn-Preise, alle Texte
                  und weitere Admin-Accounts direkt live zu bearbeiten.
                </p>
              </div>

              {authError && (
                <div
                  role="alert"
                  className="rounded-lg bg-[#FDF2F2] border border-[#F2C6C6] px-4 py-3 text-sm text-[#8C1D18]"
                >
                  {authError}
                </div>
              )}

              <button
                type="button"
                disabled={signingIn}
                onClick={() => void handleGoogleSignIn()}
                className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-3 rounded-lg bg-[#1B4332] text-white text-sm font-semibold hover:bg-[#143326] disabled:opacity-60 transition-colors cursor-pointer"
              >
                <LogIn className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {signingIn ? 'Anmeldung läuft…' : 'Mit Google anmelden'}
                </span>
              </button>

              <p className="text-xs text-[#5E6C69]">
                Nur freigeschaltete Admin-Konten können Änderungen speichern.
                Besucher sehen alle aktuellen Bestände, Preise und Texte ohne
                Login.
              </p>
            </div>
          ) : !isAdmin ? (
            <div className="space-y-5 py-4" data-testid="admin-unauthorized-panel">
              <div className="rounded-lg bg-[#F8F9FA] border border-[#E2E6EA] p-4 space-y-1.5">
                <p className="text-xs font-medium text-[#5E6C69]">Angemeldet als</p>
                <p className="text-sm font-semibold text-[#131B1A]">{user.email}</p>
              </div>

              <div className="space-y-2">
                <h3 className="text-lg font-semibold text-[#131B1A]">
                  Noch kein Admin-Zugang
                </h3>
                <p className="text-sm leading-relaxed text-[#4A5654]">
                  Dieses Google-Konto ist noch nicht als Admin freigeschaltet.
                  Bitte einen bestehenden Admin (z. B. Constantin), deine
                  E-Mail-Adresse im Reiter „Admins“ hinzuzufügen.
                </p>
              </div>

              <button
                type="button"
                onClick={() => void onSignOut()}
                className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-lg border border-[#D3DBD8] text-sm font-semibold text-[#131B1A] hover:bg-[#F1F3F5] transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Abmelden</span>
              </button>
            </div>
          ) : (
            <div className="space-y-6" data-testid="admin-dashboard">
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#EDF0F2]">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#1B4332] inline-flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Admin aktiv</span>
                  </p>
                  <p className="text-sm font-semibold text-[#131B1A] truncate">
                    {user.email}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => void onSignOut()}
                  className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg border border-[#D3DBD8] text-xs font-semibold text-[#131B1A] hover:bg-[#F1F3F5] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Abmelden</span>
                </button>
              </div>

              <div
                className="grid grid-cols-3 p-1 rounded-lg bg-[#F1F3F5] border border-[#E2E6EA]"
                role="tablist"
                aria-label="Admin-Bereiche"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'prints'}
                  onClick={() => setActiveTab('prints')}
                  className={`min-h-[40px] px-2.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    activeTab === 'prints'
                      ? 'bg-white text-[#131B1A] shadow-xs'
                      : 'text-[#4A5654] hover:text-[#131B1A]'
                  }`}
                >
                  {editingProduct ? 'Stück bearbeiten' : '3D-Drucke'}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'site'}
                  onClick={() => setActiveTab('site')}
                  className={`min-h-[40px] px-2.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    activeTab === 'site'
                      ? 'bg-white text-[#131B1A] shadow-xs'
                      : 'text-[#4A5654] hover:text-[#131B1A]'
                  }`}
                >
                  Texte &amp; Preise
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'admins'}
                  onClick={() => setActiveTab('admins')}
                  className={`min-h-[40px] px-2.5 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    activeTab === 'admins'
                      ? 'bg-white text-[#131B1A] shadow-xs'
                      : 'text-[#4A5654] hover:text-[#131B1A]'
                  }`}
                >
                  Admins
                </button>
              </div>

              {activeTab === 'prints' && (
                <div className="space-y-5">
                  {!hasCustomPrints && !editingProduct && (
                    <div className="rounded-lg bg-[#F8F9FA] border border-[#E2E6EA] p-4 space-y-2.5 text-sm">
                      <p className="text-[#4A5654]">
                        Eure eigene Liste ist noch leer. Füge unten euer erstes
                        3D-Druck-Stück hinzu oder übernimm die 4 Beispiel-Artikel,
                        um Bestand und Preise direkt auf den Karten zu ändern.
                      </p>
                      <button
                        type="button"
                        disabled={importing}
                        onClick={() => void handleImportClick()}
                        className="inline-flex items-center gap-2 min-h-[38px] px-3.5 py-1.5 rounded-md border border-[#D3DBD8] bg-white text-xs font-semibold text-[#131B1A] hover:bg-[#F1F3F5] disabled:opacity-60 cursor-pointer"
                      >
                        <PackagePlus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>
                          {importing
                            ? 'Wird übernommen…'
                            : '4 Beispiel-Artikel übernehmen'}
                        </span>
                      </button>
                    </div>
                  )}

                  {printSuccessMsg && (
                    <div
                      role="status"
                      className="rounded-lg bg-[#EBF2EE] border border-[#CBE0D4] px-4 py-3 text-sm font-medium text-[#1B4332]"
                    >
                      {printSuccessMsg}
                    </div>
                  )}

                  <form onSubmit={handleSubmitPrint} noValidate className="space-y-4">
                    <div>
                      <label
                        htmlFor="print-name"
                        className="block text-sm font-semibold text-[#131B1A] mb-1.5"
                      >
                        Produktname *
                      </label>
                      <input
                        id="print-name"
                        type="text"
                        required
                        maxLength={80}
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="z. B. Mini-Weihnachtsbaum"
                        className="w-full min-h-[42px] px-3.5 py-2 rounded-lg border border-[#D3DBD8] text-sm text-[#131B1A] focus:border-[#1B4332] focus:outline-none"
                      />
                      {formErrors.name && (
                        <p role="alert" className="text-xs font-medium text-[#8C1D18] mt-1">
                          {formErrors.name}
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label
                          htmlFor="print-category"
                          className="block text-sm font-semibold text-[#131B1A] mb-1.5"
                        >
                          Kategorie
                        </label>
                        <select
                          id="print-category"
                          value={form.category}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              category: e.target.value as PrintItemCategory,
                            })
                          }
                          className="w-full min-h-[42px] px-2.5 py-2 rounded-lg border border-[#D3DBD8] bg-white text-sm text-[#131B1A] focus:border-[#1B4332] focus:outline-none"
                        >
                          <option value="deko">Deko</option>
                          <option value="alltag">Alltag</option>
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="print-price"
                          className="block text-sm font-semibold text-[#131B1A] mb-1.5"
                        >
                          Preis (€) *
                        </label>
                        <input
                          id="print-price"
                          type="text"
                          required
                          value={form.priceEuroText}
                          onChange={(e) =>
                            setForm({ ...form, priceEuroText: e.target.value })
                          }
                          placeholder="4,50"
                          className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-[#D3DBD8] text-sm text-[#131B1A] tabular-nums focus:border-[#1B4332] focus:outline-none"
                        />
                        {formErrors.priceEuroText && (
                          <p role="alert" className="text-xs font-medium text-[#8C1D18] mt-1">
                            {formErrors.priceEuroText}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="print-stock"
                          className="block text-sm font-semibold text-[#131B1A] mb-1.5"
                        >
                          Verfügbar *
                        </label>
                        <input
                          id="print-stock"
                          type="number"
                          min={0}
                          max={999}
                          required
                          value={form.stockCountText}
                          onChange={(e) =>
                            setForm({ ...form, stockCountText: e.target.value })
                          }
                          placeholder="10"
                          className="w-full min-h-[42px] px-3 py-2 rounded-lg border border-[#D3DBD8] text-sm text-[#131B1A] tabular-nums focus:border-[#1B4332] focus:outline-none"
                        />
                        {formErrors.stockCountText && (
                          <p role="alert" className="text-xs font-medium text-[#8C1D18] mt-1">
                            {formErrors.stockCountText}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="print-time"
                          className="block text-sm font-semibold text-[#131B1A] mb-1.5"
                        >
                          Druckzeit *
                        </label>
                        <input
                          id="print-time"
                          type="text"
                          required
                          maxLength={40}
                          value={form.printTimeLabel}
                          onChange={(e) =>
                            setForm({ ...form, printTimeLabel: e.target.value })
                          }
                          placeholder="z. B. 1,5 Std. Druckzeit"
                          className="w-full min-h-[42px] px-3.5 py-2 rounded-lg border border-[#D3DBD8] text-sm text-[#131B1A] focus:border-[#1B4332] focus:outline-none"
                        />
                        {formErrors.printTimeLabel && (
                          <p role="alert" className="text-xs font-medium text-[#8C1D18] mt-1">
                            {formErrors.printTimeLabel}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="print-maker"
                          className="block text-sm font-semibold text-[#131B1A] mb-1.5"
                        >
                          Von wem *
                        </label>
                        <input
                          id="print-maker"
                          type="text"
                          required
                          maxLength={60}
                          value={form.makerName}
                          onChange={(e) =>
                            setForm({ ...form, makerName: e.target.value })
                          }
                          placeholder="Bastian & Constantin"
                          className="w-full min-h-[42px] px-3.5 py-2 rounded-lg border border-[#D3DBD8] text-sm text-[#131B1A] focus:border-[#1B4332] focus:outline-none"
                        />
                        {formErrors.makerName && (
                          <p role="alert" className="text-xs font-medium text-[#8C1D18] mt-1">
                            {formErrors.makerName}
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="print-colors"
                        className="block text-sm font-semibold text-[#131B1A] mb-1.5"
                      >
                        Verfügbare Farben (kommagetrennt) *
                      </label>
                      <input
                        id="print-colors"
                        type="text"
                        required
                        value={form.colorsText}
                        onChange={(e) =>
                          setForm({ ...form, colorsText: e.target.value })
                        }
                        placeholder="Tannengrün, Gold-Seide, Schneeweiß"
                        className="w-full min-h-[42px] px-3.5 py-2 rounded-lg border border-[#D3DBD8] text-sm text-[#131B1A] focus:border-[#1B4332] focus:outline-none"
                      />
                      {formErrors.colorsText && (
                        <p role="alert" className="text-xs font-medium text-[#8C1D18] mt-1">
                          {formErrors.colorsText}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="print-desc"
                        className="block text-sm font-semibold text-[#131B1A] mb-1.5"
                      >
                        Kurze Beschreibung *
                      </label>
                      <textarea
                        id="print-desc"
                        rows={3}
                        required
                        maxLength={400}
                        value={form.description}
                        onChange={(e) =>
                          setForm({ ...form, description: e.target.value })
                        }
                        placeholder="Was ist das Besondere an diesem 3D-Druck?"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#D3DBD8] text-sm text-[#131B1A] focus:border-[#1B4332] focus:outline-none"
                      />
                      {formErrors.description && (
                        <p role="alert" className="text-xs font-medium text-[#8C1D18] mt-1">
                          {formErrors.description}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2.5">
                      <span className="block text-sm font-semibold text-[#131B1A]">
                        Foto auswählen oder Bild-Link (https://)
                      </span>
                      <div className="grid grid-cols-5 gap-2">
                        {PRESET_PRINT_IMAGES.map((preset) => {
                          const selected = form.imageUrl === preset.url;
                          return (
                            <button
                              key={preset.url}
                              type="button"
                              onClick={() =>
                                setForm({ ...form, imageUrl: preset.url })
                              }
                              aria-label={`Studio-Foto: ${preset.label}`}
                              aria-pressed={selected}
                              className={`aspect-square rounded-md overflow-hidden border-2 transition-colors cursor-pointer ${
                                selected
                                  ? 'border-[#1B4332]'
                                  : 'border-[#E2E6EA] hover:border-[#9AA6A3]'
                              }`}
                            >
                              <img
                                src={preset.url}
                                alt={preset.label}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            </button>
                          );
                        })}
                        <button
                          type="button"
                          onClick={() => setForm({ ...form, imageUrl: '' })}
                          aria-pressed={form.imageUrl === ''}
                          className={`aspect-square rounded-md border-2 text-[11px] font-medium px-1 text-center transition-colors cursor-pointer ${
                            form.imageUrl === ''
                              ? 'border-[#1B4332] bg-[#EBF2EE] text-[#131B1A]'
                              : 'border-[#E2E6EA] bg-[#F8F9FA] text-[#5E6C69] hover:border-[#9AA6A3]'
                          }`}
                        >
                          Ohne Foto
                        </button>
                      </div>

                      <input
                        id="print-image-url"
                        type="url"
                        maxLength={500}
                        aria-label="Eigene Bild-URL (optional)"
                        value={form.imageUrl}
                        onChange={(e) =>
                          setForm({ ...form, imageUrl: e.target.value })
                        }
                        placeholder="https://... (optional eigener Foto-Link)"
                        className="w-full min-h-[40px] px-3.5 py-2 rounded-lg border border-[#D3DBD8] text-xs text-[#131B1A] focus:border-[#1B4332] focus:outline-none"
                      />
                      {formErrors.imageUrl && (
                        <p role="alert" className="text-xs font-medium text-[#8C1D18]">
                          {formErrors.imageUrl}
                        </p>
                      )}
                    </div>

                    <div className="pt-2 flex items-center gap-3">
                      <button
                        type="submit"
                        disabled={savingPrint}
                        className="flex-1 inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-lg bg-[#1B4332] text-white text-sm font-semibold hover:bg-[#143326] disabled:opacity-60 transition-colors cursor-pointer"
                      >
                        {savingPrint
                          ? 'Speichert…'
                          : editingProduct
                            ? 'Änderungen speichern'
                            : '3D-Druck veröffentlichen'}
                      </button>

                      {editingProduct && (
                        <button
                          type="button"
                          onClick={onCancelEdit}
                          className="min-h-[44px] px-4 py-2.5 rounded-lg border border-[#D3DBD8] text-sm font-semibold text-[#131B1A] hover:bg-[#F1F3F5] cursor-pointer"
                        >
                          Abbrechen
                        </button>
                      )}
                    </div>
                  </form>
                </div>
              )}

              {activeTab === 'site' && (
                <div className="space-y-5">
                  {siteSuccessMsg && (
                    <div
                      role="status"
                      className="rounded-lg bg-[#EBF2EE] border border-[#CBE0D4] px-4 py-3 text-sm font-medium text-[#1B4332]"
                    >
                      {siteSuccessMsg}
                    </div>
                  )}

                  <form onSubmit={handleSubmitSite} noValidate className="space-y-6">
                    <fieldset className="space-y-3.5">
                      <legend className="text-sm font-semibold text-[#131B1A] pb-1.5 border-b border-[#EDF0F2] w-full">
                        Startbereich &amp; Basar-Daten
                      </legend>

                      <div>
                        <label htmlFor="site-kicker" className="block text-xs font-semibold text-[#4A5654] mb-1">
                          Kopfzeile über Überschrift
                        </label>
                        <input
                          id="site-kicker"
                          type="text"
                          maxLength={120}
                          value={siteForm.heroKicker}
                          onChange={(e) => setSiteForm({ ...siteForm, heroKicker: e.target.value })}
                          className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-[#D3DBD8] text-sm"
                        />
                        {siteErrors.heroKicker && (
                          <p role="alert" className="text-xs text-[#8C1D18] mt-1">{siteErrors.heroKicker}</p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="site-hero-title" className="block text-xs font-semibold text-[#4A5654] mb-1">
                          Hauptüberschrift
                        </label>
                        <input
                          id="site-hero-title"
                          type="text"
                          maxLength={140}
                          value={siteForm.heroTitle}
                          onChange={(e) => setSiteForm({ ...siteForm, heroTitle: e.target.value })}
                          className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-[#D3DBD8] text-sm"
                        />
                        {siteErrors.heroTitle && (
                          <p role="alert" className="text-xs text-[#8C1D18] mt-1">{siteErrors.heroTitle}</p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="site-hero-sub" className="block text-xs font-semibold text-[#4A5654] mb-1">
                          Einleitungstext
                        </label>
                        <textarea
                          id="site-hero-sub"
                          rows={3}
                          maxLength={400}
                          value={siteForm.heroSubtitle}
                          onChange={(e) => setSiteForm({ ...siteForm, heroSubtitle: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-[#D3DBD8] text-sm"
                        />
                        {siteErrors.heroSubtitle && (
                          <p role="alert" className="text-xs text-[#8C1D18] mt-1">{siteErrors.heroSubtitle}</p>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="site-date" className="block text-xs font-semibold text-[#4A5654] mb-1">
                            Datum (kurz)
                          </label>
                          <input
                            id="site-date"
                            type="text"
                            maxLength={60}
                            value={siteForm.eventDate}
                            onChange={(e) => setSiteForm({ ...siteForm, eventDate: e.target.value })}
                            className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-[#D3DBD8] text-sm"
                          />
                        </div>
                        <div>
                          <label htmlFor="site-date-long" className="block text-xs font-semibold text-[#4A5654] mb-1">
                            Datum (ausführlich)
                          </label>
                          <input
                            id="site-date-long"
                            type="text"
                            maxLength={80}
                            value={siteForm.eventDateLong}
                            onChange={(e) => setSiteForm({ ...siteForm, eventDateLong: e.target.value })}
                            className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-[#D3DBD8] text-sm"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="site-loc" className="block text-xs font-semibold text-[#4A5654] mb-1">
                            Schule / Ort (kurz)
                          </label>
                          <input
                            id="site-loc"
                            type="text"
                            maxLength={80}
                            value={siteForm.eventLocation}
                            onChange={(e) => setSiteForm({ ...siteForm, eventLocation: e.target.value })}
                            className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-[#D3DBD8] text-sm"
                          />
                        </div>
                        <div>
                          <label htmlFor="site-team" className="block text-xs font-semibold text-[#4A5654] mb-1">
                            Stand-Team
                          </label>
                          <input
                            id="site-team"
                            type="text"
                            maxLength={60}
                            value={siteForm.teamName}
                            onChange={(e) => setSiteForm({ ...siteForm, teamName: e.target.value })}
                            className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-[#D3DBD8] text-sm"
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="site-loc-full" className="block text-xs font-semibold text-[#4A5654] mb-1">
                          Standort (vollständig, z. B. Aula / Raum)
                        </label>
                        <input
                          id="site-loc-full"
                          type="text"
                          maxLength={120}
                          value={siteForm.eventLocationFull}
                          onChange={(e) => setSiteForm({ ...siteForm, eventLocationFull: e.target.value })}
                          className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-[#D3DBD8] text-sm"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="site-hours" className="block text-xs font-semibold text-[#4A5654] mb-1">
                            Verkaufszeiten
                          </label>
                          <input
                            id="site-hours"
                            type="text"
                            maxLength={100}
                            value={siteForm.openingHours}
                            onChange={(e) => setSiteForm({ ...siteForm, openingHours: e.target.value })}
                            className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-[#D3DBD8] text-sm"
                          />
                        </div>
                        <div>
                          <label htmlFor="site-makers" className="block text-xs font-semibold text-[#4A5654] mb-1">
                            3D-Druck-Team
                          </label>
                          <input
                            id="site-makers"
                            type="text"
                            maxLength={80}
                            value={siteForm.makersLabel}
                            onChange={(e) => setSiteForm({ ...siteForm, makersLabel: e.target.value })}
                            className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-[#D3DBD8] text-sm"
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="site-payment" className="block text-xs font-semibold text-[#4A5654] mb-1">
                          Bezahlung &amp; Erlös
                        </label>
                        <input
                          id="site-payment"
                          type="text"
                          maxLength={160}
                          value={siteForm.paymentNote}
                          onChange={(e) => setSiteForm({ ...siteForm, paymentNote: e.target.value })}
                          className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-[#D3DBD8] text-sm"
                        />
                      </div>
                    </fieldset>

                    <fieldset className="space-y-3.5">
                      <legend className="text-sm font-semibold text-[#131B1A] pb-1.5 border-b border-[#EDF0F2] w-full">
                        Kaiserschmarrn · Preise &amp; Texte
                      </legend>

                      <div className="grid grid-cols-3 gap-3">
                        <div>
                          <label htmlFor="site-ks-small" className="block text-xs font-semibold text-[#4A5654] mb-1">
                            Klein (€)
                          </label>
                          <input
                            id="site-ks-small"
                            type="text"
                            value={siteForm.kaiserschmarrnSmallPriceEuro}
                            onChange={(e) =>
                              setSiteForm({ ...siteForm, kaiserschmarrnSmallPriceEuro: e.target.value })
                            }
                            className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-[#D3DBD8] text-sm tabular-nums"
                          />
                          {siteErrors.kaiserschmarrnSmallPriceEuro && (
                            <p role="alert" className="text-xs text-[#8C1D18] mt-1">
                              {siteErrors.kaiserschmarrnSmallPriceEuro}
                            </p>
                          )}
                        </div>
                        <div>
                          <label htmlFor="site-ks-large" className="block text-xs font-semibold text-[#4A5654] mb-1">
                            Groß (€)
                          </label>
                          <input
                            id="site-ks-large"
                            type="text"
                            value={siteForm.kaiserschmarrnLargePriceEuro}
                            onChange={(e) =>
                              setSiteForm({ ...siteForm, kaiserschmarrnLargePriceEuro: e.target.value })
                            }
                            className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-[#D3DBD8] text-sm tabular-nums"
                          />
                          {siteErrors.kaiserschmarrnLargePriceEuro && (
                            <p role="alert" className="text-xs text-[#8C1D18] mt-1">
                              {siteErrors.kaiserschmarrnLargePriceEuro}
                            </p>
                          )}
                        </div>
                        <div>
                          <label htmlFor="site-ks-topping" className="block text-xs font-semibold text-[#4A5654] mb-1">
                            Beilage (+ €)
                          </label>
                          <input
                            id="site-ks-topping"
                            type="text"
                            value={siteForm.kaiserschmarrnToppingPriceEuro}
                            onChange={(e) =>
                              setSiteForm({ ...siteForm, kaiserschmarrnToppingPriceEuro: e.target.value })
                            }
                            className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-[#D3DBD8] text-sm tabular-nums"
                          />
                          {siteErrors.kaiserschmarrnToppingPriceEuro && (
                            <p role="alert" className="text-xs text-[#8C1D18] mt-1">
                              {siteErrors.kaiserschmarrnToppingPriceEuro}
                            </p>
                          )}
                        </div>
                      </div>

                      <div>
                        <label htmlFor="site-ks-title" className="block text-xs font-semibold text-[#4A5654] mb-1">
                          Überschrift Kaiserschmarrn
                        </label>
                        <input
                          id="site-ks-title"
                          type="text"
                          maxLength={100}
                          value={siteForm.kaiserschmarrnTitle}
                          onChange={(e) => setSiteForm({ ...siteForm, kaiserschmarrnTitle: e.target.value })}
                          className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-[#D3DBD8] text-sm"
                        />
                      </div>

                      <div>
                        <label htmlFor="site-ks-desc" className="block text-xs font-semibold text-[#4A5654] mb-1">
                          Beschreibung Kaiserschmarrn
                        </label>
                        <textarea
                          id="site-ks-desc"
                          rows={2}
                          maxLength={400}
                          value={siteForm.kaiserschmarrnDescription}
                          onChange={(e) => setSiteForm({ ...siteForm, kaiserschmarrnDescription: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-[#D3DBD8] text-sm"
                        />
                      </div>

                      <div>
                        <label htmlFor="site-ks-allergens" className="block text-xs font-semibold text-[#4A5654] mb-1">
                          Zutaten- &amp; Allergenhinweis
                        </label>
                        <input
                          id="site-ks-allergens"
                          type="text"
                          maxLength={200}
                          value={siteForm.kaiserschmarrnAllergenNote}
                          onChange={(e) => setSiteForm({ ...siteForm, kaiserschmarrnAllergenNote: e.target.value })}
                          className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-[#D3DBD8] text-sm"
                        />
                      </div>

                      <div>
                        <label htmlFor="site-ks-fresh" className="block text-xs font-semibold text-[#4A5654] mb-1">
                          Frischehinweis
                        </label>
                        <input
                          id="site-ks-fresh"
                          type="text"
                          maxLength={200}
                          value={siteForm.kaiserschmarrnFreshNote}
                          onChange={(e) => setSiteForm({ ...siteForm, kaiserschmarrnFreshNote: e.target.value })}
                          className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-[#D3DBD8] text-sm"
                        />
                      </div>
                    </fieldset>

                    <fieldset className="space-y-3.5">
                      <legend className="text-sm font-semibold text-[#131B1A] pb-1.5 border-b border-[#EDF0F2] w-full">
                        3D-Druck &amp; Ablauf-Texte
                      </legend>

                      <div>
                        <label htmlFor="site-prints-title" className="block text-xs font-semibold text-[#4A5654] mb-1">
                          Überschrift 3D-Druck
                        </label>
                        <input
                          id="site-prints-title"
                          type="text"
                          maxLength={100}
                          value={siteForm.printsTitle}
                          onChange={(e) => setSiteForm({ ...siteForm, printsTitle: e.target.value })}
                          className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-[#D3DBD8] text-sm"
                        />
                      </div>

                      <div>
                        <label htmlFor="site-prints-desc" className="block text-xs font-semibold text-[#4A5654] mb-1">
                          Beschreibung 3D-Druck
                        </label>
                        <textarea
                          id="site-prints-desc"
                          rows={2}
                          maxLength={400}
                          value={siteForm.printsDescription}
                          onChange={(e) => setSiteForm({ ...siteForm, printsDescription: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-[#D3DBD8] text-sm"
                        />
                      </div>

                      <div>
                        <label htmlFor="site-info-title" className="block text-xs font-semibold text-[#4A5654] mb-1">
                          Überschrift Ablauf &amp; Ort
                        </label>
                        <input
                          id="site-info-title"
                          type="text"
                          maxLength={100}
                          value={siteForm.infoTitle}
                          onChange={(e) => setSiteForm({ ...siteForm, infoTitle: e.target.value })}
                          className="w-full min-h-[40px] px-3 py-2 rounded-lg border border-[#D3DBD8] text-sm"
                        />
                      </div>

                      <div>
                        <label htmlFor="site-info-desc" className="block text-xs font-semibold text-[#4A5654] mb-1">
                          Beschreibung Ablauf &amp; Ort
                        </label>
                        <textarea
                          id="site-info-desc"
                          rows={2}
                          maxLength={400}
                          value={siteForm.infoDescription}
                          onChange={(e) => setSiteForm({ ...siteForm, infoDescription: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-[#D3DBD8] text-sm"
                        />
                      </div>
                    </fieldset>

                    <div className="pt-2 flex flex-wrap items-center gap-3">
                      <button
                        type="submit"
                        disabled={savingSite}
                        className="flex-1 inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-lg bg-[#1B4332] text-white text-sm font-semibold hover:bg-[#143326] disabled:opacity-60 transition-colors cursor-pointer"
                      >
                        {savingSite ? 'Speichert…' : 'Website-Inhalte speichern'}
                      </button>

                      <button
                        type="button"
                        disabled={resettingSite}
                        onClick={() => void handleResetSite()}
                        className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-lg border border-[#D3DBD8] text-xs font-semibold text-[#131B1A] hover:bg-[#F1F3F5] disabled:opacity-60 whitespace-nowrap cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Standard</span>
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {activeTab === 'admins' && (
                <div className="space-y-6">
                  <div className="space-y-2">
                    <h3 className="text-base font-semibold text-[#131B1A]">
                      Weiteren Admin freischalten
                    </h3>
                    <p className="text-xs leading-relaxed text-[#4A5654]">
                      Trage z. B. Bastians Google-E-Mail ein. Sobald er sich mit
                      Google anmeldet, kann er ebenfalls 3D-Drucke, Bestände,
                      Preise und alle Texte bearbeiten.
                    </p>
                  </div>

                  {adminSuccessMsg && (
                    <div
                      role="status"
                      className="rounded-lg bg-[#EBF2EE] border border-[#CBE0D4] px-4 py-3 text-sm font-medium text-[#1B4332]"
                    >
                      {adminSuccessMsg}
                    </div>
                  )}

                  <form onSubmit={handleSubmitAdmin} noValidate className="space-y-3.5">
                    <div>
                      <label
                        htmlFor="admin-display-name"
                        className="block text-sm font-semibold text-[#131B1A] mb-1.5"
                      >
                        Name *
                      </label>
                      <input
                        id="admin-display-name"
                        type="text"
                        required
                        maxLength={60}
                        value={adminDisplayName}
                        onChange={(e) => setAdminDisplayName(e.target.value)}
                        placeholder="z. B. Bastian"
                        className="w-full min-h-[42px] px-3.5 py-2 rounded-lg border border-[#D3DBD8] text-sm text-[#131B1A] focus:border-[#1B4332] focus:outline-none"
                      />
                      {adminFormErrors.displayName && (
                        <p role="alert" className="text-xs font-medium text-[#8C1D18] mt-1">
                          {adminFormErrors.displayName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="admin-email"
                        className="block text-sm font-semibold text-[#131B1A] mb-1.5"
                      >
                        Google-E-Mail-Adresse *
                      </label>
                      <input
                        id="admin-email"
                        type="email"
                        required
                        maxLength={160}
                        value={adminEmail}
                        onChange={(e) => setAdminEmail(e.target.value)}
                        placeholder="bastian@gmail.com"
                        className="w-full min-h-[42px] px-3.5 py-2 rounded-lg border border-[#D3DBD8] text-sm text-[#131B1A] focus:border-[#1B4332] focus:outline-none"
                      />
                      {adminFormErrors.email && (
                        <p role="alert" className="text-xs font-medium text-[#8C1D18] mt-1">
                          {adminFormErrors.email}
                        </p>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={savingAdmin}
                      className="w-full inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2.5 rounded-lg bg-[#1B4332] text-white text-sm font-semibold hover:bg-[#143326] disabled:opacity-60 transition-colors cursor-pointer"
                    >
                      <UserPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>
                        {savingAdmin ? 'Speichert…' : 'Admin-Account freischalten'}
                      </span>
                    </button>
                  </form>

                  <div className="pt-4 border-t border-[#EDF0F2] space-y-3">
                    <h4 className="text-sm font-semibold text-[#131B1A]">
                      Aktive Admin-Accounts
                    </h4>

                    {adminsLoading ? (
                      <p className="text-xs text-[#5E6C69]">Liste wird geladen…</p>
                    ) : (
                      <ul className="divide-y divide-[#EDF0F2] text-sm">
                        <li className="py-3 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="font-semibold text-[#131B1A]">
                              Constantin (Haupt-Admin)
                            </p>
                            <p className="text-xs text-[#5E6C69] truncate">
                              {PRIMARY_ADMIN_EMAIL}
                            </p>
                          </div>
                          <span className="text-xs font-medium text-[#1B4332] shrink-0">
                            Standard
                          </span>
                        </li>

                        {admins.map((admin) => (
                          <li
                            key={admin.id}
                            className="py-3 flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <p className="font-semibold text-[#131B1A]">
                                {admin.displayName}
                              </p>
                              <p className="text-xs text-[#5E6C69] truncate">
                                {admin.email}
                              </p>
                            </div>

                            <button
                              type="button"
                              disabled={removingAdminId === admin.id}
                              onClick={() => void handleDeleteAdmin(admin.id)}
                              aria-label={`Admin entfernen: ${admin.displayName}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium text-[#5E6C69] hover:text-[#8C1D18] hover:bg-[#FDF2F2] shrink-0 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Entfernen</span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
