import { IVoiceProvider, GenerateSpeechOptions, SpeechGenerationResult } from './types';
import { ElevenLabsProvider } from './ElevenLabsProvider';
import { BrowserTTSProvider } from './BrowserTTSProvider';
import { VoiceProviderId, ElevenLabsVoiceSettings, VoiceInfo } from '../../types';
import { ApiKeyManager } from '../api/apiKeyManager';

export class VoiceService {
  private static instance: VoiceService | null = null;
  private providers: Record<VoiceProviderId, IVoiceProvider>;
  private lastSuccessfulVoice: { provider: VoiceProviderId; timestamp: string; voice: string } | null = null;

  private constructor() {
    this.providers = {
      elevenlabs: new ElevenLabsProvider(),
      browser: new BrowserTTSProvider(),
    };
  }

  public static getInstance(): VoiceService {
    if (!this.instance) {
      this.instance = new VoiceService();
    }
    return this.instance;
  }

  public getProvider(id: VoiceProviderId): IVoiceProvider {
    return this.providers[id] || this.providers.browser;
  }

  public getLastSuccess() {
    return this.lastSuccessfulVoice;
  }

  public async testConnection(providerId: VoiceProviderId, apiKey?: string) {
    const key = apiKey || ApiKeyManager.getKey(providerId);
    return this.getProvider(providerId).testConnection(key);
  }

  public async getVoices(providerId: VoiceProviderId, apiKey?: string): Promise<VoiceInfo[]> {
    const key = apiKey || ApiKeyManager.getKey(providerId);
    return this.getProvider(providerId).getVoices(key);
  }

  public async generateSpeech(
    settings: ElevenLabsVoiceSettings,
    options: Omit<GenerateSpeechOptions, 'apiKey'>
  ): Promise<SpeechGenerationResult> {
    const providerId = settings.selectedProvider;
    const provider = this.getProvider(providerId);
    const apiKey = ApiKeyManager.getKey(providerId);

    const result = await provider.generateSpeech({
      ...options,
      voiceId: settings.voiceId,
      speed: settings.speed,
      stability: settings.stability,
      similarityBoost: settings.similarityBoost,
      style: settings.style,
      apiKey,
    });

    if (result.success) {
      this.lastSuccessfulVoice = {
        provider: providerId,
        voice: settings.voiceId || 'Default Voice',
        timestamp: new Date().toLocaleTimeString(),
      };
    }

    return result;
  }
}
