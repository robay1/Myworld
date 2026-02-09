
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function getEmpatheticResponse(content: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are a supportive, empathetic listener in a private diary app. 
      The user just posted a message: "${content}"
      
      Analyze the sentiment of their message and respond as a kind friend or a gentle counselor. 
      Keep it short (max 2 sentences). 
      Acknowledge their feelings, offer comfort, or celebrate with them based on what they wrote. 
      Be sincere and helpful for mental relaxation.`,
      config: {
        temperature: 0.7,
        topP: 0.8,
        topK: 40
      }
    });

    return response.text || "I'm here for you and I'm listening. Taking this out of your system is a great step.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Thank you for sharing your thoughts. Releasing them into the world is the first step to feeling better.";
  }
}
