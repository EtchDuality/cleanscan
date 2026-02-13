import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.0';
import { corsHeaders } from '../_shared/cors.ts';

const ONSPACE_AI_API_KEY = Deno.env.get('ONSPACE_AI_API_KEY');
const ONSPACE_AI_BASE_URL = Deno.env.get('ONSPACE_AI_BASE_URL');

interface DetectionResponse {
  item_type: string;
  material: string;
  mess_type: string;
  severity: 1 | 2 | 3 | 4 | 5;
  confidence: number;
  protocol_id: string;
  summary: string;
  needs_clarification?: boolean;
  clarifying_questions?: string[];
}

serve(async (req: Request) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { imageBase64, mode, confidenceThreshold } = await req.json();

    if (!imageBase64) {
      return new Response(
        JSON.stringify({ error: 'Image data is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const userMode = mode || 'home';
    const threshold = confidenceThreshold || 0.70;

    // Get mode context for specialized detection
    const modeContext = getModeContext(userMode);

    // Detection-only prompt (no full protocol generation)
    const systemPrompt = `You are an expert material and contamination detection specialist.

${modeContext}

Your task is to IDENTIFY and DETECT only - do NOT generate cleaning instructions.

DETECTION RULES:
1. Identify the item type (e.g., "Countertop", "Sink", "Upholstery")
2. Identify the material (e.g., "Granite", "Stainless Steel", "Leather")
3. Identify the mess/stain/contaminant type (e.g., "Wine Stain", "Grease", "Water Marks")
4. Assess severity on 1-5 scale (1=light, 2=moderate, 3=heavy, 4=severe, 5=extreme)
5. Rate your confidence 0.0-1.0

PROTOCOL ID ASSIGNMENT:
- Home/Kitchen items: K001-K999
- Restaurant equipment: R001-R999
- Hotel surfaces: H001-H999
- Medical devices: M001-M999
- Vehicle parts: V001-V999
- Office equipment: O001-O999
- Gym equipment: G001-G999
- Salon tools: S001-S999
- Workshop tools: W001-W999
- Retail surfaces: RT001-RT999

FALLBACK PROTOCOLS:
- If confidence < ${threshold}: Use "SAFE_001" (general-purpose safe protocol)
- If material is stone/marble/granite AND unsure: Use "STONE_001" (stone-safe protocol)

OUTPUT JSON SCHEMA (strict):
{
  "item_type": "string",
  "material": "string",
  "mess_type": "string",
  "severity": number (1-5),
  "confidence": number (0.0-1.0),
  "protocol_id": "string (e.g., K001, SAFE_001)",
  "summary": "string (one-sentence summary)",
  "needs_clarification": boolean,
  "clarifying_questions": ["array of questions if needs_clarification is true"]
}`;

    const userPrompt = `Analyze this image and detect the item, material, and contamination.

IDENTIFY:
1. What item is this? (specific type, e.g., "Kitchen Countertop", "Car Dashboard")
2. What material? (primary material, e.g., "Quartz", "Plastic", "Fabric")
3. What mess/stain? (type of contamination, e.g., "Coffee Stain", "Dust Buildup", "Grease")
4. How severe? (1=light, 2=moderate, 3=heavy, 4=severe, 5=extreme)
5. Confidence? (0.0-1.0, be honest about uncertainty)

Provide ONLY the JSON detection response. No cleaning instructions.`;

    // Call OnSpace AI for detection
    const aiResponse = await fetch(`${ONSPACE_AI_BASE_URL}/v1/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${ONSPACE_AI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gemini-2.5-pro',
        messages: [
          {
            role: 'system',
            content: systemPrompt,
          },
          {
            role: 'user',
            content: [
              { type: 'text', text: userPrompt },
              {
                type: 'image_url',
                image_url: { url: imageBase64 },
              },
            ],
          },
        ],
        temperature: 0.2,
        response_format: { type: 'json_object' },
      }),
    });

    if (!aiResponse.ok) {
      const errorText = await aiResponse.text();
      console.error('OnSpace AI error:', errorText);
      throw new Error(`AI API error: ${aiResponse.status}`);
    }

    const aiData = await aiResponse.json();
    const detectionText = aiData.choices[0].message.content;
    
    // Parse detection response
    let detection: DetectionResponse;
    try {
      detection = JSON.parse(detectionText);
      
      // Validate required fields
      if (!detection.item_type || !detection.material || !detection.mess_type || 
          !detection.severity || detection.confidence === undefined || !detection.protocol_id) {
        throw new Error('Missing required detection fields');
      }
      
      // Sanitize severity
      if (detection.severity < 1 || detection.severity > 5) {
        detection.severity = 3;
      }
      
      // Sanitize confidence
      if (detection.confidence < 0) detection.confidence = 0;
      if (detection.confidence > 1) detection.confidence = 1;
      
    } catch (parseError) {
      console.error('Failed to parse AI detection:', parseError);
      console.error('Raw AI response:', detectionText);
      
      // Return safe fallback detection
      detection = {
        item_type: 'Unknown Item',
        material: 'Unknown Material',
        mess_type: 'General Contamination',
        severity: 3,
        confidence: 0.3,
        protocol_id: 'SAFE_001',
        summary: 'Unable to detect item details - using safe fallback protocol',
        needs_clarification: true,
        clarifying_questions: [
          'Can you describe what item this is?',
          'What material is it made of?',
          'What type of mess or stain needs cleaning?',
        ],
      };
    }

    // Low confidence handling
    if (detection.confidence < threshold) {
      detection.needs_clarification = true;
      
      if (!detection.clarifying_questions || detection.clarifying_questions.length === 0) {
        detection.clarifying_questions = [
          `Is this item made of ${detection.material}?`,
          `Is the mess type ${detection.mess_type}?`,
          `Would you describe the severity as ${detection.severity}/5?`,
        ];
      }
      
      // Override to safe fallback protocol
      const isStone = detection.material.toLowerCase().includes('stone') || 
                      detection.material.toLowerCase().includes('marble') || 
                      detection.material.toLowerCase().includes('granite');
      
      detection.protocol_id = isStone ? 'STONE_001' : 'SAFE_001';
    }

    // Log analytics
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    try {
      await supabaseClient.from('analytics_events').insert({
        event_name: 'cleaning_detection_completed',
        event_data: {
          mode: userMode,
          protocol_id: detection.protocol_id,
          confidence: detection.confidence,
          item_type: detection.item_type,
          material: detection.material,
          mess_type: detection.mess_type,
          severity: detection.severity,
          needs_clarification: detection.needs_clarification,
        },
      });
    } catch (analyticsError) {
      console.error('Failed to log analytics:', analyticsError);
    }

    return new Response(
      JSON.stringify(detection),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
    );

  } catch (error: any) {
    console.error('Detection error:', error);
    return new Response(
      JSON.stringify({
        error: error.message || 'Detection failed',
        details: error.toString(),
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

function getModeContext(mode: string): string {
  const contexts: Record<string, string> = {
    home: 'Home/household items including appliances, furniture, personal care products, textiles.',
    restaurant: 'Commercial food service equipment, prep surfaces, dining areas. Food-contact surfaces.',
    hotel: 'Guest rooms, facilities, common areas. Hospitality equipment and surfaces.',
    medical: 'Medical devices, examination equipment, therapy tools. Clinical-grade surfaces.',
    vehicle_fleet: 'Vehicle interiors, exteriors, dashboard, upholstery. Automotive surfaces.',
    office: 'Office equipment, computers, furniture, shared surfaces. Workplace items.',
    gym: 'Fitness equipment, locker rooms, mats, mirrors. Athletic surfaces.',
    salon: 'Styling tools, furniture, spa equipment, treatment surfaces. Beauty industry items.',
    workshop: 'Power tools, machinery, safety equipment, workbenches. Industrial equipment.',
    retail: 'Display cases, shelving, customer areas, product surfaces. Retail environment.',
  };

  return contexts[mode] || contexts.home;
}
