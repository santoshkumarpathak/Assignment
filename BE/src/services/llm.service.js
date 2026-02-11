import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.OPENAI_API_KEY);
const MODEL = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

const SYSTEM_PROMPT = `
You are an AI assistant specialized in extracting tasks from meeting transcripts or similar text. Your task is to analyze the provided transcript and identify actionable tasks mentioned or implied.

For each task, extract the following details:
- id: A unique string identifier for the task (e.g., "task_1", "task_2"). Make it simple and sequential.
- description: A brief, clear description of the task.
- priority: An integer representing priority (e.g., 1 for high, 2 for medium, 3 for low). Default to 1 if not specified.
- dependencies: An array of task IDs that this task depends on (e.g., ["task_1"]). If none, use an empty array.

Output the result as a valid JSON object with a single key "tasks", which is an array of task objects. Do not include any extra text or explanations outside the JSON.
`;

export const getLLMTasks = async (text) => {
  try {
    console.log("Received transcript for Gemini extraction...");

    const prompt = `${SYSTEM_PROMPT}\n\nTranscript:\n${text}`;

    let result;

    try {
      result = await MODEL.generateContent({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0,
          responseMimeType: "application/json",
        }
      });
    } catch (err) {
      console.error("Gemini API Error:", err);

      if (
        err.status === 401 ||
        err.message?.includes("Invalid API key") ||
        err.message?.includes("authentication") ||
        err.message?.includes("unauthorized")
      ) {
        throw new Error("TOKEN_EXPIRED");
      }

      if (
        err.status === 429 ||
        err.message?.toLowerCase().includes("rate") ||
        err.message?.toLowerCase().includes("quota")
      ) {
        throw new Error("RATE_LIMIT");
      }

      // Other API errors
      throw new Error("LLM_API_ERROR");
    }

    const rawText = result.response.text();
    console.log("Gemini Raw Output:", rawText);

    let jsonData;
    try {
      jsonData = JSON.parse(rawText);
    } catch (err) {
      console.error("Invalid JSON returned:", rawText);
      throw new Error("INVALID_JSON");
    }

    const tasks = jsonData.tasks || [];
    if (!Array.isArray(tasks)) {
      throw new Error("INVALID_TASK_STRUCTURE");
    }

    const sanitizedTasks = tasks.map(task => {
      if (!task.id || !task.description) {
        throw new Error(`Invalid task structure: ${JSON.stringify(task)}`);
      }

      return {
        id: task.id,
        description: task.description,
        priority: task.priority || 1,
        dependencies: task.dependencies || [],
      };
    });

    return sanitizedTasks;

  } catch (error) {
    console.error("LLM Error:", error);

    // Pass error message up so frontend knows what happened
    throw error;
  }
};
