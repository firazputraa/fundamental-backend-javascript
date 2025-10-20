// src/validator/user/index.js

const InvariantError = require("../../exceptions/invariantError");
// Impor 'UserPayloadSchema' (PascalCase) dari schema.js
const { UserPayloadSchema } = require("./schema");

const UsersValidator = {
  // Pastikan nama fungsinya 'validateUserPayload' (tunggal)
  validateUserPayload: (payload) => {
    // Gunakan 'UserPayloadSchema' yang sudah diimpor dengan benar
    const validationResult = UserPayloadSchema.validate(payload);
    if (validationResult.error) {
      throw new InvariantError(validationResult.error.message);
    }
  },
};

module.exports = UsersValidator;
