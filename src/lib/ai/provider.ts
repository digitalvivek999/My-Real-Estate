import { createClient } from "@/lib/supabase/server";

export type AiAssistantType = "customer" | "seller_agent" | "admin" | "seo_studio";

// Simple in-memory rate limiter (15 requests/minute per key)
const rateMap = new Map<string, { count: number; resetAt: number }>();

export function checkAiRateLimit(key: string, maxPerMin = 15): boolean {
  const now = Date.now();
  const entry = rateMap.get(key);
  if (!entry || now > entry.resetAt) {
    rateMap.set(key, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= maxPerMin) {
    return false;
  }
  entry.count += 1;
  return true;
}

export async function logAiUsage(
  userId: string | null,
  assistantType: AiAssistantType,
  provider: string,
  tokensUsed = 0
) {
  try {
    const supabase = await createClient();
    await supabase.from("ai_usage_logs").insert({
      user_id: userId,
      assistant_type: assistantType,
      provider,
      tokens_used: tokensUsed,
    });
  } catch {
    // Non-blocking audit log
  }
}

export async function generateAiText(params: {
  systemPrompt: string;
  userPrompt: string;
}): Promise<{ text: string; provider: string; configured: boolean }> {
  const provider = process.env.AI_PROVIDER || "gemini";
  const apiKey = process.env.AI_API_KEY;
  const model = process.env.AI_MODEL || "gemini-2.5-flash";

  if (!apiKey || apiKey === "your-ai-api-key") {
    return {
      configured: false,
      provider,
      text: "AI provider key (AI_API_KEY) is not configured in .env.local yet. Configure AI_API_KEY to enable live LLM responses. AashiyanaX never fabricates property availability, lender rates, or loan approvals.",
    };
  }

  if (provider === "gemini") {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: params.systemPrompt }] },
          contents: [{ role: "user", parts: [{ text: params.userPrompt }] }],
          generationConfig: { temperature: 0.35, maxOutputTokens: 700 },
        }),
      }
    );

    if (!res.ok) {
      return {
        configured: true,
        provider,
        text: `AI provider returned status ${res.status}. Please verify your AI_API_KEY and quota.`,
      };
    }

    const data = await res.json();
    const text =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "No response generated.";
    return { configured: true, provider, text };
  }

  return {
    configured: false,
    provider,
    text: `Unsupported AI_PROVIDER "${provider}". Set AI_PROVIDER=gemini in .env.local.`,
  };
}
