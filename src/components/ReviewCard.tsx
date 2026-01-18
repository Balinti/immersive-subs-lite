'use client';

import { useState } from 'react';
import { LocalReviewItem } from '@/types';

interface ReviewCardProps {
  item: LocalReviewItem;
  onResponse: (response: 'again' | 'good') => void;
  onJumpToMoment?: () => void;
  clipTitle?: string;
}

export function ReviewCard({ item, onResponse, onJumpToMoment, clipTitle }: ReviewCardProps) {
  const [revealed, setRevealed] = useState(false);

  return (
    <div className="w-full max-w-lg mx-auto">
      <div className="bg-gray-800 rounded-xl p-6 shadow-lg">
        {clipTitle && (
          <p className="text-xs text-gray-500 mb-4">From: {clipTitle}</p>
        )}

        {/* Target language (question) */}
        <div className="text-center mb-6">
          <p className="text-2xl font-medium text-white">{item.text_target}</p>
        </div>

        {/* Native language (answer) */}
        <div className="text-center mb-6 min-h-[60px]">
          {revealed ? (
            <p className="text-xl text-gray-300">{item.text_native}</p>
          ) : (
            <button
              onClick={() => setRevealed(true)}
              className="px-6 py-3 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-lg transition-colors"
            >
              Tap to reveal translation
            </button>
          )}
        </div>

        {/* Response buttons */}
        {revealed && (
          <div className="flex gap-4 justify-center">
            <button
              onClick={() => onResponse('again')}
              className="flex-1 px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors"
            >
              Again
              <span className="block text-xs text-red-200">Review soon</span>
            </button>
            <button
              onClick={() => onResponse('good')}
              className="flex-1 px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
            >
              Good
              <span className="block text-xs text-green-200">Next interval</span>
            </button>
          </div>
        )}

        {/* Jump to moment button */}
        {onJumpToMoment && (
          <div className="mt-4 pt-4 border-t border-gray-700">
            <button
              onClick={onJumpToMoment}
              className="w-full px-4 py-2 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-lg text-sm transition-colors"
            >
              Jump to moment in video
            </button>
          </div>
        )}
      </div>

      {/* Card info */}
      <div className="mt-4 text-center text-xs text-gray-500">
        <p>
          Interval: {item.interval_days === 0 ? 'New' : `${item.interval_days} day(s)`}
        </p>
      </div>
    </div>
  );
}
