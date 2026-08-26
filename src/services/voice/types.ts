import { VoiceProviderId, VoiceInfo, AppLanguage } from '../../types';

export interface GenerateSpeechOptions {
  text: string;
  language: AppLanguage;
  voiceId?: string;
  voiceCharacter?: string;
  speed?: number;
  stability?: number;
  similarityBoost?: number;
  style?: number;
  apiKey?: string;
}

export interface SpeechGenerationResult {
  success: boolean;
  audioUrl?: string;
  audioBlob?: Blob;
  audioBase64?: string;
  duration?: number;
  format?: string;
  isFallback?: boolean;
  error?: string;
}

export interface IVoiceProvider {
  id: VoiceProviderId;
  name: string;
  
  testConnection(apiKey?: string): Promise<{
    success: boolean;
    message: string;
    latencyMs?: number;
  }>;
  
  getVoices(apiKey?: string): Promise<VoiceInfo[]>;
  
  generateSpeech(options: GenerateSpeechOptions): Promise<SpeechGenerationResult>;
}
