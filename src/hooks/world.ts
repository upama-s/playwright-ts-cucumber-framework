import { World, IWorldOptions } from '@cucumber/cucumber';
import { Browser, BrowserContext, Page, Video } from '@playwright/test';

export class CustomWorld extends World {
  browser!: Browser;
  context!: BrowserContext;
  page!: Page;
  video: Video | undefined = undefined;

  constructor(options: IWorldOptions) {
    super(options);
  }
}