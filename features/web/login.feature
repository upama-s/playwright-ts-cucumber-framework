Feature: SauceDemo Login

  As a SauceDemo user
  I want to verify login to the application
  
Background:
    Given I am on the SauceDemo login page

  Scenario Outline: Login page validation
    When I enter username "<username>" and password "<password>"
    And I click on the login button
    Then the login result should be "<result>"

  Examples:
      | username        | password       | result   |
      | standard_user   | secret_sauce   | success  |
      | invalid_user    | secret_sauce   | failure  |
      | standard_user   | wrong_password | failure  |
      |                 |                | failure  |
      | locked_out_user | secret_sauce   | locked   |