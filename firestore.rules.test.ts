import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const rulesSource = fs.readFileSync(new URL('./firestore.rules', import.meta.url), 'utf8');
const blueprint = JSON.parse(
  fs.readFileSync(new URL('./firebase-blueprint.json', import.meta.url), 'utf8')
);

test('firestore.rules starts with rules_version 2 and global default-deny safety net', () => {
  assert.match(rulesSource, /rules_version = '2';/);
  assert.match(rulesSource, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;\s*\}/);
});

test('every blueprint collection has a matching rule block in firestore.rules', () => {
  const paths = Object.keys(blueprint.firestore);
  assert.deepEqual(paths.sort(), ['/admins/{adminId}', '/prints/{printId}', '/settings/{settingId}']);
  assert.match(rulesSource, /match \/prints\/\{printId\}/);
  assert.match(rulesSource, /match \/settings\/\{settingId\}/);
  assert.match(rulesSource, /match \/admins\/\{adminId\}/);
});

test('stockCount and SiteSettings validation gates are enforced in firestore.rules', () => {
  assert.match(rulesSource, /data\.stockCount is int/);
  assert.match(rulesSource, /data\.stockCount >= 0/);
  assert.match(rulesSource, /data\.stockCount <= 999/);
  assert.match(rulesSource, /function isValidSiteSettings\(data\)/);
  assert.match(rulesSource, /settingId == 'site'/);
  assert.match(rulesSource, /allow list: if false;/);
});

test('Dirty Dozen security gates remain active in firestore.rules', () => {
  assert.match(rulesSource, /request\.auth\.token\.email_verified == true/);
  assert.match(rulesSource, /eidconstantin12@gmail\.com/);
  assert.match(rulesSource, /exists\(\/databases\/\$\(database\)\/documents\/admins\//);
  assert.match(rulesSource, /data\.keys\(\)\.hasAll/);
  assert.match(rulesSource, /data\.keys\(\)\.hasOnly/);
  assert.match(rulesSource, /affectedKeys\(\)\.hasOnly/);
  assert.match(rulesSource, /incoming\(\)\.createdBy == request\.auth\.uid/);
  assert.match(rulesSource, /incoming\(\)\.createdAt == request\.time/);
  assert.match(rulesSource, /incoming\(\)\.updatedAt == request\.time/);
  assert.match(rulesSource, /incoming\(\)\.createdBy == existing\(\)\.createdBy/);
  assert.match(rulesSource, /incoming\(\)\.createdAt == existing\(\)\.createdAt/);

  const blueprintPattern = blueprint.entities.PrintItem.properties.imageUrl.pattern;
  assert.equal(blueprintPattern, '^(|https://.+|/src/assets/images/.+)$');
  assert.ok(rulesSource.includes(blueprintPattern));

  assert.match(rulesSource, /isValidId\(printId\)/);
  assert.match(rulesSource, /isValidId\(adminId\)/);
  assert.match(rulesSource, /data\.colors\.size\(\) <= 8/);
  assert.match(rulesSource, /allow list: if isVerified\(\) && isAdmin\(\);/);
  assert.match(rulesSource, /allow list: if existing\(\)\.isPublic == true \|\| isAdmin\(\);/);
  assert.match(rulesSource, /allow update: if false;/);
});
