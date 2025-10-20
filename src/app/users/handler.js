// src/app/users/handler.js

class UsersHandler {
  constructor(service, validator) {
    this._service = service;
    this._validator = validator;

    this.postUserHandler = this.postUserHandler.bind(this);
  }

  async postUserHandler(request, h) {
    // Panggil fungsi validator yang benar
    this._validator.validateUserPayload(request.payload);

    // Praktik terbaik: destructuring payload agar lebih aman
    const { username, password, fullname } = request.payload;
    const userId = await this._service.addUser({
      username,
      password,
      fullname,
    });

    const response = h.response({
      status: "success",
      data: {
        // Pastikan struktur respons tidak bersarang (nested)
        userId,
      },
    });
    response.code(201);
    return response;
  }
}

module.exports = UsersHandler;
