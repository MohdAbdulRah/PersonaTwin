const mongoose = require("mongoose")

const PersonalitySchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true },

  writingSamples: {
    type: [String],
    default: []
  },

  toneSummary: {
    toneStyle: { type: String, default: "Informal" },
    humorLevel: { type: Number, default: 5 },
    formality: { type: Number, default: 5 },
    agreeableness: { type: Number, default: 5 },
    emotionalRange: { type: [String], default: [] },
    signaturePhrases: { type: [String], default: [] }
  }
})

module.exports = mongoose.model("Personality", PersonalitySchema)