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
    const { currentStageCount, isBossStage } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    const storyArc = Math.floor(currentStageCount / 10);
    const isStoryStage = currentStageCount % 10 === 0;

    const prompt = isStoryStage || isBossStage
      ? `Create an EPIC BOSS BATTLE chapter for stage ${currentStageCount} of an auto-idle anime card battle collection RPG featuring legendary women from history and mythology.
      
      This is the climactic BOSS STAGE for story arc ${storyArc}. The boss should be a single, incredibly powerful legendary woman.
      
      Arc themes and bosses:
      - Arc 0: The awakening of ancient powers - Boss: Primordial Goddess
      - Arc 1: Trials of the elemental realms - Boss: Elemental Queen
      - Arc 2: The shadow wars begin - Boss: Shadow Empress
      - Arc 3: Confrontation with chaos - Boss: Chaos Sovereign
      - Arc 4+: The final convergence - Boss: Supreme Deity
      
      Return JSON with:
      - chapterTitle: An EPIC boss battle title (e.g., "Confrontation with the Primordial Goddess")
      - storyText: Dramatic narrative (3-4 sentences) building up the epic boss encounter
      - stageName: Boss arena name (e.g., "Throne of Eternity")
      - difficulty: Nightmare (always for boss)
      - enemies: 1 (single boss)
      - enemyLore: Epic description of the boss and why she's powerful (2-3 sentences)
      - bossName: Name of the legendary boss character
      - rewards: {gems: ${500 + currentStageCount * 50}, exp: ${1000 + currentStageCount * 100}, materials: string array}`
      : `Create stage ${currentStageCount} for an auto-idle anime card battle collection RPG.
      
      Characters fight automatically using their skills. Make it progressively harder with engaging enemy lore.
      
      Return JSON with:
      - stageName: Location name
      - difficulty: Easy/Medium/Hard/Nightmare (scale with stage number)
      - enemies: Number (3-7)
      - enemyLore: Who are you fighting? (1 sentence, make it interesting)
      - rewards: {gems: ${50 + currentStageCount * 10}, exp: ${100 + currentStageCount * 20}, materials: string array}`;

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
