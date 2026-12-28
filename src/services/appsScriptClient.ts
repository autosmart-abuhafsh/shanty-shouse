import type { VillaPhoto } from '../data/galleryData';
import { isValidAppsScriptUrl } from '../utils/assetPath';

export interface BookingRecord {
  bookingRef: string;
  fullName: string;
  whatsappNumber: string;
  checkInDate: string;
  checkOutDate: string;
  nights: number;
  guests: string;
  notes: string;
  status: 'Pending' | 'Confirmed' | 'Cancelled';
  language: 'en' | 'id';
  createdAt: string;
}

export interface ApiResult<T = Record<string, unknown>> {
  ok: boolean;
  error?: string;
  data?: T;
}

async function postToScript<T>(
  scriptUrl: string,
  body: Record<string, unknown>
): Promise<ApiResult<T>> {
  if (!isValidAppsScriptUrl(scriptUrl)) {
    return { ok: false, error: 'URL Apps Script harus HTTPS dari script.google.com.' };
  }
  try {
    const response = await fetch(scriptUrl.trim(), {
      method: 'POST',
      headers: {
        // text/plain avoids CORS preflight OPTIONS requests that Apps Script does not handle
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      return { ok: false, error: `HTTP ${response.status}` };
    }
    const json = (await response.json()) as { ok?: boolean; error?: string } & T;
    if (!json.ok) {
      return { ok: false, error: json.error || 'Request gagal diproses server.' };
    }
    return { ok: true, data: json };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Gagal terhubung ke Apps Script.',
    };
  }
}

export async function checkAppsScriptHealth(scriptUrl: string): Promise<ApiResult> {
  if (!isValidAppsScriptUrl(scriptUrl)) {
    return { ok: false, error: 'URL harus diawali https://script.google.com/...' };
  }
  try {
    const sep = scriptUrl.includes('?') ? '&' : '?';
    const response = await fetch(`${scriptUrl.trim()}${sep}action=health`, {
      method: 'GET',
    });
    const json = (await response.json()) as { ok?: boolean; error?: string };
    return json.ok ? { ok: true, data: json } : { ok: false, error: json.error || 'Unhealthy' };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Koneksi gagal.',
    };
  }
}

export async function fetchRemoteSiteData(
  scriptUrl: string
): Promise<ApiResult<{ config: Record<string, unknown>; gallery: VillaPhoto[] }>> {
  if (!isValidAppsScriptUrl(scriptUrl)) {
    return { ok: false, error: 'Invalid Apps Script URL' };
  }
  try {
    const sep = scriptUrl.includes('?') ? '&' : '?';
    const response = await fetch(`${scriptUrl.trim()}${sep}action=getSiteData`);
    const json = (await response.json()) as {
      ok?: boolean;
      error?: string;
      config?: Record<string, unknown>;
      gallery?: VillaPhoto[];
    };
    if (!json.ok) return { ok: false, error: json.error };
    return {
      ok: true,
      data: {
        config: json.config || {},
        gallery: Array.isArray(json.gallery) ? json.gallery : [],
      },
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Network error',
    };
  }
}

export function remoteLogin(scriptUrl: string, adminId: string, password: string) {
  return postToScript<{ mfaRequired: boolean; preAuthToken: string }>(scriptUrl, {
    action: 'login',
    adminId,
    password,
  });
}

export function remoteVerifyMfa(
  scriptUrl: string,
  preAuthToken: string,
  mfaPassword: string,
  pin: string
) {
  return postToScript<{ token: string; adminId: string; expiresIn: number }>(scriptUrl, {
    action: 'verifyMfa',
    preAuthToken,
    mfaPassword,
    pin,
  });
}

export function remoteLogout(scriptUrl: string, token: string) {
  return postToScript(scriptUrl, { action: 'logout', token });
}

export function remoteSaveSiteData(
  scriptUrl: string,
  token: string,
  config: Record<string, unknown>
) {
  return postToScript<{ updatedAt: string }>(scriptUrl, {
    action: 'saveSiteData',
    token,
    config,
  });
}

export function remoteSaveGallery(scriptUrl: string, token: string, gallery: VillaPhoto[]) {
  return postToScript<{ count: number; updatedAt: string }>(scriptUrl, {
    action: 'saveGallery',
    token,
    gallery,
  });
}

export function remoteCreateBooking(scriptUrl: string, booking: BookingRecord) {
  return postToScript<{ bookingRef: string; createdAt: string }>(scriptUrl, {
    action: 'createBooking',
    booking,
  });
}

export function remoteListBookings(scriptUrl: string, token: string) {
  return postToScript<{ bookings: BookingRecord[] }>(scriptUrl, {
    action: 'listBookings',
    token,
  });
}

export function remoteUpdateBookingStatus(
  scriptUrl: string,
  token: string,
  bookingRef: string,
  status: BookingRecord['status']
) {
  return postToScript(scriptUrl, {
    action: 'updateBookingStatus',
    token,
    bookingRef,
    status,
  });
}
