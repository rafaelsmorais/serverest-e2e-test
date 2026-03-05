// ***********************************************
// This example commands.js shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************
//
//
// -- This is a parent command --
// Cypress.Commands.add('login', (email, password) => { ... })
//
//
// -- This is a child command --
// Cypress.Commands.add('drag', { prevSubject: 'element'}, (subject, options) => { ... })
//
//
// -- This is a dual command --
// Cypress.Commands.add('dismiss', { prevSubject: 'optional'}, (subject, options) => { ... })
//
//
// -- This will overwrite an existing command --
// Cypress.Commands.overwrite('visit', (originalFn, url, options) => { ... })
import { ELEMENTS } from "../e2e/elements/elements";

Cypress.Commands.add('userLogin', (email, password, expectedStatus, expectedMessage) => {
    cy.intercept('POST', '**/login').as('loginRequest');
    cy.get(ELEMENTS.login.emailField).clear().type(email);
    cy.get(ELEMENTS.login.passwordField).clear().type(password);
    cy.get(ELEMENTS.login.loginButton).click();
    if (expectedStatus) {
        cy.wait('@loginRequest')
            .its('response.statusCode')
            .should('eq', expectedStatus);
    }
    if (expectedMessage) {
        cy.contains(expectedMessage).should('be.visible');
    }
});