import { expect, test, type Page, type WebSocketRoute } from '@playwright/test';
import { DatabaseEditor } from '../pageobjects/DatabaseEditor';

test('load data', async ({ page }) => {
  const editor = await DatabaseEditor.openEngine(page);
  await expect(editor.main.table.rows).toHaveCount(3);

  await editor.main.table.row(0).locator.click();
  await editor.main.table.row(0).expectToHaveTexts('ivyTeamDatabase', 'ivyteam.io:3306', 'mySQL');

  await expect(editor.detail.general.database.locator).toHaveText('MySQL');
  await expect(editor.detail.general.driver.locator).toHaveText('mySQL');
  await expect(editor.detail.general.maxConnections).toHaveValue('10');

  await expect(editor.detail.properties.host).toHaveValue('ivyteam.io');
  await expect(editor.detail.properties.userName).toHaveValue('ivy');
  await expect(editor.detail.properties.dbName).toHaveValue('ivyteam');
  await expect(editor.detail.properties.port).toHaveValue('3306');
  await expect(editor.detail.properties.password).toHaveValue('password');

  await editor.detail.additionalProperties.trigger.click();
  await expect(editor.detail.additionalProperties.table.rows).toHaveCount(2);
  await editor.detail.additionalProperties.table.row(0).expectToHaveValues('additionalPropertyName0', 'additionalPropertyValue0');
  await editor.detail.additionalProperties.table.row(1).expectToHaveValues('additionalPropertyName1', 'additionalPropertyValue1');

  await editor.main.table.row(1).locator.click();
  await editor.main.table.row(1).expectToHaveTexts('axonIvyDatabase', '', 'H2 Memory');

  await expect(editor.detail.general.database.locator).toHaveText('H2');
  await expect(editor.detail.general.driver.locator).toHaveText('H2 Memory');
  await expect(editor.detail.general.maxConnections).toHaveValue('42');

  await expect(editor.detail.properties.userName).toHaveValue('admin');
  await expect(editor.detail.properties.dbName).toHaveValue('axonivy');
  await expect(editor.detail.properties.password).toHaveValue('admin');

  await editor.detail.additionalProperties.trigger.click();
  await expect(editor.detail.additionalProperties.table.rows).toHaveCount(1);
  await editor.detail.additionalProperties.table.row(0).expectToHaveValues('DB_CLOSE_DELAY', '-1');
});

test.describe('notifications', () => {
  const setupWebSocket = async (page: Page) => {
    let socket: WebSocketRoute | undefined;
    await page.routeWebSocket(/ivy-database-lsp/, ws => {
      ws.connectToServer();
      socket = ws;
    });
    const editor = await DatabaseEditor.openEngine(page);
    if (!socket) {
      throw new Error('Failed to establish WebSocket connection');
    }
    return { editor, socket };
  };

  test('selectElement', async ({ page }) => {
    const { editor, socket } = await setupWebSocket(page);
    await editor.main.table.expectToHaveNoSelection();
    await expect(editor.detail.header).toHaveText('Connection Properties');
    socket.send(
      JSON.stringify({
        jsonrpc: '2.0',
        method: 'selectElement',
        params: 'ivyTeamDatabase'
      })
    );
    await expect(editor.detail.header).toHaveText('Connection Properties - ivyTeamDatabase');
  });

  test('openAdd', async ({ page }) => {
    const { editor, socket } = await setupWebSocket(page);
    const dialog = editor.main.control.add;
    await expect(dialog.locator).toBeHidden();
    socket.send(
      JSON.stringify({
        jsonrpc: '2.0',
        method: 'openAdd'
      })
    );
    await expect(dialog.locator).toBeVisible();
  });
});
