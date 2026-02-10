import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-shopify-topic, x-shopify-shop-domain',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

serve(async (req) => {
  console.log('=== WEBHOOK RECEIVED ===');
  console.log('Method:', req.method);
  console.log('Headers:', Object.fromEntries(req.headers.entries()));

  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    console.log('CORS preflight request');
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Get request body
    const rawBody = await req.text();
    console.log('Raw body length:', rawBody.length);
    
    const shopifyTopic = req.headers.get('x-shopify-topic');
    console.log('Shopify Topic:', shopifyTopic);

    // Parse the webhook payload
    let payload;
    try {
      payload = JSON.parse(rawBody);
      console.log('Parsed payload:', JSON.stringify(payload, null, 2));
    } catch (e) {
      console.error('Failed to parse JSON:', e);
      return new Response(
        JSON.stringify({ error: 'Invalid JSON' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Only process orders/paid webhook
    if (shopifyTopic !== 'orders/paid') {
      console.log('Ignoring non-payment webhook:', shopifyTopic);
      return new Response(
        JSON.stringify({ message: 'Webhook received but not processed' }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Extract order ID from note field
    const note = payload.note || '';
    console.log('Order note:', note);
    
    const orderIdMatch = note.match(/OrderID:\s*([a-f0-9-]+)/i);
    
    if (!orderIdMatch) {
      console.error('Order ID not found in note:', note);
      return new Response(
        JSON.stringify({ error: 'Order ID not found in note' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const orderId = orderIdMatch[1];
    console.log('Extracted Order ID:', orderId);

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    
    console.log('Supabase URL:', supabaseUrl);
    console.log('Service key exists:', !!supabaseServiceKey);
    
    if (!supabaseUrl || !supabaseServiceKey) {
      console.error('Missing Supabase credentials');
      return new Response(
        JSON.stringify({ error: 'Server configuration error' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Fetch the pending order
    console.log('Fetching order from database...');
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .maybeSingle();

    console.log('Order query result:', { order, error: orderError });

    if (orderError || !order) {
      console.error('Order not found:', orderId, orderError);
      return new Response(
        JSON.stringify({ error: 'Order not found', details: orderError }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check if order is already completed (prevent duplicate processing)
    if (order.status === 'completed') {
      console.log('Order already completed:', orderId);
      return new Response(
        JSON.stringify({ message: 'Order already completed' }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Fetch the product variant to get license keys
    console.log('Fetching variant:', order.variant_id);
    const { data: variant, error: variantError } = await supabase
      .from('product_variants')
      .select('*')
      .eq('id', order.variant_id)
      .maybeSingle();

    console.log('Variant query result:', { variant, error: variantError });

    if (variantError || !variant) {
      console.error('Variant not found:', order.variant_id, variantError);
      return new Response(
        JSON.stringify({ error: 'Product variant not found', details: variantError }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check if license keys are available
    const licenseKeys = variant.license_keys || [];
    console.log('Available license keys:', licenseKeys.length);

    if (licenseKeys.length === 0) {
      console.error('No license keys available for variant:', variant.id);
      
      // Update order with out-of-stock status
      await supabase
        .from('orders')
        .update({
          status: 'pending',
          updated_at: new Date().toISOString()
        })
        .eq('id', orderId);

      return new Response(
        JSON.stringify({ error: 'No license keys in stock' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Grab the first license key from stock
    const assignedKey = licenseKeys[0];
    const remainingKeys = licenseKeys.slice(1);
    console.log('Assigning key:', assignedKey);
    console.log('Remaining keys:', remainingKeys.length);

    // Update the variant to remove the used key
    console.log('Updating variant...');
    const { error: updateVariantError } = await supabase
      .from('product_variants')
      .update({
        license_keys: remainingKeys,
        updated_at: new Date().toISOString()
      })
      .eq('id', variant.id);

    if (updateVariantError) {
      console.error('Failed to update variant:', updateVariantError);
      throw updateVariantError;
    }
    console.log('Variant updated successfully');

    // Complete the order with the license key
    console.log('Completing order...');
    const { error: updateOrderError } = await supabase
      .from('orders')
      .update({
        status: 'completed',
        license_key: assignedKey,
        guide_loader_link: variant.guide_loader_link || null,
        updated_at: new Date().toISOString()
      })
      .eq('id', orderId);

    if (updateOrderError) {
      console.error('Failed to update order:', updateOrderError);
      
      // Rollback: add the key back to the variant
      console.log('Rolling back variant update...');
      await supabase
        .from('product_variants')
        .update({
          license_keys: licenseKeys,
          updated_at: new Date().toISOString()
        })
        .eq('id', variant.id);

      throw updateOrderError;
    }

    console.log('✅ Order completed successfully:', orderId);

    return new Response(
      JSON.stringify({
        success: true,
        orderId: orderId,
        message: 'Order completed and license key delivered'
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('❌ Webhook processing error:', error);
    console.error('Error stack:', error.stack);
    return new Response(
      JSON.stringify({ error: error.message, stack: error.stack }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});