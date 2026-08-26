import { IVoiceProvider, GenerateSpeechOptions, SpeechGenerationResult } from './types';
import { VoiceInfo } from '../../types';

export class BrowserTTSProvider implements IVoiceProvider {
  public id = 'browser' as const;
  public name = 'Browser Speech Synthesis';

  public async testConnection(): Promise<{ success: boolean; message: string }> {
    const isSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;
    return {
      success: isSupported,
      message: isSupported ? 'Browser Web Speech API is ready' : 'Browser Web Speech is not supported in this environment',
    };
  }

  public async getVoices(): Promise<VoiceInfo[]> {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return [];
    }

    const sysVoices = window.speechSynthesis.getVoices();
    return sysVoices.map((v) => ({
      voiceId: v.voiceURI || v.name,
      name: `${v.name} (${v.lang})`,
      category: 'browser',
      language: v.lang,
    }));
  }

  public async generateSpeech(options: GenerateSpeechOptions): Promise<SpeechGenerationResult> {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return { success: false, isFallback: true, error: 'Speech synthesis not supported in browser' };
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(options.text);
      utterance.rate = options.speed || 1.0;
      utterance.lang = options.language === 'my' ? 'my-MM' : 'en-US';

      // Find best matching voice
      const voices = window.speechSynthesis.getVoices();
      const matchingVoice = voices.find(
        (v) => v.voiceURI === options.voiceId || (options.language === 'my' && v.lang.includes('my')) || (options.language === 'en' && v.lang.startsWith('en'))
      );
      if (matchingVoice) {
        utterance.voice = matchingVoice;
      }

      window.speechSynthesis.speak(utterance);
      return { success: true, isFallback: true };
    } catch (e: any) {
      return { success: false, isFallback: true, error: e.message };
    }
  }
}
