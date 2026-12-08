import { test, expect, type APIResponse } from '@playwright/test';

const apiBaseUrl = 'https://jsonplaceholder.typicode.com';

type Album = {
  userId: number;
  id: number;
  title: string;
};

function isAlbum(value: unknown): value is Album {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const album = value as Record<string, unknown>;

  return (
    typeof album.userId === 'number' &&
    Number.isInteger(album.userId) &&
    album.userId > 0 &&
    typeof album.id === 'number' &&
    Number.isInteger(album.id) &&
    album.id > 0 &&
    typeof album.title === 'string' &&
    album.title.trim().length > 0
  );
}

function isAlbumList(value: unknown): value is Album[] {
  return Array.isArray(value) && value.every(isAlbum);
}

function expectJsonResponse(response: APIResponse, status: number) {
  expect(response.status()).toBe(status);
  expect(response.headers()['content-type']).toContain('application/json');
}

test.describe('JSONPlaceholder Albums API', () => {
  test('GET /albums returns a valid collection with unique IDs', async ({ request }) => {
    const response = await request.get(`${apiBaseUrl}/albums`);
    expectJsonResponse(response, 200);

    const albums: unknown = await response.json();
    expect(isAlbumList(albums)).toBe(true);
    if (!isAlbumList(albums)) {
      throw new Error('GET /albums returned an invalid albums payload.');
    }

    expect(albums.length).toBeGreaterThan(0);
    expect(new Set(albums.map((album) => album.id)).size).toBe(albums.length);
  });
});
