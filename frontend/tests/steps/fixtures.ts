import { test as base } from 'playwright-bdd';
import { PositionDetailsPage } from '../pages/PositionDetailsPage';
import { Request, Response, ConsoleMessage } from '@playwright/test';

type CustomFixtures = {
  positionDetailsPage: PositionDetailsPage;
  requests: Request[];
  responses: Response[];
  consoleErrors: ConsoleMessage[];
};

export const test = base.extend<CustomFixtures>({
  positionDetailsPage: async ({ page }, use) => {
    await use(new PositionDetailsPage(page));
  },
  requests: async ({ page }, use) => {
    const list: Request[] = [];
    page.on('request', (req) => list.push(req));
    await use(list);
  },
  responses: async ({ page }, use) => {
    const list: Response[] = [];
    page.on('response', (res) => list.push(res));
    await use(list);
  },
  consoleErrors: async ({ page }, use) => {
    const list: ConsoleMessage[] = [];
    page.on('console', (msg) => {
      console.log(`[Browser Console] ${msg.type()}: ${msg.text()}`);
      if (msg.type() === 'error') {
        list.push(msg);
      }
    });
    page.on('pageerror', (err) => {
      console.error('[Browser PageError]', err);
    });
    await use(list);
  },
});
