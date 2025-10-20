const AlbumsHandler = require('./handler.js');
const routes = require('../../routes/routes-albums.js');

// src/app/albums/index.js
module.exports = {
  name: "albums",
  version: "1.0.0",
  register: async (server, { service, storageService, validator }) => {
    const albumsHandler = new AlbumsHandler(service, storageService, validator);
    server.route(routes(albumsHandler));
  },
};