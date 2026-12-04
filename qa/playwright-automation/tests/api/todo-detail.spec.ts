import { test, expect, type APIResponse } from '@playwright/test';

const apiBaseUrl = 'https://jsonplaceholder.typicode.com';

type Todo = {
  userId: number;
  id: number;
  title: string;
  completed: boolean;
};

function isTodo(value: unknown): value is Todo {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const todo = value as Record<string, unknown>;

  return (
    typeof todo.userId === 'number' &&
    Number.isInteger(todo.userId) &&
    todo.userId > 0 &&
    typeof todo.id === 'number' &&
    Number.isInteger(todo.id) &&
    todo.id > 0 &&
    typeof todo.title === 'string' &&
    todo.title.trim().length > 0 &&
    typeof todo.completed === 'boolean'
  );
}

function expectJsonResponse(response: APIResponse, status: number) {
  expect(response.status()).toBe(status);
  expect(response.headers()['content-type']).toContain('application/json');
}

test.describe('JSONPlaceholder Todos API', () => {
  test('GET /todos/1 returns a valid todo', async ({ request }) => {
    const response = await request.get(`${apiBaseUrl}/todos/1`);
    expectJsonResponse(response, 200);

    const todo: unknown = await response.json();
    expect(isTodo(todo)).toBe(true);
    if (!isTodo(todo)) {
      throw new Error('GET /todos/1 returned an invalid todo payload.');
    }

    expect(todo.id).toBe(1);
    expect(todo.userId).toBe(1);
  });
});
