import { test, expect } from '@playwright/test';

const apiBaseUrl = 'https://jsonplaceholder.typicode.com';

function matchesCompletedTodoForUser(value: unknown): boolean {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const todo = value as Record<string, unknown>;
  return todo.userId === 1 && todo.completed === true;
}

test('GET /todos filters completed todos by user', async ({ request }) => {
  const response = await request.get(`${apiBaseUrl}/todos`, {
    params: { userId: 1, completed: true },
  });

  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('application/json');

  const todos: unknown = await response.json();
  expect(Array.isArray(todos)).toBe(true);
  if (!Array.isArray(todos)) {
    throw new Error('GET /todos?userId=1&completed=true returned an invalid todo list.');
  }

  expect(todos.length).toBeGreaterThan(0);
  expect(todos.every(matchesCompletedTodoForUser)).toBe(true);
});
