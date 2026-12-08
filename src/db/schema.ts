import { relations } from 'drizzle-orm';
import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const admins = pgTable('admins', {
  id: text('id').primaryKey(),
  email: text('email').notNull().unique(),
  displayName: text('display_name').notNull(),
  addedBy: text('added_by').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const prints = pgTable('prints', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  category: text('category').notNull(),
  description: text('description').notNull(),
  priceCents: integer('price_cents').notNull(),
  stockCount: integer('stock_count').notNull().default(0),
  colors: jsonb('colors').$type<string[]>().notNull(),
  printTimeLabel: text('print_time_label').notNull(),
  makerName: text('maker_name').notNull(),
  imageUrl: text('image_url').notNull().default(''),
  isPublic: boolean('is_public').notNull().default(true),
  createdBy: text('created_by').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const siteSettings = pgTable('site_settings', {
  id: text('id').primaryKey(),
  heroKicker: text('hero_kicker').notNull(),
  heroTitle: text('hero_title').notNull(),
  heroSubtitle: text('hero_subtitle').notNull(),
  eventDate: text('event_date').notNull(),
  eventDateLong: text('event_date_long').notNull(),
  eventLocation: text('event_location').notNull(),
  eventLocationFull: text('event_location_full').notNull(),
  teamName: text('team_name').notNull(),
  makersLabel: text('makers_label').notNull(),
  openingHours: text('opening_hours').notNull(),
  paymentNote: text('payment_note').notNull(),
  kaiserschmarrnTitle: text('kaiserschmarrn_title').notNull(),
  kaiserschmarrnDescription: text('kaiserschmarrn_description').notNull(),
  kaiserschmarrnSmallPriceCents: integer('kaiserschmarrn_small_price_cents').notNull(),
  kaiserschmarrnLargePriceCents: integer('kaiserschmarrn_large_price_cents').notNull(),
  kaiserschmarrnToppingPriceCents: integer('kaiserschmarrn_topping_price_cents').notNull(),
  kaiserschmarrnAllergenNote: text('kaiserschmarrn_allergen_note').notNull(),
  kaiserschmarrnFreshNote: text('kaiserschmarrn_fresh_note').notNull(),
  printsTitle: text('prints_title').notNull(),
  printsDescription: text('prints_description').notNull(),
  infoTitle: text('info_title').notNull(),
  infoDescription: text('info_description').notNull(),
  isPublic: boolean('is_public').notNull().default(true),
  updatedBy: text('updated_by').notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  prints: many(prints),
}));

export const printsRelations = relations(prints, ({ one }) => ({
  author: one(users, {
    fields: [prints.createdBy],
    references: [users.uid],
  }),
}));
