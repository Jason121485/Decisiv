import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisType } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function analyzeDecision(decision: string, type: AnalysisType) {
  const model = "gemini-3-flash-preview";

  let systemInstruction = "";
  let responseSchema: any = {};

  if (type === 'PROS_CONS') {
    systemInstruction = "You are a decision-making assistant. Provide a balanced list of pros and cons for the given decision, followed by a brief verdict.";
    responseSchema = {
      type: Type.OBJECT,
      properties: {
        pros: { type: Type.ARRAY, items: { type: Type.STRING } },
        cons: { type: Type.ARRAY, items: { type: Type.STRING } },
        verdict: { type: Type.STRING }
      },
      required: ["pros", "cons", "verdict"]
    };
  } else if (type === 'COMPARISON') {
    systemInstruction = "You are a decision-making assistant. Compare the options mentioned in the decision. Create a set of criteria and evaluate each option against them. Provide a verdict.";
    responseSchema = {
      type: Type.OBJECT,
      properties: {
        options: { type: Type.ARRAY, items: { type: Type.STRING } },
        criteria: { type: Type.ARRAY, items: { type: Type.STRING } },
        data: { 
          type: Type.OBJECT,
          description: "A map where keys are option names and values are arrays of strings corresponding to the criteria."
        },
        verdict: { type: Type.STRING }
      },
      required: ["options", "criteria", "data", "verdict"]
    };
  } else if (type === 'SWOT') {
    systemInstruction = "You are a decision-making assistant. Perform a SWOT analysis (Strengths, Weaknesses, Opportunities, Threats) for the given decision or project. Provide a verdict.";
    responseSchema = {
      type: Type.OBJECT,
      properties: {
        strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
        weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
        opportunities: { type: Type.ARRAY, items: { type: Type.STRING } },
        threats: { type: Type.ARRAY, items: { type: Type.STRING } },
        verdict: { type: Type.STRING }
      },
      required: ["strengths", "weaknesses", "opportunities", "threats", "verdict"]
    };
  }

  const response = await ai.models.generateContent({
    model,
    contents: `Decision: ${decision}`,
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema
    }
  });

  return JSON.parse(response.text);
}
