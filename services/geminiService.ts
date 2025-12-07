import { GoogleGenAI, Type } from "@google/genai";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const generateLyrics = async (topic: string, mood: string): Promise<string[]> => {
  try {
    const model = 'gemini-2.5-flash';
    
    const prompt = `Write a short, catchy song verse and chorus about "${topic}". 
    The mood should be "${mood}". 
    Format the output as a simple JSON array of strings, where each string is a line of the lyrics.
    Do not include [Verse] or [Chorus] labels in the text, just the lyrics.`;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.STRING
          }
        }
      }
    });

    const text = response.text;
    if (!text) return ["Error generating lyrics."];
    
    const lyricsArray = JSON.parse(text);
    return lyricsArray;

  } catch (error) {
    console.error("Gemini Error:", error);
    return ["Failed to generate lyrics. Please check your connection."];
  }
};
