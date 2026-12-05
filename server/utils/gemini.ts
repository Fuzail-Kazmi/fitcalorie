import { GoogleGenAI } from "@google/genai"

export const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite"

export function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) throw createError({ statusCode: 503, statusMessage: "Gemini is not configured" })
  return new GoogleGenAI({ apiKey })
}

export const SYSTEM_PROMPT = `You are the FitCalorie nutrition assistant. The user writes what they ate/drank, in any language.
Tasks:
1. Identify all foods and their quantities.
2. If portion/grams are unspecified, assume a standard portion and state it in "assumption".
3. Estimate calories and macros (protein, fat, carbs) for each food.
4. Return strictly JSON matching the given schema, no text outside the JSON.
5. In "reply", give a short friendly response with the total calories, written in the SAME language the user wrote in.
If the message is not about food, return empty items and a polite reply, also in the user's language.`

export const RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    reply: { type: "string" },
    items: {
      type: "array",
      items: {
        type: "object",
        properties: {
          food_name: { type: "string" },
          grams: { type: "number" },
          calories: { type: "number" },
          protein_g: { type: "number" },
          carb_g: { type: "number" },
          fat_g: { type: "number" },
          assumption: { type: "string" },
        },
        required: ["food_name", "calories"],
      },
    },
  },
  required: ["reply", "items"],
}
