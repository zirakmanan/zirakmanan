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
  return Array.isArray(value) && value.every(isComment);
}

function expectJsonResponse(response: APIResponse, status: number) {
  expect(response.status()).toBe(status);
  expect(response.headers()['content-type']).toContain('application/json');
}

test.describe('JSONPlaceholder Comments API', () => {
  test('runtime validators reject malformed comment payloads', () => {
    const validComment = {
      postId: 1,
      id: 1,
      name: 'Test comment',
      email: 'test@example.com',
      body: 'A valid comment body',
    };

    const malformedComments: unknown[] = [
      null,
      'not a comment',
      [],
      { ...validComment, postId: 0 },
      { ...validComment, postId: 1.5 },
      { ...validComment, id: -1 },
      { ...validComment, id: 2.5 },
      { ...validComment, name: '   ' },
      { ...validComment, email: '' },
      { ...validComment, body: null },
    ];

    for (const comment of malformedComments) {
      expect(isComment(comment)).toBe(false);
    }

    expect(isCommentList([validComment])).toBe(true);
    expect(isCommentList([validComment, null])).toBe(false);
    expect(isCommentList({ 0: validComment })).toBe(false);
  });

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
});
