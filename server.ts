import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import {
  PRIMARY_ADMIN_EMAIL,
  createPrint,
  deleteAdminById,
  deletePrintById,
  getSiteSettings,
  importStarterPrints,
  isAdminEmail,
  listAdmins,
  listPublicPrints,
  resetSiteSettings,
  saveSiteSettings,
  updatePrint,
  updatePrintStock,
  upsertAdmin,
} from './src/db/repository.ts';
import { requireAdmin, requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import {
  PRINT_LIMITS,
  type PrintItemCategory,
  type SiteSettings,
  type ValidatedPrintPayload,
  clampStockCount,
  createPrintDocId,
  formatCentsForInput,
  validateAdminForm,
  validateSiteSettingsForm,
} from './src/utils/bazaar.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SAFE_ID_PATTERN = /^[a-zA-Z0-9_-]{1,128}$/;

function isSafeId(value: unknown): value is string {
  return typeof value === 'string' && SAFE_ID_PATTERN.test(value);
}

function parseValidatedPrintBody(body: unknown): ValidatedPrintPayload | null {
  if (!body || typeof body !== 'object') return null;
  const raw = body as Record<string, unknown>;

  const name = typeof raw.name === 'string' ? raw.name.trim() : '';
  const category: PrintItemCategory | null =
    raw.category === 'deko' || raw.category === 'alltag' ? raw.category : null;
  const description = typeof raw.description === 'string' ? raw.description.trim() : '';
  const priceCents =
    typeof raw.priceCents === 'number' && Number.isInteger(raw.priceCents)
      ? raw.priceCents
      : null;
  const stockCount =
    typeof raw.stockCount === 'number' && Number.isInteger(raw.stockCount)
      ? raw.stockCount
      : null;
  const printTimeLabel =
    typeof raw.printTimeLabel === 'string' ? raw.printTimeLabel.trim() : '';
  const makerName = typeof raw.makerName === 'string' ? raw.makerName.trim() : '';
  const imageUrl = typeof raw.imageUrl === 'string' ? raw.imageUrl.trim() : '';
  const isPublic = typeof raw.isPublic === 'boolean' ? raw.isPublic : true;

  if (
    name.length < PRINT_LIMITS.NAME_MIN ||
    name.length > PRINT_LIMITS.NAME_MAX ||
    !category ||
    description.length < PRINT_LIMITS.DESC_MIN ||
    description.length > PRINT_LIMITS.DESC_MAX ||
    priceCents === null ||
    priceCents < PRINT_LIMITS.PRICE_MIN_CENTS ||
    priceCents > PRINT_LIMITS.PRICE_MAX_CENTS ||
    stockCount === null ||
    stockCount < PRINT_LIMITS.STOCK_MIN ||
    stockCount > PRINT_LIMITS.STOCK_MAX ||
    printTimeLabel.length < PRINT_LIMITS.TIME_MIN ||
    printTimeLabel.length > PRINT_LIMITS.TIME_MAX ||
    makerName.length < PRINT_LIMITS.MAKER_MIN ||
    makerName.length > PRINT_LIMITS.MAKER_MAX ||
    imageUrl.length > PRINT_LIMITS.IMAGE_URL_MAX ||
    !PRINT_LIMITS.IMAGE_URL_PATTERN.test(imageUrl) ||
    !Array.isArray(raw.colors)
  ) {
    return null;
  }

  const colors = raw.colors
    .filter((c): c is string => typeof c === 'string')
    .map((c) => c.trim().slice(0, PRINT_LIMITS.COLOR_LABEL_MAX))
    .filter((c) => c.length > 0)
    .slice(0, PRINT_LIMITS.COLORS_MAX);

  if (colors.length < PRINT_LIMITS.COLORS_MIN) {
    return null;
  }

  return {
    name,
    category,
    description,
    priceCents,
    stockCount,
    colors,
    printTimeLabel,
    makerName,
    imageUrl,
    isPublic,
  };
}

function parseValidatedSiteSettingsBody(
  body: unknown
): (SiteSettings & { isPublic: true }) | null {
  if (!body || typeof body !== 'object') return null;
  const raw = body as Record<string, unknown>;

  const str = (key: string) => (typeof raw[key] === 'string' ? raw[key] : '');
  const centsToInput = (key: string) => {
    const value = raw[key];
    if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
      return '';
    }
    return formatCentsForInput(value);
  };

  const result = validateSiteSettingsForm({
    heroKicker: str('heroKicker'),
    heroTitle: str('heroTitle'),
    heroSubtitle: str('heroSubtitle'),
    eventDate: str('eventDate'),
    eventDateLong: str('eventDateLong'),
    eventLocation: str('eventLocation'),
    eventLocationFull: str('eventLocationFull'),
    teamName: str('teamName'),
    makersLabel: str('makersLabel'),
    openingHours: str('openingHours'),
    paymentNote: str('paymentNote'),
    kaiserschmarrnTitle: str('kaiserschmarrnTitle'),
    kaiserschmarrnDescription: str('kaiserschmarrnDescription'),
    kaiserschmarrnSmallPriceEuro: centsToInput('kaiserschmarrnSmallPriceCents'),
    kaiserschmarrnLargePriceEuro: centsToInput('kaiserschmarrnLargePriceCents'),
    kaiserschmarrnToppingPriceEuro: centsToInput('kaiserschmarrnToppingPriceCents'),
    kaiserschmarrnAllergenNote: str('kaiserschmarrnAllergenNote'),
    kaiserschmarrnFreshNote: str('kaiserschmarrnFreshNote'),
    printsTitle: str('printsTitle'),
    printsDescription: str('printsDescription'),
    infoTitle: str('infoTitle'),
    infoDescription: str('infoDescription'),
  });

  if (!result.valid || !result.payload) {
    return null;
  }

  return result.payload;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Public endpoints
  app.get('/api/prints', async (_req, res) => {
    try {
      const items = await listPublicPrints();
      res.json({ prints: items });
    } catch (error) {
      console.error('GET /api/prints failed:', error);
      res.status(500).json({ error: '3D-Drucke konnten nicht geladen werden.' });
    }
  });

  app.get('/api/site-settings', async (_req, res) => {
    try {
      const settings = await getSiteSettings();
      res.json({ settings });
    } catch (error) {
      console.error('GET /api/site-settings failed:', error);
      res.status(500).json({ error: 'Einstellungen konnten nicht geladen werden.' });
    }
  });

  // Authenticated profile & admin check
  app.get('/api/me', requireAuth, async (req: AuthRequest, res) => {
    try {
      const email = req.user?.email?.trim().toLowerCase() ?? '';
      const emailVerified = req.user?.email_verified === true;
      const isAdmin = emailVerified && email ? await isAdminEmail(email) : false;
      res.json({
        uid: req.user?.uid ?? null,
        email,
        isAdmin,
      });
    } catch (error) {
      console.error('GET /api/me failed:', error);
      res.status(500).json({ error: 'Benutzerstatus konnte nicht geprüft werden.' });
    }
  });

  // Admin: 3D Prints CRUD
  app.post('/api/prints', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
    const payload = parseValidatedPrintBody(req.body);
    if (!payload) {
      res.status(400).json({ error: 'Ungültige Produktdaten.' });
      return;
    }

    try {
      const id = createPrintDocId(payload.name);
      const created = await createPrint(id, payload, req.user!.uid);
      res.status(201).json({ print: created });
    } catch (error) {
      console.error('POST /api/prints failed:', error);
      res.status(500).json({ error: '3D-Druck konnte nicht gespeichert werden.' });
    }
  });

  app.post('/api/prints/import-starters', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
    try {
      const items = await importStarterPrints(req.user!.uid);
      res.status(201).json({ prints: items });
    } catch (error) {
      console.error('POST /api/prints/import-starters failed:', error);
      res.status(500).json({ error: 'Beispiel-Artikel konnten nicht übernommen werden.' });
    }
  });

  app.patch('/api/prints/:id', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
    const { id } = req.params;
    if (!isSafeId(id)) {
      res.status(400).json({ error: 'Ungültige Produkt-ID.' });
      return;
    }

    const payload = parseValidatedPrintBody(req.body);
    if (!payload) {
      res.status(400).json({ error: 'Ungültige Produktdaten.' });
      return;
    }

    try {
      const updated = await updatePrint(id, payload);
      if (!updated) {
        res.status(404).json({ error: 'Produkt nicht gefunden.' });
        return;
      }
      res.json({ print: updated });
    } catch (error) {
      console.error('PATCH /api/prints/:id failed:', error);
      res.status(500).json({ error: '3D-Druck konnte nicht aktualisiert werden.' });
    }
  });

  app.patch('/api/prints/:id/stock', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
    const { id } = req.params;
    if (!isSafeId(id)) {
      res.status(400).json({ error: 'Ungültige Produkt-ID.' });
      return;
    }

    const rawStock = (req.body as Record<string, unknown> | undefined)?.stockCount;
    if (
      typeof rawStock !== 'number' ||
      !Number.isInteger(rawStock) ||
      rawStock < PRINT_LIMITS.STOCK_MIN ||
      rawStock > PRINT_LIMITS.STOCK_MAX
    ) {
      res.status(400).json({ error: 'Ungültiger Bestand.' });
      return;
    }

    try {
      const updated = await updatePrintStock(id, clampStockCount(rawStock));
      if (!updated) {
        res.status(404).json({ error: 'Produkt nicht gefunden.' });
        return;
      }
      res.json({ print: updated });
    } catch (error) {
      console.error('PATCH /api/prints/:id/stock failed:', error);
      res.status(500).json({ error: 'Bestand konnte nicht aktualisiert werden.' });
    }
  });

  app.delete('/api/prints/:id', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
    const { id } = req.params;
    if (!isSafeId(id)) {
      res.status(400).json({ error: 'Ungültige Produkt-ID.' });
      return;
    }

    try {
      await deletePrintById(id);
      res.status(204).end();
    } catch (error) {
      console.error('DELETE /api/prints/:id failed:', error);
      res.status(500).json({ error: '3D-Druck konnte nicht gelöscht werden.' });
    }
  });

  // Admin: Editable site settings
  app.put('/api/site-settings', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
    const payload = parseValidatedSiteSettingsBody(req.body);
    if (!payload) {
      res.status(400).json({ error: 'Ungültige Website-Einstellungen.' });
      return;
    }

    try {
      const saved = await saveSiteSettings(payload, req.user!.uid);
      res.json({ settings: saved });
    } catch (error) {
      console.error('PUT /api/site-settings failed:', error);
      res.status(500).json({ error: 'Website-Texte konnten nicht gespeichert werden.' });
    }
  });

  app.delete('/api/site-settings', requireAuth, requireAdmin, async (_req: AuthRequest, res) => {
    try {
      const defaults = await resetSiteSettings();
      res.json({ settings: defaults });
    } catch (error) {
      console.error('DELETE /api/site-settings failed:', error);
      res.status(500).json({ error: 'Standardwerte konnten nicht wiederhergestellt werden.' });
    }
  });

  // Admin: Admin accounts management
  app.get('/api/admins', requireAuth, requireAdmin, async (_req: AuthRequest, res) => {
    try {
      const records = await listAdmins();
      res.json({ admins: records });
    } catch (error) {
      console.error('GET /api/admins failed:', error);
      res.status(500).json({ error: 'Admin-Liste konnte nicht geladen werden.' });
    }
  });

  app.post('/api/admins', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
    const raw = (req.body ?? {}) as Record<string, unknown>;
    const emailInput = typeof raw.email === 'string' ? raw.email : '';
    const displayNameInput = typeof raw.displayName === 'string' ? raw.displayName : '';

    const validation = validateAdminForm(emailInput, displayNameInput);
    if (!validation.valid || !validation.normalized) {
      res.status(400).json({ error: 'Ungültige Admin-Daten.' });
      return;
    }

    if (validation.normalized.email === PRIMARY_ADMIN_EMAIL) {
      res.status(400).json({ error: 'Haupt-Admin ist bereits fest freigeschaltet.' });
      return;
    }

    try {
      const record = await upsertAdmin(
        validation.normalized.id,
        validation.normalized.email,
        validation.normalized.displayName,
        req.user!.uid
      );
      res.status(201).json({ admin: record });
    } catch (error) {
      console.error('POST /api/admins failed:', error);
      res.status(500).json({ error: 'Admin konnte nicht gespeichert werden.' });
    }
  });

  app.delete('/api/admins/:id', requireAuth, requireAdmin, async (req: AuthRequest, res) => {
    const { id } = req.params;
    if (!isSafeId(id)) {
      res.status(400).json({ error: 'Ungültige Admin-ID.' });
      return;
    }

    try {
      await deleteAdminById(id);
      res.status(204).end();
    } catch (error) {
      console.error('DELETE /api/admins/:id failed:', error);
      res.status(500).json({ error: 'Admin konnte nicht entfernt werden.' });
    }
  });

  // Vite middleware in dev; static dist bundle in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

void startServer();
