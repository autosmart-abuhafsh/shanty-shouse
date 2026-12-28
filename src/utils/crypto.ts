/**
 * SHA-256 hashing utility using Web Crypto API (browser-native).
 * Used for local/static mode verification when Google Apps Script is not yet connected.
 * For production public sites, connect Google Apps Script (`code.gs`) so auth is verified server-side.
 */

export async function sha256Hex(message: string): Promise<string> {
  const data = new TextEncoder().encode(message);
  const digest = await crypto.subtle.digest('SHA-256', data);
  const bytes = new Uint8Array(digest);
  let hex = '';
  for (let i = 0; i < bytes.length; i++) {
    hex += bytes[i].toString(16).padStart(2, '0');
  }
  return hex;
}

export function timingSafeEqualStr(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

const LOCAL_SALT = 'shantys-house-bumiaji-v1';

// Precomputed SHA-256 digests of the owner-requested initial credentials
// (computed via SHA-256 of `${LOCAL_SALT}:${scope}:${value}` in setup check).
export async function verifyLocalCredentials(
  adminId: string,
  password: string,
  expectedIdHash: string,
  expectedPasswordHash: string
): Promise<boolean> {
  const idHash = await sha256Hex(`${LOCAL_SALT}:id:${adminId.trim()}`);
  const passHash = await sha256Hex(`${LOCAL_SALT}:pass:${password}`);
  return (
    timingSafeEqualStr(idHash, expectedIdHash) &&
    timingSafeEqualStr(passHash, expectedPasswordHash)
  );
}

export async function verifyLocalMfa(
  mfaPassword: string,
  pin: string,
  expectedMfaHash: string,
  expectedPinHash: string
): Promise<boolean> {
  const mfaHash = await sha256Hex(`${LOCAL_SALT}:mfa:${mfaPassword.trim()}`);
  const pinHash = await sha256Hex(`${LOCAL_SALT}:pin:${pin.trim()}`);
  return (
    timingSafeEqualStr(mfaHash, expectedMfaHash) &&
    timingSafeEqualStr(pinHash, expectedPinHash)
  );
}
