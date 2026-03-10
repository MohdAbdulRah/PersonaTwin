const express = require("express")
const axios = require("axios")
const multer = require("multer")
const fs = require("fs")
const Personality = require("../models/Personality")

const router = express.Router()
const upload = multer({ dest: "uploads/" })

// Helper function to call models in order
async function generatePersonality(prompt) {
  // Try Gemini first
  try {
  // 1. Define the model and the specific endpoint
  const model = "gemini-2.5-flash"; 
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`;

  // 2. Format the body according to Gemini's expected schema
  const geminiResponse = await axios.post(url, {
    contents: [
      {
        parts: [{ text: prompt }]
      }
    ],
    generationConfig: {
      temperature: 0.1
    }
  });

  // 3. Extract the text from the specific nested response structure
  const responseText = geminiResponse.data?.candidates?.[0]?.content?.parts?.[0]?.text;

  if (responseText) {
    console.log("Gemini succeeded");
    return responseText;
  }
} catch (err) {
  // Log the specific error message from the API if available
  const errorDetails = err.response?.data?.error?.message || err.message;
  console.log("Gemini failed, trying Groq...", errorDetails);
}

  // Try Groq Cloud next
 try {
  const groqResponse = await axios.post(
    "https://api.groq.com/openai/v1/chat/completions", 
    {
      // Groq uses standard OpenAI-compatible message formatting
      messages: [
        {
          role: "user",
          content: prompt
        }
      ],
      model: "llama-3.3-70b-versatile", // Use a valid model ID
      temperature: 0.1
    }, 
    {
      headers: { 
        "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
        "Content-Type": "application/json"
      }
    }
  );

  // The response text is nested inside the 'choices' array
  const responseText = groqResponse.data?.choices?.[0]?.message?.content;

  if (responseText) {
    console.log("Groq succeeded");
    return responseText;
  }
} catch (err) {
  // Groq provides detailed error messages in err.response.data
  const errorDetail = err.response?.data?.error?.message || err.message;
  console.log("Groq failed, trying Llama3 local...", errorDetail);
}
  // Fallback to local Llama3
  const llamaResponse = await axios.post("http://localhost:11434/api/generate", {
    model: "llama3",
    prompt,
    stream: false,
    options: { temperature: 0.1 }
  })

  console.log("Llama3 succeeded")
  return llamaResponse.data.response
}

router.post("/", upload.single("file"), async (req, res) => {
  try {
    const userId = req.body.userId

    if (!userId || !req.file) {
      return res.status(400).json({ error: "userId and file required" })
    }

    console.log("Checking File...")
    const rawText = fs.readFileSync(req.file.path, "utf8")
    fs.unlinkSync(req.file.path)

    const lines = rawText.split("\n").filter(Boolean)
    let contactName = null
    let myName = null

    // Detect contact name
    console.log("Detect contact name...")
    for (let line of lines) {
      const contactMatch = line.match(/- (.*) is a contact/)
      if (contactMatch) {
        contactName = contactMatch[1].trim()
        break
      }
    }

    if (!contactName) return res.status(400).json({ error: "Could not detect contact name" })

    // WhatsApp message pattern
    const msgPattern = /^\d{2}\/\d{2}\/\d{2},.*? - (.*?): (.*)/

    // Detect your name
    for (let line of lines) {
      const match = line.match(msgPattern)
      if (!match) continue
      const sender = match[1].trim()
      if (sender !== contactName) {
        myName = sender
        break
      }
    }

    if (!myName) return res.status(400).json({ error: "Could not detect your name" })

    const myRepliesArray = []
    const fullConversations = []

    // Collect all messages
    for (let line of lines) {
      const match = line.match(msgPattern)
      if (!match) continue
      const sender = match[1].trim()
      const text = match[2].trim()
      if (sender === contactName) fullConversations.push(`User: ${text}`)
      else if (sender === myName) {
        fullConversations.push(`Me: ${text}`)
        myRepliesArray.push(text)
      }
    }

    if (myRepliesArray.length === 0) {
      return res.status(400).json({ error: "No messages from you found" })
    }

    console.log("Extract only your replies...")
    const conversationText = fullConversations.join("\n")

    const analysisPrompt = `
You are a personality extraction engine.

Analyze the FULL chat conversation.

Detect:

1. toneStyle (1 short sentence)
2. humorLevel (0-10)
3. formality (0-10)
4. agreeableness (0-10)
5. emotionalRange (minimum 3 emotions observed or inferred)
6. signaturePhrases (minimum 3 repeated phrases or slang words)

IMPORTANT:
- Do NOT leave arrays empty.
- Infer personality even if variation is low.
- Detect greeting habits.
- Detect religious expressions.
- Detect common short replies.
- Detect emoji usage patterns.

Return STRICT JSON only:

{
  "toneStyle": "",
  "humorLevel": 0,
  "formality": 0,
  "agreeableness": 0,
  "emotionalRange": [],
  "signaturePhrases": []
}

Conversation:
${conversationText}
`

    // Generate personality using Gemini → Groq → Llama3 fallback
    const rawResponse = await generatePersonality(analysisPrompt)

    let toneData
    try {
      const jsonMatch = rawResponse.match(/\{[\s\S]*\}/)
      if (!jsonMatch) throw new Error("No JSON found")
      toneData = JSON.parse(jsonMatch[0])
    } catch (err) {
      console.log("JSON Parse Failed, using defaults:", err.message)
      toneData = {
        toneStyle: "Informal",
        humorLevel: 5,
        formality: 5,
        agreeableness: 5,
        emotionalRange: ["neutral", "friendly", "casual"],
        signaturePhrases: ["bhai"]
      }
    }

    console.log("Saving Conversations...")
    // Fetch existing personality first
const existingPersonality = await Personality.findOne({ userId });

let mergedTone = { ...toneData };

// Merge emotionalRange
if (existingPersonality?.toneSummary?.emotionalRange) {
  const existingEmotions = existingPersonality.toneSummary.emotionalRange;
  mergedTone.emotionalRange = Array.from(new Set([...existingEmotions, ...toneData.emotionalRange]));
}

// Merge signaturePhrases
if (existingPersonality?.toneSummary?.signaturePhrases) {
  const existingPhrases = existingPersonality.toneSummary.signaturePhrases;
  mergedTone.signaturePhrases = Array.from(new Set([...existingPhrases, ...toneData.signaturePhrases]));
}

// Save to DB
await Personality.findOneAndUpdate(
  { userId },
  {
    $push: { writingSamples: { $each: fullConversations.slice(-200) } },
    $set: { toneSummary: mergedTone },
  },
  { upsert: true }
);

    console.log("Training Completed...")
    res.json({
      message: "Training completed successfully",
      samplesSaved: fullConversations.length,
      detectedYou: myName,
      detectedContact: contactName
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Training failed" })
  }
})

module.exports = router