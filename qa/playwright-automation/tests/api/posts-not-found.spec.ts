import { test, expect } from '@playwright/test';

const apiBaseUrl = 'https://jsonplaceholder.typicode.com';

test('GET /posts/101 returns 404 for a nonexistent post', async ({ request }) => {
  const response = await request.get(`${apiBaseUrl}/posts/101`);
  expect(response.status()).toBe(404);
});
