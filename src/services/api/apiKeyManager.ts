import { APIKeyConfig, AIProviderId, VoiceProviderId, ProviderStatus } from '../../types';

const STORAGE_KEYS = {
  API_KEYS: 'movie_recap_api_keys',
  AI_SETTINGS: 'movie_recap_ai_settings',
  VOICE_SETTINGS: 'movie_recap_voice_settings',
  APP_SETTINGS: 'movie_recap_app_settings',
};

/**
 * Mask an API key so that only the prefix and the last 3-4 chars are visible.
 * e.g. "sk-or-v1-abcdef1234567890" -> "sk-or-••••••••••••••••7890"
 */
export function maskApiKey(key?: string): string {
  if (!key || typeof key !== 'string') return '';
  const trimmed = key.trim();
  if (trimmed.length <= 8) {
    return '••••••••';
  }
  
  if (trimmed.startsWith('sk-or-v1-')) {
    const start = 'sk-or-';
    const end = trimmed.slice(-4);
    return `${start}••••••••••••••••${end}`;
  }
  if (trimmed.startsWith('sk-')) {
    const start = 'sk-';
    const end = trimmed.slice(-4);
    return `${start}••••••••••••••••${end}`;
  }
  if (trimmed.startsWith('AIza')) {
    const start = 'AIza';
    const end = trimmed.slice(-4);
    return `${start}••••••••••••••••${end}`;
  }
  
  const start = trimmed.slice(0, 3);
  const end = trimmed.slice(-4);
  return `${start}••••••••••••••••${end}`;
}

export class ApiKeyManager {
  private static cachedKeys: APIKeyConfig | null = null;

  public static getKeys(): APIKeyConfig {
    if (this.cachedKeys) return this.cachedKeys;
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.API_KEYS);
      if (stored) {
        this.cachedKeys = JSON.parse(stored);
        return this.cachedKeys || {};
      }
    } catch (e) {
      console.warn('Could not read API keys from localStorage', e);
    }
    return {};
  }

  public static hasKey(provider: AIProviderId | VoiceProviderId): boolean {
    const key = this.getKey(provider);
    return !!(key && key.trim().length > 0);
  }

  public static getKey(provider: AIProviderId | VoiceProviderId): string | undefined {
    const keys = this.getKeys();
    switch (provider) {
      case 'gemini':
        return keys.geminiKey;
      case 'openai':
        return keys.openaiKey;
      case 'openrouter':
        return keys.openrouterKey;
      case 'elevenlabs':
        return keys.elevenlabsKey;
      default:
        return undefined;
    }
  }

  public static saveKey(provider: AIProviderId | VoiceProviderId, key: string): void {
    const current = this.getKeys();
    const updated: APIKeyConfig = { ...current };
    
    switch (provider) {
      case 'gemini':
        updated.geminiKey = key.trim();
        break;
      case 'openai':
        updated.openaiKey = key.trim();
        break;
      case 'openrouter':
        updated.openrouterKey = key.trim();
        break;
      case 'elevenlabs':
        updated.elevenlabsKey = key.trim();
        break;
    }

    this.cachedKeys = updated;
    try {
      localStorage.setItem(STORAGE_KEYS.API_KEYS, JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to save API key to localStorage', e);
    }
  }

  public static removeKey(provider: AIProviderId | VoiceProviderId): void {
    const current = this.getKeys();
    const updated: APIKeyConfig = { ...current };

    switch (provider) {
      case 'gemini':
        delete updated.geminiKey;
        break;
      case 'openai':
        delete updated.openaiKey;
        break;
      case 'openrouter':
        delete updated.openrouterKey;
        break;
      case 'elevenlabs':
        delete updated.elevenlabsKey;
        break;
    }

    this.cachedKeys = updated;
    try {
      localStorage.setItem(STORAGE_KEYS.API_KEYS, JSON.stringify(updated));
    } catch (e) {
      console.error('Failed to remove API key from localStorage', e);
    }
  }

  public static clearAllKeys(): void {
    this.cachedKeys = {};
    try {
      localStorage.removeItem(STORAGE_KEYS.API_KEYS);
    } catch (e) {
      console.error('Failed to clear keys', e);
    }
  }

  public static clearAllSessionData(): void {
    try {
      localStorage.clear();
      sessionStorage.clear();
      this.cachedKeys = null;
    } catch (e) {
      console.error('Failed to clear session data', e);
    }
  }
}
