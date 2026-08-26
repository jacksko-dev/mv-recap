import { AIProviderId, AIModelInfo, AppLanguage, SceneClip, RecapStyle, NarrationLength } from '../../types';

export interface VideoAnalysisParams {
  title: string;
  duration: number;
  language: AppLanguage;
  style: RecapStyle;
  apiKey?: string;
  model?: string;
  frameCues?: Array<{ timestamp: number; description?: string }>;
}

export interface ScriptGenerationParams {
  movieTitle: string;
  scenes: SceneClip[];
  recapStyle: RecapStyle;
  narrationLength: NarrationLength;
  language: AppLanguage;
  toneInstructions?: string;
  apiKey?: string;
  model?: string;
  temperature?: number;
}

export interface SceneRewriteParams {
  sceneTitle: string;
  currentText: string;
  instruction: string;
  language: AppLanguage;
  apiKey?: string;
  model?: string;
}

export interface StoryDetailsParams {
  movieTitle: string;
  scenes: SceneClip[];
  language: AppLanguage;
  apiKey?: string;
  model?: string;
}

export interface StoryAnalysisResult {
  summary: string;
  storyArc: string;
  characters: Array<{ name: string; role: string; description: string }>;
  plotPoints: Array<{ title: string; detail: string; timestamp?: number }>;
  endingExplanation: string;
  originalCommentaryNotes: string;
}

export interface IAIProvider {
  id: AIProviderId;
  name: string;
  defaultModel: string;
  
  testConnection(apiKey?: string, model?: string): Promise<{
    success: boolean;
    message: string;
    latencyMs?: number;
    model?: string;
  }>;
  
  getAvailableModels(apiKey?: string): Promise<AIModelInfo[]>;
  
  analyzeVideo(params: VideoAnalysisParams): Promise<SceneClip[]>;
  
  generateRecapScript(params: ScriptGenerationParams): Promise<Array<{
    sceneNumber: number;
    narrationMy: string;
    narrationEn: string;
    hookLineMy?: string;
    hookLineEn?: string;
  }>>;
  
  rewriteScene(params: SceneRewriteParams): Promise<{
    rewrittenMy: string;
    rewrittenEn: string;
  }>;
  
  analyzeStory(params: StoryDetailsParams): Promise<StoryAnalysisResult>;
  
  translateText(text: string, targetLang: AppLanguage, apiKey?: string, model?: string): Promise<string>;
}
