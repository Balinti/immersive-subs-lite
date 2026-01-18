'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/Header';
import { ReviewCard } from '@/components/ReviewCard';
import { SignupPrompt } from '@/components/SignupPrompt';
import { getDueReviewItems, updateReviewItem, getEngagement } from '@/lib/local-storage';
import { LocalReviewItem } from '@/types';

export default function ReviewPage() {
  const router = useRouter();
  const [dueItems, setDueItems] = useState<LocalReviewItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [completed, setCompleted] = useState(0);
  const [showSignupPrompt, setShowSignupPrompt] = useState(false);
  const [dismissedPrompt, setDismissedPrompt] = useState(false);

  useEffect(() => {
    const items = getDueReviewItems();
    setDueItems(items);
  }, []);

  // Check for signup prompt after completing reviews
  useEffect(() => {
    if (dismissedPrompt) return;
    if (completed >= 3) {
      const engagement = getEngagement();
      if (engagement.phrases_saved >= 3) {
        setShowSignupPrompt(true);
      }
    }
  }, [completed, dismissedPrompt]);

  const handleResponse = (response: 'again' | 'good') => {
    const currentItem = dueItems[currentIndex];
    if (!currentItem) return;

    updateReviewItem(currentItem.id, response);
    setCompleted(c => c + 1);

    if (response === 'again') {
      // Move item to end of queue
      setDueItems(prev => {
        const newItems = [...prev];
        const [item] = newItems.splice(currentIndex, 1);
        return [...newItems, item];
      });
    } else {
      // Remove from queue (will be due later)
      setDueItems(prev => prev.filter((_, i) => i !== currentIndex));
    }

    // Reset index if needed
    if (currentIndex >= dueItems.length - 1) {
      setCurrentIndex(0);
    }
  };

  const handleJumpToMoment = () => {
    const currentItem = dueItems[currentIndex];
    if (!currentItem) return;

    // For demo clip, redirect to /try with timestamp
    if (currentItem.clip_id === 'demo-clip-1') {
      router.push(`/try?t=${currentItem.start_ms}`);
    }
  };

  const currentItem = dueItems[currentIndex];

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 py-6 px-4">
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="mb-8 text-center">
            <h1 className="text-2xl font-bold mb-2">Review Session</h1>
            <p className="text-gray-400">
              {dueItems.length > 0
                ? `${dueItems.length} card${dueItems.length !== 1 ? 's' : ''} due for review`
                : 'No cards due for review'}
            </p>
          </div>

          {/* Progress */}
          {dueItems.length > 0 && (
            <div className="mb-6">
              <div className="flex justify-between text-sm text-gray-400 mb-2">
                <span>Progress</span>
                <span>{completed} reviewed</span>
              </div>
              <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-green-500 transition-all"
                  style={{
                    width: `${(completed / (completed + dueItems.length)) * 100}%`,
                  }}
                />
              </div>
            </div>
          )}

          {/* Review card or empty state */}
          {currentItem ? (
            <ReviewCard
              item={currentItem}
              onResponse={handleResponse}
              onJumpToMoment={handleJumpToMoment}
            />
          ) : (
            <div className="text-center py-12">
              {completed > 0 ? (
                <>
                  <div className="text-6xl mb-4">🎉</div>
                  <h2 className="text-xl font-semibold mb-2">All done!</h2>
                  <p className="text-gray-400 mb-6">
                    You reviewed {completed} card{completed !== 1 ? 's' : ''} this session.
                  </p>
                </>
              ) : (
                <>
                  <div className="text-6xl mb-4">📚</div>
                  <h2 className="text-xl font-semibold mb-2">No cards to review</h2>
                  <p className="text-gray-400 mb-6">
                    Save some phrases while watching videos to build your review deck.
                  </p>
                </>
              )}
              <div className="flex gap-4 justify-center">
                <Link
                  href="/try"
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                >
                  Watch a video
                </Link>
                <Link
                  href="/library"
                  className="px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
                >
                  View library
                </Link>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Signup prompt */}
      {showSignupPrompt && !dismissedPrompt && (
        <SignupPrompt
          onDismiss={() => setDismissedPrompt(true)}
          message="Save your progress across devices"
        />
      )}
    </div>
  );
}
