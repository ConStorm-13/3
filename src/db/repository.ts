import { asc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import { admins, prints, siteSettings } from './schema.ts';
import {
  DEFAULT_SITE_SETTINGS,
  STARTER_PRINT_PRODUCTS,
  type AdminRecord,
  type PrintProduct,
  type SiteSettings,
  type ValidatedPrintPayload,
  clampStockCount,
  mergeSiteSettings,
} from '../utils/bazaar.ts';

export const PRIMARY_ADMIN_EMAIL = 'eidconstantin12@gmail.com';
const SITE_SETTINGS_ID = 'site';

function wrapDbError(context: string, error: unknown): never {
  console.error(`Database query failed (${context}):`, error);
  throw new Error('Database query failed. Please try again later.', { cause: error });
}

function mapPrintRow(row: typeof prints.$inferSelect): PrintProduct {
  return {
    id: row.id,
    name: row.name,
    category: row.category === 'alltag' ? 'alltag' : 'deko',
    description: row.description,
    priceCents: row.priceCents,
    stockCount: clampStockCount(row.stockCount),
    colors: Array.isArray(row.colors) && row.colors.length > 0 ? row.colors : ['Tannengrün'],
    printTimeLabel: row.printTimeLabel,
    makerName: row.makerName,
    imageUrl: row.imageUrl,
    isPublic: row.isPublic,
  };
}

export async function isAdminEmail(email: string): Promise<boolean> {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return false;
  if (normalized === PRIMARY_ADMIN_EMAIL) return true;

  try {
    const rows = await db
      .select({ id: admins.id })
      .from(admins)
      .where(eq(admins.email, normalized))
      .limit(1);
    return rows.length > 0;
  } catch (error) {
    wrapDbError('isAdminEmail', error);
  }
}

export async function listAdmins(): Promise<AdminRecord[]> {
  try {
    const rows = await db
      .select()
      .from(admins)
      .orderBy(asc(admins.createdAt))
      .limit(30);

    return rows
      .filter((row) => row.email.toLowerCase() !== PRIMARY_ADMIN_EMAIL)
      .map((row) => ({
        id: row.id,
        email: row.email,
        displayName: row.displayName,
        addedBy: row.addedBy,
      }));
  } catch (error) {
    wrapDbError('listAdmins', error);
  }
}

export async function upsertAdmin(
  id: string,
  email: string,
  displayName: string,
  addedByUid: string
): Promise<AdminRecord> {
  try {
    const normalizedEmail = email.trim().toLowerCase();
    const rows = await db
      .insert(admins)
      .values({
        id,
        email: normalizedEmail,
        displayName,
        addedBy: addedByUid,
      })
      .onConflictDoUpdate({
        target: admins.id,
        set: {
          email: normalizedEmail,
          displayName,
          addedBy: addedByUid,
        },
      })
      .returning();

    const row = rows[0];
    return {
      id: row.id,
      email: row.email,
      displayName: row.displayName,
      addedBy: row.addedBy,
    };
  } catch (error) {
    wrapDbError('upsertAdmin', error);
  }
}

export async function deleteAdminById(id: string): Promise<void> {
  try {
    await db.delete(admins).where(eq(admins.id, id));
  } catch (error) {
    wrapDbError('deleteAdminById', error);
  }
}

export async function listPublicPrints(): Promise<PrintProduct[]> {
  try {
    const rows = await db
      .select()
      .from(prints)
      .where(eq(prints.isPublic, true))
      .orderBy(asc(prints.createdAt))
      .limit(50);

    return rows.map(mapPrintRow);
  } catch (error) {
    wrapDbError('listPublicPrints', error);
  }
}

export async function createPrint(
  id: string,
  payload: ValidatedPrintPayload,
  createdByUid: string
): Promise<PrintProduct> {
  try {
    const rows = await db
      .insert(prints)
      .values({
        id,
        name: payload.name,
        category: payload.category,
        description: payload.description,
        priceCents: payload.priceCents,
        stockCount: payload.stockCount,
        colors: payload.colors,
        printTimeLabel: payload.printTimeLabel,
        makerName: payload.makerName,
        imageUrl: payload.imageUrl,
        isPublic: payload.isPublic,
        createdBy: createdByUid,
        updatedAt: new Date(),
      })
      .returning();

    return mapPrintRow(rows[0]);
  } catch (error) {
    wrapDbError('createPrint', error);
  }
}

export async function updatePrint(
  id: string,
  payload: ValidatedPrintPayload
): Promise<PrintProduct | null> {
  try {
    const rows = await db
      .update(prints)
      .set({
        name: payload.name,
        category: payload.category,
        description: payload.description,
        priceCents: payload.priceCents,
        stockCount: payload.stockCount,
        colors: payload.colors,
        printTimeLabel: payload.printTimeLabel,
        makerName: payload.makerName,
        imageUrl: payload.imageUrl,
        isPublic: payload.isPublic,
        updatedAt: new Date(),
      })
      .where(eq(prints.id, id))
      .returning();

    return rows[0] ? mapPrintRow(rows[0]) : null;
  } catch (error) {
    wrapDbError('updatePrint', error);
  }
}

export async function updatePrintStock(
  id: string,
  stockCount: number
): Promise<PrintProduct | null> {
  try {
    const safeStock = clampStockCount(stockCount);
    const rows = await db
      .update(prints)
      .set({
        stockCount: safeStock,
        updatedAt: new Date(),
      })
      .where(eq(prints.id, id))
      .returning();

    return rows[0] ? mapPrintRow(rows[0]) : null;
  } catch (error) {
    wrapDbError('updatePrintStock', error);
  }
}

export async function deletePrintById(id: string): Promise<void> {
  try {
    await db.delete(prints).where(eq(prints.id, id));
  } catch (error) {
    wrapDbError('deletePrintById', error);
  }
}

export async function importStarterPrints(createdByUid: string): Promise<PrintProduct[]> {
  try {
    const existing = await db.select({ id: prints.id }).from(prints).limit(1);
    if (existing.length > 0) {
      return await listPublicPrints();
    }

    const now = new Date();
    await db
      .insert(prints)
      .values(
        STARTER_PRINT_PRODUCTS.map((starter) => ({
          id: starter.id,
          name: starter.name,
          category: starter.category,
          description: starter.description,
          priceCents: starter.priceCents,
          stockCount: starter.stockCount,
          colors: starter.colors,
          printTimeLabel: starter.printTimeLabel,
          makerName: starter.makerName,
          imageUrl: starter.imageUrl,
          isPublic: true,
          createdBy: createdByUid,
          createdAt: now,
          updatedAt: now,
        }))
      )
      .onConflictDoNothing();

    return await listPublicPrints();
  } catch (error) {
    wrapDbError('importStarterPrints', error);
  }
}

export async function getSiteSettings(): Promise<SiteSettings> {
  try {
    const rows = await db
      .select()
      .from(siteSettings)
      .where(eq(siteSettings.id, SITE_SETTINGS_ID))
      .limit(1);

    if (!rows[0]) {
      return DEFAULT_SITE_SETTINGS;
    }

    return mergeSiteSettings(rows[0] as unknown as Record<string, unknown>);
  } catch (error) {
    wrapDbError('getSiteSettings', error);
  }
}

export async function saveSiteSettings(
  payload: SiteSettings & { isPublic: true },
  updatedByUid: string
): Promise<SiteSettings> {
  try {
    const values = {
      id: SITE_SETTINGS_ID,
      heroKicker: payload.heroKicker,
      heroTitle: payload.heroTitle,
      heroSubtitle: payload.heroSubtitle,
      eventDate: payload.eventDate,
      eventDateLong: payload.eventDateLong,
      eventLocation: payload.eventLocation,
      eventLocationFull: payload.eventLocationFull,
      teamName: payload.teamName,
      makersLabel: payload.makersLabel,
      openingHours: payload.openingHours,
      paymentNote: payload.paymentNote,
      kaiserschmarrnTitle: payload.kaiserschmarrnTitle,
      kaiserschmarrnDescription: payload.kaiserschmarrnDescription,
      kaiserschmarrnSmallPriceCents: payload.kaiserschmarrnSmallPriceCents,
      kaiserschmarrnLargePriceCents: payload.kaiserschmarrnLargePriceCents,
      kaiserschmarrnToppingPriceCents: payload.kaiserschmarrnToppingPriceCents,
      kaiserschmarrnAllergenNote: payload.kaiserschmarrnAllergenNote,
      kaiserschmarrnFreshNote: payload.kaiserschmarrnFreshNote,
      printsTitle: payload.printsTitle,
      printsDescription: payload.printsDescription,
      infoTitle: payload.infoTitle,
      infoDescription: payload.infoDescription,
      isPublic: true,
      updatedBy: updatedByUid,
      updatedAt: new Date(),
    };

    const rows = await db
      .insert(siteSettings)
      .values(values)
      .onConflictDoUpdate({
        target: siteSettings.id,
        set: values,
      })
      .returning();

    return mergeSiteSettings(rows[0] as unknown as Record<string, unknown>);
  } catch (error) {
    wrapDbError('saveSiteSettings', error);
  }
}

export async function resetSiteSettings(): Promise<SiteSettings> {
  try {
    await db.delete(siteSettings).where(eq(siteSettings.id, SITE_SETTINGS_ID));
    return DEFAULT_SITE_SETTINGS;
  } catch (error) {
    wrapDbError('resetSiteSettings', error);
  }
}
