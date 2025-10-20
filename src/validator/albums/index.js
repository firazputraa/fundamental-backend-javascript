// src/validator/albums/index.js

const InvariantError = require("../../exceptions/invariantError");
const { AlbumPayloadSchema } = require("./schema");
const Joi = require("joi");

const AlbumsValidator = {
  // Nama fungsi konsisten: validateAlbumPayload (tunggal)
  validateAlbumPayload: (payload) => {
    const validationResult = AlbumPayloadSchema.validate(payload);
    if (validationResult.error) {
      throw new InvariantError(validationResult.error.message);
    }
  },

  validateImageHeaders: (headers) => {
    const schema = Joi.object({
      "content-type": Joi.string()
        .valid(
          "image/apng",
          "image/avif",
          "image/gif",
          "image/jpeg",
          "image/png",
          "image/webp",
          "image/jpg"
        )
        .required(),
    }).unknown();

    const validationResult = schema.validate(headers);
    if (validationResult.error) {
      throw new InvariantError(validationResult.error.message);
    }
  },
};

module.exports = AlbumsValidator;
