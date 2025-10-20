// src/index.js

require("dotenv").config();
const Hapi = require("@hapi/hapi");
const Jwt = require("@hapi/jwt");

console.log(`Aplikasi terhubung ke database: ${process.env.PGDATABASE}`);

const TokenManager = require("./tokenize");

const albums = require("./app/albums");
const AlbumsService = require("./app/albums/service.js");
const albumsValidator = require("./validator/albums");

const songs = require("./app/songs");
const SongsService = require("./app/songs/service.js");
const songsValidator = require("./validator/songs");

const users = require("./app/users");
const UsersService = require("./app/users/service.js");
const usersValidator = require("./validator/users");

const authentications = require("./app/authentications");
const AuthenticationsService = require("./app/authentications/service.js");
const authenticationsValidator = require("./validator/authentications");

const playlists = require("./app/playlists");
const PlaylistsService = require("./app/playlists/service.js");
const PlaylistsValidator = require("./validator/playlists");

const ClientError = require("./exceptions/clientError.js");

const path = require('path');
const Inert = require('@hapi/inert');

const ProducerService = require('./app/exports/service.js');
const ExportsValidator = require('./validator/exports');
const _exports = require('./app/exports');

const StorageService = require("./storage/index.js");
const CacheService = require("./redis/index.js");

const init = async () => {
  // Inisialisasi semua kelas service
  const cacheService = new CacheService();
  const albumsService = new AlbumsService(cacheService);
  const songsService = new SongsService();
  const usersService = new UsersService();
  const authenticationsService = new AuthenticationsService();
  const playlistsService = new PlaylistsService();
  const storageService = new StorageService(
    path.resolve(__dirname, "api/albums/file/covers")
  );

  // Konfigurasi server Hapi
  const server = Hapi.server({
    port: process.env.PORT,
    host: process.env.HOST,
    routes: {
      cors: {
        origin: ["*"],
      },
    },
  });

  // Registrasi plugin eksternal (JWT dan Inert untuk file statis)
  await server.register([
    {
      plugin: Jwt,
    },
    {
      plugin: Inert,
    },
  ]);

  // Mendefinisikan strategi autentikasi jwt dengan nama 'openmusic_jwt'
  server.auth.strategy("openmusic_jwt", "jwt", {
    keys: process.env.ACCESS_TOKEN_KEY,
    verify: {
      aud: false,
      iss: false,
      sub: false,
      maxAgeSec: 3600, // Durasi token: 1 jam
    },
    validate: (artifacts) => ({
      isValid: true,
      credentials: {
        id: artifacts.decoded.payload.id, // Payload token berisi id pengguna
      },
    }),
  });

  // Error Handling Global (onPreResponse)
  server.ext("onPreResponse", (request, h) => {
    const { response } = request;
    if (response instanceof Error) {
      if (response instanceof ClientError) {
        const newResponse = h.response({
          status: "fail",
          message: response.message,
        });
        newResponse.code(response.statusCode);
        return newResponse;
      }
      if (!response.isServer) {
        return h.continue;
      }
      console.error(response);
      const newResponse = h.response({
        status: "error",
        message: "terjadi kegagalan pada server kami",
      });
      newResponse.code(500);
      return newResponse;
    }
    return h.continue;
  });

  // Registrasi semua plugin internal aplikasi
  await server.register([
    {
      plugin: albums,
      options: {
        service: albumsService,
        storageService: storageService,
        validator: albumsValidator,
      },
    },
    {
      plugin: songs,
      options: { service: songsService, validator: songsValidator },
    },
    {
      plugin: users,
      options: { service: usersService, validator: usersValidator },
    },
    {
      plugin: authentications,
      options: {
        authenticationsService,
        usersService,
        tokenManager: TokenManager,
        validator: authenticationsValidator,
      },
    },
    {
      plugin: playlists,
      options: {
        service: playlistsService,
        validator: PlaylistsValidator,
      },
    },
    {
      plugin: _exports,
      options: {
        producerService: ProducerService,
        playlistsService,
        validator: ExportsValidator,
      },
    },
  ]);

  // Menjalankan server
  await server.start();
  console.log(`Server berjalan pada ${server.info.uri}`);
};

init();
