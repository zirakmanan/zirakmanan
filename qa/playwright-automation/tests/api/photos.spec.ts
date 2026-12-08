import { test, expect } from '@playwright/test';

const apiBaseUrl = 'https://jsonplaceholder.typicode.com';

type Photo = {
  albumId: number;
  id: number;
  title: string;
  url: string;
  thumbnailUrl: string;
};

function isHttpUrl(value: unknown): value is string {
  if (typeof value !== 'string') {
    return false;
  }

  try {
    const url = new URL(value);
    return (url.protocol === 'http:' || url.protocol === 'https:') && url.hostname.length > 0;
  } catch {
    return false;
  }
}

function isPhoto(value: unknown): value is Photo {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const photo = value as Record<string, unknown>;

  return (
    typeof photo.albumId === 'number' &&
    Number.isInteger(photo.albumId) &&
    photo.albumId > 0 &&
    typeof photo.id === 'number' &&
    Number.isInteger(photo.id) &&
    photo.id > 0 &&
    typeof photo.title === 'string' &&
    photo.title.trim().length > 0 &&
    isHttpUrl(photo.url) &&
    isHttpUrl(photo.thumbnailUrl)
  );
}

function isPhotoList(value: unknown): value is Photo[] {
  return Array.isArray(value) && value.every(isPhoto);
}

test('GET /photos filters by album and returns valid photo contracts', async ({ request }) => {
  const response = await request.get(`${apiBaseUrl}/photos`, {
    params: { albumId: 1 },
  });

  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('application/json');

  const photos: unknown = await response.json();
  expect(isPhotoList(photos)).toBe(true);
  if (!isPhotoList(photos)) {
    throw new Error('GET /photos?albumId=1 returned an invalid photos payload.');
  }

  expect(photos.length).toBeGreaterThan(0);
  expect(photos.every((photo) => photo.albumId === 1)).toBe(true);
});
