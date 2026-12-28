/**
 * SHANTY'S HOUSE — Google Apps Script API Server (code.gs)
 * --------------------------------------------------------
 * Endpoint JSON untuk Website Shanty's House (Vercel / GitHub Pages).
 * Menggunakan Content-Type text/plain dari frontend agar bebas CORS preflight.
 *
 * Aksi GET:
 *   ?action=health
 *   ?action=getSiteData
 *
 * Aksi POST (JSON body):
 *   { action: 'login', adminId, password }
 *   { action: 'verifyMfa', preAuthToken, mfaPassword, pin }
 *   { action: 'logout', token }
 *   { action: 'saveSiteData', token, config: { ... } }
 *   { action: 'saveGallery', token, gallery: [ ... ] }
 *   { action: 'createBooking', booking: { ... } }
 *   { action: 'listBookings', token }
 *   { action: 'updateBookingStatus', token, bookingRef, status }
 */

var SESSION_TTL_SECONDS = 7200; // 2 jam
var PRE_AUTH_TTL_SECONDS = 300; // 5 menit untuk langkah MFA

function doGet(e) {
  try {
    var params = (e && e.parameter) || {};
    var action = String(params.action || 'health');

    if (action === 'health') {
      return jsonResponse_({
        ok: true,
        service: "Shanty's House Apps Script API",
        timestamp: new Date().toISOString(),
      });
    }

    if (action === 'getSiteData') {
      return jsonResponse_({
        ok: true,
        config: readSiteConfig_(),
        gallery: readGallery_(),
      });
    }

    return jsonResponse_({ ok: false, error: 'Unknown GET action' });
  } catch (err) {
    return jsonResponse_({ ok: false, error: String(err && err.message ? err.message : err) });
  }
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var rawBody = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    var payload = JSON.parse(rawBody);
    var action = String(payload.action || '');

    // Auth endpoints (read ScriptProperties / CacheService)
    if (action === 'login') {
      return handleLogin_(payload);
    }
    if (action === 'verifyMfa') {
      return handleVerifyMfa_(payload);
    }
    if (action === 'logout') {
      return handleLogout_(payload);
    }

    // Public booking creation
    if (action === 'createBooking') {
      lock.waitLock(10000);
      return handleCreateBooking_(payload);
    }

    // Admin-only endpoints (wajib token MFA-verified)
    var session = requireAdminSession_(payload.token);
    if (!session) {
      return jsonResponse_({ ok: false, error: 'Unauthorized or expired session. Please login again.' });
    }

    lock.waitLock(10000);
    if (action === 'saveSiteData') {
      return handleSaveSiteData_(payload, session);
    }
    if (action === 'saveGallery') {
      return handleSaveGallery_(payload, session);
    }
    if (action === 'listBookings') {
      return jsonResponse_({ ok: true, bookings: readBookings_() });
    }
    if (action === 'updateBookingStatus') {
      return handleUpdateBookingStatus_(payload, session);
    }

    return jsonResponse_({ ok: false, error: 'Unknown POST action' });
  } catch (err) {
    return jsonResponse_({ ok: false, error: String(err && err.message ? err.message : err) });
  } finally {
    try {
      lock.releaseLock();
    } catch (_) {}
  }
}

function handleLogin_(payload) {
  var props = PropertiesService.getScriptProperties();
  var salt = props.getProperty('AUTH_SALT') || '';
  var expectedId = props.getProperty('ADMIN_ID') || '';
  var expectedHash = props.getProperty('ADMIN_PASSWORD_HASH') || '';

  if (!expectedId || !expectedHash) {
    return jsonResponse_({ ok: false, error: 'Jalankan setupDatabase() di setup.gs terlebih dahulu.' });
  }

  var adminId = String(payload.adminId || '').trim();
  var password = String(payload.password || '');
  var actualHash = hashValue_(salt + ':pass:' + password);

  if (!safeEquals_(adminId, expectedId) || !safeEquals_(actualHash, expectedHash)) {
    return jsonResponse_({ ok: false, error: 'ID Admin atau Password tidak valid.' });
  }

  var preAuthToken = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
  CacheService.getScriptCache().put('preauth:' + preAuthToken, adminId, PRE_AUTH_TTL_SECONDS);

  return jsonResponse_({
    ok: true,
    mfaRequired: true,
    preAuthToken: preAuthToken,
  });
}

