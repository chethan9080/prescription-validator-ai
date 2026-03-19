import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const { image, mimeType, fileName } = await req.json();

    if (!image) {
      return new Response(JSON.stringify({ error: "No image provided" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const systemPrompt = `You are a pharmaceutical prescription analysis AI. Your job is to:
1. Extract all medicines from the prescription image/document
2. For each medicine, identify the name, dosage, and frequency
3. Validate each medicine and assign a safety status:
   - "safe": Standard prescription, no concerns
   - "warning": Unusual dosage, potential interaction, or needs pharmacist review
   - "critical": Dangerous dosage, known severe interaction, or illegible/ambiguous prescription
4. Provide brief notes for any warning or critical items explaining why
5. Determine an overall status (worst status among all medicines)
6. Write a brief summary of the prescription analysis

You MUST respond using the extract_prescription tool.`;

    const userContent: any[] = [];

    // If it's a base64 data URL, send as image
    if (image.startsWith("data:")) {
      const isPdf = mimeType === "application/pdf";
      if (isPdf) {
        // For PDFs, send as text asking model to analyze
        userContent.push({
          type: "text",
          text: `This is a prescription document (PDF: ${fileName}). The base64 data is provided. Please extract and validate all medicines found. If you cannot read the image, provide a sample analysis noting that the image was unclear.`,
        });
        userContent.push({
          type: "image_url",
          image_url: { url: image },
        });
      } else {
        userContent.push({
          type: "text",
          text: "Analyze this prescription image. Extract all medicines with their dosage and frequency, then validate each one.",
        });
        userContent.push({
          type: "image_url",
          image_url: { url: image },
        });
      }
    } else {
      userContent.push({
        type: "text",
        text: `Analyze this prescription: ${image}`,
      });
    }

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userContent },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "extract_prescription",
              description: "Extract and validate medicines from a prescription",
              parameters: {
                type: "object",
                properties: {
                  medicines: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        name: { type: "string", description: "Medicine name" },
                        dosage: { type: "string", description: "Dosage (e.g., 500mg, 10ml)" },
                        frequency: { type: "string", description: "How often (e.g., twice daily, every 8 hours)" },
                        status: { type: "string", enum: ["safe", "warning", "critical"], description: "Safety validation status" },
                        notes: { type: "string", description: "Brief explanation for warning/critical status" },
                      },
                      required: ["name", "dosage", "frequency", "status"],
                      additionalProperties: false,
                    },
                  },
                  overallStatus: {
                    type: "string",
                    enum: ["safe", "warning", "critical"],
                    description: "Overall prescription safety status",
                  },
                  summary: {
                    type: "string",
                    description: "Brief summary of prescription analysis",
                  },
                },
                required: ["medicines", "overallStatus", "summary"],
                additionalProperties: false,
              },
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "extract_prescription" } },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI Gateway error:", response.status, errorText);

      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limits exceeded, please try again later." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Payment required, please add funds to your workspace." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      throw new Error(`AI gateway error: ${response.status}`);
    }

    const aiResponse = await response.json();
    const toolCall = aiResponse.choices?.[0]?.message?.tool_calls?.[0];

    if (!toolCall?.function?.arguments) {
      throw new Error("AI did not return structured data");
    }

    const result = JSON.parse(toolCall.function.arguments);

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    console.error("Error:", error);
    const msg = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
