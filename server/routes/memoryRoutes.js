// server/routes/memoryRoutes.js
const express = require("express")
const Memory = require("../models/Memory")
const auth = require("../middleware/authMiddleware")

const router = express.Router()

// Get all memories for user
router.get("/", auth, async (req, res) => {
  const memories = await Memory.find({ userId: req.user.id })
  res.json(memories)
})

// Add new memory
router.post("/", auth, async (req, res) => {
  const { type, content, importance } = req.body
  const memory = new Memory({ userId: req.user.id, type, content, importance })
  await memory.save()
  res.json(memory)
})

// Update memory importance
router.put("/:id", auth, async (req, res) => {
  const { importance } = req.body
  const memory = await Memory.findByIdAndUpdate(req.params.id, { importance }, { new: true })
  res.json(memory)
})

// Delete memory
router.delete("/:id", auth, async (req, res) => {
  await Memory.findByIdAndDelete(req.params.id)
  res.json({ msg: "Memory deleted" })
})

module.exports = router