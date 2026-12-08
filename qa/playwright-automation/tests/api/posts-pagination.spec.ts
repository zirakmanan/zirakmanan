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

function isPostList(value: unknown): value is Post[] {
  return Array.isArray(value) && value.every(isPost);
}

function expectJsonResponse(response: APIResponse, status: number) {
  expect(response.status()).toBe(status);
  expect(response.headers()['content-type']).toContain('application/json');
}

async function getPostIds(response: APIResponse, expectedCount: number): Promise<number[]> {
  expectJsonResponse(response, 200);

  const posts: unknown = await response.json();
  expect(isPostList(posts)).toBe(true);
  if (!isPostList(posts)) {
    throw new Error('GET /posts returned an invalid posts payload.');
  }

  expect(posts).toHaveLength(expectedCount);
  return posts.map((post) => post.id);
}

test('GET /posts supports offset and limit pagination', async ({ request }) => {
  const pageSize = 2;
  const baselineResponse = await request.get(`${apiBaseUrl}/posts`, {
    params: { _limit: pageSize * 2 },
  });
  const baselineIds = await getPostIds(baselineResponse, pageSize * 2);

  const firstPageResponse = await request.get(`${apiBaseUrl}/posts`, {
    params: { _start: 0, _limit: pageSize },
  });
  const firstPageIds = await getPostIds(firstPageResponse, pageSize);

  const secondPageResponse = await request.get(`${apiBaseUrl}/posts`, {
    params: { _start: pageSize, _limit: pageSize },
  });
  const secondPageIds = await getPostIds(secondPageResponse, pageSize);

  expect(firstPageIds).toEqual(baselineIds.slice(0, pageSize));
  expect(secondPageIds).toEqual(baselineIds.slice(pageSize));
  expect(secondPageIds.some((id) => firstPageIds.includes(id))).toBe(false);
});
