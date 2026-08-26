export type AppLanguage = 'my' | 'en';

export type RecapStyle = 
  | 'Short'
  | 'Normal'
  | 'Detailed'
  | 'Cinematic'
  | 'YouTube Movie Recap'
  | 'Suspense'
  | 'Emotional'
  | 'Fast-paced';

export type NarrationLength = '3m' | '5m' | '10m' | 'custom';

export type VoiceCharacter = 
  | 'my-male-cinematic' // ဦးမင်းသူ (Cinematic Deep)
  | 'my-female-calm'    // ဒေါ်ခင်ခင် (Calm Storyteller)
  | 'my-male-energetic' // ကိုကျော် (Energetic Action)
  | 'my-female-emotional' // မသီတာ (Emotional Drama)
  | 'en-male-cinematic' // Arthur (Cinematic Narrator)
  | 'en-female-doc'     // Victoria (Documentary Voice)
  | 'en-male-suspense';  // Marcus (Deep Suspense)

export type OriginalAudioMode = 'mute' | 'lower' | 'keep';

export type BlurMode = 'blur' | 'mask' | 'pixelate' | 'keep';

export interface TextRegion {
  id: string;
  label: string;
  type: 'subtitle' | 'watermark' | 'caption' | 'logo' | 'custom';
  box: [number, number, number, number]; // [ymin, xmin, ymax, xmax] in 0..100 percentage
  mode: BlurMode;
  blurStrength: number; // 1 to 20
  color?: string; // for solid mask
}

export interface SubtitleSegment {
  id: string;
  sceneId: string;
  startTime: number; // in seconds
  endTime: number;
  textMy: string;
  textEn: string;
}

export interface SceneClip {
  id: string;
  sceneNumber: number;
  titleMy: string;
  titleEn: string;
  type: 'intro' | 'character' | 'conflict' | 'turning_point' | 'climax' | 'ending' | 'custom';
  startTime: number; // start in original source video (seconds)
  endTime: number;   // end in original source video (seconds)
  duration: number;
  thumbnailUrl?: string;
  
  // Transformative Script narration for this scene
  narrationMy: string;
  narrationEn: string;
  
  // Visual transforms
  cropAspect: '16:9' | '9:16' | '1:1' | '2.35:1';
  zoomLevel: number; // 1.0 to 2.0
  panX: number; // -50 to 50
  panY: number; // -50 to 50
  colorGrade: 'none' | 'cinematic' | 'teal_orange' | 'dark_suspense' | 'vintage' | 'noir' | 'vivid';
  transition: 'none' | 'fade_black' | 'dissolve' | 'whip_pan' | 'zoom_in' | 'flash';
  
  // Text & blur regions
  textRegions: TextRegion[];
  
  // Audio narration audio URL or base64 if generated
  audioUrl?: string;
  audioDuration?: number;
}

export interface SubtitleSettings {
  enabled: boolean;
  fontSize: number; // px
  fontColor: string;
  bgColor: string; // rgba or hex
  bgStyle: 'pill' | 'box' | 'outline' | 'shadow' | 'cinematic_bar';
  position: 'bottom' | 'lower_third' | 'top' | 'above_mask';
  positionYPercent: number; // 0 to 100
  letterSpacing: string;
  isBold: boolean;
}

export interface VoiceSettings {
  character: VoiceCharacter;
  speed: number; // 0.75 to 1.5
  pitch: number; // 0.8 to 1.3
  volume: number; // 0 to 100
  pauseDuration: number; // seconds between sentences
  duckingAmount: number; // 0 to 100 (BGM volume reduction)
}

export interface MusicTrack {
  id: string;
  titleMy: string;
  titleEn: string;
  genre: 'cinematic' | 'suspense' | 'emotional' | 'synthwave' | 'action';
  audioUrl: string;
  volume: number; // 0 to 100
}

export interface MovieProject {
  id: string;
  title: string;
  sourceVideoUrl: string;
  sourceVideoName: string;
  sourceDuration: number;
  width: number;
  height: number;
  
  language: AppLanguage;
  recapStyle: RecapStyle;
  narrationLength: NarrationLength;
  customDurationSeconds?: number;
  
  scenes: SceneClip[];
  subtitleSettings: SubtitleSettings;
  voiceSettings: VoiceSettings;
  originalAudioMode: OriginalAudioMode;
  originalAudioVolume: number; // 0 to 100
  
  selectedBgm: MusicTrack | null;
  bgmVolume: number; // 0 to 100
  
  aspectRatio: '16:9' | '9:16' | '1:1';
  exportResolution: '720p' | '1080p' | '4k';
}

export interface AnalysisProgress {
  step: 'idle' | 'uploading' | 'scene_detection' | 'text_detection' | 'subtitle_detection' | 'story_analysis' | 'generating_script' | 'completed' | 'error';
  percentage: number;
  messageMy: string;
  messageEn: string;
}

// ==========================================
// AI & Voice Provider & Settings Types
// ==========================================

export type AIProviderId = 'gemini' | 'openai' | 'openrouter';
export type VoiceProviderId = 'elevenlabs' | 'browser';

export interface AIModelInfo {
  id: string;
  name: string;
  provider: string;
  contextLength?: number;
  inputPrice?: string;
  outputPrice?: string;
  supportsVision?: boolean;
  isFree?: boolean;
  description?: string;
}

export interface VoiceInfo {
  voiceId: string;
  name: string;
  category?: string;
  previewUrl?: string;
  labels?: Record<string, string>;
  language?: string;
}

export interface ProviderStatus {
  connected: boolean;
  testing: boolean;
  message?: string;
  error?: string;
  lastTested?: string;
  maskedKey?: string;
  hasEnvKey?: boolean;
}

export interface APIKeyConfig {
  geminiKey?: string;
  openaiKey?: string;
  openrouterKey?: string;
  elevenlabsKey?: string;
}

export interface AISettings {
  selectedProvider: AIProviderId;
  geminiModel: string;
  openaiModel: string;
  openrouterModel: string;
  enableFallback: boolean;
  fallbackProvider: AIProviderId;
  temperature: number;
}

export interface ElevenLabsVoiceSettings {
  selectedProvider: VoiceProviderId;
  voiceId: string;
  modelId: string;
  stability: number; // 0..1
  similarityBoost: number; // 0..1
  style: number; // 0..1
  speed: number; // 0.5..2.0
}

export interface AppSettings {
  ai: AISettings;
  voice: ElevenLabsVoiceSettings;
  apiKeys: APIKeyConfig;
  defaultLanguage: AppLanguage;
  videoQuality: '720p' | '1080p' | '4k';
  defaultAspectRatio: '16:9' | '9:16' | '1:1';
}
