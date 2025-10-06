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
    const { currentStageCount } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    const storyArc = Math.floor(currentStageCount / 10);
    const isStoryStage = currentStageCount % 10 === 0;

    const prompt = isStoryStage
      ? `Create an epic story chapter for stage ${currentStageCount} of an anime-style card battle RPG featuring legendary women from history and mythology.
      
      This is story arc ${storyArc}. Each arc should have an overarching narrative.
      
      Arc themes:
      - Arc 0: The awakening of ancient powers
      - Arc 1: Trials of the elemental realms
      - Arc 2: The shadow wars begin
      - Arc 3: Confrontation with chaos
      - Arc 4+: The final convergence
      
      Return JSON with:
      - chapterTitle: An epic chapter title (e.g., "The Awakening of Primordial Forces")
      - storyText: Engaging narrative (3-4 sentences) describing the lore, stakes, and what enemies await
      - stageName: The stage location name
      - difficulty: Easy/Medium/Hard/Nightmare (scale with stage number)
      - enemies: Number of enemies (3-7, scale with difficulty)
      - enemyLore: Brief description of who the enemy forces are (e.g., "Corrupted guardians of the ancient temple")
      - rewards: {gems: number, exp: number, materials: string array}`
      : `Create stage ${currentStageCount} for an anime card battle RPG.
      
      The stage should feel progressively harder and include brief lore about the enemy forces you'll face.
      
      Return JSON with:
      - stageName: Location name
      - difficulty: Easy/Medium/Hard/Nightmare
      - enemies: Number (3-7)
      - enemyLore: Who are you fighting? (1 sentence)
      - rewards: {gems: number, exp: number, materials: string array}`;

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: 'You are a game designer for an anime strategy card battle game. Always respond with valid JSON only, no markdown.' },
          { role: 'user', content: prompt }
        ],
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: 'Rate limit exceeded. Please try again later.' }), {
          status: 429,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: 'AI credits required. Please add credits to continue.' }), {
          status: 402,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices[0].message.content;
    
    // Parse JSON from response
    let stageData;
    try {
      stageData = JSON.parse(content.replace(/```json\n?|\n?```/g, ''));
    } catch {
      stageData = JSON.parse(content);
    }

    return new Response(JSON.stringify(stageData), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error in generate-campaign:', error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
