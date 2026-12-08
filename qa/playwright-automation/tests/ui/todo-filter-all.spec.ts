import { test, expect } from '@playwright/test';
import { TodoPage } from '../../pages/TodoPage';

test('All filter restores active and completed tasks', async ({ page }) => {
  const todo = new TodoPage(page);
  await todo.open();
  await todo.addTodo('Task stays active');
  await todo.addTodo('Task stays completed');
  await todo.completeTodo('Task stays completed');

  await todo.filterBy('Completed');
  await todo.expectTodo('Task stays completed');
  await todo.expectTodoHidden('Task stays active');
  await todo.expectTodoCount(1);

  await todo.filterBy('All');
  await expect(page).toHaveURL(/#\/$/);
  await todo.expectTodo('Task stays active');
  await todo.expectTodo('Task stays completed');
  await todo.expectTodoCount(2);

  const activeItem = todo.items.filter({ hasText: 'Task stays active' });
  const completedItem = todo.items.filter({ hasText: 'Task stays completed' });
  await expect(activeItem).not.toHaveClass(/completed/);
  await expect(completedItem).toHaveClass(/completed/);
  await expect(activeItem.getByRole('checkbox')).not.toBeChecked();
  await expect(completedItem.getByRole('checkbox')).toBeChecked();
});
