const { Pool } = require("pg");
const NotFoundError = require("../exception/notFound");

class PlaylistsService {
  constructor() {
    this._pool = new Pool();
  }

  async getSongsFromPlaylist(playlistId) {
    const queryPlaylist = {
      text: "SELECT playlists.id, playlists.name FROM playlists WHERE playlists.id = $1",
      values: [playlistId],
    };
    const resultPlaylist = await this._pool.query(queryPlaylist);
    if (!resultPlaylist.rows.length) {
      throw new NotFoundError("Playlist tidak ditemukan");
    }

    const querySongs = {
      text: "SELECT songs.id, songs.title, songs.performer FROM songs JOIN playlist_songs ON songs.id = playlist_songs.song_id WHERE playlist_songs.playlist_id = $1",
      values: [playlistId],
    };
    const resultSongs = await this._pool.query(querySongs);

    const playlist = resultPlaylist.rows[0];
    playlist.songs = resultSongs.rows;
    return playlist;
  }
}
module.exports = PlaylistsService;
