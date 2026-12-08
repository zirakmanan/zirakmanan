import { test, expect, type APIResponse } from '@playwright/test';

const apiBaseUrl = 'https://jsonplaceholder.typicode.com';

type Comment = {
  postId: number;
  id: number;
  name: string;
  email: string;
  body: string;
};

function isCommentList(value: unknown): value is Comment[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item) =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as Record<string, unknown>).postId === 'number' &&
        Number.isInteger((item as Record<string, unknown>).postId) &&
        typeof (item as Record<string, unknown>).id === 'number' &&
        Number.isInteger((item as Record<string, unknown>).id) &&
        typeof (item as Record<string, unknown>).name === 'string' &&
        (item as Record<string, unknown>).name !== '' &&
        typeof (item as Record<string, unknown>).email === 'string' &&
        (item as Record<string, unknown>).email !== '' &&
        typeof (item as Record<string, unknown>).body === 'string' &&
        (item as Record<string, unknown>).body !== ''
    )
  );
}

function expectJsonResponse(response: APIResponse, status: number) {
  expect(response.status()).toBe(status);
  expect(response.headers()['content-type']).toContain('application/json');
}

test.describe('JSONPlaceholder Comments API filtering', () => {
  test('GET /comments filters results by postId', async ({ request }) => {
    const response = await request.get(`${apiBaseUrl}/comments`, {
      params: { postId: 1 },
    });
    expectJsonResponse(response, 200);

    const comments: unknown = await response.json();
    expect(isCommentList(comments)).toBe(true);
    if (!isCommentList(comments)) {
      throw new Error('GET /comments?postId=1 returned an invalid comments payload.');
    }

    expect(comments.length).toBeGreaterThan(0);
    expect(comments.every((comment) => comment.postId === 1)).toBe(true);
    expect(new Set(comments.map((comment) => comment.id)).size).toBe(comments.length);
  });

  test('GET /comments returns an empty list for an unmatched postId', async ({ request }) => {
    const response = await request.get(`${apiBaseUrl}/comments`, {
      params: { postId: 9999 },
    });
    expectJsonResponse(response, 200);

    const comments: unknown = await response.json();
    expect(isCommentList(comments)).toBe(true);
    if (!isCommentList(comments)) {
      throw new Error('GET /comments?postId=9999 returned an invalid comments payload.');
    }

    expect(comments).toEqual([]);
  });
});
