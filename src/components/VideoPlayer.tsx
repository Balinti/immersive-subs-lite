'use client';

import { useRef, useEffect, useState, useCallback } from 'react';
import { CaptionSegment, SubtitleMode } from '@/types';

interface VideoPlayerProps {
  videoUrl: string;
  segments: CaptionSegment[];
  subtitleMode: SubtitleMode;
  onSegmentClick: (segment: CaptionSegment) => void;
  onTimeUpdate?: (timeMs: number) => void;
  savedSegmentIds: Set<number>;
}

export function VideoPlayer({
  videoUrl,
  segments,
  subtitleMode,
  onSegmentClick,
  onTimeUpdate,
  savedSegmentIds,
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [revealedSegments, setRevealedSegments] = useState<Set<number>>(new Set());

  const currentSegment = segments.find(
    seg => currentTime >= seg.start_ms && currentTime < seg.end_ms
  );

  const handleTimeUpdate = useCallback(() => {
    if (videoRef.current) {
      const timeMs = videoRef.current.currentTime * 1000;
      setCurrentTime(timeMs);
      onTimeUpdate?.(timeMs);
    }
  }, [onTimeUpdate]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('loadedmetadata', () => {
      setDuration(video.duration * 1000);
    });
    video.addEventListener('play', () => setIsPlaying(true));
    video.addEventListener('pause', () => setIsPlaying(false));

    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
    };
  }, [handleTimeUpdate]);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
    }
  };

  const seekTo = (timeMs: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = timeMs / 1000;
    }
  };

  const handleSegmentTap = (segment: CaptionSegment) => {
    if (subtitleMode === 'target-blurred' && !revealedSegments.has(segment.idx)) {
      setRevealedSegments(prev => new Set([...prev, segment.idx]));
    }
    onSegmentClick(segment);
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="relative w-full max-w-3xl mx-auto">
      {/* Video */}
      <div className="relative aspect-video bg-black rounded-lg overflow-hidden">
        <video
          ref={videoRef}
          src={videoUrl}
          className="w-full h-full object-contain"
          playsInline
        />

        {/* Subtitle Overlay */}
        {currentSegment && (
          <div
            className="absolute bottom-16 left-4 right-4 text-center"
            onClick={() => handleSegmentTap(currentSegment)}
          >
            <div
              className={`inline-block px-4 py-2 rounded-lg cursor-pointer transition-all ${
                savedSegmentIds.has(currentSegment.idx)
                  ? 'bg-green-600/90'
                  : 'bg-black/80 hover:bg-black/90'
              }`}
            >
              <p className="text-white text-lg md:text-xl font-medium">
                {currentSegment.text_target}
              </p>
              {subtitleMode === 'target-native' && (
                <p className="text-gray-300 text-sm md:text-base mt-1">
                  {currentSegment.text_native}
                </p>
              )}
              {subtitleMode === 'target-blurred' && (
                <p
                  className={`text-gray-300 text-sm md:text-base mt-1 transition-all ${
                    revealedSegments.has(currentSegment.idx)
                      ? ''
                      : 'blur-sm select-none'
                  }`}
                >
                  {currentSegment.text_native}
                </p>
              )}
            </div>
            <p className="text-xs text-white/60 mt-1">
              {savedSegmentIds.has(currentSegment.idx) ? '✓ Saved' : 'Tap to save'}
            </p>
          </div>
        )}

        {/* Play/Pause overlay */}
        <button
          onClick={togglePlay}
          className="absolute inset-0 flex items-center justify-center bg-transparent hover:bg-black/10 transition-colors"
        >
          {!isPlaying && (
            <div className="w-16 h-16 bg-white/90 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-gray-900 ml-1" fill="currentColor" viewBox="0 0 20 20">
                <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
              </svg>
            </div>
          )}
        </button>
      </div>

      {/* Controls */}
      <div className="mt-3 px-2">
        {/* Progress bar */}
        <div
          className="h-2 bg-gray-700 rounded-full cursor-pointer overflow-hidden"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const percent = (e.clientX - rect.left) / rect.width;
            seekTo(percent * duration);
          }}
        >
          <div
            className="h-full bg-blue-500 transition-all duration-100"
            style={{ width: `${progress}%` }}
          />
          {/* Segment markers */}
          <div className="relative h-0">
            {segments.map(seg => (
              <div
                key={seg.idx}
                className={`absolute top-[-8px] w-1 h-2 ${
                  savedSegmentIds.has(seg.idx) ? 'bg-green-400' : 'bg-white/30'
                }`}
                style={{ left: `${(seg.start_ms / duration) * 100}%` }}
              />
            ))}
          </div>
        </div>

        {/* Time display */}
        <div className="flex justify-between text-sm text-gray-400 mt-1">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      {/* Segment list for quick navigation */}
      <div className="mt-4 max-h-48 overflow-y-auto">
        {segments.map(seg => (
          <button
            key={seg.idx}
            onClick={() => seekTo(seg.start_ms)}
            className={`w-full text-left px-3 py-2 rounded-lg mb-1 transition-colors ${
              currentSegment?.idx === seg.idx
                ? 'bg-blue-600 text-white'
                : savedSegmentIds.has(seg.idx)
                ? 'bg-green-600/20 text-green-300 hover:bg-green-600/30'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            <div className="flex items-start gap-2">
              <span className="text-xs text-gray-500 min-w-[50px]">
                {formatTime(seg.start_ms)}
              </span>
              <div className="flex-1">
                <p className="text-sm">{seg.text_target}</p>
                {subtitleMode !== 'target-only' && (
                  <p className="text-xs text-gray-500">{seg.text_native}</p>
                )}
              </div>
              {savedSegmentIds.has(seg.idx) && (
                <span className="text-green-400 text-xs">✓</span>
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function formatTime(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

export function DemoVideoPlayer({
  segments,
  subtitleMode,
  onSegmentClick,
  onTimeUpdate,
  savedSegmentIds,
}: Omit<VideoPlayerProps, 'videoUrl'>) {
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [revealedSegments, setRevealedSegments] = useState<Set<number>>(new Set());
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const duration = segments.length > 0 ? segments[segments.length - 1].end_ms : 30000;

  const currentSegment = segments.find(
    seg => currentTime >= seg.start_ms && currentTime < seg.end_ms
  );

  useEffect(() => {
    if (isPlaying) {
      intervalRef.current = setInterval(() => {
        setCurrentTime(prev => {
          const next = prev + 100;
          if (next >= duration) {
            setIsPlaying(false);
            return 0;
          }
          onTimeUpdate?.(next);
          return next;
        });
      }, 100);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isPlaying, duration, onTimeUpdate]);

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const seekTo = (timeMs: number) => {
    setCurrentTime(timeMs);
  };

  const handleSegmentTap = (segment: CaptionSegment) => {
    if (subtitleMode === 'target-blurred' && !revealedSegments.has(segment.idx)) {
      setRevealedSegments(prev => new Set([...prev, segment.idx]));
    }
    onSegmentClick(segment);
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="relative w-full max-w-3xl mx-auto">
      {/* Demo Video Placeholder */}
      <div className="relative aspect-video bg-gradient-to-br from-blue-900 to-purple-900 rounded-lg overflow-hidden">
        {/* Animated background */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="text-6xl mb-4">🇪🇸</div>
            <p className="text-white/60 text-sm">Demo: Spanish Greetings</p>
          </div>
        </div>

        {/* Subtitle Overlay */}
        {currentSegment && (
          <div
            className="absolute bottom-16 left-4 right-4 text-center"
            onClick={() => handleSegmentTap(currentSegment)}
          >
            <div
              className={`inline-block px-4 py-2 rounded-lg cursor-pointer transition-all ${
                savedSegmentIds.has(currentSegment.idx)
                  ? 'bg-green-600/90'
                  : 'bg-black/80 hover:bg-black/90'
              }`}
            >
              <p className="text-white text-lg md:text-xl font-medium">
                {currentSegment.text_target}
              </p>
              {subtitleMode === 'target-native' && (
                <p className="text-gray-300 text-sm md:text-base mt-1">
                  {currentSegment.text_native}
                </p>
              )}
              {subtitleMode === 'target-blurred' && (
                <p
                  className={`text-gray-300 text-sm md:text-base mt-1 transition-all ${
                    revealedSegments.has(currentSegment.idx)
                      ? ''
                      : 'blur-sm select-none'
                  }`}
                >
                  {currentSegment.text_native}
                </p>
              )}
            </div>
            <p className="text-xs text-white/60 mt-1">
              {savedSegmentIds.has(currentSegment.idx) ? '✓ Saved' : 'Tap to save'}
            </p>
          </div>
        )}

        {/* Play/Pause overlay */}
        <button
          onClick={togglePlay}
          className="absolute inset-0 flex items-center justify-center bg-transparent hover:bg-black/10 transition-colors"
        >
          {!isPlaying && (
            <div className="w-16 h-16 bg-white/90 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-gray-900 ml-1" fill="currentColor" viewBox="0 0 20 20">
                <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
              </svg>
            </div>
          )}
        </button>
      </div>

      {/* Controls */}
      <div className="mt-3 px-2">
        {/* Progress bar */}
        <div
          className="h-2 bg-gray-700 rounded-full cursor-pointer overflow-hidden"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const percent = (e.clientX - rect.left) / rect.width;
            seekTo(percent * duration);
          }}
        >
          <div
            className="h-full bg-blue-500 transition-all duration-100"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Segment markers */}
        <div className="relative h-0">
          {segments.map(seg => (
            <div
              key={seg.idx}
              className={`absolute top-[-10px] w-1 h-2 rounded ${
                savedSegmentIds.has(seg.idx) ? 'bg-green-400' : 'bg-white/30'
              }`}
              style={{ left: `${(seg.start_ms / duration) * 100}%` }}
            />
          ))}
        </div>

        {/* Time display */}
        <div className="flex justify-between text-sm text-gray-400 mt-1">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      {/* Segment list for quick navigation */}
      <div className="mt-4 max-h-48 overflow-y-auto">
        {segments.map(seg => (
          <button
            key={seg.idx}
            onClick={() => seekTo(seg.start_ms)}
            className={`w-full text-left px-3 py-2 rounded-lg mb-1 transition-colors ${
              currentSegment?.idx === seg.idx
                ? 'bg-blue-600 text-white'
                : savedSegmentIds.has(seg.idx)
                ? 'bg-green-600/20 text-green-300 hover:bg-green-600/30'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            <div className="flex items-start gap-2">
              <span className="text-xs text-gray-500 min-w-[50px]">
                {formatTime(seg.start_ms)}
              </span>
              <div className="flex-1">
                <p className="text-sm">{seg.text_target}</p>
                {subtitleMode !== 'target-only' && (
                  <p className="text-xs text-gray-500">{seg.text_native}</p>
                )}
              </div>
              {savedSegmentIds.has(seg.idx) && (
                <span className="text-green-400 text-xs">✓</span>
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
