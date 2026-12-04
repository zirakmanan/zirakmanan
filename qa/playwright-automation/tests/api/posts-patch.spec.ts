import { test, expect, type APIResponse } from '@playwright/test';

const apiBaseUrl = 'https://jsonplaceholder.typicode.com';

type Post = {
  userId: number;
  id: number;
  title: string;
  body: string;
};

function isPost(value: unknown): value is Post {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const post = value as Record<string, unknown>;

  return (
    typeof post.userId === 'number' &&
    Number.isInteger(post.userId) &&
    post.userId > 0 &&
    typeof post.id === 'number' &&
    Number.isInteger(post.id) &&
    post.id > 0 &&
    typeof post.title === 'string' &&
    post.title.trim().length > 0 &&
    typeof post.body === 'string' &&
    post.body.trim().length > 0
  );
}

function expectJsonResponse(response: APIResponse, status: number) {
  expect(response.status()).toBe(status);
  expect(response.headers()['content-type']).toContain('application/json');
}

test('PATCH /posts/1 partially updates a post', async ({ request }) => {
  const originalResponse = await request.get(`${apiBaseUrl}/posts/1`);
  expectJsonResponse(originalResponse, 200);

  const originalPayload: unknown = await originalResponse.json();
  expect(isPost(originalPayload)).toBe(true);
  if (!isPost(originalPayload)) {
    throw new Error('GET /posts/1 returned an invalid post payload.');
  }

  const updatedTitle = 'Playwright PATCH API test';
  const response = await request.patch(`${apiBaseUrl}/posts/1`, {
    data: { title: updatedTitle },
  });
  expectJsonResponse(response, 200);

  const patchedPayload: unknown = await response.json();
  expect(isPost(patchedPayload)).toBe(true);
  if (!isPost(patchedPayload)) {
    throw new Error('PATCH /posts/1 returned an invalid post payload.');
  }

  expect(patchedPayload).toMatchObject({
    id: originalPayload.id,
    userId: originalPayload.userId,
    title: updatedTitle,
    body: originalPayload.body,
  });
});
