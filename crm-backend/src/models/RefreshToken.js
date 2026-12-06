const mongoose = require("mongoose");

const RefreshTokenSchema = new mongoose.Schema({
  usuario: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Usuario"
  },
  token: String,
  creadoEn: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model(
  "RefreshToken",
  RefreshTokenSchema
);