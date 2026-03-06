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

Cypress.Commands.add('deleteUser', (email) => {
    cy.api({
        method: 'GET',
        url: `${apiUrl}/usuarios?email=${email}`,
        failOnStatusCode: false
    }).then((response) => {
        if (response.status === 200) {
            const userId = response.body.usuarios[0]._id;
            console.log(`User ID:${userId}`);
            cy.api({
                method: 'DELETE',
                url: `${apiUrl}/usuarios/${userId}`
            }).then((deleteResponse) => {
                expect(deleteResponse.status).to.eq(200);
            })
        };
    });
});

Cypress.Commands.add('postUser', (name, email, password, admin) => {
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
        expect(response.status).to.eq(201)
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
    });
})  