import test from 'node:test';
import assert from 'node:assert/strict';
import {
  countPhotosByCategory,
  filterPhotosByCategory,
  resolveSwipeDirection,
  wrapIndex,
} from './gallery';
import { GALLERY_CATEGORIES, VILLA_PHOTOS } from '../data/galleryData';

test('filterPhotosByCategory returns all photos or matching subset', () => {
  const all = filterPhotosByCategory(VILLA_PHOTOS, 'All Photos');
  assert.equal(all.length, 13);

  const bedrooms = filterPhotosByCategory(VILLA_PHOTOS, 'Bedroom');
  assert.equal(bedrooms.length, 2);
  assert.ok(bedrooms.every((p) => p.categories.includes('Bedroom')));

  const night = filterPhotosByCategory(VILLA_PHOTOS, 'Night View');
  assert.ok(night.length >= 5);
});

test('countPhotosByCategory counts each category accurately', () => {
  const counts = countPhotosByCategory(VILLA_PHOTOS, GALLERY_CATEGORIES);
  assert.equal(counts['All Photos'], 13);
  assert.equal(counts['Kitchen & Dining'], 2);
  assert.equal(counts['Bedroom'], 2);
});

test('wrapIndex handles negative and overflow indices circularly', () => {
  assert.equal(wrapIndex(-1, 5), 4);
  assert.equal(wrapIndex(5, 5), 0);
  assert.equal(wrapIndex(2, 5), 2);
  assert.equal(wrapIndex(3, 0), 0);
});

test('resolveSwipeDirection respects drag threshold', () => {
  assert.equal(resolveSwipeDirection(-80, 45), 'next');
  assert.equal(resolveSwipeDirection(80, 45), 'prev');
  assert.equal(resolveSwipeDirection(-20, 45), null);
  assert.equal(resolveSwipeDirection(15, 45), null);
});
