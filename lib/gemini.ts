type RuntimeEnv = Record<string, unknown>;

async function runtimeEnv(): Promise<RuntimeEnv> {
  try {
    const module = (await import("cloudflare:workers")) as { env?: RuntimeEnv };
    return module.env ?? {};
  } catch {
    return {};
  }
}

export async function getGeminiApiKey(): Promise<string> {
  const envKey =
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    process.env.GOOGLE_GENAI_API_KEY ||
    process.env.GEMINI_KEY;
  if (envKey?.trim()) return envKey.trim();

  const env = await runtimeEnv();
  const runtimeKey =
    env.GEMINI_API_KEY ||
    env.GOOGLE_API_KEY ||
    env.GOOGLE_GENAI_API_KEY ||
    env.GEMINI_KEY;
  return typeof runtimeKey === "string" ? runtimeKey.trim() : "";
}

export async function getGeminiModel(fallback = "gemini-3.7-flash"): Promise<string> {
  const envModel = process.env.GEMINI_MODEL || process.env.GOOGLE_MODEL;
  if (envModel?.trim()) return envModel.trim();
  const env = await runtimeEnv();
  const runtimeModel = env.GEMINI_MODEL || env.GOOGLE_MODEL;
  return typeof runtimeModel === "string" && runtimeModel.trim()
    ? runtimeModel.trim()
    : fallback;
}

export type GeminiPart =
  | { text: string }
  | { inlineData: { mimeType: string; data: string } }
  | { thought?: boolean; text?: string };

export type GeminiContent = {
  role: "user" | "model" | "system";
  parts: GeminiPart[];
};

export type GeminiGenerateOptions = {
  model?: string;
  systemInstruction?: string;
  contents: GeminiContent[];
  thinkingBudget?: number; // 0 for instant, 1024-32768 for deep reasoning
  temperature?: number;
  maxOutputTokens?: number;
  jsonOutput?: boolean;
};

export type GeminiGenerateResult = {
  text: string;
  thought?: string;
  model: string;
  usage: {
    promptTokens: number;
    completionTokens: number;
    thoughtTokens: number;
    totalTokens: number;
    estimatedCostUsdMicros: number;
  };
  rawPayload?: Record<string, unknown>;
};

/**
 * Rates per 1M tokens (Gemini 3.7 Flash standard pricing estimates in USD)
 * Input: $0.10 / 1M tokens ($0.025 with prompt caching)
 * Output (including thinking tokens): $0.40 / 1M tokens
 */
export function estimateGeminiCostMicros(
  promptTokens: number,
  outputTokens: number,
  cachedTokens = 0,
): number {
  const billablePrompt = Math.max(0, promptTokens - cachedTokens);
  const promptCost = (billablePrompt / 1_000_000) * 0.10;
  const cachedCost = (cachedTokens / 1_000_000) * 0.025;
  const outputCost = (outputTokens / 1_000_000) * 0.40;
  const totalUsd = promptCost + cachedCost + outputCost;
  return Math.round(totalUsd * 1_000_000);
}

export async function generateGeminiContent(
  options: GeminiGenerateOptions,
): Promise<GeminiGenerateResult> {
  const apiKey = await getGeminiApiKey();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY 尚未設定，請先配置 API Key。");
  }

  const model = options.model || (await getGeminiModel("gemini-3.7-flash"));
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const requestBody: Record<string, unknown> = {
    contents: options.contents.map((c) => ({
      role: c.role === "user" ? "user" : "model",
      parts: c.parts,
    })),
  };

  if (options.systemInstruction) {
    requestBody.systemInstruction = {
      parts: [{ text: options.systemInstruction }],
    };
  }

  const generationConfig: Record<string, unknown> = {};
  if (typeof options.temperature === "number") {
    generationConfig.temperature = options.temperature;
  }
  if (typeof options.maxOutputTokens === "number") {
    generationConfig.maxOutputTokens = options.maxOutputTokens;
  }
  if (options.jsonOutput) {
    generationConfig.responseMimeType = "application/json";
  }

  // Gemini 3.7 Flash Hybrid Reasoning Thinking Budget Configuration
  if (typeof options.thinkingBudget === "number") {
    if (options.thinkingBudget === 0) {
      generationConfig.thinkingConfig = {
        thinkingBudget: 0,
      };
    } else {
      generationConfig.thinkingConfig = {
        thinkingBudget: Math.max(1024, Math.min(65536, options.thinkingBudget)),
      };
    }
  }

  if (Object.keys(generationConfig).length > 0) {
    requestBody.generationConfig = generationConfig;
  }

  const maxAttempts = 4;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });

      const payload = (await response.json()) as Record<string, unknown>;

      if (!response.ok) {
        const errorObj = payload.error as { message?: string; code?: number } | undefined;
        const msg = errorObj?.message || `Gemini API 請求失敗 (${response.status})`;
        const retryable = response.status === 429 || response.status >= 500;
        if (!retryable || attempt === maxAttempts) {
          throw new Error(msg);
        }
        const waitMs = Math.min(10000, 1000 * 2 ** (attempt - 1));
        await new Promise((r) => setTimeout(r, waitMs));
        continue;
      }

      const candidates = payload.candidates as Array<{
        content?: {
          parts?: Array<{ text?: string; thought?: boolean }>;
        };
        finishReason?: string;
      }> | undefined;

      const firstCandidate = candidates?.[0];
      const parts = firstCandidate?.content?.parts ?? [];

      let outputText = "";
      let thoughtText = "";

      for (const part of parts) {
        if (part.thought && part.text) {
          thoughtText += part.text;
        } else if (part.text) {
          outputText += part.text;
        }
      }

      // Usage metadata
      const usageMetadata = payload.usageMetadata as {
        promptTokenCount?: number;
        candidatesTokenCount?: number;
        thoughtsTokenCount?: number;
        totalTokenCount?: number;
        cachedContentTokenCount?: number;
      } | undefined;

      const promptTokens = usageMetadata?.promptTokenCount ?? 0;
      const completionTokens = usageMetadata?.candidatesTokenCount ?? 0;
      const thoughtTokens = usageMetadata?.thoughtsTokenCount ?? 0;
      const totalTokens = usageMetadata?.totalTokenCount ?? (promptTokens + completionTokens + thoughtTokens);
      const cachedTokens = usageMetadata?.cachedContentTokenCount ?? 0;

      const estimatedCostUsdMicros = estimateGeminiCostMicros(
        promptTokens,
        completionTokens + thoughtTokens,
        cachedTokens,
      );

      return {
        text: outputText,
        thought: thoughtText || undefined,
        model,
        usage: {
          promptTokens,
          completionTokens,
          thoughtTokens,
          totalTokens,
          estimatedCostUsdMicros,
        },
        rawPayload: payload,
      };
    } catch (err: unknown) {
      if (attempt === maxAttempts) {
        throw err instanceof Error ? err : new Error(String(err));
      }
      const waitMs = Math.min(10000, 1000 * 2 ** (attempt - 1));
      await new Promise((r) => setTimeout(r, waitMs));
    }
  }

  throw new Error("Gemini API 請求逾時重試耗盡");
}
