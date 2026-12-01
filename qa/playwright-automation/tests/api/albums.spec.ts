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

function expectJsonResponse(response: APIResponse, status: number) {
  expect(response.status()).toBe(status);
  expect(response.headers()['content-type']).toContain('application/json');
}

test.describe('JSONPlaceholder Albums API', () => {
  test('GET /albums/1 returns a valid album', async ({ request }) => {
    const response = await request.get(`${apiBaseUrl}/albums/1`);
    expectJsonResponse(response, 200);

    const album: unknown = await response.json();
    expect(isAlbum(album)).toBe(true);
    if (!isAlbum(album)) {
      throw new Error('GET /albums/1 returned an invalid album payload.');
    }

    expect(album.id).toBe(1);
  });
});
