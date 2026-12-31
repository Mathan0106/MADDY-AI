
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Backend health check
    if (url.pathname === "/api/health") {
      return Response.json({
        ok: true,
        message: "Maddy AI Backend Ready"
      });
    }

    // AI Chat API
    if (url.pathname === "/api/chat" && request.method === "POST") {
      try {
        // Safe diagnostics: never print the secret itself
        console.log(
          "AI_API_KEY available:",
          Boolean(env.AI_API_KEY)
        );

        console.log(
          "AI_BASE_URL available:",
          Boolean(env.AI_BASE_URL)
        );

        if (!env.AI_API_KEY) {
          return Response.json({
            error: "AI_API_KEY is missing in Worker Runtime Secrets"
          }, { status: 503 });
        }

        const body = await request.json();

        if (!Array.isArray(body.messages)) {
          return Response.json({
            error: "Invalid messages"
          }, { status: 400 });
        }

        const baseURL = (
          env.AI_BASE_URL || "https://openrouter.ai/api/v1"
        ).replace(/\/+$/, "");

        const response = await fetch(
          `${baseURL}/chat/completions`,
          {
            method: "POST",
            headers: {
              "Authorization": `Bearer ${env.AI_API_KEY}`,
              "Content-Type": "application/json",
              "HTTP-Referer": url.origin,
              "X-Title": "Maddy AI"
            },
            body: JSON.stringify({
              model: env.AI_MODEL || "openrouter/free",
              messages: [
                {
                  role: "system",
                  content:
                    "You are Maddy AI, a helpful personal assistant. Reply in Tamil or English according to the user's language."
                },
                ...body.messages
              ]
            })
          }
        );

        const data = await response.json();

        if (!response.ok) {
          console.error("OpenRouter error:", data);

          return Response.json({
            error:
              data.error?.message ||
              `AI provider error (${response.status})`
          }, { status: response.status });
        }

        return Response.json({
          reply:
            data.choices?.[0]?.message?.content ||
            "No response received."
        });

      } catch (error) {
        console.error("Backend error:", error);

        return Response.json({
          error: error.message || "Backend error"
        }, { status: 500 });
      }
    }

    // Serve website files
    return env.ASSETS.fetch(request);
  }
};

