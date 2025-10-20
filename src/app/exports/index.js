const ExportsHandler = require('./handler.js');
const routes = require('../../routes/routes-exports.js');

module.exports = {
  name: 'exports',
  version: '1.0.0',
  register: async (server, {
    producerService, playlistsService, validator
  }) => {
    const exportsHandler = new ExportsHandler(
      producerService, playlistsService, validator
    );
    server.route(routes(exportsHandler));
  },
};