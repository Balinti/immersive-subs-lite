'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Header } from '@/components/Header';
import { getPhraseSaves, removePhraseSave } from '@/lib/local-storage';
import { LocalPhraseSave } from '@/types';

export default function LibraryPage() {
  const [saves, setSaves] = useState<LocalPhraseSave[]>([]);

  useEffect(() => {
    const savedPhrases = getPhraseSaves();
    setSaves(savedPhrases);
  }, []);

  const handleRemove = (id: string) => {
    removePhraseSave(id);
    setSaves(prev => prev.filter(s => s.id !== id));
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 py-6 px-4">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-2xl font-bold mb-2">Your Library</h1>
            <p className="text-gray-400">
              {saves.length} saved phrase{saves.length !== 1 ? 's' : ''}
            </p>
          </div>

          {/* Phrase list */}
          {saves.length > 0 ? (
            <div className="space-y-3">
              {saves.map((save) => (
                <div
                  key={save.id}
                  className="p-4 bg-gray-800 rounded-lg flex items-start justify-between gap-4"
                >
                  <div className="flex-1">
                    <p className="text-lg font-medium">{save.text_target}</p>
                    <p className="text-gray-400">{save.text_native}</p>
                    <p className="text-xs text-gray-500 mt-2">
                      Saved {new Date(save.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <button
                    onClick={() => handleRemove(save.id)}
                    className="p-2 text-gray-400 hover:text-red-400 transition-colors"
                    title="Remove from library"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">📖</div>
              <h2 className="text-xl font-semibold mb-2">No saved phrases yet</h2>
              <p className="text-gray-400 mb-6">
                Start watching videos and tap on subtitles to save phrases here.
              </p>
              <Link
                href="/try"
                className="inline-block px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
              >
                Try a demo lesson
              </Link>
            </div>
          )}

          {/* Action buttons */}
          {saves.length > 0 && (
            <div className="mt-8 flex justify-center">
              <Link
                href="/review"
                className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
              >
                Start review session
              </Link>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
