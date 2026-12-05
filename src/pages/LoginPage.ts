import { BasePage } from "./BasePage";
import { Page } from "@playwright/test";
export class LoginPage extends BasePage {
  usernameInput = this.page.locator('[data-test="username"]');
  passwordInput = this.page.locator('[data-test="password"]');
  loginButton = this.page.locator('[data-test="login-button"]');
  errorMessage = this.page.locator('[data-test="error"]');

   constructor(page: Page) {
    super(page);
  }

  async enterUsername(username: string): Promise<void> {
    await this.usernameInput.fill(username);
  }

  async enterPassword(password: string): Promise<void> {
    await this.passwordInput.fill(password);
  }

  async clickLogin(): Promise<void> {
    await this.loginButton.click();
  }
}