function handleVerifyMfa_(payload) {
  var cache = CacheService.getScriptCache();
  var preAuthToken = String(payload.preAuthToken || '');
  var adminId = cache.get('preauth:' + preAuthToken);
  if (!adminId) {
    return jsonResponse_({ ok: false, error: 'Sesi MFA kedaluwarsa. Silakan login ulang.' });
  }

  var props = PropertiesService.getScriptProperties();
  var salt = props.getProperty('AUTH_SALT') || '';
  var expectedMfaHash = props.getProperty('ADMIN_MFA_HASH') || '';
  var expectedPinHash = props.getProperty('ADMIN_PIN_HASH') || '';

  var mfaPass = String(payload.mfaPassword || '').trim();
  var pin = String(payload.pin || '').trim();

  var validMfa = safeEquals_(hashValue_(salt + ':mfa:' + mfaPass), expectedMfaHash);
  var validPin = safeEquals_(hashValue_(salt + ':pin:' + pin), expectedPinHash);

  if (!validMfa || !validPin) {
    return jsonResponse_({ ok: false, error: 'Password MFA atau Kode PIN salah.' });
  }

  cache.remove('preauth:' + preAuthToken);
  var sessionToken = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
  cache.put('session:' + sessionToken, adminId, SESSION_TTL_SECONDS);

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  appendAudit_(ss, adminId, 'LOGIN_MFA_SUCCESS', 'Admin authenticated with MFA + PIN');

  return jsonResponse_({
    ok: true,
    token: sessionToken,
    adminId: adminId,
    expiresIn: SESSION_TTL_SECONDS,
  });
}

function handleLogout_(payload) {
  var token = String(payload.token || '');
  if (token) {
    CacheService.getScriptCache().remove('session:' + token);
  }
  return jsonResponse_({ ok: true });
}

function requireAdminSession_(token) {
  if (!token || typeof token !== 'string') return null;
  return CacheService.getScriptCache().get('session:' + token);
}

function handleSaveSiteData_(payload, adminId) {
  var config = payload.config;
  if (!config || typeof config !== 'object') {
    return jsonResponse_({ ok: false, error: 'Invalid config payload' });
  }

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName('SiteConfig');
  if (!sheet) return jsonResponse_({ ok: false, error: 'Sheet SiteConfig not found' });

  var now = new Date().toISOString();
  var keys = Object.keys(config);
  var rows = [['key', 'value', 'updatedAt']];

  for (var i = 0; i < keys.length; i++) {
    var k = keys[i];
    var v = config[k];
    var serialized = typeof v === 'string' ? v : JSON.stringify(v);
    rows.push([sanitizeCell_(k), sanitizeCell_(serialized), now]);
  }

  sheet.clearContents();
  sheet.getRange(1, 1, rows.length, 3).setValues(rows);
  appendAudit_(ss, adminId, 'SAVE_SITE_CONFIG', 'Updated ' + keys.length + ' keys');

  return jsonResponse_({ ok: true, updatedAt: now });
}

function handleSaveGallery_(payload, adminId) {
  var gallery = payload.gallery;
  if (!Array.isArray(gallery)) {
    return jsonResponse_({ ok: false, error: 'Invalid gallery array' });
  }

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName('Gallery');
  if (!sheet) return jsonResponse_({ ok: false, error: 'Sheet Gallery not found' });

  var now = new Date().toISOString();
  var rows = [['id', 'src', 'title', 'caption', 'alt', 'primaryType', 'categories', 'orientation', 'updatedAt']];

  for (var i = 0; i < gallery.length; i++) {
    var item = gallery[i];
    rows.push([
      sanitizeCell_(item.id),
      sanitizeCell_(validateSafeUrl_(item.src)),
      sanitizeCell_(item.title),
      sanitizeCell_(item.caption),
      sanitizeCell_(item.alt),
      sanitizeCell_(item.primaryType),
      sanitizeCell_(JSON.stringify(item.categories || [])),
      sanitizeCell_(item.orientation || 'landscape'),
      now,
    ]);
  }

  sheet.clearContents();
  sheet.getRange(1, 1, rows.length, 9).setValues(rows);
  appendAudit_(ss, adminId, 'SAVE_GALLERY', 'Saved ' + gallery.length + ' photos');

  return jsonResponse_({ ok: true, count: gallery.length, updatedAt: now });
}

function handleCreateBooking_(payload) {
  var b = payload.booking;
  if (!b || !b.fullName || !b.checkInDate || !b.checkOutDate) {
    return jsonResponse_({ ok: false, error: 'Missing required booking fields' });
  }

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName('Bookings');
  if (!sheet) return jsonResponse_({ ok: false, error: 'Sheet Bookings not found' });

  var bookingRef = String(b.bookingRef || 'SH-' + Date.now());
  var createdAt = String(b.createdAt || new Date().toISOString());

  sheet.appendRow([
    sanitizeCell_(bookingRef),
    sanitizeCell_(b.fullName),
    sanitizeCell_(b.whatsappNumber),
    sanitizeCell_(b.checkInDate),
    sanitizeCell_(b.checkOutDate),
    Number(b.nights || 0),
    Number(b.guests || 1),
    sanitizeCell_(b.notes || ''),
    'Pending',
    sanitizeCell_(b.language || 'id'),
    createdAt,
  ]);

  appendAudit_(ss, 'guest', 'CREATE_BOOKING', bookingRef + ' (' + b.fullName + ')');
  return jsonResponse_({ ok: true, bookingRef: bookingRef, createdAt: createdAt });
}

