/**
 * SHANTY'S HOUSE — Google Apps Script Database Setup (setup.gs)
 * -------------------------------------------------------------
 * Cara Penggunaan:
 * 1. Buat Google Spreadsheet baru (misal: "Shantys House Database").
 * 2. Buka menu Extensions > Apps Script.
 * 3. Buat 2 file script: `setup.gs` (paste file ini) dan `code.gs`.
 * 4. Jalankan fungsi `setupDatabase()` sekali, lalu setujui izin Google.
 * 5. Setelah selesai, Deploy > New Deployment > Web App
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 6. Salin URL Web App (`https://script.google.com/macros/s/.../exec`)
 *    dan tempel di Dashboard Admin website -> Tab Database.
 *
 * CATATAN KEAMANAN:
 * Ganti nilai default `ADMIN_PASS`, `MFA_PASS`, dan `MFA_PIN` di fungsi
 * `setupDatabase()` sebelum dipublikasikan secara luas.
 */

function setupDatabase() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) {
    throw new Error('Jalankan setupDatabase() dari Apps Script yang terikat ke Google Spreadsheet.');
  }

  // 1. Buat sheet SiteConfig
  var configSheet = ensureSheet_(ss, 'SiteConfig', ['key', 'value', 'updatedAt']);
  if (configSheet.getLastRow() === 1) {
    var now = new Date().toISOString();
    var initialRows = [
      ['brandName', "Shanty's House", now],
      ['tagline', 'Where Luxury Meets Nature.', now],
      ['whatsappNumber', '', now],
      ['whatsappDisplay', '', now],
      ['instagramUrl', '', now],
      ['fullAddress', 'Jl. Nitijayin No.31, Dusun Grinting, Bulukerto, Batu, Bumiaji, Kota Batu, Jawa Timur 65334, Indonesia', now],
      ['googleMapsUrl', 'https://share.google/MRC1gHnC9wGysRH3V', now],
      ['ratingScore', '4.7', now],
      ['ratingCount', '111', now],
      ['propertyType', 'Private Villa', now],
      ['bedrooms', '3', now],
      ['referenceAreaSqm', '~120 m²', now],
    ];
    configSheet.getRange(2, 1, initialRows.length, 3).setValues(initialRows);
  }

  // 2. Buat sheet Gallery
  ensureSheet_(ss, 'Gallery', ['id', 'src', 'title', 'caption', 'alt', 'primaryType', 'categories', 'orientation', 'updatedAt']);

  // 3. Buat sheet Bookings
  ensureSheet_(ss, 'Bookings', [
    'bookingRef',
    'fullName',
    'whatsappNumber',
    'checkInDate',
    'checkOutDate',
    'nights',
    'guests',
    'notes',
    'status',
    'language',
    'createdAt',
  ]);

  // 4. Buat sheet AuditLogs
  ensureSheet_(ss, 'AuditLogs', ['timestamp', 'actor', 'action', 'detail']);

  // 5. Simpan kredensial Admin ter-hash di Script Properties (server-side only)
  var props = PropertiesService.getScriptProperties();
  var salt = props.getProperty('AUTH_SALT');
  if (!salt) {
    salt = Utilities.getUuid().replace(/-/g, '');
    props.setProperty('AUTH_SALT', salt);
  }

  // Kredensial awal sesuai konfigurasi pemilik (disimpan sebagai SHA-256 hash)
  var ADMIN_ID = 'adminirawan';
  var ADMIN_PASS = 'villa2026';
  var MFA_PASS = '292802';
  var MFA_PIN = '292802';

  props.setProperty('ADMIN_ID', ADMIN_ID);
  props.setProperty('ADMIN_PASSWORD_HASH', sha256Hex_(salt + ':pass:' + ADMIN_PASS));
  props.setProperty('ADMIN_MFA_HASH', sha256Hex_(salt + ':mfa:' + MFA_PASS));
  props.setProperty('ADMIN_PIN_HASH', sha256Hex_(salt + ':pin:' + MFA_PIN));

  logAudit_(ss, 'system', 'SETUP', 'Database & ScriptProperties initialized');
  Logger.log("Setup Shanty's House selesai! Sheet & kredensial ter-hash telah siap.");
}

function ensureSheet_(ss, name, headers) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    var headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange.setBackground('#151515');
    headerRange.setFontColor('#B99A68');
    headerRange.setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function sha256Hex_(input) {
  var raw = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, input, Utilities.Charset.UTF_8);
  var hex = '';
  for (var i = 0; i < raw.length; i++) {
    var b = (raw[i] + 256) % 256;
    hex += ('0' + b.toString(16)).slice(-2);
  }
  return hex;
}

function logAudit_(ss, actor, action, detail) {
  var sheet = ss.getSheetByName('AuditLogs');
  if (!sheet) return;
  sheet.appendRow([new Date().toISOString(), String(actor), String(action), String(detail)]);
}
