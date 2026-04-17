import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface NewsArticle {
  title: string;
  summary: string;
  source: string;
  url: string;
  category: "Korea" | "World" | "Tech" | "Business" | "Entertainment" | "Sports";
  viewCount: string;
  publishedAt: string;
  imageUrl?: string;
}

export async function fetchNews(): Promise<NewsArticle[]> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: "당신은 전문 뉴스 큐레이터입니다. 한국과 전 세계의 최신 트렌드 뉴스를 검색하여 약 200건의 뉴스 목록을 작성해주세요. 각 뉴스는 최소 10만 조회수 이상의 화제가 된 뉴스여야 합니다. 결과는 JSON 배열로 반환하세요.",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              summary: { type: Type.STRING },
              source: { type: Type.STRING },
              url: { type: Type.STRING },
              category: { 
                type: Type.STRING,
                enum: ["Korea", "World", "Tech", "Business", "Entertainment", "Sports"]
              },
              viewCount: { type: Type.STRING },
              publishedAt: { type: Type.STRING },
              imageUrl: { type: Type.STRING }
            },
            required: ["title", "summary", "source", "url", "category", "viewCount", "publishedAt"]
          }
        },
        tools: [{ googleSearch: {} }]
      }
    });

    if (response.text) {
      return JSON.parse(response.text.trim());
    }
    return [];
  } catch (error) {
    console.error("Error fetching news:", error);
    return [];
  }
}
