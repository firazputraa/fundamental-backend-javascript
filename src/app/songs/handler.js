class SongsHandler {
  constructor(service, validator) {
    this._service = service;
    this._validator = validator;
    this.postSongHandler = this.postSongHandler.bind(this);
    this.getSongHandler = this.getSongHandler.bind(this);
    this.getSongByIdHandler = this.getSongByIdHandler.bind(this);
    this.putSongByIdHandler = this.putSongByIdHandler.bind(this);
    this.deleteSongByIdHandler = this.deleteSongByIdHandler.bind(this);
  }

  async postSongHandler(req, h) {
    this._validator.validateSongsPayload(req.payload);
    const songId = await this._service.addSong(req.payload);

    const response = h.response({
      status: "success",
      message: "add song success",
      data: { songId },
    });
    response.code(201);
    return response;
  }

  async getSongHandler(req, h) {
    const { title, performer } = req.query;
    const song = await this._service.getSong({ title, performer });
    const response = h.response({
      status: "success",
      data: {
        songs: song,
      },
    });
    response.code(200);
    return response;
  }

  async getSongByIdHandler(req) {
    const { id } = req.params;
    const song = await this._service.getSongById(id);
    return {
      status: "success",
      data: {
        song: song,
      },
    };
  }

  async putSongByIdHandler(req) {
    const { id } = req.params;
    this._validator.validateSongsPayload(req.payload);
    await this._service.editSongById(id, req.payload);
    return {
      status: "success",
      message: "songs to changes success",
    };
  }

  async deleteSongByIdHandler(req) {
    await this._service.deleteSongById(req.params.id);
    return {
      status: "success",
      message: "Delete song sucess",
    };
  }
}

module.exports = SongsHandler;
