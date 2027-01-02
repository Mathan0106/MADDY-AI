
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // CORS settings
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

    function json(data, status = 200) {
      return new Response(JSON.stringify(data), {
        status,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      });
    }

    // HEALTH CHECK
    if (url.pathname === "/api/health") {
      return json({
        ok: true,
        message: "Maddy AI Backend Ready",
        apiKeyConfigured: Boolean(env.AI_API_KEY),
        baseUrlConfigured: Boolean(env.AI_BASE_URL),
      });
    }

    // AI CHAT API
    if (url.pathname === "/api/chat" && request.method === "POST") {
      try {
        const apiKey = String(env.AI_API_KEY || "").trim();

        if (!apiKey) {
          return json({
            error: "AI_API_KEY is missing in Cloudflare Secrets.",
          }, 503);
        }

        let body;

        try {
          body = await request.json();
        } catch {
          return json({
            error: "Invalid JSON request.",
          }, 400);
        }

        if (!Array.isArray(body.messages) || body.messages.length === 0) {
          return json({
            error: "Messages are missing.",
          }, 400);
        }

        const baseURL = String(
          env.AI_BASE_URL || "https://openrouter.ai/api/v1"
        ).trim().replace(/\/+$/, "");

        const model = env.AI_MODEL || "openrouter/free";

        // Build authentication headers
        const headers = new Headers();

        headers.set("Authorization", "Bearer " + apiKey);
        headers.set("Content-Type", "application/json");
        headers.set("HTTP-Referer", url.origin);
        headers.set("X-Title", "Maddy AI");

        console.log("OpenRouter request starting");
        console.log("API key configured:", Boolean(apiKey));
        console.log("API key length:", apiKey.length);
        console.log("Authorization header created:", headers.has("Authorization"));
        console.log("Provider:", baseURL);
        console.log("Model:", model);

        // Send request to OpenRouter
        const aiResponse = await fetch(
          baseURL + "/chat/completions",
          {
            method: "POST",
            headers,
            body: JSON.stringify({
              model,
              messages: [
                {
                  role: "system",
                  content:
                    "You are Maddy AI, a helpful professional AI assistant. Reply in Tamil when the user writes Tamil and English when the user writes English. Give clear and useful answers."
                },
                ...body.messages
              ]
            })
          }
        );

        const responseText = await aiResponse.text();

        let data;

        try {
          data = JSON.parse(responseText);
        } catch {
          console.error("Invalid provider response:", aiResponse.status);

          return json({
            error: "OpenRouter returned an invalid response.",
            providerStatus: aiResponse.status,
          }, 502);
        }

        if (!aiResponse.ok) {
          console.error(
            "OpenRouter HTTP error:",
            aiResponse.status,
            data.error?.message || "Unknown error"
          );

          return json({
            error:
              data.error?.message ||
              "OpenRouter authentication or provider error.",
            providerStatus: aiResponse.status,
          }, aiResponse.status);
        }

        const reply = data.choices?.[0]?.message?.content;

        if (!reply) {
          return json({
            error: "AI returned an empty response.",
          }, 502);
        }

        return json({
          success: true,
          reply,
        });

      } catch (error) {
        console.error("Maddy AI backend error:", error.message);

        return json({
          error: error.message || "Internal server error.",
        }, 500);
      }
    }

    // UNKNOWN API ROUTE
    if (url.pathname.startsWith("/api/")) {
      return json({
        error: "API route not found.",
      }, 404);
    }

    // FRONTEND ASSETS
    return env.ASSETS.fetch(request);
  }
};
