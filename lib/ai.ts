import { generateGeminiContent, getGeminiApiKey, getGeminiModel, GeminiGenerateResult } from "./gemini";
import { openAIJson, getOpenAIKey, getOpenAIModel } from "./openai";

export type UnifiedAIRequest = {
  prompt?: string;
  systemInstruction?: string;
  messages?: Array<{ role: "user" | "mentor" | "assistant" | "system"; text: string }>;
  imageBase64?: string;
  imageMimeType?: string;
  thinkingBudget?: number; // default: 2048 for deep reasoning, 0 for instant
  temperature?: number;
  maxTokens?: number;
  jsonOutput?: boolean;
  modelOverride?: string;
};

export type UnifiedAIResponse = {
  text: string;
  thought?: string;
  provider: "gemini" | "openai" | "fallback";
  model: string;
  usage: {
    inputTokens: number;
    outputTokens: number;
    thoughtTokens: number;
    totalTokens: number;
    estimatedCostUsdMicros: number;
  };
};

export async function executeAIRequest(req: UnifiedAIRequest): Promise<UnifiedAIResponse> {
  const geminiKey = await getGeminiApiKey();
  const openAiKey = await getOpenAIKey();

  // If Gemini API Key is present, prioritize Gemini 3.7 Flash
  if (geminiKey) {
    try {
      const contents: Array<{ role: "user" | "model"; parts: Array<{ text?: string; inlineData?: { mimeType: string; data: string } }> }> = [];

      if (req.messages && req.messages.length > 0) {
        for (const msg of req.messages) {
          if (msg.role === "system") continue;
          contents.push({
            role: msg.role === "user" ? "user" : "model",
            parts: [{ text: msg.text }],
          });
        }
      }

      if (req.prompt) {
        const lastParts: Array<{ text?: string; inlineData?: { mimeType: string; data: string } }> = [
          { text: req.prompt },
        ];
        if (req.imageBase64) {
          lastParts.push({
            inlineData: {
              mimeType: req.imageMimeType || "image/jpeg",
              data: req.imageBase64,
            },
          });
        }
        contents.push({
          role: "user",
          parts: lastParts,
        });
      }

      const geminiResult = await generateGeminiContent({
        model: req.modelOverride || (await getGeminiModel("gemini-3.7-flash")),
        systemInstruction: req.systemInstruction,
        contents,
        thinkingBudget: req.thinkingBudget ?? 2048,
        temperature: req.temperature,
        maxOutputTokens: req.maxTokens || 4096,
        jsonOutput: req.jsonOutput,
      });

      return {
        text: geminiResult.text,
        thought: geminiResult.thought,
        provider: "gemini",
        model: geminiResult.model,
        usage: {
          inputTokens: geminiResult.usage.promptTokens,
          outputTokens: geminiResult.usage.completionTokens,
          thoughtTokens: geminiResult.usage.thoughtTokens,
          totalTokens: geminiResult.usage.totalTokens,
          estimatedCostUsdMicros: geminiResult.usage.estimatedCostUsdMicros,
        },
      };
    } catch (geminiError) {
      console.warn("Gemini 3.7 Flash request failed, checking fallback:", geminiError);
      if (!openAiKey) throw geminiError;
    }
  }

  // Fallback to OpenAI if OpenAI key is present
  if (openAiKey) {
    const model = req.modelOverride || (await getOpenAIModel("gpt-5-mini"));
    const messages: Array<{ role: string; content: unknown }> = [];

    if (req.systemInstruction) {
      messages.push({ role: "system", content: req.systemInstruction });
    }

    if (req.messages) {
      for (const m of req.messages) {
        messages.push({
          role: m.role === "mentor" ? "assistant" : m.role,
          content: m.text,
        });
      }
    }

    if (req.prompt) {
      if (req.imageBase64) {
        messages.push({
          role: "user",
          content: [
            { type: "text", text: req.prompt },
            {
              type: "image_url",
              image_url: {
                url: `data:${req.imageMimeType || "image/jpeg"};base64,${req.imageBase64}`,
                detail: "high",
              },
            },
          ],
        });
      } else {
        messages.push({ role: "user", content: req.prompt });
      }
    }

    const payload = (await openAIJson("/chat/completions", {
      method: "POST",
      body: JSON.stringify({
        model,
        messages,
        temperature: req.temperature ?? 0.7,
        max_completion_tokens: req.maxTokens || 4096,
        response_format: req.jsonOutput ? { type: "json_object" } : undefined,
      }),
    })) as {
      choices?: Array<{ message?: { content?: string } }>;
      usage?: { prompt_tokens?: number; completion_tokens?: number; total_tokens?: number };
    };

    const text = payload.choices?.[0]?.message?.content || "";
    const promptTokens = payload.usage?.prompt_tokens || 0;
    const outputTokens = payload.usage?.completion_tokens || 0;

    return {
      text,
      provider: "openai",
      model,
      usage: {
        inputTokens: promptTokens,
        outputTokens,
        thoughtTokens: 0,
        totalTokens: promptTokens + outputTokens,
        estimatedCostUsdMicros: Math.round(((promptTokens * 0.15 + outputTokens * 0.6) / 1_000_000) * 1_000_000),
      },
    };
  }

  throw new Error("請先設定 GEMINI_API_KEY (或 OPENAI_API_KEY) 以啟用 AI 智慧輔導功能。");
}
