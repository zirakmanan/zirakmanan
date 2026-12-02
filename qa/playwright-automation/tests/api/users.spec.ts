import { test, expect, type APIResponse } from '@playwright/test';

const apiBaseUrl = 'https://jsonplaceholder.typicode.com';

type User = {
  id: number;
  name: string;
  username: string;
  email: string;
};

function isUser(value: unknown): value is User {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const user = value as Record<string, unknown>;

  return (
    typeof user.id === 'number' &&
    Number.isInteger(user.id) &&
    user.id > 0 &&
    typeof user.name === 'string' &&
    user.name.trim().length > 0 &&
    typeof user.username === 'string' &&
    user.username.trim().length > 0 &&
    typeof user.email === 'string' &&
    user.email.trim().length > 0
  );
}

function isUserList(value: unknown): value is User[] {
  return Array.isArray(value) && value.every(isUser);
}

function expectJsonResponse(response: APIResponse, status: number) {
  expect(response.status()).toBe(status);
  expect(response.headers()['content-type']).toContain('application/json');
}

test.describe('JSONPlaceholder Users API', () => {
  test('GET /users returns a valid collection with unique IDs', async ({ request }) => {
    const response = await request.get(`${apiBaseUrl}/users`);
    expectJsonResponse(response, 200);

    const users: unknown = await response.json();
    expect(isUserList(users)).toBe(true);
    if (!isUserList(users)) {
      throw new Error('GET /users returned an invalid users payload.');
    }

    expect(users.length).toBeGreaterThan(0);
    expect(new Set(users.map((user) => user.id)).size).toBe(users.length);
  });
});
