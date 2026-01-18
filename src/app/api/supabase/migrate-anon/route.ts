import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase-server';
import { LocalPhraseSave, LocalReviewItem } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json(
        { error: 'Database not configured' },
        { status: 503 }
      );
    }

    // Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { phrase_saves, review_items } = body as {
      phrase_saves: LocalPhraseSave[];
      review_items: LocalReviewItem[];
    };

    // Migrate phrase saves
    if (phrase_saves && phrase_saves.length > 0) {
      const savesToInsert = phrase_saves.map(save => ({
        user_id: user.id,
        clip_id: save.clip_id,
        segment_idx: save.segment_idx,
        start_ms: save.start_ms,
        end_ms: save.end_ms,
        text_target: save.text_target,
        text_native: save.text_native,
        created_at: save.created_at,
      }));

      const { error: saveError } = await supabase
        .from('phrase_saves')
        .upsert(savesToInsert, {
          onConflict: 'user_id,clip_id,segment_idx',
        });

      if (saveError) {
        console.error('Error migrating phrase saves:', saveError);
      }
    }

    // Migrate review items
    if (review_items && review_items.length > 0) {
      const reviewsToInsert = review_items.map(item => ({
        user_id: user.id,
        clip_id: item.clip_id,
        phrase_key: item.phrase_key,
        text_target: item.text_target,
        text_native: item.text_native,
        start_ms: item.start_ms,
        end_ms: item.end_ms,
        due_at: item.due_at,
        interval_days: item.interval_days,
        ease: item.ease,
        last_reviewed_at: item.last_reviewed_at,
        created_at: item.created_at,
      }));

      const { error: reviewError } = await supabase
        .from('review_items')
        .upsert(reviewsToInsert, {
          onConflict: 'user_id,phrase_key',
        });

      if (reviewError) {
        console.error('Error migrating review items:', reviewError);
      }
    }

    return NextResponse.json({
      success: true,
      migrated: {
        phrase_saves: phrase_saves?.length || 0,
        review_items: review_items?.length || 0,
      },
    });
  } catch (error) {
    console.error('Migration error:', error);
    return NextResponse.json(
      { error: 'Migration failed' },
      { status: 500 }
    );
  }
}
