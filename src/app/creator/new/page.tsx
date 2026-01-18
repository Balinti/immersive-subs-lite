'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Header } from '@/components/Header';
import { createClient } from '@/lib/supabase-client';
import type { User } from '@supabase/supabase-js';

export default function NewClipPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [languageTarget, setLanguageTarget] = useState('Spanish');
  const [languageNative, setLanguageNative] = useState('English');
  const [videoSourceType, setVideoSourceType] = useState<'upload' | 'external'>('external');
  const [videoUrl, setVideoUrl] = useState('');
  const [videoFile, setVideoFile] = useState<File | null>(null);

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) {
      setLoading(false);
      return;
    }

    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user);
      setLoading(false);
    });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setCreating(true);
    setError(null);

    try {
      const supabase = createClient();
      if (!supabase) {
        setError('Database not configured');
        return;
      }

      let storagePath: string | undefined;

      // Upload video if file provided
      if (videoSourceType === 'upload' && videoFile) {
        const fileName = `${user.id}/${Date.now()}-${videoFile.name}`;
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('clips')
          .upload(fileName, videoFile);

        if (uploadError) throw uploadError;
        storagePath = uploadData.path;
      }

      // Generate slug from title
      const slug = title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

      // Create clip record
      const { data: clip, error: clipError } = await supabase
        .from('clips')
        .insert({
          creator_id: user.id,
          slug,
          title,
          language_target: languageTarget,
          language_native: languageNative,
          video_source_type: videoSourceType,
          video_url: videoSourceType === 'external' ? videoUrl : null,
          storage_path: storagePath,
          status: 'draft',
        })
        .select()
        .single();

      if (clipError) throw clipError;

      router.push(`/creator/${clip.id}/edit`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create clip');
    } finally {
      setCreating(false);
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
            <h1 className="text-2xl font-bold mb-4">Sign in required</h1>
            <p className="text-gray-400 mb-6">
              Please sign in to create clips.
            </p>
            <Link
              href="/auth"
              className="inline-block px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
            >
              Sign in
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
        <div className="max-w-2xl mx-auto">
          <div className="mb-6">
            <Link href="/creator" className="text-gray-400 hover:text-white text-sm">
              ← Back to dashboard
            </Link>
          </div>

          <h1 className="text-2xl font-bold mb-8">Create New Clip</h1>

          {error && (
            <div className="mb-6 p-4 bg-red-900/50 border border-red-700 rounded-lg text-red-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Title */}
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-300 mb-1">
                Title
              </label>
              <input
                type="text"
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., Basic Greetings"
                required
              />
            </div>

            {/* Languages */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="languageTarget" className="block text-sm font-medium text-gray-300 mb-1">
                  Target Language
                </label>
                <select
                  id="languageTarget"
                  value={languageTarget}
                  onChange={(e) => setLanguageTarget(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Spanish">Spanish</option>
                  <option value="French">French</option>
                  <option value="German">German</option>
                  <option value="Italian">Italian</option>
                  <option value="Portuguese">Portuguese</option>
                  <option value="Japanese">Japanese</option>
                  <option value="Korean">Korean</option>
                  <option value="Chinese">Chinese</option>
                </select>
              </div>
              <div>
                <label htmlFor="languageNative" className="block text-sm font-medium text-gray-300 mb-1">
                  Native Language
                </label>
                <select
                  id="languageNative"
                  value={languageNative}
                  onChange={(e) => setLanguageNative(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="English">English</option>
                  <option value="Spanish">Spanish</option>
                  <option value="French">French</option>
                  <option value="German">German</option>
                </select>
              </div>
            </div>

            {/* Video source */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Video Source
              </label>
              <div className="flex gap-4 mb-4">
                <button
                  type="button"
                  onClick={() => setVideoSourceType('external')}
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    videoSourceType === 'external'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-800 text-gray-300'
                  }`}
                >
                  External URL
                </button>
                <button
                  type="button"
                  onClick={() => setVideoSourceType('upload')}
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    videoSourceType === 'upload'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-800 text-gray-300'
                  }`}
                >
                  Upload MP4
                </button>
              </div>

              {videoSourceType === 'external' ? (
                <input
                  type="url"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="https://example.com/video.mp4"
                />
              ) : (
                <input
                  type="file"
                  accept="video/mp4"
                  onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:bg-gray-700 file:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              )}
              <p className="text-sm text-gray-500 mt-2">
                {videoSourceType === 'external'
                  ? 'Enter a direct link to an MP4 video file.'
                  : 'Upload a small MP4 file (recommended: under 50MB).'}
              </p>
            </div>

            {/* Submit */}
            <div className="pt-4">
              <button
                type="submit"
                disabled={creating || !title}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white rounded-lg font-medium transition-colors"
              >
                {creating ? 'Creating...' : 'Create Clip'}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
