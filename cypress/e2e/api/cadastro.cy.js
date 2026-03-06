describe('GET /usuarios', () => {
    before(() => {
        cy.fixture('login').then((data) => {
            const { validUser } = data;
            cy.postUser(validUser.name, validUser.email, validUser.password, false);
        })
    })

    it('listar todos os usuários', () => {
        cy.getUsers();
    })
    
    it('listar usuário por email', () => {
        cy.fixture('login').then((data) => {
            const { validUser } = data;
            cy.getUserByEmail(validUser.email);
        });
    });

    it('listar usuário por id', () => {
        cy.fixture('login').then((data) => {
            const { validUser } = data;
            cy.getUserId(validUser.email).then((userId) => {
                cy.getUserById(userId);
            });
        });
    });

    it('não encontrar usuário com id inexistente', () => {
        cy.fixture('login').then((data) => {
            const { invalidUserId } = data;
            cy.getUserById(invalidUserId, 400);
        })
    })

    after(() => {
        cy.fixture('login').then((data) => {
        const { validUser } = data;
        cy.deleteUser(validUser.email);
        })
    })
})