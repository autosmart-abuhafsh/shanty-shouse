import assert from 'node:assert/strict';
import test from 'node:test';
import {
  isValidAppsScriptUrl,
  isValidSafeUrl,
  resolveAssetPath,
} from './assetPath.ts';
import {
  timingSafeEqualStr,
  verifyLocalCredentials,
  verifyLocalMfa,
} from './crypto.ts';

const EXPECTED_ID_HASH =
  '22f48d0616c5b79462ca13e6341dd91c3febe47d342ae228f464eff20bdf8a3b';
const EXPECTED_PASS_HASH =
  '3a687188ca26ef453f4007202eaa2903f084f06916b443f7ffb6ab38d9e9a567';
const EXPECTED_MFA_HASH =
  '73fe98873f60a7e3182b483cb549eab27b6a5ce192bb9d4874f44a1be7408941';
const EXPECTED_PIN_HASH =
  'bf8c66e8aee21b8a52275434b75963bbd3eab0b95ff2bc1f98ec22136ba71127';

test('verifyLocalCredentials accepts exact owner credentials and rejects wrong ones', async () => {
  const ok = await verifyLocalCredentials(
    'adminirawan',
    'villa2026',
    EXPECTED_ID_HASH,
    EXPECTED_PASS_HASH
  );
  assert.equal(ok, true);

  const wrongPass = await verifyLocalCredentials(
    'adminirawan',
    'wrong',
    EXPECTED_ID_HASH,
    EXPECTED_PASS_HASH
  );
  assert.equal(wrongPass, false);

  const wrongId = await verifyLocalCredentials(
    'admin',
    'villa2026',
    EXPECTED_ID_HASH,
    EXPECTED_PASS_HASH
  );
  assert.equal(wrongId, false);
});

test('verifyLocalMfa accepts exact MFA password and PIN and rejects mismatches', async () => {
  const ok = await verifyLocalMfa(
    '292802',
    '292802',
    EXPECTED_MFA_HASH,
    EXPECTED_PIN_HASH
  );
  assert.equal(ok, true);

  const badPin = await verifyLocalMfa(
    '292802',
    '000000',
    EXPECTED_MFA_HASH,
    EXPECTED_PIN_HASH
  );
  assert.equal(badPin, false);
});

test('timingSafeEqualStr matches identical strings only', () => {
  assert.equal(timingSafeEqualStr('abc123', 'abc123'), true);
  assert.equal(timingSafeEqualStr('abc123', 'abc124'), false);
  assert.equal(timingSafeEqualStr('abc', 'abcd'), false);
});

test('resolveAssetPath normalizes relative assets and preserves absolute/data URLs', () => {
  assert.equal(
    resolveAssetPath('/assets/aistudio/photo.jpg'),
    './assets/aistudio/photo.jpg'
  );
  assert.equal(
    resolveAssetPath('./assets/aistudio/photo.jpg'),
    './assets/aistudio/photo.jpg'
  );
  assert.equal(
    resolveAssetPath('https://example.com/photo.jpg'),
    'https://example.com/photo.jpg'
  );
  assert.equal(
    resolveAssetPath('data:image/png;base64,abc'),
    'data:image/png;base64,abc'
  );
});

test('isValidSafeUrl rejects javascript: and accepts https and relative paths', () => {
  assert.equal(isValidSafeUrl('https://share.google/MRC1gHnC9wGysRH3V'), true);
  assert.equal(isValidSafeUrl('./assets/aistudio/a.jpg'), true);
  assert.equal(isValidSafeUrl('javascript:alert(1)'), false);
  assert.equal(isValidSafeUrl('data:text/html,<script>'), false);
});

test('isValidAppsScriptUrl enforces https Google Apps Script hosts', () => {
  assert.equal(
    isValidAppsScriptUrl('https://script.google.com/macros/s/AKfycb/exec'),
    true
  );
  assert.equal(
    isValidAppsScriptUrl('http://script.google.com/macros/s/AKfycb/exec'),
    false
  );
  assert.equal(
    isValidAppsScriptUrl('https://evil.example.com/macros/s/AKfycb/exec'),
    false
  );
});
