import Stripe from 'stripe';

let stripeInstance: Stripe | null = null;

export function getStripe(): Stripe | null {
  if (stripeInstance) return stripeInstance;

  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    console.warn('STRIPE_SECRET_KEY not configured - payment features disabled');
    return null;
  }

  stripeInstance = new Stripe(secretKey, {
    apiVersion: '2025-02-24.acacia',
  });

  return stripeInstance;
}

export function isStripeConfigured(): boolean {
  return !!(process.env.STRIPE_SECRET_KEY && process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY);
}

export function getPriceId(): string | null {
  return process.env.NEXT_PUBLIC_STRIPE_PRO_PRICE_ID || null;
}
