'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Header } from '@/components/Header';
import { createClient } from '@/lib/supabase-client';
import type { User } from '@supabase/supabase-js';

interface ClipSummary {
  id: string;
  slug: string;
  title: string;
  status: 'draft' | 'published';
  created_at: string;
}

export default function CreatorDashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [clips, setClips] = useState<ClipSummary[]>([]);

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) {
      setLoading(false);
      return;
    }

    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user);
      setLoading(false);

      if (user) {
        // Fetch user's clips
        fetchClips(user.id);
      }
    });
  }, []);

  const fetchClips = async (userId: string) => {
    try {
      const supabase = createClient();
      if (!supabase) return;

      const { data } = await supabase
        .from('clips')
        .select('id, slug, title, status, created_at')
        .eq('creator_id', userId)
        .order('created_at', { ascending: false });

      if (data) {
        setClips(data);
      }
    } catch {
      // Fetch failed
    }
  };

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

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 py-6 px-4">
          <div className="max-w-md mx-auto text-center">
            <div className="text-6xl mb-4">🎬</div>
            <h1 className="text-2xl font-bold mb-2">Creator Dashboard</h1>
            <p className="text-gray-400 mb-6">
              Sign in to create and manage your learning clips.
            </p>
            <Link
              href="/auth?mode=signup"
              className="inline-block px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              Sign in to create
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 py-6 px-4">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold">Creator Dashboard</h1>
              <p className="text-gray-400">Manage your learning clips</p>
            </div>
            <Link
              href="/creator/new"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              New clip
            </Link>
          </div>

          {/* Clips list */}
          {clips.length > 0 ? (
            <div className="space-y-4">
              {clips.map((clip) => (
                <div
                  key={clip.id}
                  className="p-4 bg-gray-800 rounded-lg flex items-center justify-between"
                >
                  <div>
                    <h3 className="font-semibold">{clip.title}</h3>
                    <p className="text-sm text-gray-400">
                      Created {new Date(clip.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span
                      className={`px-2 py-1 text-xs rounded ${
                        clip.status === 'published'
                          ? 'bg-green-600 text-white'
                          : 'bg-gray-600 text-gray-300'
                      }`}
                    >
                      {clip.status}
                    </span>
                    <Link
                      href={`/creator/${clip.id}/edit`}
                      className="px-3 py-1 bg-gray-700 hover:bg-gray-600 text-white rounded transition-colors text-sm"
                    >
                      Edit
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-gray-800 rounded-xl">
              <div className="text-6xl mb-4">🎬</div>
              <h2 className="text-xl font-semibold mb-2">No clips yet</h2>
              <p className="text-gray-400 mb-6">
                Create your first learning clip to share with others.
              </p>
              <Link
                href="/creator/new"
                className="inline-block px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
              >
                Create your first clip
              </Link>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
