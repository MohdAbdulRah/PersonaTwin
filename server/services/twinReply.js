const axios = require("axios");
const Personality = require("../models/Personality");

// --- your existing generateResponse(prompt) goes here (same as you have) ---
async function generateResponse(prompt) {
  const llama3Url = "http://localhost:11434/api/generate";

  // Gemini
  try {
    const model = "gemini-2.5-flash";
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`;

    const geminiResp = await axios.post(geminiUrl, {
      contents: [{ parts: [{ text: prompt }] }],
    });

    const resultText = geminiResp.data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (resultText) return resultText.trim();
  } catch (err) {
    const errMsg = err.response?.data?.error?.message || err.message;
    console.warn("Gemini failed, trying Groq...", errMsg);
  }

  // Groq
  try {
    const groqResp = await axios.post(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        model: "llama-3.3-70b-versatile",
        messages: [
          {
            role: "system",
            content: `You are a digital twin.
1. Use your internal knowledge but reply using slang and style provided.
2. NEVER ask "What is that?" for common things.
3. If user gives one-word answer, acknowledge and move on.
4. STOP using "Acha" or "Kya hua re bhai" as every response.`,
          },
          { role: "user", content: prompt },
        ],
        temperature: 0.8,
        presence_penalty: 1.5,
        frequency_penalty: 1.0,
        max_tokens: 60,
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    const txt = groqResp.data?.choices?.[0]?.message?.content?.trim();
    if (txt) return txt;
  } catch (err) {
    console.warn("Groq failed:", err.message, " Switching to llama");
  }

  // Local llama
  const systemRules = `### SYSTEM RULES:
1. NEVER provide English translations in parentheses.
2. Speak ONLY in the user's slang.
3. Do not be an assistant; be a twin.
4. Use actual emoji characters, not text codes.
5. If the user is brief, use variety.
###\n\n`;

  const llamaResp = await axios.post(llama3Url, {
    model: "llama3",
    prompt: systemRules + prompt,
    stream: false,
    options: {
      temperature: 0.85,
      top_p: 0.95,
      repeat_penalty: 1.8,
      stop: ["User:", "\n", "(", "Twin:"],
    },
  });

  let result = llamaResp.data?.response?.trim();
  if (result) return result.replace(/\(.*?\)/g, "").trim();

  throw new Error("All models failed");
}

async function generateTwinReply(userId, message) {
  if (!userId || !message) throw new Error("userId and message required");

  const personality = await Personality.findOne({ userId });
  if (!personality) return { reply: "Train first Your Model with atleast one txt file" };

  const tone = personality.toneSummary || {};
  const toneStyle = tone.toneStyle || "Informal";
  const humorLevel = tone.humorLevel ?? 5;
  const formality = tone.formality ?? 5;
  const agreeableness = tone.agreeableness ?? 5;
  const emotionalRange = tone.emotionalRange?.join(", ") || "Neutral";
  const signaturePhrases = tone.signaturePhrases?.join(", ") || "None";
  const samples = (personality.writingSamples || []).slice(-25).join("\n");

  const prompt = `
You are a digital twin of a real person.

Your job:
Imitate EXACT conversational behaviour using the examples below.

CRITICAL BEHAVIOR RULES:
1. Reply in 1 short message (max 2 lines).
2. Never over explain.
3. Only greet if user greets first.
4. If user says "Hi" or "Hello", respond casually (NOT religious greeting).
5. Only use religious greeting if user uses it first.
6. Copy slang pattern exactly.
7. Match sentence length similar to past replies.
8. Do not invent new personality traits.
9. Sound like WhatsApp casual chat.
10. Learn the STYLE from examples, not exact replies.
11. If message is new, generate a natural reply in the same tone.
12. Do NOT reuse exact replies unless context matches.
13. Do NOT fallback to single-word replies unless appropriate.
14. If user sends greeting like "Hi" or "Hello", respond with at least 2 words.

Personality Profile:
Tone: ${toneStyle}
Humor: ${humorLevel}/10
Formality: ${formality}/10
Agreeableness: ${agreeableness}/10
Emotional Range: ${emotionalRange}

Frequently Used Phrases:
${signaturePhrases}

Conversation Style Examples:
${samples}

User: ${message}
Me:
`;

  const reply = await generateResponse(prompt);
  const cleanedReply = reply.replace(/^Me:\s*/i, "").trim();
  return { reply: cleanedReply };
}

module.exports = { generateTwinReply };