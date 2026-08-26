import { IAIProvider, VideoAnalysisParams, ScriptGenerationParams, SceneRewriteParams, StoryDetailsParams, StoryAnalysisResult } from './types';
import { GeminiProvider } from './GeminiProvider';
import { OpenAIProvider } from './OpenAIProvider';
import { OpenRouterProvider } from './OpenRouterProvider';
import { AIProviderId, AISettings, AIModelInfo, SceneClip, AppLanguage } from '../../types';
import { ApiKeyManager } from '../api/apiKeyManager';
import { formatAIError, FormattedAIError } from './aiErrorFormatter';

export class AIService {
  private static instance: AIService | null = null;
  private providers: Record<AIProviderId, IAIProvider>;
  private lastSuccessfulRequest: { provider: AIProviderId; timestamp: string; model: string } | null = null;

  private constructor() {
    this.providers = {
      gemini: new GeminiProvider(),
      openai: new OpenAIProvider(),
      openrouter: new OpenRouterProvider(),
    };
  }

  public static getInstance(): AIService {
    if (!this.instance) {
      this.instance = new AIService();
    }
    return this.instance;
  }

  public getProvider(id: AIProviderId): IAIProvider {
    return this.providers[id] || this.providers.gemini;
  }

  public getLastSuccess() {
    return this.lastSuccessfulRequest;
  }

  /**
   * Execute an AI operation with automatic fallback handling
   */
  private async executeWithFallback<T>(
    settings: AISettings,
    operation: (provider: IAIProvider, apiKey?: string, model?: string) => Promise<T>,
    operationName: string
  ): Promise<T> {
    const primaryId = settings.selectedProvider;
    const primaryProvider = this.getProvider(primaryId);
    const primaryKey = ApiKeyManager.getKey(primaryId);
    const primaryModel = this.getModelForProvider(settings, primaryId);

    try {
      const result = await operation(primaryProvider, primaryKey, primaryModel);
      this.lastSuccessfulRequest = {
        provider: primaryId,
        model: primaryModel,
        timestamp: new Date().toLocaleTimeString(),
      };
      return result;
    } catch (primaryErr: any) {
      console.warn(`Primary AI Provider (${primaryProvider.name}) failed during ${operationName}:`, primaryErr);

      // Check if fallback is enabled and configured
      if (settings.enableFallback && settings.fallbackProvider && settings.fallbackProvider !== primaryId) {
        const fallbackId = settings.fallbackProvider;
        const fallbackKey = ApiKeyManager.getKey(fallbackId);
        
        // Only attempt fallback if the fallback provider has a key configured or backend has env key
        const fallbackProvider = this.getProvider(fallbackId);
        const fallbackModel = this.getModelForProvider(settings, fallbackId);

        console.info(`Attempting automatic fallback to ${fallbackProvider.name}...`);
        try {
          const fallbackResult = await operation(fallbackProvider, fallbackKey, fallbackModel);
          this.lastSuccessfulRequest = {
            provider: fallbackId,
            model: fallbackModel,
            timestamp: new Date().toLocaleTimeString() + ' (Fallback)',
          };
          return fallbackResult;
        } catch (fallbackErr: any) {
          console.error(`Fallback AI Provider (${fallbackProvider.name}) also failed:`, fallbackErr);
          throw fallbackErr;
        }
      }

      // If fallback disabled or failed, throw primary error formatted
      throw primaryErr;
    }
  }

  private getModelForProvider(settings: AISettings, providerId: AIProviderId): string {
    switch (providerId) {
      case 'gemini':
        return settings.geminiModel || 'gemini-3.7-flash';
      case 'openai':
        return settings.openaiModel || 'gpt-4o';
      case 'openrouter':
        return settings.openrouterModel || 'anthropic/claude-3.7-sonnet';
      default:
        return 'gemini-3.7-flash';
    }
  }

  // --- Core Capabilities ---

  public async testConnection(providerId: AIProviderId, apiKey?: string, model?: string) {
    const provider = this.getProvider(providerId);
    return provider.testConnection(apiKey, model);
  }

  public async getAvailableModels(providerId: AIProviderId, apiKey?: string): Promise<AIModelInfo[]> {
    const provider = this.getProvider(providerId);
    return provider.getAvailableModels(apiKey);
  }

  public async analyzeVideo(settings: AISettings, params: Omit<VideoAnalysisParams, 'apiKey' | 'model'>): Promise<SceneClip[]> {
    return this.executeWithFallback(
      settings,
      (provider, key, model) => provider.analyzeVideo({ ...params, apiKey: key, model }),
      'analyzeVideo'
    );
  }

  public async generateRecapScript(
    settings: AISettings,
    params: Omit<ScriptGenerationParams, 'apiKey' | 'model'>
  ): Promise<Array<{
    sceneNumber: number;
    narrationMy: string;
    narrationEn: string;
    hookLineMy?: string;
    hookLineEn?: string;
  }>> {
    return this.executeWithFallback(
      settings,
      (provider, key, model) => provider.generateRecapScript({ ...params, apiKey: key, model, temperature: settings.temperature }),
      'generateRecapScript'
    );
  }

  public async rewriteScene(
    settings: AISettings,
    params: Omit<SceneRewriteParams, 'apiKey' | 'model'>
  ): Promise<{ rewrittenMy: string; rewrittenEn: string }> {
    return this.executeWithFallback(
      settings,
      (provider, key, model) => provider.rewriteScene({ ...params, apiKey: key, model }),
      'rewriteScene'
    );
  }

  public async analyzeStory(
    settings: AISettings,
    params: Omit<StoryDetailsParams, 'apiKey' | 'model'>
  ): Promise<StoryAnalysisResult> {
    return this.executeWithFallback(
      settings,
      (provider, key, model) => provider.analyzeStory({ ...params, apiKey: key, model }),
      'analyzeStory'
    );
  }

  public async translateText(
    settings: AISettings,
    text: string,
    targetLang: AppLanguage
  ): Promise<string> {
    return this.executeWithFallback(
      settings,
      (provider, key, model) => provider.translateText(text, targetLang, key, model),
      'translateText'
    );
  }
}
