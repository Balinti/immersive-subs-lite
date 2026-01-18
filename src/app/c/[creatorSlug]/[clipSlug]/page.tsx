'use client';

import { useState, useEffect, useCallback, use } from 'react';
import Link from 'next/link';
import { Header } from '@/components/Header';
import { VideoPlayer } from '@/components/VideoPlayer';
import { SubtitleModeSelector } from '@/components/SubtitleModeSelector';
import { SignupPrompt } from '@/components/SignupPrompt';
import { addPhraseSave, getPhraseSaves, getEngagement, updateTimeSpent } from '@/lib/local-storage';
import { createClient } from '@/lib/supabase-client';
import { CaptionSegment, Clip, SubtitleMode } from '@/types';

interface PublicClipPageProps {
  params: Promise<{ creatorSlug: string; clipSlug: string }>;
}

export default function PublicClipPage({ params }: PublicClipPageProps) {
  const { creatorSlug, clipSlug } = use(params);
  const [clip, setClip] = useState<Clip | null>(null);
  const [segments, setSegments] = useState<CaptionSegment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [subtitleMode, setSubtitleMode] = useState<SubtitleMode>('target-blurred');
  const [savedSegmentIds, setSavedSegmentIds] = useState<Set<number>>(new Set());
  const [showSignupPrompt, setShowSignupPrompt] = useState(false);
  const [dismissedPrompt, setDismissedPrompt] = useState(false);

  useEffect(() => {
    fetchClip();
  }, [creatorSlug, clipSlug]);

  const fetchClip = async () => {
    try {
      const supabase = createClient();
      if (!supabase) {
        setError('Database not configured');
        setLoading(false);
        return;
      }

      // Fetch clip by creator and slug
      const { data: clipData, error: clipError } = await supabase
        .from('clips')
        .select('*')
        .eq('creator_id', creatorSlug)
        .eq('slug', clipSlug)
        .eq('status', 'published')
        .single();

      if (clipError) throw clipError;
      setClip(clipData);

      // Fetch segments
      const { data: segmentData, error: segmentError } = await supabase
        .from('caption_segments')
        .select('*')
        .eq('clip_id', clipData.id)
        .order('idx');

      if (segmentError) throw segmentError;
      setSegments(segmentData || []);

      // Load saved segments for this clip
      const saves = getPhraseSaves();
      const savedIds = new Set(
        saves
          .filter(s => s.clip_id === clipData.id)
          .map(s => s.segment_idx)
      );
      setSavedSegmentIds(savedIds);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load clip');
    } finally {
      setLoading(false);
    }
  };

  // Track time spent
  useEffect(() => {
    const interval = setInterval(() => {
      updateTimeSpent(5);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Check for signup prompt
  useEffect(() => {
    if (dismissedPrompt) return;

    const checkEngagement = () => {
      const engagement = getEngagement();
      const shouldPrompt =
        engagement.phrases_saved >= 3 ||
        engagement.reviews_completed >= 1 ||
        engagement.time_spent_seconds >= 90;

      if (shouldPrompt && !showSignupPrompt) {
        setShowSignupPrompt(true);
      }
    };

    const interval = setInterval(checkEngagement, 5000);
    return () => clearInterval(interval);
  }, [dismissedPrompt, showSignupPrompt]);

  const handleSegmentClick = useCallback((segment: CaptionSegment) => {
    if (!clip || savedSegmentIds.has(segment.idx)) return;

    addPhraseSave({
      clip_id: clip.id,
      segment_idx: segment.idx,
      start_ms: segment.start_ms,
      end_ms: segment.end_ms,
      text_target: segment.text_target,
      text_native: segment.text_native,
    });

    setSavedSegmentIds(prev => new Set([...prev, segment.idx]));
  }, [clip, savedSegmentIds]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
        </main>
      </div>
    );
  }

  if (error || !clip) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 py-6 px-4">
          <div className="max-w-md mx-auto text-center">
            <div className="text-6xl mb-4">🔍</div>
            <h1 className="text-2xl font-bold mb-2">Clip not found</h1>
            <p className="text-gray-400 mb-6">
              This clip may have been removed or is not published.
            </p>
            <Link
              href="/try"
              className="inline-block px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              Try demo lesson
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const videoUrl = clip.video_url || (clip.storage_path ? `/api/storage/${clip.storage_path}` : '');

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 py-6 px-4">
        <div className="max-w-4xl mx-auto">
          {/* Clip info */}
          <div className="mb-6">
            <h1 className="text-2xl font-bold">{clip.title}</h1>
            <p className="text-gray-400">
              {clip.language_target} → {clip.language_native}
            </p>
          </div>

          {/* Subtitle mode selector */}
          <div className="mb-6">
            <SubtitleModeSelector mode={subtitleMode} onModeChange={setSubtitleMode} />
          </div>

          {/* Video player */}
          {videoUrl ? (
            <VideoPlayer
              videoUrl={videoUrl}
              segments={segments}
              subtitleMode={subtitleMode}
              onSegmentClick={handleSegmentClick}
              savedSegmentIds={savedSegmentIds}
            />
          ) : (
            <div className="aspect-video bg-gray-800 rounded-lg flex items-center justify-center">
              <p className="text-gray-400">Video not available</p>
            </div>
          )}

          {/* Stats bar */}
          <div className="mt-6 p-4 bg-gray-800 rounded-lg flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div>
                <p className="text-sm text-gray-400">Saved</p>
                <p className="text-xl font-semibold text-green-400">{savedSegmentIds.size}</p>
              </div>
              <div>
                <p className="text-sm text-gray-400">Total phrases</p>
                <p className="text-xl font-semibold">{segments.length}</p>
              </div>
            </div>
            <Link
              href="/review"
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
            >
              Review saved phrases
            </Link>
          </div>
        </div>
      </main>

      {/* Signup prompt */}
      {showSignupPrompt && !dismissedPrompt && (
        <SignupPrompt
          onDismiss={() => setDismissedPrompt(true)}
          message="You're making great progress!"
        />
      )}
    </div>
  );
}
