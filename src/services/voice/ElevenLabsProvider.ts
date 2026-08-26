import { IVoiceProvider, GenerateSpeechOptions, SpeechGenerationResult } from './types';
import { VoiceInfo } from '../../types';

export class ElevenLabsProvider implements IVoiceProvider {
  public id = 'elevenlabs' as const;
  public name = 'ElevenLabs';

  public async testConnection(apiKey?: string): Promise<{
    success: boolean;
    message: string;
    latencyMs?: number;
  }> {
    const startTime = Date.now();
    try {
      const response = await fetch('/api/elevenlabs/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey }),
      });

      const data = await response.json();
      const latencyMs = Date.now() - startTime;

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'ElevenLabs connection failed');
      }

      return {
        success: true,
        message: `Connected to ElevenLabs (${data.userEmail || 'Active Subscription'})`,
        latencyMs,
      };
    } catch (err: any) {
      const msg = err.message || 'Failed to connect to ElevenLabs';
      return {
        success: false,
        message: msg.includes('401') || msg.toLowerCase().includes('api key')
          ? 'The ElevenLabs API key is invalid. Please check your API key in Settings.'
          : msg,
        latencyMs: Date.now() - startTime,
      };
    }
  }

  public async getVoices(apiKey?: string): Promise<VoiceInfo[]> {
    try {
      const response = await fetch('/api/elevenlabs/voices' + (apiKey ? `?apiKey=${encodeURIComponent(apiKey)}` : ''));
      if (response.ok) {
        const data = await response.json();
        if (data.voices && Array.isArray(data.voices) && data.voices.length > 0) {
          return data.voices.map((v: any) => ({
            voiceId: v.voice_id || v.voiceId,
            name: v.name,
            category: v.category || 'premade',
            previewUrl: v.preview_url || v.previewUrl,
            labels: v.labels || {},
            language: v.labels?.language || 'multilingual',
          }));
        }
      }
    } catch (e) {
      console.warn('Could not fetch voices from ElevenLabs backend, using fallback library', e);
    }

    // Curated high quality multilingual voices with Burmese/English support
    return [
      {
        voiceId: '21m00Tcm4TlvDq8ikWAM',
        name: 'Rachel (Calm & Clear Storyteller)',
        category: 'premade',
        language: 'Multilingual v2',
        labels: { accent: 'American', gender: 'Female', age: 'Young' },
      },
      {
        voiceId: 'AZnzlk1XvdvUeBnXmlld',
        name: 'Domi (Strong & Dramatic Narration)',
        category: 'premade',
        language: 'Multilingual v2',
        labels: { accent: 'American', gender: 'Female', age: 'Young' },
      },
      {
        voiceId: 'EXAVITQu4vr4xnSDxMaL',
        name: 'Bella (Emotional & Expressive)',
        category: 'premade',
        language: 'Multilingual v2',
        labels: { accent: 'American', gender: 'Female', age: 'Young' },
      },
      {
        voiceId: 'ErXwobaYiN019PkySvjV',
        name: 'Antoni (Cinematic & Deep Male)',
        category: 'premade',
        language: 'Multilingual v2',
        labels: { accent: 'American', gender: 'Male', age: 'Young' },
      },
      {
        voiceId: 'VR6AewLTigWG4xSOukaG',
        name: 'Arnold (Deep Suspense & Thriller)',
        category: 'premade',
        language: 'Multilingual v2',
        labels: { accent: 'American', gender: 'Male', age: 'Middle Aged' },
      },
      {
        voiceId: 'pNInz6obpgDQGcFmaJgB',
        name: 'Adam (YouTube Movie Recap Classic)',
        category: 'premade',
        language: 'Multilingual v2',
        labels: { accent: 'American', gender: 'Male', age: 'Middle Aged' },
      },
    ];
  }

  public async generateSpeech(options: GenerateSpeechOptions): Promise<SpeechGenerationResult> {
    try {
      const response = await fetch('/api/elevenlabs/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: options.text,
          voiceId: options.voiceId || '21m00Tcm4TlvDq8ikWAM',
          apiKey: options.apiKey,
          speed: options.speed || 1.0,
          stability: options.stability ?? 0.5,
          similarityBoost: options.similarityBoost ?? 0.75,
          style: options.style ?? 0.0,
          language: options.language,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Voice generation failed. Please check your API key or try another voice.');
      }

      if (data.audioBase64) {
        return {
          success: true,
          audioBase64: data.audioBase64,
          audioUrl: `data:audio/mp3;base64,${data.audioBase64}`,
          format: 'mp3',
        };
      }

      return {
        success: false,
        error: 'Voice generation failed. Please check your API key or try another voice.',
        isFallback: true,
      };
    } catch (err: any) {
      console.warn('ElevenLabs TTS error:', err);
      return {
        success: false,
        error: err.message || 'Voice generation failed. Please check your API key or try another voice.',
        isFallback: true,
      };
    }
  }
}
