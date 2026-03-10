const express = require("express");
const router = express.Router();
const { generateTwinReply } = require("../services/twinReply");

router.post("/", async (req, res) => {
  try {
    const { userId, message } = req.body;
    const out = await generateTwinReply(userId, message);
    return res.json(out);
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Chat failed" });
  }
});

module.exports = router;