const apiUrl = Cypress.env('apiUrl');

describe('GET /usuarios', () => {
    before(() => {
        cy.fixture('login').then((data) => {
            const { validUser } = data;
            cy.postUser(validUser.name, validUser.email, validUser.password, false, 201);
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
        cy.deleteUserByEmail(validUser.email);
        })
    })
})

describe('POST /usuarios', () => {
    it('deve cadastrar um usuário com sucesso', () => {
        cy.fixture('cadastro').then((data) => {
            const { validNewUser } = data;
            cy.postUser(validNewUser.nome, validNewUser.email, validNewUser.password, false, 201);
        })
    })

    it('cadastro de usuário administrador', () => {
        cy.fixture('cadastro').then((data) => {
            const { validAdminUser } = data;
            cy.postUser(validAdminUser.nome, validAdminUser.email, validAdminUser.password, true, 201);
        })
    })

    it('não deve cadastrar um usuário sem payload', () => {
        cy.api({
            method: 'POST',
            url: `${apiUrl}/usuarios`,
            failOnStatusCode: false,
        }).then((response) => {
            expect(response.status).to.eq(400);
            expect(response.body.nome).to.eq('nome é obrigatório');
            expect(response.body.email).to.eq('email é obrigatório');
            expect(response.body.password).to.eq('password é obrigatório');
            expect(response.body.administrador).to.eq('administrador é obrigatório');
        })
    })

    context('usuário já existe', () => {
        before(() => {
            cy.fixture('cadastro').then((data) => {
                const { userAlreadyExists } = data;
                cy.postUser(userAlreadyExists.nome, userAlreadyExists.email, userAlreadyExists.password, false, 201);
            })
        })

        it('não deve cadastrar um usuário com email já existente', () => {
            cy.fixture('cadastro').then((data) => {
                const { userAlreadyExists } = data;
                cy.postUser(userAlreadyExists.nome, userAlreadyExists.email, userAlreadyExists.password, false, 400);
            })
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

describe('PUT /usuarios', () => {
    context('atualização de usuário existente', () => {
        before(() => {
            cy.fixture('cadastro').then((data) => {
                const { validNewUser } = data;
                cy.postUser(validNewUser.nome, validNewUser.email, validNewUser.password, false, 201);
            })
        })

        it('deve atualizar um usuário existente', () => {
            cy.fixture('cadastro').then((data) => {
                const { validNewUser, validUpdateUser } = data;
                cy.getUserId(validNewUser.email).then((userId) => {
                    cy.putUser(userId, validUpdateUser.nome, validUpdateUser.email, validUpdateUser.password, validUpdateUser.admin, 200);
                })
            })
        })
    })

    context('atualização de usuário existente', () => {
            before(() => {
                cy.fixture('cadastro').then((data) => {
                    const { userAlreadyExists } = data;
                    cy.postUser(userAlreadyExists.nome, userAlreadyExists.email, userAlreadyExists.password, false, 201);
                })
            })

            it('não deve atualizar email para um já existente', () => {
                cy.fixture('cadastro').then((data) => {
                    const { userAlreadyExists, alreadyExistsEmail, invalidUserId } = data;
                    cy.putUser(invalidUserId.id, alreadyExistsEmail.nome, userAlreadyExists.email, alreadyExistsEmail.password, alreadyExistsEmail.admin, 400);
                })
            })
    })

    it('deve cadastrar um novo usuário caso o id informado não exista', () => {
        cy.fixture('cadastro').then((data) => {
            const { invalidUserId } = data;
            cy.putUser(invalidUserId.id, invalidUserId.nome, invalidUserId.email, invalidUserId.password, invalidUserId.admin, 201);
        })
    })

    after(() => {
        cy.fixture('cadastro').then((data) => {
            const { validUpdateUser, userAlreadyExists, invalidUserId } = data;
            cy.deleteUserByEmail(validUpdateUser.email);
            cy.deleteUserByEmail(userAlreadyExists.email);
            cy.deleteUserByEmail(invalidUserId.email);
        })
    })
})

describe('DELETE /usuarios', () => {
    it('deve deletar um usuário existente', () => {
        cy.fixture('cadastro').then((data) => {
            const { validNewUser } = data;
            cy.postUser(validNewUser.nome, validNewUser.email, validNewUser.password, false, 201);
            cy.deleteUserByEmail(validNewUser.email);
        })
    })
    it('não deve deletar um usuário com id inexistente', () => {
        cy.fixture('cadastro').then((data) => {
            const { invalidUserId } = data;
            cy.deleteUserById(invalidUserId.id, 200);
        })
    })
    context('usuário com carrinho ativo', () => {
        before(() => {
            cy.fixture('cadastro').then((data) => {
                const { userWithActiveCart } = data;
                cy.postUser(userWithActiveCart.nome, userWithActiveCart.email, userWithActiveCart.password, false, 201);
                cy.postLogin(userWithActiveCart.email, userWithActiveCart.password, 200).then((token) => {
                    cy.fixture('produtos').then((cartData) => {
                        const { standardProduct } = cartData;
                        cy.postCart(token, standardProduct._id, 1);
                    })
                })
            })
        })

        it('não deve deletar um usuário com carrinho ativo', () => {
            cy.fixture('cadastro').then((data) => {
                const { userWithActiveCart } = data;
                cy.getUserId(userWithActiveCart.email).then((userId) => {
                    cy.deleteUserById(userId, 400);
                }).then((resp) => {
                    expect(resp.body.message).to.eq('Não é permitido excluir usuário com carrinho cadastrado');
                    expect(resp.body).to.have.property('idCarrinho');
                })
            })
        })
    })

    after(() => {
        cy.fixture('cadastro').then((data) => {
            const { userWithActiveCart } = data;
            cy.postLogin(userWithActiveCart.email, userWithActiveCart.password, 200).then((token) => {
                cy.deleteCart(token);
            })
            cy.deleteUserByEmail(userWithActiveCart.email);
        })
    })
})