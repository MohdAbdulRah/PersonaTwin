// server/models/User.js
const mongoose = require("mongoose")

const UserSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  whatsappNumber: { type: String, unique: true, sparse: true },
  createdAt: { type: Date, default: Date.now }
})
module.exports = mongoose.model("User", UserSchema)