import type { GalleryCategory, VillaPhoto } from '../data/galleryData';

export function filterPhotosByCategory(
  photos: VillaPhoto[],
  category: GalleryCategory
): VillaPhoto[] {
  if (category === 'All Photos') {
    return photos;
  }
  return photos.filter((photo) => photo.categories.includes(category));
}

export function countPhotosByCategory(
  photos: VillaPhoto[],
  categories: GalleryCategory[]
): Record<GalleryCategory, number> {
  const counts = {} as Record<GalleryCategory, number>;
  for (const cat of categories) {
    counts[cat] = filterPhotosByCategory(photos, cat).length;
  }
  return counts;
}

export function wrapIndex(index: number, total: number): number {
  if (total <= 0) return 0;
  return ((index % total) + total) % total;
}

export function resolveSwipeDirection(
  deltaX: number,
  thresholdPx = 45
): 'next' | 'prev' | null {
  if (deltaX <= -thresholdPx) return 'next';
  if (deltaX >= thresholdPx) return 'prev';
  return null;
}
