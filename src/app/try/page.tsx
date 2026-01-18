'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Header } from '@/components/Header';
import { DemoVideoPlayer } from '@/components/VideoPlayer';
import { SubtitleModeSelector } from '@/components/SubtitleModeSelector';
import { SignupPrompt } from '@/components/SignupPrompt';
import { getDemoClip, getDemoSegments } from '@/lib/demo-data';
import { addPhraseSave, getPhraseSaves, getEngagement, updateTimeSpent } from '@/lib/local-storage';
import { CaptionSegment, SubtitleMode } from '@/types';

export default function TryPage() {
  const [subtitleMode, setSubtitleMode] = useState<SubtitleMode>('target-blurred');
  const [savedSegmentIds, setSavedSegmentIds] = useState<Set<number>>(new Set());
  const [showSignupPrompt, setShowSignupPrompt] = useState(false);
  const [dismissedPrompt, setDismissedPrompt] = useState(false);

  const clip = getDemoClip();
  const segments = getDemoSegments();

  // Load saved segments on mount
  useEffect(() => {
    const saves = getPhraseSaves();
    const savedIds = new Set(
      saves
        .filter(s => s.clip_id === clip.id)
        .map(s => s.segment_idx)
    );
    setSavedSegmentIds(savedIds);
  }, [clip.id]);

  // Track time spent
  useEffect(() => {
    const interval = setInterval(() => {
      updateTimeSpent(5);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Check for signup prompt conditions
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
    if (savedSegmentIds.has(segment.idx)) return;

    addPhraseSave({
      clip_id: clip.id,
      segment_idx: segment.idx,
      start_ms: segment.start_ms,
      end_ms: segment.end_ms,
      text_target: segment.text_target,
      text_native: segment.text_native,
    });

    setSavedSegmentIds(prev => new Set([...prev, segment.idx]));
  }, [clip.id, savedSegmentIds]);

  const handleDismissPrompt = () => {
    setDismissedPrompt(true);
    setShowSignupPrompt(false);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 py-6 px-4">
        <div className="max-w-4xl mx-auto">
          {/* Clip info */}
          <div className="mb-6">
            <p className="text-sm text-blue-400 mb-1">Demo Lesson</p>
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
          <DemoVideoPlayer
            segments={segments}
            subtitleMode={subtitleMode}
            onSegmentClick={handleSegmentClick}
            savedSegmentIds={savedSegmentIds}
          />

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

          {/* Help text */}
          <div className="mt-6 p-4 bg-gray-800/50 rounded-lg">
            <h3 className="font-semibold mb-2">How to use</h3>
            <ul className="text-sm text-gray-400 space-y-1">
              <li>• Click play to start the demo</li>
              <li>• Tap on any subtitle to save it to your library</li>
              <li>• Change subtitle modes to challenge yourself</li>
              <li>• Review saved phrases with spaced repetition</li>
            </ul>
          </div>
        </div>
      </main>

      {/* Signup prompt */}
      {showSignupPrompt && !dismissedPrompt && (
        <SignupPrompt
          onDismiss={handleDismissPrompt}
          message="You're making great progress!"
        />
      )}
    </div>
  );
}
