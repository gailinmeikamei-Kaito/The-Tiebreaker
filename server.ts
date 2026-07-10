import express, { Request, Response } from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-loaded Gemini AI client to prevent startup crashes when the API key is not yet set
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is missing. Please set it in the Settings > Secrets menu.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// ---------------------------------------------------------
// Schemas for Gemini Structured JSON Outputs
// ---------------------------------------------------------

const prosConsSchema = {
  type: Type.OBJECT,
  properties: {
    options: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          optionId: { type: Type.STRING },
          optionName: { type: Type.STRING },
          pros: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                point: { type: Type.STRING, description: "A concise pro point" },
                impact: { type: Type.STRING, enum: ["high", "medium", "low"] },
                description: { type: Type.STRING, description: "Brief explanation of this pro" }
              },
              required: ["point", "impact", "description"]
            }
          },
          cons: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                point: { type: Type.STRING, description: "A concise con point" },
                impact: { type: Type.STRING, enum: ["high", "medium", "low"] },
                description: { type: Type.STRING, description: "Brief explanation of this con" }
              },
              required: ["point", "impact", "description"]
            }
          }
        },
        required: ["optionId", "optionName", "pros", "cons"]
      }
    },
    verdict: {
      type: Type.OBJECT,
      properties: {
        recommendedOptionId: { type: Type.STRING, description: "The id of the recommended option" },
        recommendedOptionName: { type: Type.STRING },
        reasoning: { type: Type.STRING, description: "A clear reasoning explaining why this option is superior" },
        keyTradeOff: { type: Type.STRING, description: "The primary compromise or trade-off the user must accept" }
      },
      required: ["recommendedOptionId", "recommendedOptionName", "reasoning", "keyTradeOff"]
    }
  },
  required: ["options", "verdict"]
};

const swotRootSchema = {
  type: Type.OBJECT,
  properties: {
    swots: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          optionId: { type: Type.STRING },
          optionName: { type: Type.STRING },
          strengths: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                point: { type: Type.STRING, description: "Strengths element" },
                details: { type: Type.STRING }
              },
              required: ["point", "details"]
            }
          },
          weaknesses: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                point: { type: Type.STRING, description: "Weaknesses element" },
                details: { type: Type.STRING }
              },
              required: ["point", "details"]
            }
          },
          opportunities: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                point: { type: Type.STRING, description: "Opportunities element" },
                details: { type: Type.STRING }
              },
              required: ["point", "details"]
            }
          },
          threats: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                point: { type: Type.STRING, description: "Threats element" },
                details: { type: Type.STRING }
              },
              required: ["point", "details"]
            }
          },
          strategicTakeaways: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "2-3 dynamic action strategies for this option"
          }
        },
        required: ["optionId", "optionName", "strengths", "weaknesses", "opportunities", "threats", "strategicTakeaways"]
      }
    }
  },
  required: ["swots"]
};

const tableSchema = {
  type: Type.OBJECT,
  properties: {
    criteria: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: "Name of the evaluation criterion" },
          description: { type: Type.STRING, description: "Explanation of why this criterion matters" },
          importance: { type: Type.STRING, enum: ["critical", "important", "moderate"] }
        },
        required: ["name", "description", "importance"]
      }
    },
    comparisons: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          criteriaName: { type: Type.STRING },
          optionsData: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                optionId: { type: Type.STRING },
                optionName: { type: Type.STRING },
                score: { type: Type.INTEGER, description: "A score from 1 to 10" },
                verdictText: { type: Type.STRING, description: "Short justification of this score" }
              },
              required: ["optionId", "optionName", "score", "verdictText"]
            }
          }
        },
        required: ["criteriaName", "optionsData"]
      }
    },
    narrativeSummary: { type: Type.STRING, description: "A high-level synthesis contrasting the options" }
  },
  required: ["criteria", "comparisons", "narrativeSummary"]
};

// ---------------------------------------------------------
// Server API Routes
// ---------------------------------------------------------

// Health Check
app.get("/api/health", (req: Request, res: Response) => {
  res.json({ status: "ok", message: "The Tiebreaker engine is online." });
});

// Analyze Decision Route
app.post("/api/decisions/analyze", async (req: Request, res: Response): Promise<void> => {
  try {
    const { title, description, options, criteria, analysisType } = req.body;

    if (!title || !options || !Array.isArray(options) || options.length < 1) {
      res.status(400).json({ error: "Title and at least one option are required." });
      return;
    }

    const ai = getAiClient();

    let systemInstruction = "You are 'The Tiebreaker', a sharp, objective, highly analytical decision-making strategist. Your job is to help the user resolve tough choices. You do not beat around the bush; you deliver extremely clear, deeply insightful, structurally balanced analysis. Use the exact Option IDs and Criteria names provided by the user so they map perfectly to their data model.";
    
    let prompt = `I am making a decision: "${title}"
${description ? `Context/Description: ${description}` : ""}

Here are the alternatives/options I am choosing between:
${options.map((opt: any, idx: number) => `- Option ID: "${opt.id}", Name: "${opt.name}"${opt.description ? ` (${opt.description})` : ""}`).join("\n")}

${criteria && criteria.length > 0 ? `Here are the evaluation criteria that are important to me (weight is 1-5, where 5 is extremely important):
${criteria.map((c: any) => `- Criteria: "${c.name}", Weight: ${c.weight}/5`).join("\n")}` : ""}

Please perform a structured "${analysisType}" analysis. Validate and align perfectly with the requested JSON schema. Make sure you reference options using their exact Option IDs so they match in the UI. Keep point text concise, clear, and punchy.`;

    let selectedSchema: any;
    if (analysisType === 'pros-cons') {
      selectedSchema = prosConsSchema;
    } else if (analysisType === 'swot') {
      selectedSchema = swotRootSchema;
    } else if (analysisType === 'table') {
      selectedSchema = tableSchema;
    } else {
      res.status(400).json({ error: "Invalid analysis type. Must be 'pros-cons', 'table', or 'swot'." });
      return;
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: selectedSchema,
        temperature: 0.2, // lower temperature for more consistent, analytical categorization
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("No output received from the AI model.");
    }

    const jsonResult = JSON.parse(text);
    res.json(jsonResult);
  } catch (error: any) {
    console.error("AI Analysis Error:", error);
    res.status(500).json({ 
      error: error.message || "An unexpected error occurred during AI analysis." 
    });
  }
});

// ---------------------------------------------------------
// Vite / Static Assets serving
// ---------------------------------------------------------

async function start() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`The Tiebreaker server listening on http://0.0.0.0:${PORT}`);
  });
}

start();
