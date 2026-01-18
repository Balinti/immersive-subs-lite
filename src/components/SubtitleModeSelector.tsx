'use client';

import { SubtitleMode } from '@/types';

interface SubtitleModeSelectorProps {
  mode: SubtitleMode;
  onModeChange: (mode: SubtitleMode) => void;
}

const modes: { value: SubtitleMode; label: string; description: string }[] = [
  { value: 'target-only', label: 'Target Only', description: 'Only show target language' },
  { value: 'target-blurred', label: 'Tap to Reveal', description: 'Native blurred until tap' },
  { value: 'target-native', label: 'Both Languages', description: 'Show both languages' },
];

export function SubtitleModeSelector({ mode, onModeChange }: SubtitleModeSelectorProps) {
  return (
    <div className="flex flex-wrap gap-2 justify-center">
      {modes.map((m) => (
        <button
          key={m.value}
          onClick={() => onModeChange(m.value)}
          className={`px-3 py-2 rounded-lg text-sm transition-colors ${
            mode === m.value
              ? 'bg-blue-600 text-white'
              : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
          }`}
          title={m.description}
        >
          {m.label}
        </button>
      ))}
    </div>
  );
}
