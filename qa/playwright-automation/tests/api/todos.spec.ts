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

function isTodoList(value: unknown): value is Todo[] {
  return Array.isArray(value) && value.every(isTodo);
}

function expectJsonResponse(response: APIResponse, status: number) {
  expect(response.status()).toBe(status);
  expect(response.headers()['content-type']).toContain('application/json');
}

test.describe('JSONPlaceholder Todos API', () => {
  test('GET /todos filters by user and completion state', async ({ request }) => {
    const response = await request.get(`${apiBaseUrl}/todos`, {
      params: { userId: 1, completed: true },
    });
    expectJsonResponse(response, 200);

    const todos: unknown = await response.json();
    expect(isTodoList(todos)).toBe(true);
    if (!isTodoList(todos)) {
      throw new Error('GET /todos?userId=1&completed=true returned an invalid todo list.');
    }

    expect(todos.length).toBeGreaterThan(0);
    expect(todos.every((todo) => todo.userId === 1 && todo.completed)).toBe(true);
  });
});
