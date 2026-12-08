import { test, expect } from '@playwright/test';
import { TodoPage } from '../../pages/TodoPage';

test('completed filter route remains active after reload', async ({ page }) => {
  const todo = new TodoPage(page);
  await todo.open();
  await todo.addTodo('Active task on completed route');
  await todo.addTodo('Completed task on completed route');
  await todo.completeTodo('Completed task on completed route');

  await todo.filterBy('Completed');
  await expect(page).toHaveURL(/#\/completed$/);
  await todo.expectTodo('Completed task on completed route');
  await todo.expectTodoHidden('Active task on completed route');
  await todo.expectTodoCount(1);

  await page.reload();
  await expect(page).toHaveURL(/#\/completed$/);
  await todo.expectTodo('Completed task on completed route');
  await todo.expectTodoHidden('Active task on completed route');
  await todo.expectTodoCount(1);
});
