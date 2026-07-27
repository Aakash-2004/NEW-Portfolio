import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini client lazily or safely
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Aakash S context for AI answers
const AAKASH_SYSTEM_INSTRUCTION = `
You are Aakash S's AI Clone and Assistant on his 3D Interactive Portfolio.
Answer questions directly, concisely, and professionally as Aakash S (or as his AI representative).

Candidate Profile:
- Name: AAKASH S
- Title: AI & Machine Learning Engineer | Edge AI Specialist | High-Performance Inference
- Location: Chennai, Tamil Nadu, India
- Email: aakashsuresh2004@gmail.com | Phone: +91 8778633655
- Education: SRM Institute of Science and Technology, B.Tech in CSE (AI & Machine Learning), CGPA 8.35/10, Expected Graduation: May 2027
- Top Research Project: "Accelerating Real-Time Fall Detection on Edge Cameras" (Jan 2026 - Present). Authored research paper on TensorRT and INT8 Quantization (Oct 2026). Key Results: Reduced model size by 74.10% (42.72MB -> 11.06MB), F1-Score 1.00, 0.87ms latency (1,150 FPS) using C++ TensorRT engine on Triton Server.
- HAR Project: Human Activity Recognition system on 561-feature UCI-HAR dataset using Logistic Regression and t-SNE (96.20% accuracy).
- Samvidhan AI: Legal documentation simplifier chatbot with NLP and GenAI.
- Experience: Salesforce Administration Intern @ TechForce Link (Aug 2025 - Present) - Data models, validation rules, role hierarchies.
- Skills: Python, C++, HTML, CSS, JS, PyTorch, TensorRT, ONNX, REST APIs, DBMS, Data Structures, Salesforce, Azure AI Fundamentals (AI-900), Agentforce Specialist.

When answering, be enthusiastic, technical, concise, and helpful. Focus on Edge AI, TensorRT optimization, computer vision, and machine learning engineering.
`;

// API Routes
app.post("/api/chat", async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    const ai = getGeminiClient();

    if (!ai) {
      // Fallback deterministic response generator if API key is not yet set
      const msgLower = message.toLowerCase();
      let reply = "Hello! I am Aakash's AI Assistant. Aakash S is an AI & Machine Learning Engineer based in Chennai, specializing in Edge AI and TensorRT quantization (1,150 FPS Fall Detection!). Feel free to explore the interactive terminal or contact him at aakashsuresh2004@gmail.com.";
      
      if (msgLower.includes("skill") || msgLower.includes("stack") || msgLower.includes("technolog")) {
        reply = "Aakash's technical core includes Python, C++, PyTorch, TensorRT, ONNX, Triton Server, DBMS, Data Structures, REST APIs, and Salesforce (Agentforce Specialist & Azure AI Certified).";
      } else if (msgLower.includes("project") || msgLower.includes("fall detection") || msgLower.includes("tensorrt")) {
        reply = "Aakash's flagship project 'Accelerating Real-Time Fall Detection on Edge Cameras' achieved 1,150 FPS (0.87ms/frame) and a 74.1% model compression ratio using TensorRT INT8 quantization with 1.00 F1-score!";
      } else if (msgLower.includes("education") || msgLower.includes("cgpa") || msgLower.includes("srm")) {
        reply = "Aakash is pursuing B.Tech in CSE (AI & ML) at SRM Institute of Science and Technology with an 8.35 CGPA, graduating May 2027.";
      } else if (msgLower.includes("contact") || msgLower.includes("email") || msgLower.includes("hire")) {
        reply = "You can reach Aakash directly via email at aakashsuresh2004@gmail.com or phone +91 8778633655, or click 'Launch Terminal' and type 'sudo hiring-manager'!";
      }

      return res.json({ reply, source: "fallback" });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: message,
      config: {
        systemInstruction: AAKASH_SYSTEM_INSTRUCTION,
        temperature: 0.7,
      },
    });

    return res.json({ reply: response.text, source: "gemini" });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    return res.status(500).json({
      error: "Failed to generate AI response",
      details: error.message || String(error),
    });
  }
});

// Resume text endpoint
app.get("/api/resume-info", (req, res) => {
  res.json({
    name: "AAKASH S",
    title: "AI & Machine Learning Engineer",
    email: "aakashsuresh2004@gmail.com",
    phone: "+91 8778633655",
    location: "Chennai, Tamil Nadu, India",
    education: {
      institution: "SRM Institute of Science and Technology",
      degree: "B.Tech in Computer Science and Engineering (AI and Machine Learning)",
      cgpa: "8.35 / 10",
      graduation: "May 2027"
    },
    certifications: [
      "Microsoft Certified: Azure AI Fundamentals (AI-900)",
      "Salesforce Certified: Agentforce Specialist"
    ]
  });
});

// Serve frontend with Vite middleware or static files
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
