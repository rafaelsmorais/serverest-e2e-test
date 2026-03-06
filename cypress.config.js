const { defineConfig } = require("cypress");

module.exports = defineConfig({
  hideCredentials: true,
  failOnStatusCode: false,
  e2e: {
      baseUrl: 'https://compassuolfront.serverest.dev',
      // implement node event listeners here
  },
  env: {
    apiUrl: 'https://compassuol.serverest.dev'
  }
});
