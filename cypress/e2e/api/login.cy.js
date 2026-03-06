const apiUrl = Cypress.env('apiUrl');

describe('POST /login', () => {
    before(() => {
        cy.fixture('login').then((data) => {
            const { validUser } = data;
            cy.postUser(validUser.name, validUser.email, validUser.password, false, 201);
        })
    })

    it('deve autenticar um usuário válido', () => {
        cy.fixture('login').then((data) => {
            const { validUser } = data;
            cy.postLogin(validUser.email, validUser.password, 200);
        })
    })

    it('não deve autenticar um usuário inválido', () => {
        cy.fixture('login').then((data) => {
            const { invalidUser } = data;
            cy.postLogin(invalidUser.email, invalidUser.password, 401);
        })
    })

    it('não deve autenticar sem email e senha', () => {
        cy.postLogin('', '', 400);
    })

    after(() => {
        cy.fixture('login').then((data) => {
            const { validUser } = data;
            cy.deleteUserByEmail(validUser.email);
        })
    })
})