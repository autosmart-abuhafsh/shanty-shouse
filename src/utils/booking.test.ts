import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppMessage,
  buildWhatsAppUrl,
  calculateNights,
  sanitizePhoneDigits,
  validateBookingForm,
} from './booking';

const sampleConfig = {
  bookingInfo: {
    greeting: "Assalamu'alaikum Shanty's House.",
    closing: 'Mohon informasi ketersediaan villa dan harga terbaik.\n\nTerima kasih.',
    checkInOutNote: '',
    directBookingNote: '',
  },
};

test('sanitizePhoneDigits removes non-numeric characters', () => {
  assert.equal(sanitizePhoneDigits('+62 812-3456-7890'), '6281234567890');
});

test('validateBookingForm catches missing required fields and invalid dates', () => {
  const emptyErrors = validateBookingForm({
    fullName: '',
    whatsappNumber: '',
    checkInDate: '',
    checkOutDate: '',
    guests: '',
    notes: '',
  });
  assert.ok(emptyErrors.fullName);
  assert.ok(emptyErrors.whatsappNumber);
  assert.ok(emptyErrors.checkInDate);
  assert.ok(emptyErrors.checkOutDate);
  assert.ok(emptyErrors.guests);

  const dateErrors = validateBookingForm({
    fullName: 'Raka Pratama',
    whatsappNumber: '081234567890',
    checkInDate: '2027-06-15',
    checkOutDate: '2027-06-15',
    guests: '6',
    notes: '',
  });
  assert.equal(dateErrors.fullName, undefined);
  assert.ok(dateErrors.checkOutDate);
});

test('calculateNights returns exact night count', () => {
  assert.equal(calculateNights('2027-06-10', '2027-06-13'), 3);
  assert.equal(calculateNights('2027-06-13', '2027-06-10'), 0);
});

test('buildWhatsAppMessage includes all reservation details and night count', () => {
  const message = buildWhatsAppMessage(
    {
      fullName: 'Siti Rahma',
      whatsappNumber: '081298765432',
      checkInDate: '2027-07-02',
      checkOutDate: '2027-07-04',
      guests: '5',
      notes: 'Early check-in if available',
    },
    sampleConfig
  );
  assert.match(message, /Assalamu'alaikum Shanty's House\./);
  assert.match(message, /Nama: Siti Rahma/);
  assert.match(message, /\(2 malam\)/);
  assert.match(message, /Jumlah Tamu: 5 orang/);
  assert.match(message, /Catatan: Early check-in if available/);
});

test('buildWhatsAppUrl returns null when owner number is unconfigured', () => {
  assert.equal(buildWhatsAppUrl('', 'Halo'), null);
  assert.equal(
    buildWhatsAppUrl('+62 812-0000-1111', 'Halo Villa'),
    'https://wa.me/6281200001111?text=Halo%20Villa'
  );
});
