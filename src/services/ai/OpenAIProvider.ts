import { IAIProvider, VideoAnalysisParams, ScriptGenerationParams, SceneRewriteParams, StoryDetailsParams, StoryAnalysisResult } from './types';
import { AIModelInfo, AppLanguage, SceneClip } from '../../types';
import { formatAIError } from './aiErrorFormatter';

export class OpenAIProvider implements IAIProvider {
  public id = 'openai' as const;
  public name = 'OpenAI';
  public defaultModel = 'gpt-4o';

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
          provider: 'openai',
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
        message: 'Connected successfully to OpenAI',
        latencyMs,
        model: model || this.defaultModel,
      };
    } catch (err: any) {
      const formatted = formatAIError(err, 'en', 'OpenAI');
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
      const res = await fetch('/api/ai/models?provider=openai' + (apiKey ? `&apiKey=${encodeURIComponent(apiKey)}` : ''));
      if (res.ok) {
        const data = await res.json();
        if (data.models && data.models.length > 0) {
          return data.models;
        }
      }
    } catch (e) {
      console.warn('Could not fetch OpenAI models dynamically', e);
    }

    return [
      {
        id: 'gpt-4o',
        name: 'GPT-4o (Omni, Vision & Fast)',
        provider: 'OpenAI',
        contextLength: 128000,
        supportsVision: true,
        description: 'Flagship model for high quality storytelling, multilingual translations, and script commentary.',
      },
      {
        id: 'gpt-4o-mini',
        name: 'GPT-4o Mini (Cost Efficient & Fast)',
        provider: 'OpenAI',
        contextLength: 128000,
        supportsVision: true,
        description: 'Affordable, fast model for rapid scene descriptions and subtitle generation.',
      },
      {
        id: 'o3-mini',
        name: 'o3-mini (Advanced Reasoning)',
        provider: 'OpenAI',
        contextLength: 200000,
        supportsVision: false,
        description: 'Reasoning model suited for deep narrative structure analysis and twists.',
      },
      {
        id: 'gpt-4-turbo',
        name: 'GPT-4 Turbo',
        provider: 'OpenAI',
        contextLength: 128000,
        supportsVision: true,
        description: 'Reliable GPT-4 model with vision capabilities.',
      },
    ];
  }

  public async analyzeVideo(params: VideoAnalysisParams): Promise<SceneClip[]> {
    const response = await fetch('/api/ai/analyze-video', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        provider: 'openai',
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
      throw new Error(data.error || 'Failed to analyze video with OpenAI');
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
        provider: 'openai',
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
      throw new Error(data.error || 'Failed to generate recap script with OpenAI');
    }

    return data.updatedScenes || [];
  }

  public async rewriteScene(params: SceneRewriteParams): Promise<{ rewrittenMy: string; rewrittenEn: string }> {
    const response = await fetch('/api/ai/rewrite-scene', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        provider: 'openai',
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
      throw new Error(data.error || 'Failed to rewrite scene with OpenAI');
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
        provider: 'openai',
        apiKey: params.apiKey,
        model: params.model || this.defaultModel,
        movieTitle: params.movieTitle,
        scenes: params.scenes,
        language: params.language,
      }),
    });

    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.error || 'Failed to analyze story with OpenAI');
    }

    return data.analysis;
  }

  public async translateText(text: string, targetLang: AppLanguage, apiKey?: string, model?: string): Promise<string> {
    const response = await fetch('/api/ai/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        provider: 'openai',
        apiKey,
        model: model || this.defaultModel,
        text,
        targetLang,
      }),
    });

    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.error || 'Failed to translate text with OpenAI');
    }

    return data.translatedText || text;
  }
}
