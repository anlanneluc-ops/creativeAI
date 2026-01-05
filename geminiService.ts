
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { BrandContext, CreativeBrief, ScenePrompt } from "../types";

export class GeminiService {
  private static instance: GeminiService;
  
  private constructor() {}

  static getInstance() {
    if (!GeminiService.instance) {
      GeminiService.instance = new GeminiService();
    }
    return GeminiService.instance;
  }

  private getAI() {
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  async extractVisualDNAAndBriefs(context: BrandContext): Promise<{ visualDNA: string; briefs: CreativeBrief[] }> {
    const ai = this.getAI();
    const resourcesText = context.resources?.length 
      ? `\nRESOURCES PROVIDED:\n${context.resources.map(r => `- [${r.type.toUpperCase()}] ${r.label}: ${r.url}`).join('\n')}`
      : 'None provided';

    const prompt = `
      Analyze the provided brand info:
      Brand Name: ${context.name}
      Role: ${context.role}
      Description: ${context.description}
      Guidelines: ${context.guidelines || 'None provided'}
      ${resourcesText}

      TASK 1: Define a 'Visual DNA' string that describes the cinematography, lighting, and color grade that fits this specific brand. 
      If resources (videos/decks) were provided, prioritize their aesthetic influence in your description.
      This string will be used to ensure all generated videos look like they were shot on the same day by the same crew.

      TASK 2: Generate 3 distinct Creative Briefs (Angles) for a 45-second ad campaign.

      Return the result as a JSON object.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            visualDNA: { type: Type.STRING },
            briefs: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  angle: { type: Type.STRING },
                  description: { type: Type.STRING }
                },
                required: ["id", "title", "angle", "description"]
              }
            }
          },
          required: ["visualDNA", "briefs"]
        }
      }
    });

    return JSON.parse(response.text);
  }

  async refineBriefs(context: BrandContext, currentBriefs: CreativeBrief[], feedback: string): Promise<CreativeBrief[]> {
    const ai = this.getAI();
    const prompt = `
      The user wants to refine the creative briefs for the brand "${context.name}".
      Current Briefs: ${JSON.stringify(currentBriefs)}
      User Feedback: "${feedback}"
      
      Regenerate the 3 briefs based on this feedback while maintaining the brand's core identity.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              title: { type: Type.STRING },
              angle: { type: Type.STRING },
              description: { type: Type.STRING }
            },
            required: ["id", "title", "angle", "description"]
          }
        }
      }
    });

    return JSON.parse(response.text);
  }

  async generateStoryboard(visualDNA: string, brief: CreativeBrief): Promise<ScenePrompt[]> {
    const ai = this.getAI();
    const prompt = `
      Take the following Creative Brief and Visual DNA. Generate 8 prompts for 5-6 second clips.
      
      Visual DNA: ${visualDNA}
      Brief: ${brief.title} - ${brief.description}

      Structure each scene prompt as: '[Visual DNA Description] + [Specific Scene Action]'.
      Ensure the sequence follows:
      1-2: Hook
      3-5: Product/Benefit
      6-7: Lifestyle/Proof
      8: Call to Action (CTA)

      Return as an array of 8 scene objects.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.INTEGER },
              action: { type: Type.STRING },
              prompt: { type: Type.STRING }
            },
            required: ["id", "action", "prompt"]
          }
        }
      }
    });

    const rawScenes = JSON.parse(response.text);
    return rawScenes.map((s: any) => ({
      ...s,
      visualDNA,
      status: 'idle'
    }));
  }

  async triggerVideoGeneration(prompt: string): Promise<string> {
    const ai = this.getAI();
    const operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: prompt,
      config: {
        numberOfVideos: 1,
        resolution: '1080p',
        aspectRatio: '9:16'
      }
    });
    return operation.id;
  }

  async pollVideoStatus(operationId: string): Promise<string | null> {
    const ai = this.getAI();
    let operation = await ai.operations.getVideosOperation({ operation: { id: operationId } });
    
    if (operation.done) {
      const uri = operation.response?.generatedVideos?.[0]?.video?.uri;
      if (uri) {
        return `${uri}&key=${process.env.API_KEY}`;
      }
    }
    return null;
  }
}
