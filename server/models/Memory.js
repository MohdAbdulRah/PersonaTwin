const mongoose = require("mongoose")

const MemorySchema = new mongoose.Schema({
  userId: String,
  type: String,
  content: String,
  embedding: [Number],
  importance: Number,
  createdAt: { type: Date, default: Date.now }
})

module.exports = mongoose.model("Memory", MemorySchema)