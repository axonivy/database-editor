import test, { expect } from '@playwright/test';
import { DatabaseEditor } from '../../../pageobjects/DatabaseEditor';

let editor: DatabaseEditor;

test.beforeEach(async ({ page }) => {
  editor = await DatabaseEditor.openMock(page);
});

test('readonly', async () => {
  await expect(editor.main.control.add.trigger).toBeVisible();
  editor = await DatabaseEditor.openMock(editor.page, { readonly: true });
  await expect(editor.main.control.add.trigger).toBeHidden();
});

test('focus jumps', async () => {
  await expect(editor.main.toolbar.locator).not.toBeFocused();
  await editor.page.keyboard.press('1');
  await expect(editor.main.toolbar.locator).toBeFocused();
  await editor.page.keyboard.press('2');
  await expect(editor.main.locator.locator('.ui-fieldset').first()).toBeFocused();
  await editor.page.keyboard.press('3');
  await expect(editor.detail.header).toBeFocused();
});

test('undo / redo', async ({ page, browserName }) => {
  await expect(editor.main.toolbar.undo).toBeDisabled();
  await expect(editor.main.toolbar.redo).toBeDisabled();
  await editor.main.table.row(1).locator.click();
  await expect(editor.main.table.rows).toHaveCount(4);
  await editor.main.control.delete.click();
  await expect(editor.main.table.rows).toHaveCount(3);

  await expect(editor.main.toolbar.undo).toBeEnabled();
  await editor.main.toolbar.undo.click();
  await expect(editor.main.table.rows).toHaveCount(4);
  await expect(editor.main.toolbar.undo).toBeDisabled();

  await expect(editor.main.toolbar.redo).toBeEnabled();
  await editor.main.toolbar.redo.click();
  await expect(editor.main.table.rows).toHaveCount(3);
  await expect(editor.main.toolbar.redo).toBeDisabled();

  await page.keyboard.press(browserName === 'webkit' ? 'Meta+z' : 'Control+z');
  await expect(editor.main.table.rows).toHaveCount(4);

  await page.keyboard.press(browserName === 'webkit' ? 'Meta+Shift+z' : 'Control+y');
  await expect(editor.main.table.rows).toHaveCount(3);
});
