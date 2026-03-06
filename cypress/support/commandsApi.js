const apiUrl = Cypress.env('apiUrl');

Cypress.Commands.add('getUsers', () => {
    cy.api({
        method: 'GET',
        url: `${apiUrl}/usuarios`,
        failOnStatusCode: false
    }).then((response) => {
        expect(response.status).to.eq(200);
        expect(response.body).to.have.property('usuarios');
        expect(response.body).to.have.property('quantidade');
    });
});

Cypress.Commands.add('getUserByEmail', (email) => {
    cy.api({
        method: 'GET',
        url: `${apiUrl}/usuarios?email=${email}`,
        failOnStatusCode: false
    }).then((response) => {
        expect(response.body.usuarios[0]).to.have.property('nome');
        expect(response.body.usuarios[0]).to.have.property('email');
        expect(response.body.usuarios[0]).to.have.property('password');
        expect(response.body.usuarios[0]).to.have.property('administrador');
        expect(response.body.usuarios[0]).to.have.property('_id');
    });
});

Cypress.Commands.add('getUserById', (id, expectedStatus) => {
    cy.api({
        method: 'GET',
        url: `${apiUrl}/usuarios/${id}`,
        failOnStatusCode: false
    }).then((response) => {
        if (expectedStatus === 200) {
            expect(response.status).to.eq(200);
            expect(response.body).to.have.property('nome');
            expect(response.body).to.have.property('email');
            expect(response.body).to.have.property('password');
            expect(response.body).to.have.property('administrador');
            expect(response.body).to.have.property('_id');
        } else if (expectedStatus === 400) {
            expect(response.status).to.eq(400);
            expect(response.body).to.have.property('message');
            expect(response.body.message).to.eq('Usuário não encontrado');
        }
    });
});

Cypress.Commands.add('getUserId', (email) => {
    cy.api({
        method: 'GET',
        url: `${apiUrl}/usuarios?email=${email}`,
        failOnStatusCode: false
    }).then((response) => {
        const userId = response.body.usuarios[0]._id;
        return userId;
    });
})

Cypress.Commands.add('deleteUserById', (id, expectedStatus) => {
    cy.api({
        method: 'DELETE',
        url: `${apiUrl}/usuarios/${id}`,
        failOnStatusCode: false
    }).then((response) => {
        expect(response.status).to.eq(expectedStatus);
        if (expectedStatus === 200) {
            expect(response.body).to.have.property('message');
        }
    });
});

Cypress.Commands.add('deleteUserByEmail', (email) => {
    cy.api({
        method: 'GET',
        url: `${apiUrl}/usuarios?email=${email}`,
        failOnStatusCode: false
    }).then((response) => {
        if (response.status === 200) {
            const userId = response.body.usuarios[0]._id;
            cy.api({
                method: 'DELETE',
                url: `${apiUrl}/usuarios/${userId}`
            }).then((deleteResponse) => {
                expect(deleteResponse.status).to.eq(200);
            })
        };
    });
});

Cypress.Commands.add('postUser', (name, email, password, admin, expectedStatus) => {
    cy.api({
        method: 'POST',
        url: `${apiUrl}/usuarios`,
        failOnStatusCode: false,
        body: {
            "nome": name,
            "email": email,
            "password": password,
            "administrador": `${admin}`
        }
    }).then((response) => {
        expect(response.status).to.eq(expectedStatus)
        if (expectedStatus === 201) {
            expect(response.body).to.have.property('message');
            expect(response.body).to.have.property('_id');
            expect(response.body.message).to.eq('Cadastro realizado com sucesso');
        } else if (expectedStatus === 400) {
            expect(response.body).to.have.property('message');
            expect(response.body.message).to.eq('Este email já está sendo usado');
        } else {
            expect(response.body).to.have.property('message');
        }
    });
})

Cypress.Commands.add('putUser', (id, name, email, password, admin, expectedStatus) => {
    cy.api({
        method: 'PUT',
        url: `${apiUrl}/usuarios/${id}`,
        failOnStatusCode: false,
        body: {
            "nome": name,
            "email": email,
            "password": password,
            "administrador": `${admin}`
        }
    }).then((response) => {
        if (expectedStatus === 200) {
            expect(response.status).to.eq(200);
            expect(response.body).to.have.property('message');
            expect(response.body.message).to.eq('Registro alterado com sucesso');
        } else if (expectedStatus === 400) {
            expect(response.status).to.eq(400);
            expect(response.body).to.have.property('message');
            expect(response.body.message).to.eq('Este email já está sendo usado');
        } else {
            expect(response.body).to.have.property('message');
        }
    });
})

Cypress.Commands.add('postLogin', (email, password, expectedStatus) => {
    cy.api({
        method: 'POST',
        url: `${apiUrl}/login`,
        failOnStatusCode: false,
        body: {
            "email": email,
            "password": password
        }
    }).then((response) => {
        expect(response.status).to.eq(expectedStatus)
        if (expectedStatus === 200) {
            expect(response.body).to.have.property('authorization');
            expect(response.body).to.have.property('message');
            expect(response.body.message).to.eq('Login realizado com sucesso');
        } else if (expectedStatus === 401) {
            expect(response.body).to.have.property('message');
            expect(response.body.message).to.eq('Email e/ou senha inválidos');
        } else if (expectedStatus === 400) {
            expect(response.body).to.have.property('email');
            expect(response.body).to.have.property('password');
        } else {
            expect(response.body).to.have.property('message');
        }
        return response.body.authorization;
    });
})  

Cypress.Commands.add('postCart', (token, productId, quantity) => {
    cy.api({
        method: 'POST',
        url: `${apiUrl}/carrinhos`,
        failOnStatusCode: false,
        headers: {
            'Authorization': `${token}`
        },
        body: {"produtos": [
            {
                "idProduto": productId,
                "quantidade": quantity
            }
        ]}
    }).then((response) => {
        expect(response.status).to.eq(201);
    })
})

Cypress.Commands.add('deleteCart', (token) => {
    cy.api({
        method: 'DELETE',
        url: `${apiUrl}/carrinhos/cancelar-compra`,
        failOnStatusCode: false,
        headers: {
            'Authorization': `${token}`
        }
    }).then((response) => {
        expect(response.status).to.eq(200);
    })
})