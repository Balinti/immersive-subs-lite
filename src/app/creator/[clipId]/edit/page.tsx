'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Header } from '@/components/Header';
import { createClient } from '@/lib/supabase-client';
import type { User } from '@supabase/supabase-js';
import { Clip, CaptionSegment } from '@/types';

interface EditClipPageProps {
  params: Promise<{ clipId: string }>;
}

export default function EditClipPage({ params }: EditClipPageProps) {
  const { clipId } = use(params);
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [clip, setClip] = useState<Clip | null>(null);
  const [segments, setSegments] = useState<CaptionSegment[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) {
      setLoading(false);
      return;
    }

    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user);
      if (user) {
        fetchClip(clipId);
      } else {
        setLoading(false);
      }
    });
  }, [clipId]);

  const fetchClip = async (id: string) => {
    try {
      const supabase = createClient();
      if (!supabase) return;

      // Fetch clip
      const { data: clipData, error: clipError } = await supabase
        .from('clips')
        .select('*')
        .eq('id', id)
        .single();

      if (clipError) throw clipError;
      setClip(clipData);

      // Fetch segments
      const { data: segmentData } = await supabase
        .from('caption_segments')
        .select('*')
        .eq('clip_id', id)
        .order('idx');

      if (segmentData) {
        setSegments(segmentData);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load clip');
    } finally {
      setLoading(false);
    }
  };

  const addSegment = () => {
    const lastSegment = segments[segments.length - 1];
    const newSegment: CaptionSegment = {
      id: `temp-${Date.now()}`,
      clip_id: clipId,
      idx: segments.length,
      start_ms: lastSegment ? lastSegment.end_ms : 0,
      end_ms: lastSegment ? lastSegment.end_ms + 3000 : 3000,
      text_target: '',
      text_native: '',
    };
    setSegments([...segments, newSegment]);
  };

  const updateSegment = (index: number, field: keyof CaptionSegment, value: string | number) => {
    setSegments(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const removeSegment = (index: number) => {
    setSegments(prev => prev.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    if (!clip) return;
    setSaving(true);
    setError(null);

    try {
      const supabase = createClient();
      if (!supabase) throw new Error('Database not configured');

      // Delete existing segments
      await supabase
        .from('caption_segments')
        .delete()
        .eq('clip_id', clipId);

      // Insert new segments
      if (segments.length > 0) {
        const segmentsToInsert = segments.map((seg, idx) => ({
          clip_id: clipId,
          idx,
          start_ms: seg.start_ms,
          end_ms: seg.end_ms,
          text_target: seg.text_target,
          text_native: seg.text_native,
        }));

        const { error: insertError } = await supabase
          .from('caption_segments')
          .insert(segmentsToInsert);

        if (insertError) throw insertError;
      }

      // Refresh segments
      await fetchClip(clipId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    if (!clip) return;
    setPublishing(true);
    setError(null);

    try {
      const supabase = createClient();
      if (!supabase) throw new Error('Database not configured');

      // Save segments first
      await handleSave();

      // Update clip status
      const { error: updateError } = await supabase
        .from('clips')
        .update({
          status: 'published',
          published_at: new Date().toISOString(),
        })
        .eq('id', clipId);

      if (updateError) throw updateError;

      router.push('/creator');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to publish');
    } finally {
      setPublishing(false);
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

  if (!user || !clip) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 py-6 px-4">
          <div className="max-w-md mx-auto text-center">
            <h1 className="text-2xl font-bold mb-4">Clip not found</h1>
            <Link
              href="/creator"
              className="text-blue-400 hover:text-blue-300"
            >
              Back to dashboard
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
          <div className="mb-6">
            <Link href="/creator" className="text-gray-400 hover:text-white text-sm">
              ← Back to dashboard
            </Link>
          </div>

          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold">{clip.title}</h1>
              <p className="text-gray-400">
                {clip.language_target} → {clip.language_native}
              </p>
            </div>
            <div className="flex gap-4">
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-4 py-2 bg-gray-700 hover:bg-gray-600 disabled:bg-gray-800 text-white rounded-lg transition-colors"
              >
                {saving ? 'Saving...' : 'Save'}
              </button>
              <button
                onClick={handlePublish}
                disabled={publishing || segments.length === 0}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-700 text-white rounded-lg transition-colors"
              >
                {publishing ? 'Publishing...' : 'Publish'}
              </button>
            </div>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-900/50 border border-red-700 rounded-lg text-red-300">
              {error}
            </div>
          )}

          {/* Video preview */}
          {(clip.video_url || clip.storage_path) && (
            <div className="mb-8 bg-gray-800 rounded-lg p-4">
              <h2 className="text-lg font-semibold mb-4">Video Preview</h2>
              <video
                src={clip.video_url || `/api/storage/${clip.storage_path}`}
                controls
                className="w-full max-h-64 rounded"
              />
            </div>
          )}

          {/* Subtitle editor */}
          <div className="bg-gray-800 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Subtitle Segments</h2>
              <button
                onClick={addSegment}
                className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors text-sm"
              >
                + Add segment
              </button>
            </div>

            {segments.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <p>No segments yet. Add your first subtitle segment.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {segments.map((segment, index) => (
                  <div
                    key={segment.id}
                    className="p-4 bg-gray-700 rounded-lg"
                  >
                    <div className="flex items-center gap-4 mb-3">
                      <span className="text-gray-400 text-sm">#{index + 1}</span>
                      <div className="flex-1 grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs text-gray-400 mb-1">Start (ms)</label>
                          <input
                            type="number"
                            value={segment.start_ms}
                            onChange={(e) => updateSegment(index, 'start_ms', parseInt(e.target.value))}
                            className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded text-white text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-gray-400 mb-1">End (ms)</label>
                          <input
                            type="number"
                            value={segment.end_ms}
                            onChange={(e) => updateSegment(index, 'end_ms', parseInt(e.target.value))}
                            className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded text-white text-sm"
                          />
                        </div>
                      </div>
                      <button
                        onClick={() => removeSegment(index)}
                        className="p-2 text-gray-400 hover:text-red-400 transition-colors"
                        title="Remove segment"
                      >
                        ×
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs text-gray-400 mb-1">Target ({clip.language_target})</label>
                        <input
                          type="text"
                          value={segment.text_target}
                          onChange={(e) => updateSegment(index, 'text_target', e.target.value)}
                          className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded text-white"
                          placeholder="Target language text"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-400 mb-1">Native ({clip.language_native})</label>
                        <input
                          type="text"
                          value={segment.text_native}
                          onChange={(e) => updateSegment(index, 'text_native', e.target.value)}
                          className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded text-white"
                          placeholder="Translation"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Shareable URL */}
          {clip.status === 'published' && (
            <div className="mt-6 p-4 bg-green-900/30 border border-green-700 rounded-lg">
              <h3 className="font-semibold mb-2">Public URL</h3>
              <p className="text-sm text-gray-300 break-all">
                {typeof window !== 'undefined' ? window.location.origin : ''}/c/{clip.creator_id}/{clip.slug}
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
