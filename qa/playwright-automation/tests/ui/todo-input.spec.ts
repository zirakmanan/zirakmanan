import { test, expect } from '@playwright/test';
import { TodoPage } from '../../pages/TodoPage';

test('input clears after a task is submitted', async ({ page }) => {
  const todo = new TodoPage(page);
  await todo.open();
  await todo.addTodo('Input reset after submit');

  await expect(todo.newTodo).toHaveValue('');
  await todo.expectTodo('Input reset after submit');
  await todo.expectTodoCount(1);
});
