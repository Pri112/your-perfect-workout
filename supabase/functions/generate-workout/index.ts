import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface WorkoutRequest {
  equipment: string[];
  goals: string;
  gender: string;
  medicalConditions: string;
  dailyStatus: string;
  availableTime: number;
  didWarmup: boolean;
}

interface Exercise {
  name: string;
  sets: number;
  reps: string;
  rest: string;
  instructions: string;
}

interface WorkoutRoutine {
  exercises: Exercise[];
}

interface WorkoutResponse {
  warmup: WorkoutRoutine | null;
  main: WorkoutRoutine;
  cooldown: WorkoutRoutine | null;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const {
      equipment,
      goals,
      gender,
      medicalConditions,
      dailyStatus,
      availableTime,
      didWarmup,
    }: WorkoutRequest = await req.json();

    console.log("Generating workout for:", { equipment, goals, dailyStatus, availableTime });

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    // Calculate time allocation
    const warmupTime = didWarmup ? 0 : Math.min(10, Math.floor(availableTime * 0.15));
    const cooldownTime = Math.min(5, Math.floor(availableTime * 0.1));
    const mainWorkoutTime = availableTime - warmupTime - cooldownTime;

    // Adjust intensity based on daily status
    let intensityModifier = "";
    switch (dailyStatus) {
      case "feeling great":
        intensityModifier = "high intensity, challenging exercises with heavier weights and fewer rest periods";
        break;
      case "slightly tired":
        intensityModifier = "moderate intensity, standard exercises with regular rest periods";
        break;
      case "sore":
        intensityModifier = "low to moderate intensity, focus on different muscle groups than what might be sore, include more stretching movements";
        break;
      case "exhausted":
        intensityModifier = "low intensity, light exercises, longer rest periods, focus on movement rather than heavy lifting";
        break;
      case "pms":
      case "PMS/Menstrual":
        intensityModifier = "gentle to moderate intensity, avoid heavy abdominal exercises, include restorative movements, focus on lower body if comfortable";
        break;
      case "recovering illness":
        intensityModifier = "very light intensity, focus on mobility and gentle movement, avoid exhaustion, prioritize form over volume";
        break;
      case "stressed":
        intensityModifier = "moderate intensity with mindful movements, include breathing exercises, focus on compound movements that help release tension";
        break;
      default:
        intensityModifier = "moderate intensity, balanced workout";
    }

    // Build equipment list for prompt
    const equipmentList = equipment.length > 0 
      ? equipment.join(", ") 
      : "bodyweight only (no equipment)";

    const systemPrompt = `You are an expert personal trainer and exercise physiologist. You create safe, effective, and personalized workout routines.

CRITICAL RULES:
1. Only suggest exercises that can be done with the available equipment
2. Consider all medical conditions and avoid exercises that could cause harm
3. Adjust intensity based on how the person is feeling today
4. Include proper form cues in exercise instructions
5. Provide realistic rest times based on intensity

You MUST respond with a valid JSON object only, no additional text.`;

    const userPrompt = `Create a ${mainWorkoutTime}-minute main workout routine with these parameters:

USER PROFILE:
- Available equipment: ${equipmentList}
- Fitness goals: ${goals}
- Gender: ${gender}
- Medical conditions/limitations: ${medicalConditions || "None reported"}

TODAY'S STATUS:
- How they feel: ${dailyStatus}
- Intensity adjustment: ${intensityModifier}
- Total available time: ${availableTime} minutes

${!didWarmup ? `
WARMUP NEEDED:
Create a ${warmupTime}-minute dynamic warmup routine with 4-6 exercises to prepare the body for the main workout.
` : ""}

COOLDOWN NEEDED:
Create a ${cooldownTime}-minute cooldown routine with 3-5 stretching/recovery exercises.

Respond with ONLY this JSON structure (no markdown, no code blocks):
{
  ${!didWarmup ? `"warmup": {
    "exercises": [
      {
        "name": "Exercise Name",
        "sets": 1,
        "reps": "30 seconds" or "10 reps",
        "rest": "10 sec",
        "instructions": "Brief form instructions"
      }
    ]
  },` : `"warmup": null,`}
  "main": {
    "exercises": [
      {
        "name": "Exercise Name",
        "sets": 3,
        "reps": "10-12",
        "rest": "60 sec",
        "instructions": "Brief form instructions including key form cues"
      }
    ]
  },
  "cooldown": {
    "exercises": [
      {
        "name": "Stretch Name",
        "sets": 1,
        "reps": "30 seconds each side",
        "rest": "none",
        "instructions": "How to perform the stretch"
      }
    ]
  }
}

Include 6-10 exercises in the main workout based on available time. Ensure variety targeting multiple muscle groups aligned with their goals.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.7,
        max_tokens: 2000,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI service credits exhausted. Please contact support." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const aiResponse = await response.json();
    console.log("AI response received");

    const content = aiResponse.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error("No content in AI response");
    }

    // Parse the JSON response - clean up any markdown formatting
    let cleanContent = content.trim();
    if (cleanContent.startsWith("```json")) {
      cleanContent = cleanContent.slice(7);
    }
    if (cleanContent.startsWith("```")) {
      cleanContent = cleanContent.slice(3);
    }
    if (cleanContent.endsWith("```")) {
      cleanContent = cleanContent.slice(0, -3);
    }
    cleanContent = cleanContent.trim();

    let workout: WorkoutResponse;
    try {
      workout = JSON.parse(cleanContent);
    } catch (parseError) {
      console.error("Failed to parse AI response:", cleanContent);
      throw new Error("Failed to parse workout response");
    }

    // Validate the response structure
    if (!workout.main?.exercises || !Array.isArray(workout.main.exercises)) {
      throw new Error("Invalid workout structure received");
    }

    console.log("Workout generated successfully:", {
      warmupExercises: workout.warmup?.exercises?.length || 0,
      mainExercises: workout.main.exercises.length,
      cooldownExercises: workout.cooldown?.exercises?.length || 0,
    });

    return new Response(JSON.stringify(workout), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error generating workout:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Failed to generate workout" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
