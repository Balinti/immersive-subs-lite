import { CaptionSegment, Clip, Creator } from '@/types';

// Demo creator
export const DEMO_CREATOR: Creator = {
  id: 'demo-creator',
  slug: 'demo',
  display_name: 'Demo Creator',
  owner_user_id: 'demo-user',
  created_at: '2024-01-01T00:00:00Z',
};

// Demo clip - Spanish language learning
export const DEMO_CLIP: Clip = {
  id: 'demo-clip-1',
  creator_id: 'demo-creator',
  slug: 'greetings-intro',
  title: 'Basic Spanish Greetings',
  language_target: 'Spanish',
  language_native: 'English',
  video_source_type: 'upload',
  storage_path: '/demo/demo-video.mp4',
  published_at: '2024-01-01T00:00:00Z',
  status: 'published',
  created_at: '2024-01-01T00:00:00Z',
};

// Demo caption segments - Spanish greetings
export const DEMO_SEGMENTS: CaptionSegment[] = [
  {
    id: 'seg-1',
    clip_id: 'demo-clip-1',
    idx: 0,
    start_ms: 0,
    end_ms: 3000,
    text_target: '¡Hola! ¿Cómo estás?',
    text_native: 'Hello! How are you?',
  },
  {
    id: 'seg-2',
    clip_id: 'demo-clip-1',
    idx: 1,
    start_ms: 3000,
    end_ms: 6000,
    text_target: 'Estoy muy bien, gracias.',
    text_native: "I'm very well, thank you.",
  },
  {
    id: 'seg-3',
    clip_id: 'demo-clip-1',
    idx: 2,
    start_ms: 6000,
    end_ms: 9000,
    text_target: '¿Y tú? ¿Qué tal?',
    text_native: 'And you? How are things?',
  },
  {
    id: 'seg-4',
    clip_id: 'demo-clip-1',
    idx: 3,
    start_ms: 9000,
    end_ms: 12000,
    text_target: 'También estoy bien.',
    text_native: "I'm also doing well.",
  },
  {
    id: 'seg-5',
    clip_id: 'demo-clip-1',
    idx: 4,
    start_ms: 12000,
    end_ms: 15000,
    text_target: 'Me llamo María. ¿Cómo te llamas?',
    text_native: "My name is María. What's your name?",
  },
  {
    id: 'seg-6',
    clip_id: 'demo-clip-1',
    idx: 5,
    start_ms: 15000,
    end_ms: 18000,
    text_target: 'Mucho gusto en conocerte.',
    text_native: 'Nice to meet you.',
  },
  {
    id: 'seg-7',
    clip_id: 'demo-clip-1',
    idx: 6,
    start_ms: 18000,
    end_ms: 21000,
    text_target: 'El gusto es mío.',
    text_native: 'The pleasure is mine.',
  },
  {
    id: 'seg-8',
    clip_id: 'demo-clip-1',
    idx: 7,
    start_ms: 21000,
    end_ms: 24000,
    text_target: '¿De dónde eres?',
    text_native: 'Where are you from?',
  },
  {
    id: 'seg-9',
    clip_id: 'demo-clip-1',
    idx: 8,
    start_ms: 24000,
    end_ms: 27000,
    text_target: 'Soy de España.',
    text_native: "I'm from Spain.",
  },
  {
    id: 'seg-10',
    clip_id: 'demo-clip-1',
    idx: 9,
    start_ms: 27000,
    end_ms: 30000,
    text_target: '¡Hasta luego! ¡Adiós!',
    text_native: 'See you later! Goodbye!',
  },
];

export function getDemoClip(): Clip {
  return DEMO_CLIP;
}

export function getDemoSegments(): CaptionSegment[] {
  return DEMO_SEGMENTS;
}

export function getDemoCreator(): Creator {
  return DEMO_CREATOR;
}
