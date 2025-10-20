const { songsPayloadSchema } = require("./schema.js");
const InvariantError = require("../../exceptions/invariantError.js");

const songsValidator = {
  validateSongsPayload: (payload) => {
    const validationResult = songsPayloadSchema.validate(payload);
    if (validationResult.error) {
      throw new InvariantError(validationResult.error.message);
    }
  },
};
module.exports = songsValidator;
