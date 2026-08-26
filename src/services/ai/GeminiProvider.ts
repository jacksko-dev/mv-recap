import { IAIProvider, VideoAnalysisParams, ScriptGenerationParams, SceneRewriteParams, StoryDetailsParams, StoryAnalysisResult } from './types';
import { AIModelInfo, AppLanguage, SceneClip } from '../../types';
import { formatAIError } from './aiErrorFormatter';

export class GeminiProvider implements IAIProvider {
  public id = 'gemini' as const;
  public name = 'Google Gemini';
  public defaultModel = 'gemini-3.7-flash';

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
          provider: 'gemini',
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
        message: 'Connected successfully to Google Gemini',
        latencyMs,
        model: model || this.defaultModel,
      };
    } catch (err: any) {
      const formatted = formatAIError(err, 'en', 'Google Gemini');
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
      const res = await fetch('/api/ai/models?provider=gemini' + (apiKey ? `&apiKey=${encodeURIComponent(apiKey)}` : ''));
      if (res.ok) {
        const data = await res.json();
        if (data.models && data.models.length > 0) {
          return data.models;
        }
      }
    } catch (e) {
      console.warn('Could not fetch Gemini models dynamically', e);
    }

    return [
      {
        id: 'gemini-3.7-flash',
        name: 'Gemini 3.7 Flash (Default, Fast & Multimodal)',
        provider: 'Google',
        contextLength: 1048576,
        supportsVision: true,
        description: 'Next-gen multimodal reasoning with ultra-fast responses for movie recaps.',
      },
      {
        id: 'gemini-2.5-flash',
        name: 'Gemini 2.5 Flash (Fast)',
        provider: 'Google',
        contextLength: 1048576,
        supportsVision: true,
        description: 'High-speed model ideal for quick scene breakdown and instant Burmese scripts.',
      },
      {
        id: 'gemini-2.5-pro',
        name: 'Gemini 2.5 Pro (Deep Analysis)',
        provider: 'Google',
        contextLength: 2097152,
        supportsVision: true,
        description: 'Advanced reasoning for intricate plot arcs, character motivations, and twists.',
      },
    ];
  }

  public async analyzeVideo(params: VideoAnalysisParams): Promise<SceneClip[]> {
    const response = await fetch('/api/ai/analyze-video', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        provider: 'gemini',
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
      throw new Error(data.error || 'Failed to analyze video with Gemini');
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
        provider: 'gemini',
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
      throw new Error(data.error || 'Failed to generate recap script');
    }

    return data.updatedScenes || [];
  }

  public async rewriteScene(params: SceneRewriteParams): Promise<{ rewrittenMy: string; rewrittenEn: string }> {
    const response = await fetch('/api/ai/rewrite-scene', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        provider: 'gemini',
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
      throw new Error(data.error || 'Failed to rewrite scene');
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
        provider: 'gemini',
        apiKey: params.apiKey,
        model: params.model || this.defaultModel,
        movieTitle: params.movieTitle,
        scenes: params.scenes,
        language: params.language,
      }),
    });

    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.error || 'Failed to analyze story');
    }

    return data.analysis;
  }

  public async translateText(text: string, targetLang: AppLanguage, apiKey?: string, model?: string): Promise<string> {
    const response = await fetch('/api/ai/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        provider: 'gemini',
        apiKey,
        model: model || this.defaultModel,
        text,
        targetLang,
      }),
    });

    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.error || 'Failed to translate text');
    }

    return data.translatedText || text;
  }
}
