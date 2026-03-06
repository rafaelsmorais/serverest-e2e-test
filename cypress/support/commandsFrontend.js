import { ELEMENTS } from '../e2e/elements/elements';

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

Cypress.Commands.add('registerUser', (name, email, password, admin, expectedStatus) => {
    cy.intercept('POST', '**/usuarios').as('registerRequest');
    cy.get(ELEMENTS.cadastro.nameField).clear().type(name);
    cy.get(ELEMENTS.cadastro.emailField).clear().type(email);
    cy.get(ELEMENTS.cadastro.passwordField).clear().type(password);
    if (admin) {
        cy.get(ELEMENTS.cadastro.adminCheckbox).check();
    }
    cy.get(ELEMENTS.cadastro.registerButton).click();
    if (expectedStatus) {
        cy.wait('@registerRequest')
            .its('response.statusCode')
            .should('eq', expectedStatus);
    }
});