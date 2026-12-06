import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  HOTEL_IMAGES,
  ROOM_FILES,
  hotelImagePlan,
  seedImageUrl,
} from '../prisma/seed-images.data.js';

/**
 * Guards the contract between the seed data and the hosted files: a typo in a filename
 * would otherwise only surface as a broken image after a production seed run.
 */
const IMAGE_DIR = fileURLToPath(
  new URL('../../frontend/public/images/hotels/', import.meta.url),
);

const EXPECTED_HOTELS = [
  'hotel-nord',
  'palacio-belmonte',
  'pousada-da-serra',
  'casa-lopez',
  'bellavista',
  'schloss-hof',
  'the-larkspur-hotel',
  'casa-do-douro',
  'casa-verde',
  'miradouro',
];

describe('seed-images data', () => {
  it('covers exactly the ten published hotels with three photos each', () => {
    expect(Object.keys(HOTEL_IMAGES).sort()).toEqual(
      [...EXPECTED_HOTELS].sort(),
    );
    for (const [slug, photos] of Object.entries(HOTEL_IMAGES)) {
      expect(photos, slug).toHaveLength(3);
      expect(
        photos.map((photo) => photo.file),
        slug,
      ).toEqual([`${slug}-1.jpg`, `${slug}-2.jpg`, `${slug}-3.jpg`]);
      for (const photo of photos) {
        expect(photo.alt.trim().length, photo.file).toBeGreaterThan(20);
      }
    }
  });

  it('uses two distinct room files', () => {
    expect(ROOM_FILES.map((file) => file.file)).toEqual([
      'rooms-1.jpg',
      'rooms-2.jpg',
    ]);
    expect(new Set(ROOM_FILES.map((file) => file.file)).size).toBe(2);
  });

  it('points every URL at a file that exists on disk', () => {
    expect(existsSync(IMAGE_DIR), IMAGE_DIR).toBe(true);

    for (const [slug, photos] of Object.entries(HOTEL_IMAGES)) {
      for (const photo of photos) {
        const path = join(IMAGE_DIR, photo.file);
        expect(existsSync(path), `${slug}: ${path}`).toBe(true);
        expect(statSync(path).size, photo.file).toBeGreaterThan(10_000);
        expect(seedImageUrl(photo.file)).toContain(`/${photo.file}`);
      }
    }
  });

  it('builds a unique, cover-first plan per hotel', () => {
    for (const slug of EXPECTED_HOTELS) {
      const plan = hotelImagePlan(slug, 3);
      const files = plan.map((image) => image.file);

      expect(new Set(files).size, `${slug} duplicates a URL`).toBe(
        files.length,
      );
      expect(plan[0]?.file).toBe(`${slug}-1.jpg`);
      expect(
        plan.filter((image) => image.roomIndex === undefined),
      ).toHaveLength(3);

      // Room files attach to real room indexes and never repeat within the hotel.
      const roomIndexes = plan
        .filter((image) => image.roomIndex !== undefined)
        .map((image) => image.roomIndex);
      expect(roomIndexes).toEqual([0, 1]);
    }

    // A one-room hotel gets one room photo; unknown slugs are left alone.
    expect(hotelImagePlan('bellavista', 1).map((image) => image.file)).toEqual([
      'bellavista-1.jpg',
      'bellavista-2.jpg',
      'bellavista-3.jpg',
      'rooms-1.jpg',
    ]);
    expect(hotelImagePlan('the-barn-at-fen-end', 1)).toEqual([]);
  });
});
