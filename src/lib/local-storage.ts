'use client';

import { LocalStorageData, LocalPhraseSave, LocalReviewItem } from '@/types';

const STORAGE_KEY = 'immersive-subs-lite-data';
const CURRENT_VERSION = 1;

function getDefaultData(): LocalStorageData {
  return {
    version: CURRENT_VERSION,
    phrase_saves: [],
    review_items: [],
    engagement: {
      phrases_saved: 0,
      reviews_completed: 0,
      time_spent_seconds: 0,
    },
    migrated: false,
  };
}

export function getLocalData(): LocalStorageData {
  if (typeof window === 'undefined') {
    return getDefaultData();
  }

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return getDefaultData();
    }
    const data = JSON.parse(stored) as LocalStorageData;
    // Migrate old versions if needed
    if (data.version < CURRENT_VERSION) {
      // Handle migrations here
    }
    return data;
  } catch {
    return getDefaultData();
  }
}

export function setLocalData(data: LocalStorageData): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.error('Failed to save to localStorage:', e);
  }
}

export function addPhraseSave(save: Omit<LocalPhraseSave, 'id' | 'created_at'>): LocalPhraseSave {
  const data = getLocalData();
  const newSave: LocalPhraseSave = {
    ...save,
    id: generateId(),
    created_at: new Date().toISOString(),
  };

  // Check if already saved (same clip + segment)
  const exists = data.phrase_saves.some(
    s => s.clip_id === save.clip_id && s.segment_idx === save.segment_idx
  );

  if (!exists) {
    data.phrase_saves.push(newSave);
    data.engagement.phrases_saved++;
    if (!data.engagement.first_interaction_at) {
      data.engagement.first_interaction_at = new Date().toISOString();
    }
    setLocalData(data);

    // Also create a review item for this phrase
    addReviewItem({
      clip_id: save.clip_id,
      phrase_key: `${save.clip_id}-${save.segment_idx}`,
      text_target: save.text_target,
      text_native: save.text_native,
      start_ms: save.start_ms,
      end_ms: save.end_ms,
    });
  }

  return newSave;
}

export function removePhraseSave(id: string): void {
  const data = getLocalData();
  data.phrase_saves = data.phrase_saves.filter(s => s.id !== id);
  setLocalData(data);
}

export function getPhraseSaves(): LocalPhraseSave[] {
  return getLocalData().phrase_saves;
}

export function addReviewItem(item: Omit<LocalReviewItem, 'id' | 'created_at' | 'due_at' | 'interval_days' | 'ease' | 'last_reviewed_at'>): LocalReviewItem {
  const data = getLocalData();

  // Check if already exists
  const exists = data.review_items.some(r => r.phrase_key === item.phrase_key);
  if (exists) {
    return data.review_items.find(r => r.phrase_key === item.phrase_key)!;
  }

  const newItem: LocalReviewItem = {
    ...item,
    id: generateId(),
    created_at: new Date().toISOString(),
    due_at: new Date().toISOString(), // Due immediately
    interval_days: 0,
    ease: 2.5,
  };

  data.review_items.push(newItem);
  setLocalData(data);
  return newItem;
}

export function updateReviewItem(id: string, response: 'again' | 'good'): void {
  const data = getLocalData();
  const item = data.review_items.find(r => r.id === id);

  if (!item) return;

  const now = new Date();
  item.last_reviewed_at = now.toISOString();

  if (response === 'again') {
    // Reset to 10 minutes
    item.interval_days = 0;
    item.due_at = new Date(now.getTime() + 10 * 60 * 1000).toISOString();
    item.ease = Math.max(1.3, item.ease - 0.2);
  } else {
    // Good response - increase interval
    if (item.interval_days === 0) {
      item.interval_days = 1;
    } else {
      item.interval_days = Math.round(item.interval_days * item.ease);
    }
    const nextDue = new Date(now.getTime() + item.interval_days * 24 * 60 * 60 * 1000);
    item.due_at = nextDue.toISOString();
    item.ease = Math.min(3.0, item.ease + 0.1);
  }

  data.engagement.reviews_completed++;
  setLocalData(data);
}

export function getDueReviewItems(): LocalReviewItem[] {
  const data = getLocalData();
  const now = new Date();
  return data.review_items.filter(item => new Date(item.due_at) <= now);
}

export function getAllReviewItems(): LocalReviewItem[] {
  return getLocalData().review_items;
}

export function getEngagement() {
  return getLocalData().engagement;
}

export function updateTimeSpent(seconds: number): void {
  const data = getLocalData();
  data.engagement.time_spent_seconds += seconds;
  if (!data.engagement.first_interaction_at) {
    data.engagement.first_interaction_at = new Date().toISOString();
  }
  setLocalData(data);
}

export function markMigrated(): void {
  const data = getLocalData();
  data.migrated = true;
  setLocalData(data);
}

export function isMigrated(): boolean {
  return getLocalData().migrated ?? false;
}

export function clearLocalData(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STORAGE_KEY);
}

export function getDataForMigration(): { phrase_saves: LocalPhraseSave[]; review_items: LocalReviewItem[] } {
  const data = getLocalData();
  return {
    phrase_saves: data.phrase_saves,
    review_items: data.review_items,
  };
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
