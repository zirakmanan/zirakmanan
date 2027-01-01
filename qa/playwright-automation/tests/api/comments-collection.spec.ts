import { test, expect, type APIResponse } from '@playwright/test';

const apiBaseUrl = 'https://jsonplaceholder.typicode.com';

type Comment = {
  postId: number;
  id: number;
  name: string;
  email: string;
  body: string;
};

function isComment(value: unknown): value is Comment {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const comment = value as Record<string, unknown>;

  return (
    typeof comment.postId === 'number' &&
    Number.isInteger(comment.postId) &&
    comment.postId > 0 &&
    typeof comment.id === 'number' &&
    Number.isInteger(comment.id) &&
    comment.id > 0 &&
    typeof comment.name === 'string' &&
    comment.name.trim().length > 0 &&
    typeof comment.email === 'string' &&
    comment.email.trim().length > 0 &&
    typeof comment.body === 'string' &&
    comment.body.trim().length > 0
  );
}

function isCommentList(value: unknown): value is Comment[] {
  return (
    Array.isArray(value) &&
    value.every((comment, index) => Object.hasOwn(value, index) && isComment(comment))
  );
}

function expectJsonResponse(response: APIResponse, status: number) {
  expect(response.status()).toBe(status);
  expect(response.headers()['content-type']).toContain('application/json');
}

test.describe('JSONPlaceholder Comments API', () => {
  test('GET /comments returns a valid comments collection', async ({ request }) => {
    const response = await request.get(`${apiBaseUrl}/comments`);
    expectJsonResponse(response, 200);

    const comments: unknown = await response.json();
    expect(isCommentList(comments)).toBe(true);
    if (!isCommentList(comments)) {
      throw new Error('GET /comments returned an invalid comments payload.');
    }

    expect(comments.length).toBeGreaterThan(0);
    expect(new Set(comments.map((comment) => comment.id)).size).toBe(comments.length);
  });

  test('comments collection validator rejects sparse arrays', () => {
    const sparseComments = new Array(1) as unknown;
    expect(isCommentList(sparseComments)).toBe(false);
  });
});
