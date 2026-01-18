import { EntitlementResult, Subscription } from '@/types';

// Limits configuration
const LIMITS = {
  anonymous: {
    max_saves: 10,
    max_daily_reviews: 20,
  },
  free: {
    max_saves: 25,
    max_daily_reviews: 50,
  },
  pro: {
    max_saves: Infinity,
    max_daily_reviews: Infinity,
  },
};

export function getEntitlements(
  subscription: Subscription | null,
  currentSaves: number,
  todayReviews: number,
  isAnonymous: boolean
): EntitlementResult {
  let tier: 'anonymous' | 'free' | 'pro' = 'anonymous';

  if (!isAnonymous) {
    if (subscription && subscription.status === 'active') {
      tier = 'pro';
    } else {
      tier = 'free';
    }
  }

  const limits = LIMITS[tier];
  const saves_remaining = Math.max(0, limits.max_saves - currentSaves);
  const reviews_remaining = Math.max(0, limits.max_daily_reviews - todayReviews);

  return {
    tier,
    limits,
    can_save: saves_remaining > 0,
    can_review: reviews_remaining > 0,
    saves_remaining,
    reviews_remaining,
  };
}

export function shouldShowUpgrade(): boolean {
  // Only show upgrade if Stripe is configured
  const stripeKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
  const priceId = process.env.NEXT_PUBLIC_STRIPE_PRO_PRICE_ID;
  return !!(stripeKey && priceId);
}

export function isStripeConfigured(): boolean {
  return !!(
    process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY &&
    process.env.STRIPE_SECRET_KEY
  );
}
