const express = require("express");
const crypto = require("crypto");
const LinkCode = require("../models/LinkCode");
const auth = require("../middleware/authMiddleware");

const router = express.Router();

// Logged-in user requests a link code
router.post("/request-code", auth, async (req, res) => {
  const code = crypto.randomInt(100000, 999999).toString(); // 6-digit
  await LinkCode.create({
    userId: req.user._id,
    code,
    expiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 min
  });

  res.json({
    code,
    number : "+1 555 164 9319",
    message: `Send this on WhatsApp: LINK ${code} (+1 555 164 9319)`,
  });
});

module.exports = router;