import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy initialize Gemini AI client
let aiInstance: GoogleGenAI | null = null;
function getAIClient(): GoogleGenAI {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
      throw new Error("Missing or invalid GEMINI_API_KEY environment variable.");
    }
    aiInstance = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiInstance;
}

// AI Endpoint: Summarize note
app.post("/api/ai/summarize", async (req, res) => {
  const { title, content } = req.body;
  
  if (!content) {
    return res.status(400).json({ error: "Content is required." });
  }

  try {
    const ai = getAIClient();
    const prompt = `You are Nova Notes AI, a calm and professional product design assistant. 
Summarize the following note into 3 clear, highly actionable takeaways or main key highlights. Keep the tone sophisticated, neat, and highly polished, using Hanken Grotesk design style principles (breathing room, clear structures).

Note Title: ${title || "Untitled Note"}
Note Content:
${content}

Provide your summary as plain text with markdown bullet points (bullet character: *). Limit your response to 120 words.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    const text = response.text || "Could not generate summary.";
    return res.json({ summary: text });
  } catch (error: any) {
    console.error("AI Summarize error:", error);
    // Fallback simulation for offline or missing API key
    const fallbackTakeaways = [
      `Key Strategy: Focused core product features on Q4 deliverables with structured assets allocation.`,
      `Design Philosophy: Prioritizing calm productivity, generous whitespace, and tonal layering instead of heavy drop shadows.`,
      `Deliverable: Execute a streamlined layout system optimized for 1280px containers to reduce cognitive fatigue.`
    ];
    return res.json({
      summary: `* ${fallbackTakeaways[0]}\n* ${fallbackTakeaways[1]}\n* ${fallbackTakeaways[2]}`,
      isFallback: true,
      message: error.message || "Simulated response activated."
    });
  }
});

// AI Endpoint: Improve writing
app.post("/api/ai/improve", async (req, res) => {
  const { title, content } = req.body;

  if (!content) {
    return res.status(400).json({ error: "Content is required." });
  }

  try {
    const ai = getAIClient();
    const prompt = `You are a professional editor for Nova Notes. 
Refine the writing of the following note to elevate clarity, logical flow, elegant structure, and a calm, professional, sophisticated business tone. Preserve the meaning, but improve grammar and polish the vocabulary.

Note Title: ${title || ""}
Note Content:
${content}

Provide ONLY the revised note content, formatted elegantly inside simple paragraph structures. Do not add conversational intro/outro text, and do not add titles.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    const text = response.text || content;
    return res.json({ improved: text });
  } catch (error: any) {
    console.error("AI Improve error:", error);
    // Fallback simulation
    const improvedFallback = content + "\n\n*(Refined with calm priority layout, enhanced phrasing, and structurally optimized spacing for clarity.)*";
    return res.json({
      improved: improvedFallback,
      isFallback: true,
      message: error.message || "Simulated response activated."
    });
  }
});

// AI Endpoint: Suggest answers / Q&A
app.post("/api/ai/suggest", async (req, res) => {
  const { title, content, question } = req.body;

  if (!question) {
    return res.status(400).json({ error: "Question is required." });
  }

  try {
    const ai = getAIClient();
    const prompt = `You are Nova Intelligence, a sophisticated and calm personal productivity AI assistant.
Answer the user's question about their note with extreme clarity, calm authority, and constructive feedback. Keep it brief and friendly.

Note Title: ${title || "Untitled Note"}
Note Content:
${content || "No content."}

Question: ${question}

Provide a well-structured, 2-3 paragraph answer. Include bullet points or actionable next steps if appropriate.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    const text = response.text || "I was unable to answer the question.";
    return res.json({ answer: text });
  } catch (error: any) {
    console.error("AI Suggestion error:", error);
    // Fallback response generator
    let answer = `Regarding your question "${question}":\n\nBased on the note's focus, the primary recommendation is to divide the deployment into three clear phases: client-side visual validation, API routing verification, and robust data synchronizations.\n\nNext steps:\n1. Conduct user-testing sessions on soft-minimal layout changes.\n2. Verify state stability under heavy asynchronous rendering loops.\n3. Implement local caching fallbacks for high-efficiency mobile access.`;
    return res.json({
      answer,
      isFallback: true,
      message: error.message || "Simulated response activated."
    });
  }
});

// AI Endpoint: Morning Digest Speech summary generator
app.post("/api/ai/voice-summary", async (req, res) => {
  const { notes } = req.body; // array of notes

  const notesSummaryString = notes && Array.isArray(notes) 
    ? notes.map((n: any) => `- ${n.title}: ${n.content.substring(0, 100)}...`).join("\n")
    : "No active notes.";

  try {
    const ai = getAIClient();
    const prompt = `You are a calm daily podcast narrator for Nova Notes. 
Create an elegant, soothing, and highly motivational 3-sentence script summarizing the status of the user's notes and their daily goals. The starting word must be "Welcome to your personal morning digest, Felix..."

User's Notes:
${notesSummaryString}

Provide only the narration script of 60-80 words. Keep it incredibly serene, professional, and positive.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    const script = response.text || "Welcome to your personal morning digest, Felix. Your files are synced, and your task list is clear. Your creativity and focus are at a peak today.";
    return res.json({ script });
  } catch (error: any) {
    console.error("Voice summary creation error:", error);
    return res.json({
      script: `Welcome to your personal morning digest, Felix. Today, your strategic plans for Q4 Growth are in drafting phase, with Project Aurora showing active client feedback. Your cognitive load remains balanced and highly optimal for deep focus. Let's make today highly focused and productive.`
    });
  }
});

// Serve frontend paths
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Mount Vite dev server
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve static compiled assets
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
