'use client';

import Link from 'next/link';

interface SignupPromptProps {
  onDismiss: () => void;
  message?: string;
}

export function SignupPrompt({ onDismiss, message }: SignupPromptProps) {
  return (
    <div className="fixed inset-x-0 bottom-0 p-4 bg-gradient-to-t from-gray-900 via-gray-900/95 to-transparent pointer-events-none">
      <div className="max-w-md mx-auto bg-gray-800 rounded-xl p-4 shadow-lg pointer-events-auto">
        <p className="text-white font-medium mb-2">
          {message || 'Save your progress'}
        </p>
        <p className="text-gray-400 text-sm mb-4">
          Create a free account to sync your saved phrases across devices and unlock more features.
        </p>
        <div className="flex gap-3">
          <Link
            href="/auth?mode=signup"
            className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-center font-medium transition-colors"
          >
            Create Free Account
          </Link>
          <button
            onClick={onDismiss}
            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-lg transition-colors"
          >
            Later
          </button>
        </div>
      </div>
    </div>
  );
}
