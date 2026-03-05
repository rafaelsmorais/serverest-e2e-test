const { defineConfig } = require("cypress");

module.exports = defineConfig({
  allowCypressEnv: false,

  e2e: {
      baseUrl: 'https://compassuolfront.serverest.dev/',
      // implement node event listeners here
  },
});
