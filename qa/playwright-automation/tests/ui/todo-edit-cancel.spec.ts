import { test, expect } from '@playwright/test';
import { TodoPage } from '../../pages/TodoPage';

test('user can cancel editing without changing the task', async ({ page }) => {
  const todo = new TodoPage(page);
  await todo.open();
  await todo.addTodo('Original task');

  const item = todo.items.filter({ hasText: 'Original task' });
  const label = item.locator('label');
  await label.dblclick();

  const editor = item.locator('input.edit');
  await expect(editor).toBeVisible();
  await editor.fill('Temporary title');
  await editor.press('Escape');

  await expect(label).toHaveText('Original task');
  await expect(editor).toBeHidden();
  await todo.expectTodoHidden('Temporary title');
  await todo.expectTodoCount(1);
});
