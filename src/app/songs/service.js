const { Pool } = require("pg");
const { nanoid } = require("nanoid");
const InvariantError = require("../../exceptions/invariantError.js");
const NotFoundError = require("../../exceptions/notFoundError.js");

class SongsService {
  constructor() {
    this._pool = new Pool();
  }
  async addSong({ title, year, performer, genre, duration, albumId }) {
    const id = `song-${nanoid(16)}`;
    const query = {
      text: 'INSERT INTO songs(id, title, year, genre, performer, duration, "albumId") VALUES($1, $2, $3, $4, $5, $6, $7) RETURNING id',
      values: [id, title, year, genre, performer, duration, albumId],
    };
    const result = await this._pool.query(query);

    if (!result.rows.length) {
      throw new InvariantError("Failed to add song");
    }
    return result.rows[0].id;
  }

  async getSongById(id) {
    const query = {
      text: "SELECT * FROM songs WHERE id = $1",
      values: [id],
    };
    const result = await this._pool.query(query);
    if (!result.rows.length) {
      throw new NotFoundError("Song not found");
    }
    return result.rows[0];
  }

  async getSong({ title, performer }) {
    // 1. Siapkan kueri dasar dan wadah untuk kondisi/nilai
    let baseQuery = "SELECT id, title, performer FROM songs";
    const conditions = [];
    const values = [];

    // 2. Tambahkan kondisi jika ada parameter 'title'
    if (title) {
      // PERBAIKAN: Tambahkan wildcard '%' untuk pencarian parsial
      values.push(`%${title}%`);
      // Tambahkan kondisi pencarian ke array 'conditions'
      conditions.push(`title ILIKE $${values.length}`);
    }

    // 3. Tambahkan kondisi jika ada parameter 'performer'
    if (performer) {
      values.push(`%${performer}%`);
      conditions.push(`performer ILIKE $${values.length}`);
    }

    // 4. Gabungkan semua kondisi dengan 'WHERE' dan 'AND' jika ada
    if (conditions.length > 0) {
      // PERBAIKAN: Tambahkan spasi sebelum 'WHERE'
      baseQuery += ` WHERE ${conditions.join(" AND ")}`;
    }

    // 5. Buat objek query yang final dan valid
    const query = {
      text: baseQuery,
      values,
    };

    const result = await this._pool.query(query);
    return result.rows;
  }

  async editSongById(id, { title, year, performer, genre, duration, albumId }) {
    const query = {
      text: 'UPDATE songs SET title = $1, year = $2, performer = $3, genre = $4, duration = $5, "albumId" = $6 WHERE id = $7 RETURNING id',
      values: [title, year, performer, genre, duration, albumId, id],
    };
    const result = await this._pool.query(query);
    if (!result.rows.length) {
      throw new NotFoundError("Failed changes song, Id not found");
    }
  }

  async deleteSongById(id) {
    const query = {
      text: "DELETE from songs WHERE id = $1 RETURNING id",
      values: [id],
    };
    const result = await this._pool.query(query);
    if (!result.rows.length) {
      throw new NotFoundError("Failed to delete songs, id not found");
    }
  }
}

module.exports = SongsService;
