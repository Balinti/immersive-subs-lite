// Core types for immersive-subs-lite

export interface CaptionSegment {
  id: string;
  clip_id: string;
  idx: number;
  start_ms: number;
  end_ms: number;
  text_target: string;
  text_native: string;
  notes_json?: Record<string, unknown>;
}

export interface Clip {
  id: string;
  creator_id: string;
  slug: string;
  title: string;
  language_target: string;
  language_native: string;
  video_source_type: 'upload' | 'external';
  video_url?: string;
  storage_path?: string;
  published_at?: string;
  status: 'draft' | 'published';
  created_at: string;
}

export interface Creator {
  id: string;
  slug: string;
  display_name: string;
  owner_user_id: string;
  created_at: string;
}

export interface Profile {
  id: string;
  user_id: string;
  role: 'learner' | 'creator';
  display_name?: string;
  created_at: string;
}

export interface PhraseSave {
  id: string;
  user_id: string;
  clip_id: string;
  segment_idx: number;
  start_ms: number;
  end_ms: number;
  text_target: string;
  text_native: string;
  created_at: string;
}

export interface ReviewItem {
  id: string;
  user_id: string;
  clip_id: string;
  phrase_key: string;
  text_target: string;
  text_native: string;
  start_ms: number;
  end_ms: number;
  due_at: string;
  interval_days: number;
  ease: number;
  last_reviewed_at?: string;
  created_at: string;
}

export interface Subscription {
  id: string;
  user_id: string;
  stripe_customer_id: string;
  stripe_subscription_id: string;
  status: 'active' | 'canceled' | 'past_due' | 'trialing' | 'incomplete';
  price_id: string;
  current_period_end: string;
  updated_at: string;
}

// localStorage types
export interface LocalPhraseSave {
  id: string;
  clip_id: string;
  segment_idx: number;
  start_ms: number;
  end_ms: number;
  text_target: string;
  text_native: string;
  created_at: string;
}

export interface LocalReviewItem {
  id: string;
  clip_id: string;
  phrase_key: string;
  text_target: string;
  text_native: string;
  start_ms: number;
  end_ms: number;
  due_at: string;
  interval_days: number;
  ease: number;
  last_reviewed_at?: string;
  created_at: string;
}

export interface LocalStorageData {
  version: number;
  phrase_saves: LocalPhraseSave[];
  review_items: LocalReviewItem[];
  engagement: {
    phrases_saved: number;
    reviews_completed: number;
    time_spent_seconds: number;
    first_interaction_at?: string;
  };
  migrated?: boolean;
}

export type SubtitleMode = 'target-only' | 'target-blurred' | 'target-native';

export interface EntitlementResult {
  tier: 'anonymous' | 'free' | 'pro';
  limits: {
    max_saves: number;
    max_daily_reviews: number;
  };
  can_save: boolean;
  can_review: boolean;
  saves_remaining: number;
  reviews_remaining: number;
}
