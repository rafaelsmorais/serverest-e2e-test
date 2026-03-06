import { ELEMENTS } from "./elements/elements";

describe('cadastro', () => {
  beforeEach(() => {
    cy.visit('/cadastrarusuarios');
  })

  it('cadastro com sucesso', () => {
    cy.fixture('cadastro').then((data) => {
      const { validNewUser } = data;
      cy.registerUser(validNewUser.nome, validNewUser.email, validNewUser.password, false, 201);
    })
    cy.contains('Cadastro realizado com sucesso').should('be.visible');
    cy.location('pathname', { timeout: 5000 }).should('eq', '/home');
  })

  it('cadastro com email inválido', () => {
    cy.fixture('cadastro').then((data) => {
      const { invalidEmailNewUser } = data;
      cy.get(ELEMENTS.cadastro.nameField).clear().type(invalidEmailNewUser.nome);
      cy.get(ELEMENTS.cadastro.emailField).clear().type(invalidEmailNewUser.email);
      cy.get(ELEMENTS.cadastro.passwordField).clear().type(invalidEmailNewUser.password);
      cy.get(ELEMENTS.cadastro.registerButton).click();
    })
    cy.get(ELEMENTS.cadastro.emailField).then(($el) => {
        expect($el[0].validity.typeMismatch).to.be.true;
    })
  })

  it('cadastro de usuário administrador', () => {
    cy.fixture('cadastro').then((data) => {
      const { validAdminUser } = data;
      cy.registerUser(validAdminUser.nome, validAdminUser.email, validAdminUser.password, true, 201);
    })
    cy.contains('Cadastro realizado com sucesso').should('be.visible');
    cy.location('pathname', { timeout: 5000 }).should('eq', '/admin/home');
  })

  it('sem preencher campos obrigatórios', () => {
    cy.get(ELEMENTS.cadastro.registerButton).click();
    cy.contains('Nome é obrigatório').should('be.visible');
    cy.contains('Email é obrigatório').should('be.visible');
    cy.contains('Senha é obrigatório').should('be.visible');
  })

  context('cadastro de usuário existente', () => {
    before(() => {
      cy.fixture('cadastro').then((data) => {
        const { userAlreadyExists } = data;
        cy.postUser(userAlreadyExists.nome, userAlreadyExists.email, userAlreadyExists.password, false);
      })
    });
    it('usuário já cadastrado', () => {
      cy.fixture('cadastro').then((data) => {
        const { userAlreadyExists } = data;
        cy.registerUser(userAlreadyExists.nome, userAlreadyExists.email, userAlreadyExists.password, false, 400);
      })
      cy.contains('Este email já está sendo usado').should('be.visible');
    })
  })

  after(() => {
    cy.fixture('cadastro').then((data) => {
      const { validNewUser, validAdminUser, userAlreadyExists } = data;
      cy.deleteUserByEmail(validNewUser.email);
      cy.deleteUserByEmail(validAdminUser.email);
      cy.deleteUserByEmail(userAlreadyExists.email);
    })
  })
})