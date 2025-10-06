import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const systemPrompt = `You are a creative game event designer for an anime-style card battle RPG. 
    Generate 3-5 exciting daily events or mini-games that fit the theme.
    Each event should have:
    - A catchy title
    - An engaging description (2-3 sentences)
    - Event type (daily, special, limited, or minigame)
    - Rewards (gems, items, etc.)
    
    Make events varied and exciting to keep players engaged!`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: "Generate today's events" }
        ],
        tools: [{
          type: "function",
          function: {
            name: "create_events",
            description: "Create game events",
            parameters: {
              type: "object",
              properties: {
                events: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      title: { type: "string" },
                      description: { type: "string" },
                      event_type: { type: "string", enum: ["daily", "special", "limited", "minigame"] },
                      rewards: {
                        type: "object",
                        properties: {
                          gems: { type: "number" },
                          items: { type: "array", items: { type: "string" } }
                        }
                      }
                    },
                    required: ["title", "description", "event_type", "rewards"]
                  }
                }
              },
              required: ["events"]
            }
          }
        }],
        tool_choice: { type: "function", function: { name: "create_events" } }
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error("AI API Error:", error);
      throw new Error(`AI API error: ${response.status}`);
    }

    const data = await response.json();
    const toolCall = data.choices[0]?.message?.tool_calls?.[0];
    
    if (!toolCall) {
      throw new Error("No tool call in response");
    }

    const eventsData = JSON.parse(toolCall.function.arguments);
    
    return new Response(
      JSON.stringify(eventsData),
      { 
        headers: { 
          ...corsHeaders, 
          "Content-Type": "application/json" 
        } 
      }
    );
  } catch (error) {
    console.error("Error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { 
        status: 500,
        headers: { 
          ...corsHeaders, 
          "Content-Type": "application/json" 
        } 
      }
    );
  }
});
