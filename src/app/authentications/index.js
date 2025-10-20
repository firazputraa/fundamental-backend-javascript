const AuthenticationHandler = require('./handler.js');
const routes = require('../../routes/routes-authentications.js');

module.exports = {
  name: "authentications",
  version: "1.0.0",
  register: async (
    server,
    { authenticationsService, usersService, tokenManager, validator }
  ) => {
    // PERBAIKAN: Nama instance disesuaikan
    const authenticationsHandler = new AuthenticationHandler(
      authenticationsService,
      usersService,
      tokenManager,
      validator
    );
    server.route(routes(authenticationsHandler));
  },
};