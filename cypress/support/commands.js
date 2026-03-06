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

Cypress.Commands.add('deleteUser', (email) => {
    cy.api({
        method: 'GET',
        url: `https://compassuol.serverest.dev/usuarios?email=${email}`,
        failOnStatusCode: false
    }).then((response) => {
        if (response.status === 200) {
            const userId = response.body.usuarios[0]._id;
            console.log(`User ID:${userId}`);
            cy.api({
                method: 'DELETE',
                url: `https://compassuol.serverest.dev/usuarios/${userId}`
            }).then((deleteResponse) => {
                expect(deleteResponse.status).to.eq(200);
            })
        };
    });
    cy.log(`User with email ${email} deleted if existed`)
});

Cypress.Commands.add('addUser', (name, email, password, admin) => {
    cy.api({
        method: 'POST',
        url: `https://compassuol.serverest.dev/usuarios`,
        failOnStatusCode: false,
        body: {
            "nome": name,
            "email": email,
            "password": password,
            "administrador": `${admin}`
        }
    }).then((response) => {
        expect(response.status).to.eq(201)
    });
})