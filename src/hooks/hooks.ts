import { After, AfterAll, Before, BeforeAll, setDefaultTimeout } from '@cucumber/cucumber';
import { CustomWorld } from './world';
import { Browser, chromium } from '@playwright/test';
import dotenv from 'dotenv';

dotenv.config({ path: `.env.${process.env.ENV || 'qa'}` });

setDefaultTimeout(30_000);
let browser: Browser;

BeforeAll(async function () {
  browser = await chromium.launch({
    headless: false
  });
});

Before(async function (this: CustomWorld) {
  this.context = await browser.newContext();
  this.page = await this.context.newPage();
});
After(async function (this: CustomWorld) {

  await this.context?.close();
});
AfterAll(async function () {
  await browser?.close();
});