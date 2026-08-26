import { IAIProvider, VideoAnalysisParams, ScriptGenerationParams, SceneRewriteParams, StoryDetailsParams, StoryAnalysisResult } from './types';
import { AIModelInfo, AppLanguage, SceneClip } from '../../types';
import { formatAIError } from './aiErrorFormatter';

export class OpenRouterProvider implements IAIProvider {
  public id = 'openrouter' as const;
  public name = 'OpenRouter';
  public defaultModel = 'anthropic/claude-3.7-sonnet';

  public async testConnection(apiKey?: string, model: string = this.defaultModel): Promise<{
    success: boolean;
    message: string;
    latencyMs?: number;
    model?: string;
  }> {
    const startTime = Date.now();
    try {
      const response = await fetch('/api/ai/test-connection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: 'openrouter',
          apiKey,
          model: model || this.defaultModel,
        }),
      });

      const data = await response.json();
      const latencyMs = Date.now() - startTime;

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Connection failed');
      }

      return {
        success: true,
        message: 'Connected successfully to OpenRouter API',
        latencyMs,
        model: model || this.defaultModel,
      };
    } catch (err: any) {
      const formatted = formatAIError(err, 'en', 'OpenRouter');
      return {
        success: false,
        message: formatted.messageEn,
        latencyMs: Date.now() - startTime,
        model,
      };
    }
  }

  public async getAvailableModels(apiKey?: string): Promise<AIModelInfo[]> {
    try {
      const res = await fetch('/api/ai/models?provider=openrouter' + (apiKey ? `&apiKey=${encodeURIComponent(apiKey)}` : ''));
      if (res.ok) {
        const data = await res.json();
        if (data.models && data.models.length > 0) {
          return data.models;
        }
      }
    } catch (e) {
      console.warn('Could not fetch OpenRouter models dynamically from backend', e);
    }

    // Default curated list if network or proxy issue
    return [
      {
        id: 'anthropic/claude-3.7-sonnet',
        name: 'Claude 3.7 Sonnet (Anthropic)',
        provider: 'Anthropic',
        contextLength: 200000,
        supportsVision: true,
        inputPrice: '$3.00/M',
        outputPrice: '$15.00/M',
        description: 'Exceptional creative storytelling, deep character analysis, and nuanced Burmese/English translation.',
      },
      {
        id: 'deepseek/deepseek-r1',
        name: 'DeepSeek R1 (DeepSeek)',
        provider: 'DeepSeek',
        contextLength: 64000,
        supportsVision: false,
        inputPrice: '$0.55/M',
        outputPrice: '$2.19/M',
        description: 'Advanced reasoning model for intricate movie plot architecture and plot twist analysis.',
      },
      {
        id: 'openai/gpt-4o',
        name: 'GPT-4o (OpenAI via OpenRouter)',
        provider: 'OpenAI',
        contextLength: 128000,
        supportsVision: true,
        inputPrice: '$2.50/M',
        outputPrice: '$10.00/M',
        description: 'High-speed multimodal intelligence for rapid scene analysis and viral recap hooks.',
      },
      {
        id: 'meta-llama/llama-3.3-70b-instruct',
        name: 'Llama 3.3 70B Instruct (Meta)',
        provider: 'Meta',
        contextLength: 128000,
        supportsVision: false,
        inputPrice: '$0.12/M',
        outputPrice: '$0.30/M',
        description: 'Fast, open weights model with strong narrative and multilingual capabilities.',
      },
      {
        id: 'google/gemini-2.5-flash',
        name: 'Gemini 2.5 Flash (Google via OpenRouter)',
        provider: 'Google',
        contextLength: 1000000,
        supportsVision: true,
        inputPrice: '$0.075/M',
        outputPrice: '$0.30/M',
        description: 'Massive 1M token context for full movie transcript and multi-scene analysis.',
      },
      {
        id: 'qwen/qwen-2.5-72b-instruct',
        name: 'Qwen 2.5 72B Instruct (Alibaba)',
        provider: 'Qwen',
        contextLength: 128000,
        supportsVision: false,
        inputPrice: '$0.35/M',
        outputPrice: '$0.40/M',
        description: 'Strong Asian language comprehension with fluent Burmese translation skills.',
      },
    ];
  }

  public async analyzeVideo(params: VideoAnalysisParams): Promise<SceneClip[]> {
    const response = await fetch('/api/ai/analyze-video', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        provider: 'openrouter',
        apiKey: params.apiKey,
        model: params.model || this.defaultModel,
        title: params.title,
        duration: params.duration,
        language: params.language,
        style: params.style,
        frameCues: params.frameCues || [],
      }),
    });

    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.error || 'Failed to analyze video with OpenRouter');
    }

    return data.scenes || [];
  }

  public async generateRecapScript(params: ScriptGenerationParams): Promise<Array<{
    sceneNumber: number;
    narrationMy: string;
    narrationEn: string;
    hookLineMy?: string;
    hookLineEn?: string;
  }>> {
    const response = await fetch('/api/ai/generate-script', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        provider: 'openrouter',
        apiKey: params.apiKey,
        model: params.model || this.defaultModel,
        movieTitle: params.movieTitle,
        scenes: params.scenes,
        recapStyle: params.recapStyle,
        narrationLength: params.narrationLength,
        language: params.language,
        toneInstructions: params.toneInstructions,
        temperature: params.temperature,
      }),
    });

    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.error || 'Failed to generate recap script with OpenRouter');
    }

    return data.updatedScenes || [];
  }

  public async rewriteScene(params: SceneRewriteParams): Promise<{ rewrittenMy: string; rewrittenEn: string }> {
    const response = await fetch('/api/ai/rewrite-scene', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        provider: 'openrouter',
        apiKey: params.apiKey,
        model: params.model || this.defaultModel,
        sceneTitle: params.sceneTitle,
        currentText: params.currentText,
        instruction: params.instruction,
        language: params.language,
      }),
    });

    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.error || 'Failed to rewrite scene with OpenRouter');
    }

    return {
      rewrittenMy: data.rewrittenMy || '',
      rewrittenEn: data.rewrittenEn || '',
    };
  }

  public async analyzeStory(params: StoryDetailsParams): Promise<StoryAnalysisResult> {
    const response = await fetch('/api/ai/analyze-story', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        provider: 'openrouter',
        apiKey: params.apiKey,
        model: params.model || this.defaultModel,
        movieTitle: params.movieTitle,
        scenes: params.scenes,
        language: params.language,
      }),
    });

    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.error || 'Failed to analyze story with OpenRouter');
    }

    return data.analysis;
  }

  public async translateText(text: string, targetLang: AppLanguage, apiKey?: string, model?: string): Promise<string> {
    const response = await fetch('/api/ai/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        provider: 'openrouter',
        apiKey,
        model: model || this.defaultModel,
        text,
        targetLang,
      }),
    });

    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.error || 'Failed to translate text with OpenRouter');
    }

    return data.translatedText || text;
  }
}
