export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // CORS
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: corsHeaders,
      });
    }

    const json = (data, status = 200) =>
      new Response(JSON.stringify(data), {
        status,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      });

    // Health check
    if (url.pathname === "/api/health") {
      return json({
        ok: true,
        message: "Maddy AI Backend Ready",
        apiKeyConfigured: Boolean(env.AI_API_KEY),
        baseUrlConfigured: Boolean(env.AI_BASE_URL),
      });
    }

    // AI Chat
    if (url.pathname === "/api/chat" && request.method === "POST") {
      try {
        // Check API key
        const apiKey = env.AI_API_KEY;

        if (!apiKey || !String(apiKey).trim()) {
          return json({
            error: "AI_API_KEY is missing. Check Cloudflare Worker Secrets.",
          }, 503);
        }

        // Read request body
        let body;

        try {
          body = await request.json();
        } catch {
          return json({
            error: "Invalid JSON request body.",
          }, 400);
        }

        if (!Array.isArray(body.messages) || body.messages.length === 0) {
          return json({
            error: "Messages are missing or invalid.",
          }, 400);
        }

        // OpenRouter configuration
        const baseURL = (
          env.AI_BASE_URL || "https://openrouter.ai/api/v1"
        ).replace(/\/+$/, "");

        const model = env.AI_MODEL || "openrouter/free";

        // OpenRouter request
        const aiResponse = await fetch(
          `${baseURL}/chat/completions`,
          {
            method: "POST",
            headers: {
              "Authorization": `Bearer ${String(apiKey).trim()}`,
              "Content-Type": "application/json",
              "HTTP-Referer": url.origin,
              "X-Title": "Maddy AI",
            },
            body: JSON.stringify({
              model,
              messages: [
                {
                  role: "system",
                  content:
                    "You are Maddy AI, a friendly and professional AI assistant. Reply in Tamil when the user writes Tamil, and English when the user writes English. Give clear and helpful answers.",
                },
                ...body.messages,
              ],
            }),
          }
        );

        // Read provider response
        const responseText = await aiResponse.text();

        let data;

        try {
          data = JSON.parse(responseText);
        } catch {
          return json({
            error: "AI provider returned an invalid response.",
            status: aiResponse.status,
          }, 502);
        }

        // Provider errors
        if (!aiResponse.ok) {
          console.error("OpenRouter HTTP status:", aiResponse.status);
          console.error("OpenRouter error:", data.error?.message || "Unknown error");

          return json({
            error:
              data.error?.message ||
              `OpenRouter error: ${aiResponse.status}`,
          }, aiResponse.status);
        }

        // Extract AI reply
        const reply = data.choices?.[0]?.message?.content;

        if (!reply) {
          return json({
            error: "AI response is empty.",
          }, 502);
        }

        return json({
          success: true,
          reply,
        });

      } catch (error) {
        console.error("Maddy AI Backend Error:", error.message);

        return json({
          error: error.message || "Internal server error.",
        }, 500);
      }
    }

    // Unknown API route
    if (url.pathname.startsWith("/api/")) {
      return json({
        error: "API route not found.",
      }, 404);
    }

    // Serve frontend website
    return env.ASSETS.fetch(request);
  },
};
