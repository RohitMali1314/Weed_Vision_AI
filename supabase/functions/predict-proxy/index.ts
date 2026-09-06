import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { imageData } = await req.json();

    if (!imageData || typeof imageData !== 'string') {
      return new Response(
        JSON.stringify({ error: 'No image data provided' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Get Flask backend URL from environment or use default
    const FLASK_BACKEND_URL = Deno.env.get('FLASK_BACKEND_URL') || 'https://weed-yolo-backend-weed-yolo-backend.hf.space';

    // Convert base64 to blob
    const base64Data = imageData.split(',')[1];
    if (!base64Data) {
      return new Response(
        JSON.stringify({ error: 'Invalid image data format' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    const binaryData = Uint8Array.from(atob(base64Data), c => c.charCodeAt(0));
    const blob = new Blob([binaryData], { type: 'image/jpeg' });

    // Create form data
    const formData = new FormData();
    formData.append('file', blob, 'image.jpg');

    // Forward to Flask backend
    const response = await fetch(`${FLASK_BACKEND_URL}/predict`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      // Log detailed error server-side only; return a generic message to clients
      const errorText = await response.text();
      console.error('Backend processing failed:', response.status, errorText);
      return new Response(
        JSON.stringify({ error: 'Unable to process image. Please ensure the image is clear and try again.' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const result = await response.json();

    return new Response(
      JSON.stringify(result),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    // Log detailed error server-side only; return a generic message to clients
    console.error('Proxy error:', error);
    return new Response(
      JSON.stringify({ error: 'Service temporarily unavailable. Please try again later.' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
