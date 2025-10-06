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
      ? `Create a story chapter for stage ${currentStageCount} of an anime-style card battle game featuring legendary heroines from history and mythology. This is story arc ${storyArc}. Return JSON with: chapterTitle (string), storyText (string, 2-3 sentences), stageName (string), difficulty (Easy/Medium/Hard/Nightmare), enemies (number 1-5), rewards (object with gems, exp, materials array).`
      : `Create stage ${currentStageCount} for an anime card battle game. Return JSON with: stageName (string), difficulty (Easy/Medium/Hard/Nightmare), enemies (number 1-5), rewards (object with gems, exp, materials array).`;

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
