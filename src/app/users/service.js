const { Pool } = require("pg");
const { nanoid } = require("nanoid");
const bcrypt = require("bcrypt");
const InvariantError = require("../../exceptions/invariantError.js");
const NotFoundError = require("../../exceptions/notFoundError.js");
const AuthenticationError = require("../../exceptions/authentication.js");

class UserService {
  constructor() {
    this._pool = new Pool();
  }

  async addUser({ username, password, fullname }) {
    await this.verifyNewUsername(username); // Sekarang akan bekerja dengan benar
    const id = `user_Id-${nanoid(16)}`;
    const hashPassword = await bcrypt.hash(password, 10);
    const query = {
      text: "INSERT INTO users(id, username, password, fullname) VALUES ($1, $2, $3, $4) RETURNING id",
      values: [id, username, hashPassword, fullname],
    };
    const result = await this._pool.query(query);
    if (!result.rows.length) {
      throw new InvariantError("Failed to add user");
    }
    return result.rows[0].id;
  }

  // PERBAIKAN 2: Kembalikan seluruh objek user, bukan hanya ID
  async getUserById(id) {
    // Mengganti nama agar lebih jelas
    const query = {
      text: "SELECT id, username, fullname FROM users WHERE id = $1",
      values: [id],
    };
    const result = await this._pool.query(query);
    if (!result.rows.length) {
      throw new NotFoundError("User not found");
    }
    return result.rows[0]; // Kembalikan seluruh baris data
  }

  // PERBAIKAN 1: Logika if diubah
  async verifyNewUsername(username) {
    const query = {
      text: "SELECT username FROM users WHERE username = $1",
      values: [username],
    };
    const result = await this._pool.query(query);
    // Seharusnya melempar eror JIKA username DITEMUKAN (length > 0)
    if (result.rows.length > 0) {
      throw new InvariantError(
        "Failed to add user. Username is already in use."
      );
    }
  }

  async verifyUserCredential(username, password) {
    const query = {
      text: "SELECT id, password FROM users WHERE username = $1",
      values: [username],
    };
    const result = await this._pool.query(query);
    if (!result.rows.length) {
      throw new AuthenticationError(
        "The credentials you provided are incorrect."
      );
    }
    const { id, password: hashPassword } = result.rows[0];
    const match = await bcrypt.compare(password, hashPassword);
    if (!match) {
      throw new AuthenticationError(
        "The credentials you provided are incorrect."
      );
    }
    return id;
  }
}

module.exports = UserService;
