import { GoogleGenAI, Modality } from "@google/genai";

// Assume process.env.API_KEY is configured in the environment
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

export const generateSpeech = async (text: string, voice: string, language: string): Promise<string> => {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set.");
  }
  
  // Chunk text to avoid hitting API limits. A paragraph is a good heuristic.
  const chunks = text.split(/\n\s*\n/).filter(chunk => chunk.trim().length > 0);
  let combinedBase64 = '';

  const config: { responseModalities: Modality[], speechConfig?: any } = {
    responseModalities: [Modality.AUDIO],
  };

  if (language === 'English') {
    config.speechConfig = {
      voiceConfig: {
        prebuiltVoiceConfig: { voiceName: voice },
      },
    };
  }

  for (const chunk of chunks) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: chunk }] }],
        config: config,
      });
      
      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        combinedBase64 += base64Audio;
      } else {
        console.warn("Received no audio data for a text chunk.");
      }
    } catch (error) {
      console.error("Error generating speech for a chunk:", error);
      throw new Error(`Failed to generate audio. Please check your API key and network connection. Details: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  if (!combinedBase64) {
    throw new Error("Audio generation resulted in an empty output. The provided text might be empty or unsupported.");
  }

  return combinedBase64;
};