function handleUpdateBookingStatus_(payload, adminId) {
  var ref = String(payload.bookingRef || '');
  var status = String(payload.status || '');
  var allowed = ['Pending', 'Confirmed', 'Cancelled'];
  if (!ref || allowed.indexOf(status) === -1) {
    return jsonResponse_({ ok: false, error: 'Invalid bookingRef or status' });
  }

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName('Bookings');
  if (!sheet) return jsonResponse_({ ok: false, error: 'Sheet Bookings not found' });

  var data = sheet.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    if (String(data[i][0]) === ref) {
      sheet.getRange(i + 1, 9).setValue(status);
      appendAudit_(ss, adminId, 'UPDATE_BOOKING', ref + ' -> ' + status);
      return jsonResponse_({ ok: true, bookingRef: ref, status: status });
    }
  }
  return jsonResponse_({ ok: false, error: 'Booking reference not found' });
}

function readSiteConfig_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName('SiteConfig');
  if (!sheet || sheet.getLastRow() < 2) return {};
  var values = sheet.getRange(2, 1, sheet.getLastRow() - 1, 2).getValues();
  var result = {};
  for (var i = 0; i < values.length; i++) {
    var k = String(values[i][0] || '');
    var raw = String(values[i][1] || '');
    if (!k) continue;
    try {
      result[k] = raw.startsWith('{') || raw.startsWith('[') ? JSON.parse(raw) : raw;
    } catch (_) {
      result[k] = raw;
    }
  }
  return result;
}

function readGallery_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName('Gallery');
  if (!sheet || sheet.getLastRow() < 2) return [];
  var values = sheet.getRange(2, 1, sheet.getLastRow() - 1, 8).getValues();
  var list = [];
  for (var i = 0; i < values.length; i++) {
    var r = values[i];
    if (!r[0] || !r[1]) continue;
    var cats = [];
    try {
      cats = JSON.parse(String(r[6] || '[]'));
    } catch (_) {}
    list.push({
      id: String(r[0]),
      src: String(r[1]),
      title: String(r[2]),
      caption: String(r[3]),
      alt: String(r[4]),
      primaryType: String(r[5]),
      categories: cats,
      orientation: String(r[7] || 'landscape'),
    });
  }
  return list;
}

function readBookings_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName('Bookings');
  if (!sheet || sheet.getLastRow() < 2) return [];
  var values = sheet.getRange(2, 1, sheet.getLastRow() - 1, 11).getValues();
  var list = [];
  for (var i = values.length - 1; i >= 0; i--) {
    var r = values[i];
    list.push({
      bookingRef: String(r[0]),
      fullName: String(r[1]),
      whatsappNumber: String(r[2]),
      checkInDate: String(r[3]),
      checkOutDate: String(r[4]),
      nights: Number(r[5] || 0),
      guests: String(r[6]),
      notes: String(r[7] || ''),
      status: String(r[8] || 'Pending'),
      language: String(r[9] || 'id'),
      createdAt: String(r[10] || ''),
    });
  }
  return list;
}

function sanitizeCell_(value) {
  var s = String(value == null ? '' : value);
  if (/^[=+\-@\t\r]/.test(s)) {
    return "'" + s;
  }
  return s;
}

function validateSafeUrl_(url) {
  var s = String(url || '').trim();
  if (s.startsWith('./') || s.startsWith('/') || /^https?:\/\//i.test(s)) {
    return s;
  }
  return '';
}

function hashValue_(input) {
  var raw = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, input, Utilities.Charset.UTF_8);
  var hex = '';
  for (var i = 0; i < raw.length; i++) {
    var b = (raw[i] + 256) % 256;
    hex += ('0' + b.toString(16)).slice(-2);
  }
  return hex;
}

function safeEquals_(a, b) {
  var sa = String(a);
  var sb = String(b);
  if (sa.length !== sb.length) return false;
  var diff = 0;
  for (var i = 0; i < sa.length; i++) {
    diff |= sa.charCodeAt(i) ^ sb.charCodeAt(i);
  }
  return diff === 0;
}

function appendAudit_(ss, actor, action, detail) {
  var sheet = ss.getSheetByName('AuditLogs');
  if (!sheet) return;
  sheet.appendRow([new Date().toISOString(), sanitizeCell_(actor), sanitizeCell_(action), sanitizeCell_(detail)]);
}

function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}
