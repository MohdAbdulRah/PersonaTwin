const express = require("express");
const axios = require("axios");
const User = require("../models/User");
const LinkCode = require("../models/LinkCode");
const { generateTwinReply } = require("../services/twinReply");

const router = express.Router();

const VERIFY_TOKEN = process.env.WHATSAPP_VERIFY_TOKEN;
const ACCESS_TOKEN = process.env.WHATSAPP_ACCESS_TOKEN;
const PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID;

async function sendWhatsAppText(to, text) {
  try {
    const resp = await axios.post(
      `https://graph.facebook.com/v20.0/${PHONE_NUMBER_ID}/messages`,
      { messaging_product: "whatsapp", to, type: "text", text: { body: text } },
      { headers: { Authorization: `Bearer ${ACCESS_TOKEN}` } }
    );
    console.log("Sent OK:", resp.data);
  } catch (e) {
    console.error("Send failed:", e.response?.data || e.message);
    throw e;
  }
}

// Verify webhook
router.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];
  if (mode === "subscribe" && token === VERIFY_TOKEN) return res.status(200).send(challenge);
  return res.sendStatus(403);
});

// Receive messages
router.post("/webhook", async (req, res) => {
  res.sendStatus(200);

  try {
    const msg = req.body?.entry?.[0]?.changes?.[0]?.value?.messages?.[0];
    if (!msg) return;

    const from = msg.from; // "9198xxxxxx"
    const text = msg.text?.body?.trim() || "";
    if (!text) return;

    // ✅ LINK FLOW
    // User sends: LINK 123456
    if (/^LINK\s+\d{6}$/i.test(text)) {
      const code = text.split(/\s+/)[1];

      const link = await LinkCode.findOne({ code });
      if (!link) {
        await sendWhatsAppText(from, "❌ Invalid code. Generate a new code from website.");
        return;
      }
      if (link.expiresAt < new Date()) {
        await sendWhatsAppText(from, "⏳ Code expired. Generate a new code from website.");
        return;
      }

      // Link WhatsApp number to user
      await User.findByIdAndUpdate(link.userId, { whatsappNumber: from });

      // Consume the code
      await LinkCode.deleteOne({ _id: link._id });

      await sendWhatsAppText(from, "✅ WhatsApp linked successfully! Now message me normally.");
      return;
    }

    // Normal chat: find linked user
    const user = await User.findOne({ whatsappNumber: from });
    if (!user) {
      await sendWhatsAppText(
        from,
        "Your WhatsApp is not linked.\nLogin on website → Link WhatsApp → send: LINK <6-digit-code>"
      );
      return;
    }

    const { reply } = await generateTwinReply(user._id.toString(), text);
    await sendWhatsAppText(from, reply);
  } catch (e) {
    console.error("WhatsApp webhook error:", e.response?.data || e.message);
  }
});

module.exports = router;