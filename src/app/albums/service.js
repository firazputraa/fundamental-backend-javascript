// src/app/albums/service.js

const { Pool } = require("pg");
const { nanoid } = require("nanoid");
const InvariantError = require("../../exceptions/invariantError");
const NotFoundError = require("../../exceptions/notFoundError");

class AlbumsService {
  constructor(cacheService) {
    this._pool = new Pool();
    this._cacheService = cacheService;
  }

  async addAlbum({ name, year }) {
    const id = `album-${nanoid(16)}`;
    const query = {
      text: "INSERT INTO albums(id, name, year) VALUES ($1, $2, $3) RETURNING id",
      values: [id, name, year],
    };
    const result = await this._pool.query(query);
    if (!result.rows.length) {
      throw new InvariantError("Album gagal ditambahkan");
    }
    return result.rows[0].id;
  }

  async getAlbumById(id) {
    const query = {
      text: 'SELECT id, name, year, cover_url as "coverUrl" FROM albums WHERE id = $1',
      values: [id],
    };
    const resultAlbum = await this._pool.query(query);
    if (!resultAlbum.rows.length) {
      throw new NotFoundError("Album tidak ditemukan");
    }
    const album = resultAlbum.rows[0];

    const querySongs = {
      text: 'SELECT id, title, performer FROM songs WHERE "albumId" = $1',
      values: [id],
    };
    const resultSongs = await this._pool.query(querySongs);
    album.songs = resultSongs.rows;
    return album;
  }

  async editAlbumById(id, { name, year }) {
    const query = {
      text: "UPDATE albums SET name = $1, year = $2 WHERE id = $3 RETURNING id",
      values: [name, year, id],
    };
    const result = await this._pool.query(query);
    if (!result.rows.length) {
      throw new NotFoundError("Gagal memperbarui album. Id tidak ditemukan");
    }
  }

  async deleteAlbumById(id) {
    const query = {
      text: "DELETE FROM albums WHERE id = $1 RETURNING id",
      values: [id],
    };
    const result = await this._pool.query(query);
    if (!result.rows.length) {
      throw new NotFoundError("Gagal menghapus album. Id tidak ditemukan");
    }
  }

  async addAlbumCover(id, coverUrl) {
    const query = {
      text: "UPDATE albums SET cover_url = $1 WHERE id = $2",
      values: [coverUrl, id],
    };
    await this._pool.query(query);
  }

  async addAlbumLike(userId, albumId) {
    await this.verifyAlbumExists(albumId);
    const query = {
      text: "SELECT id FROM user_album_likes WHERE user_id = $1 AND album_id = $2",
      values: [userId, albumId],
    };
    const result = await this._pool.query(query);
    if (result.rows.length > 0) {
      throw new InvariantError("You've already liked this album");
    }
    const id = `like-${nanoid(16)}`;
    const insertQuery = {
      text: "INSERT INTO user_album_likes (id, user_id, album_id) VALUES ($1, $2, $3)",
      values: [id, userId, albumId],
    };
    await this._pool.query(insertQuery);
    await this._cacheService.delete(`album-likes:${albumId}`);
  }

  async deleteAlbumLike(userId, albumId) {
    const deleteQuery = {
      text: "DELETE FROM user_album_likes WHERE user_id = $1 AND album_id = $2 RETURNING id",
      values: [userId, albumId],
    };
    const result = await this._pool.query(deleteQuery);

    if (!result.rows.length) {
      throw new InvariantError(
        "Failed to cancel the like, you haven't liked this album yet."
      );
    }

    await this._cacheService.delete(`album-likes:${albumId}`);
  }

  async getAlbumLikes(albumId) {
    try {
      const likes = await this._cacheService.get(`album-likes:${albumId}`);
      return { likes: Number(likes), fromCache: true };
    } catch (error) {
      await this.verifyAlbumExists(albumId);
      const query = {
        text: "SELECT COUNT(*) FROM user_album_likes WHERE album_id = $1",
        values: [albumId],
      };
      const result = await this._pool.query(query);
      const likes = parseInt(result.rows[0].count, 10);
      await this._cacheService.set(`album-likes:${albumId}`, likes);
      return { likes, fromCache: false };
    }
  }

  async verifyAlbumExists(id) {
    const query = {
      text: "SELECT id FROM albums WHERE id = $1",
      values: [id],
    };
    const result = await this._pool.query(query);
    if (!result.rows.length) {
      throw new NotFoundError("Album tidak ditemukan");
    }
  }
}

module.exports = AlbumsService;
