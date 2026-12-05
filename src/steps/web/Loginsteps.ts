import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorld } from '../../hooks/world';
import { LoginPage } from '../../pages/LoginPage';

Given('I am on the SauceDemo login page', async function (this: CustomWorld) {
  const loginPage = new LoginPage(this.page);
  await loginPage.navigateTo(process.env.BASE_URL!);
});

When(
  'I enter username {string} and password {string}',
  async function (
    this: CustomWorld,
    username: string,
    password: string
  ) {
    const loginPage = new LoginPage(this.page);

    await loginPage.enterUsername(username);
    await loginPage.enterPassword(password);
  }
);

When('I click on the login button', async function (this: CustomWorld) {
  const loginPage = new LoginPage(this.page);
  await loginPage.clickLogin();
});

Then(
  'the login result should be {string}',
  async function (this: CustomWorld, result: string) {
    const loginPage = new LoginPage(this.page);

    if (result === 'success') {
      await expect(this.page).toHaveURL(/inventory\.html/);
    } else if (result === 'failure' || result === 'locked') {
      await expect(loginPage.errorMessage).toBeVisible();
    } else {
      throw new Error(`Unknown login result: ${result}`);
    }
  }
);