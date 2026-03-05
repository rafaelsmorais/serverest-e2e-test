import { ELEMENTS } from "./elements/elements";

describe('Testar o fluxo de login', () => {
  beforeEach(() => {
    cy.visit('/login');
  })

  it('login com usuário cadastrado', () => {
    cy.fixture('login').then((data) => {
      const { validUser } = data;
      cy.userLogin(validUser.email, validUser.password, 200);
    })
  })

  it("login com usuário não cadastrado", () => {
    cy.fixture('login').then((data) => {
      const { invalidUser } = data;
      cy.userLogin(invalidUser.email, invalidUser.password, 401, ELEMENTS.login.invalidLoginMessage);
    })
  })

  it("sem preencher os campos de email e senha", () => {
    cy.get(ELEMENTS.login.loginButton).click();
    cy.contains(ELEMENTS.login.emptyEmailMessage).should('be.visible');
    cy.contains(ELEMENTS.login.emptyPasswordMessage).should('be.visible');
  })

  it("formato de email inválido", () => {
    cy.fixture('login').then((data) => {
      const { invalidEmailUser } = data;
      cy.userLogin(invalidEmailUser.email, invalidEmailUser.password);
      cy.get(ELEMENTS.login.emailField).then(($el) => {
        expect($el[0].validity.typeMismatch).to.be.true;
      })
    })
  })
})