import { NextResponse } from 'next/server';

export async function GET() {
  const envStatus = {
    supabase_url: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
    supabase_anon_key: !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    supabase_service_role: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
    stripe_publishable: !!process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY,
    stripe_secret: !!process.env.STRIPE_SECRET_KEY,
    stripe_webhook_secret: !!process.env.STRIPE_WEBHOOK_SECRET,
    stripe_pro_price_id: !!process.env.NEXT_PUBLIC_STRIPE_PRO_PRICE_ID,
    app_url: process.env.NEXT_PUBLIC_APP_URL || 'not set',
  };

  const allConfigured = envStatus.supabase_url &&
    envStatus.supabase_anon_key &&
    envStatus.supabase_service_role;

  return NextResponse.json({
    status: 'ok',
    app: 'immersive-subs-lite',
    timestamp: new Date().toISOString(),
    env: envStatus,
    features: {
      auth: envStatus.supabase_url && envStatus.supabase_anon_key,
      database: allConfigured,
      payments: envStatus.stripe_secret && envStatus.stripe_publishable,
      webhooks: envStatus.stripe_webhook_secret,
    },
  });
}
