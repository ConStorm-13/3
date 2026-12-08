import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_SITE_SETTINGS,
  STARTER_PRINT_PRODUCTS,
  calculateKaiserschmarrnPriceCents,
  clampStockCount,
  createPrintDocId,
  emailToAdminId,
  filterPrintProducts,
  formatEuro,
  formatStockLabel,
  mergeSiteSettings,
  parseColorsInput,
  parseEuroInputToCents,
  parseStockInput,
  siteSettingsToFormInput,
  validateAdminForm,
  validatePrintForm,
  validateSiteSettingsForm,
} from './bazaar';

test('formatEuro and dynamic Kaiserschmarrn stand pricing calculate accurately', () => {
  assert.equal(formatEuro(350), '3,50 €');
  assert.equal(calculateKaiserschmarrnPriceCents('klein', 'puderzucker'), 350);
  assert.equal(calculateKaiserschmarrnPriceCents('gross', 'apfelmus'), 550);

  const customPricing = {
    kaiserschmarrnSmallPriceCents: 300,
    kaiserschmarrnLargePriceCents: 450,
    kaiserschmarrnToppingPriceCents: 75,
  };
  assert.equal(calculateKaiserschmarrnPriceCents('klein', 'puderzucker', customPricing), 300);
  assert.equal(calculateKaiserschmarrnPriceCents('gross', 'zwetschgen', customPricing), 525);
});

test('stock helpers format and clamp stockCount safely', () => {
  assert.equal(formatStockLabel(0), 'Ausverkauft');
  assert.equal(formatStockLabel(1), 'Noch 1 Stück');
  assert.equal(formatStockLabel(7), 'Noch 7 Stück');
  assert.equal(clampStockCount(-5), 0);
  assert.equal(clampStockCount(1500), 999);
  assert.equal(parseStockInput('0'), 0);
  assert.equal(parseStockInput('14'), 14);
  assert.equal(parseStockInput('-1'), null);
  assert.equal(parseStockInput('1000'), null);
  assert.equal(parseStockInput('2.5'), null);
});

test('emailToAdminId and createPrintDocId produce Firestore-safe document IDs', () => {
  const adminId = emailToAdminId('Bastian.Mueller@gmail.com');
  assert.equal(adminId, 'bastian_mueller_gmail_com');
  assert.match(adminId, /^[a-zA-Z0-9_-]+$/);

  const printId = createPrintDocId('Weihnachtsstern Größe M!', '1734000000');
  assert.equal(printId, 'weihnachtsstern-groesse-m-1734000000');
  assert.match(printId, /^[a-zA-Z0-9_-]+$/);
});

test('parseEuroInputToCents and parseColorsInput normalize user input safely', () => {
  assert.equal(parseEuroInputToCents('4,50'), 450);
  assert.equal(parseEuroInputToCents('4.50 €'), 450);
  assert.equal(parseEuroInputToCents('6'), 600);
  assert.equal(parseEuroInputToCents('abc'), null);
  assert.deepEqual(
    parseColorsInput('Tannengrün, Gold-Seide, tannengrün, , Schneeweiß'),
    ['Tannengrün', 'Gold-Seide', 'Schneeweiß']
  );
  assert.equal(parseColorsInput('a,b,c,d,e,f,g,h,i,j').length, 8);
});

test('validatePrintForm validates stockCount, price, and rejects unsafe URLs', () => {
  const invalid = validatePrintForm({
    name: 'A',
    category: 'deko',
    description: 'Kurz',
    priceEuroText: '0,10',
    stockCountText: '-3',
    colorsText: '   ',
    printTimeLabel: '1',
    makerName: 'B',
    imageUrl: 'javascript:alert(1)',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.priceEuroText);
  assert.ok(invalid.errors.stockCountText);
  assert.ok(invalid.errors.imageUrl);

  const valid = validatePrintForm({
    name: 'Mini-Schneemann',
    category: 'deko',
    description: 'Selbst konstruierter Schneemann aus weißem PLA-Filament.',
    priceEuroText: '4,50',
    stockCountText: '6',
    colorsText: 'Schneeweiß, Tannengrün',
    printTimeLabel: '1,5 Std. Druckzeit',
    makerName: 'Bastian & Constantin',
    imageUrl: 'https://example.com/schneemann.jpg',
  });
  assert.equal(valid.valid, true);
  assert.equal(valid.payload?.priceCents, 450);
  assert.equal(valid.payload?.stockCount, 6);
  assert.equal(valid.payload?.isPublic, true);
});

test('validateSiteSettingsForm round-trips defaults and catches invalid prices', () => {
  const defaultForm = siteSettingsToFormInput(DEFAULT_SITE_SETTINGS);
  const ok = validateSiteSettingsForm({
    ...defaultForm,
    kaiserschmarrnSmallPriceEuro: '3,00',
    kaiserschmarrnLargePriceEuro: '4,50',
    kaiserschmarrnToppingPriceEuro: '0,50',
    eventLocationFull: 'SGG Niederaltaich · Aula Erdgeschoss',
  });
  assert.equal(ok.valid, true);
  assert.equal(ok.payload?.kaiserschmarrnSmallPriceCents, 300);
  assert.equal(ok.payload?.kaiserschmarrnLargePriceCents, 450);

  const bad = validateSiteSettingsForm({
    ...defaultForm,
    heroTitle: 'X',
    kaiserschmarrnSmallPriceEuro: 'abc',
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.heroTitle);
  assert.ok(bad.errors.kaiserschmarrnSmallPriceEuro);

  const merged = mergeSiteSettings({
    eventDate: '23.12.2026',
    kaiserschmarrnLargePriceCents: 480,
  });
  assert.equal(merged.eventDate, '23.12.2026');
  assert.equal(merged.kaiserschmarrnLargePriceCents, 480);
  assert.equal(merged.heroTitle, DEFAULT_SITE_SETTINGS.heroTitle);
});

test('validateAdminForm and filterPrintProducts work accurately', () => {
  const good = validateAdminForm('Bastian@Example.de', 'Bastian');
  assert.equal(good.valid, true);
  assert.equal(good.normalized?.id, 'bastian_example_de');
  assert.equal(filterPrintProducts(STARTER_PRINT_PRODUCTS, 'deko').length, 2);
});
