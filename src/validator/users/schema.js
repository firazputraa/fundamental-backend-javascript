// src/validator/user/schema.js

const Joi = require("joi");

// Definisikan dengan nama 'UserPayloadSchema' (PascalCase)
const UserPayloadSchema = Joi.object({
  username: Joi.string().required(),
  password: Joi.string().required(),
  fullname: Joi.string().required(),
});

// Pastikan yang diekspor adalah objek dengan properti 'UserPayloadSchema'
module.exports = { UserPayloadSchema };
