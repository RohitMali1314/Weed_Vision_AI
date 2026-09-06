import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const SHOPIFY_STOREFRONT_URL = 'https://weed-vision-ai-xaxq7.myshopify.com/api/2025-07/graphql.json';

// Allow only the queries/mutations the storefront actually needs
const ALLOWED_OPERATIONS = ['GetProducts', 'cartCreate'];

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const token = Deno.env.get('SHOPIFY_STOREFRONT_TOKEN');
    if (!token) {
      console.error('SHOPIFY_STOREFRONT_TOKEN secret is not configured');
      return new Response(
        JSON.stringify({ error: 'Store service not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { query, variables } = await req.json();

    if (!query || typeof query !== 'string') {
      return new Response(
        JSON.stringify({ error: 'Missing query' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Restrict to allowlisted operations to prevent arbitrary Storefront API abuse
    const isAllowed = ALLOWED_OPERATIONS.some((op) => query.includes(op));
    if (!isAllowed) {
      return new Response(
        JSON.stringify({ error: 'Operation not allowed' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const response = await fetch(SHOPIFY_STOREFRONT_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Storefront-Access-Token': token,
      },
      body: JSON.stringify({ query, variables: variables ?? {} }),
    });

    const data = await response.json();

    return new Response(
      JSON.stringify(data),
      { status: response.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Shopify proxy error:', error);
    return new Response(
      JSON.stringify({ error: 'Store service temporarily unavailable' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
