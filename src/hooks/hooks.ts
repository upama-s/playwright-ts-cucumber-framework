import { After, AfterAll, Before, BeforeAll, setDefaultTimeout } from '@cucumber/cucumber';
import { CustomWorld } from './world';
import { Browser, chromium } from '@playwright/test';
import dotenv from 'dotenv';
import { mkdir, readFile } from 'fs/promises';

dotenv.config({ path: `.env.${process.env.ENV || 'qa'}` });

setDefaultTimeout(30_000);
let browser: Browser;

BeforeAll(async function () {
  await mkdir('reports/videos', { recursive: true });

  browser = await chromium.launch({
    headless: false
  });
});

Before(async function (this: CustomWorld) {
  this.context = await browser.newContext({
    recordVideo: {
      dir: 'reports/videos'
    }
  });
  this.page = await this.context.newPage();
  this.video = this.page.video() ?? undefined;
});

After(async function (this: CustomWorld) {
  await this.context?.close();

  if (this.video) {
    const videoPath = await this.video.path();
    const video = await readFile(videoPath);
    await this.attach(video, 'video/webm');
  }
});
AfterAll(async function () {
  await browser?.close();
});