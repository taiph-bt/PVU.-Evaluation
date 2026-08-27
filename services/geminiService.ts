import { GoogleGenAI } from "@google/genai";

// Initialize the Gemini AI client
// The API key is securely loaded from environment variables
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Generic function to generate content from a text prompt.
 * Useful for summarizing projects or providing feedback.
 */
export const generateFeedback = async (
  prompt: string, 
  modelName: string = 'gemini-3-flash-preview'
): Promise<string | undefined> => {
  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Error generating feedback:", error);
    throw error;
  }
};

/**
 * Evaluates a project based on criteria.
 * Returns a structured JSON response (mocked schema for now).
 */
export const evaluateProject = async (
  projectDescription: string,
  rubric: string
) => {
    // We will implement specific structured outputs later using config.responseSchema
    const prompt = `
        Evaluate the following project description based on this rubric:
        Project: ${projectDescription}
        Rubric: ${rubric}
        
        Provide a JSON response with scores and comments.
    `;
    
    // Placeholder implementation
    return generateFeedback(prompt, 'gemini-3-pro-preview');
};
