import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

const retryWithBackoff = async <T>(
  fn: () => Promise<T>,
  maxRetries: number = 2,
  initialDelay: number = 3000
): Promise<T> => {
  let retries = 0;
  while (true) {
    try {
      return await fn();
    } catch (error: any) {
      const errorStr = JSON.stringify(error).toLowerCase();
      const isRateLimit = errorStr.includes('429') || errorStr.includes('exhausted') || error?.status === 429;
      
      if (retries >= maxRetries || !isRateLimit) {
        throw error;
      }
      
      const delay = initialDelay * Math.pow(2, retries);
      await new Promise(resolve => setTimeout(resolve, delay));
      retries++;
    }
  }
};

export const getDailyReflection = async (topic: string) => {
  const CACHE_KEY = 'imaanup_daily_reflection';
  const DATE_KEY = 'imaanup_reflection_date';
  const today = new Date().toDateString();

  const cachedDate = localStorage.getItem(DATE_KEY);
  const cachedReflection = localStorage.getItem(CACHE_KEY);

  if (cachedDate === today && cachedReflection) {
    return cachedReflection;
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response: GenerateContentResponse = await retryWithBackoff(() => 
      ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Provide a short, 2-sentence inspirational Islamic reflection about ${topic}. Focus on peace and spiritual growth. Use a compassionate and scholarly tone.`,
        config: {
          thinkingConfig: { thinkingBudget: 0 }
        }
      })
    );
    
    const text = response.text || "May your heart find peace in remembrance of Allah.";
    localStorage.setItem(CACHE_KEY, text);
    localStorage.setItem(DATE_KEY, today);
    return text;
  } catch (error) {
    console.error("ImaanUp Gemini Error:", error);
    return cachedReflection || "Allah is the source of all peace. Patience brings ease to every heart.";
  }
};

export const explainVerse = async (verseText: string, language: string = "English") => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response: GenerateContentResponse = await retryWithBackoff(() => 
      ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `You are an AI Islamic Coach with deep theological knowledge. Explain the spiritual significance and practical wisdom of this Quranic verse. 
        TONE: Compassionate, scholarly, and guiding.
        FORMAT: One concise, powerful paragraph.
        LANGUAGE: ${language}.
        
        Verse: "${verseText}"`,
        config: {
          thinkingConfig: { thinkingBudget: 0 }
        }
      })
    );
    return response.text;
  } catch (error) {
    console.error("ImaanUp Gemini Error:", error);
    return "Reflect upon the words of Allah with an open heart. The wisdom of the Quran is a guide for the sincere.";
  }
};