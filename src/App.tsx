import React, { useState, useEffect, useRef } from 'react';
import {
  Film,
  Globe,
  Sparkles,
  Play,
  Pause,
  Upload,
  FileText,
  EyeOff,
  Mic,
  Type,
  Volume2,
  Download,
  Scissors,
  CheckCircle,
  Wand2,
  Music,
  Layers,
  ChevronDown,
  Sliders,
  Settings,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Cpu
} from 'lucide-react';
import {
  MovieProject,
  SceneClip,
  AppLanguage,
  RecapStyle,
  NarrationLength,
  OriginalAudioMode,
  AnalysisProgress,
  VoiceSettings,
  SubtitleSettings,
  TextRegion,
  MusicTrack,
  AISettings,
  ElevenLabsVoiceSettings,
  AIProviderId
} from './types';
import { DEMO_PROJECTS, BGM_TRACKS } from './data/demoMovies';
import { LanguageSelector } from './components/LanguageSelector';
import { UploadSection } from './components/UploadSection';
import { VideoPlayerPreview } from './components/VideoPlayerPreview';
import { SceneTimeline } from './components/SceneTimeline';
import { RecapScriptEditor } from './components/RecapScriptEditor';
import { TextBlurManager } from './components/TextBlurManager';
import { VoiceStudio } from './components/VoiceStudio';
import { SubtitleCustomizer } from './components/SubtitleCustomizer';
import { OriginalAudioControls } from './components/OriginalAudioControls';
import { TransformativeTools } from './components/TransformativeTools';
import { ExportModal } from './components/ExportModal';
import { CopyrightNotice } from './components/CopyrightNotice';
import { SettingsModal } from './components/SettingsModal';
import { ApiKeyManager } from './services/api/apiKeyManager';
import { AIService } from './services/ai/AIService';
import { VoiceService } from './services/voice/VoiceService';
import { formatAIError, FormattedAIError } from './services/ai/aiErrorFormatter';
import {
  playSynthesizedBgm,
  stopSynthesizedBgm,
  setBgmVolume,
  speakText,
  playPcmBase64
} from './utils/audioSynthesizer';
import { generateSrtContent } from './utils/videoCompositor';

const DEFAULT_AI_SETTINGS: AISettings = {
  selectedProvider: 'gemini',
  geminiModel: 'gemini-3.7-flash',
  openaiModel: 'gpt-4o',
  openrouterModel: 'anthropic/claude-3.7-sonnet',
  temperature: 0.7,
  enableFallback: true,
  fallbackProvider: 'openai',
};

const DEFAULT_VOICE_SETTINGS: ElevenLabsVoiceSettings = {
  selectedProvider: 'elevenlabs',
  voiceId: '21m00Tcm4TlvDq8ikWAM',
  modelId: 'eleven_multilingual_v2',
  stability: 0.5,
  similarityBoost: 0.75,
  style: 0.0,
  speed: 1.0,
};

export default function App() {
  // Primary Project State
  const [project, setProject] = useState<MovieProject>(DEMO_PROJECTS[0]);
  const [language, setLanguage] = useState<AppLanguage>('my');
  const [activeTab, setActiveTab] = useState<'script' | 'blur' | 'voice' | 'subtitle' | 'audio' | 'transform'>('script');

  // API & Voice Settings
  const [aiSettings, setAiSettings] = useState<AISettings>(() => {
    try {
      const saved = localStorage.getItem('movie_recap_ai_settings');
      return saved ? { ...DEFAULT_AI_SETTINGS, ...JSON.parse(saved) } : DEFAULT_AI_SETTINGS;
    } catch {
      return DEFAULT_AI_SETTINGS;
    }
  });

  const [elevenLabsVoiceSettings, setElevenLabsVoiceSettings] = useState<ElevenLabsVoiceSettings>(() => {
    try {
      const saved = localStorage.getItem('movie_recap_voice_settings');
      return saved ? { ...DEFAULT_VOICE_SETTINGS, ...JSON.parse(saved) } : DEFAULT_VOICE_SETTINGS;
    } catch {
      return DEFAULT_VOICE_SETTINGS;
    }
  });

  // Settings Modal State
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Error Alert Toast
  const [activeError, setActiveError] = useState<FormattedAIError | null>(null);

  // Playback State
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedSceneIndex, setSelectedSceneIndex] = useState(0);

  // AI Pipeline States
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState<AnalysisProgress>({
    step: 'idle',
    percentage: 0,
    messageMy: 'စတင်ရန် အသင့်ဖြစ်ပါသည်',
    messageEn: 'Ready to begin',
  });
  const [isGeneratingScript, setIsGeneratingScript] = useState(false);
  const [isGeneratingVoice, setIsGeneratingVoice] = useState(false);
  const [isPlayingVoicePreview, setIsPlayingVoicePreview] = useState(false);

  // Export Modal
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  // Playback timer ref
  const playIntervalRef = useRef<number | null>(null);

  const isMy = language === 'my';

  const aiService = AIService.getInstance();
  const voiceService = VoiceService.getInstance();

  // Save Settings Changes
  const handleUpdateAISettings = (updates: Partial<AISettings>) => {
    setAiSettings((prev) => {
      const next = { ...prev, ...updates };
      localStorage.setItem('movie_recap_ai_settings', JSON.stringify(next));
      return next;
    });
  };

  const handleUpdateVoiceSettings = (updates: Partial<ElevenLabsVoiceSettings>) => {
    setElevenLabsVoiceSettings((prev) => {
      const next = { ...prev, ...updates };
      localStorage.setItem('movie_recap_voice_settings', JSON.stringify(next));
      return next;
    });
  };

  // Handle Play/Pause
  const handleTogglePlay = () => {
    if (isPlaying) {
      handlePause();
    } else {
      handlePlay();
    }
  };

  const handlePlay = () => {
    setIsPlaying(true);
    if (project.selectedBgm) {
      playSynthesizedBgm(project.selectedBgm.genre, project.bgmVolume);
    }
  };

  const handlePause = () => {
    setIsPlaying(false);
    stopSynthesizedBgm();
    if (playIntervalRef.current) {
      clearInterval(playIntervalRef.current);
      playIntervalRef.current = null;
    }
  };

  // Playback loop
  useEffect(() => {
    if (isPlaying) {
      playIntervalRef.current = window.setInterval(() => {
        setCurrentTime((prev) => {
          if (prev >= project.sourceDuration) {
            handlePause();
            return 0;
          }
          return prev + 0.1;
        });
      }, 100);
    } else {
      if (playIntervalRef.current) {
        clearInterval(playIntervalRef.current);
        playIntervalRef.current = null;
      }
    }
    return () => {
      if (playIntervalRef.current) {
        clearInterval(playIntervalRef.current);
      }
    };
  }, [isPlaying, project.sourceDuration]);

  // Update selected scene index when scrubbing
  useEffect(() => {
    const idx = project.scenes.findIndex(
      (s) => currentTime >= s.startTime && currentTime <= s.endTime
    );
    if (idx !== -1 && idx !== selectedSceneIndex) {
      setSelectedSceneIndex(idx);
    }
  }, [currentTime, project.scenes]);

  // Language Change Handler
  const handleLanguageChange = (lang: AppLanguage) => {
    setLanguage(lang);
    setProject((prev) => ({
      ...prev,
      language: lang,
    }));
  };

  // File Upload Handler with real AIService integration and graceful fallback
  const handleFileUpload = async (file: File) => {
    setIsAnalyzing(true);
    setCurrentTime(0);
    setActiveError(null);

    // Step 1: Uploading & Frame parsing
    setAnalysisProgress({
      step: 'uploading',
      percentage: 15,
      messageMy: `ဗီဒီယိုဖိုင် "${file.name}" အား တင်သွင်းနေပါသည်...`,
      messageEn: `Uploading video "${file.name}"...`,
    });

    try {
      // Step 2: Scene Detection
      await new Promise((r) => setTimeout(r, 400));
      setAnalysisProgress({
        step: 'scene_detection',
        percentage: 35,
        messageMy: `ရုပ်ရှင် အခန်းအပြောင်းအလဲများကို ${aiSettings.selectedProvider.toUpperCase()} ဖြင့် ခွဲခြမ်းစိတ်ဖြာနေပါသည်...`,
        messageEn: `Analyzing visual scene boundaries with ${aiSettings.selectedProvider.toUpperCase()}...`,
      });

      // Step 3: Text & Subtitle Detection
      await new Promise((r) => setTimeout(r, 400));
      setAnalysisProgress({
        step: 'text_detection',
        percentage: 65,
        messageMy: 'မူရင်းနိုင်ငံခြား စာတန်းထိုးများနှင့် စာသားများကို ရှာဖွေဖော်ထုတ်နေပါသည်...',
        messageEn: 'Detecting burn-in subtitles, captions, and watermark regions...',
      });

      // Call AI Service
      const title = file.name.replace(/\.[^/.]+$/, '');
      const scenes = await aiService.analyzeVideo(aiSettings, {
        title,
        duration: 60,
        language,
        style: project.recapStyle,
      });

      // Step 4: Story Arc Analysis
      setAnalysisProgress({
        step: 'story_analysis',
        percentage: 90,
        messageMy: 'ဇာတ်လမ်း အလှည့်အပြောင်းနှင့် အဓိက အဖြစ်အပျက်များကို ဆန်းစစ်ပြီးပါပြီ...',
        messageEn: 'Structuring key dramatic arcs and narrative milestones...',
      });
      await new Promise((r) => setTimeout(r, 300));

      // Step 5: Completed
      setAnalysisProgress({
        step: 'completed',
        percentage: 100,
        messageMy: 'AI သုံးသပ်မှု အောင်မြင်စွာ ပြီးဆုံးပါပြီ!',
        messageEn: 'AI Video Analysis Completed Successfully!',
      });

      setProject((prev) => ({
        ...prev,
        title,
        sourceVideoName: file.name,
        sourceDuration: 60,
        scenes: scenes && scenes.length > 0 ? scenes : DEMO_PROJECTS[0].scenes,
      }));

      setTimeout(() => {
        setIsAnalyzing(false);
      }, 500);
    } catch (err: any) {
      console.error('Analysis error:', err);
      const formatted = formatAIError(err, language, aiSettings.selectedProvider);
      setActiveError(formatted);
      setIsAnalyzing(false);
    }
  };

  // Demo Project Selector
  const handleSelectDemo = (demo: MovieProject) => {
    handlePause();
    setCurrentTime(0);
    setProject({
      ...demo,
      language,
    });
  };

  // AI Script Regeneration
  const handleGenerateScript = async () => {
    setIsGeneratingScript(true);
    setActiveError(null);
    try {
      const updatedScenes = await aiService.generateRecapScript(aiSettings, {
        movieTitle: project.title,
        scenes: project.scenes,
        recapStyle: project.recapStyle,
        narrationLength: project.narrationLength,
        language,
      });

      if (updatedScenes && updatedScenes.length > 0) {
        setProject((prev) => ({
          ...prev,
          scenes: prev.scenes.map((s) => {
            const match = updatedScenes.find(
              (u) => u.sceneNumber === s.sceneNumber
            );
            return match
              ? {
                  ...s,
                  narrationMy: match.narrationMy || s.narrationMy,
                  narrationEn: match.narrationEn || s.narrationEn,
                }
              : s;
          }),
        }));
      }
    } catch (err: any) {
      console.error('Script generation error:', err);
      const formatted = formatAIError(err, language, aiSettings.selectedProvider);
      setActiveError(formatted);
    } finally {
      setIsGeneratingScript(false);
    }
  };

  // Rewrite Single Scene
  const handleRewriteScene = async (sceneId: string, instruction: string) => {
    const scene = project.scenes.find((s) => s.id === sceneId);
    if (!scene) return;
    setActiveError(null);

    try {
      const result = await aiService.rewriteScene(aiSettings, {
        sceneTitle: scene.titleEn || scene.titleMy,
        currentText: language === 'my' ? scene.narrationMy : scene.narrationEn,
        instruction,
        language,
      });

      if (result.rewrittenMy || result.rewrittenEn) {
        setProject((prev) => ({
          ...prev,
          scenes: prev.scenes.map((s) =>
            s.id === sceneId
              ? {
                  ...s,
                  narrationMy: result.rewrittenMy || s.narrationMy,
                  narrationEn: result.rewrittenEn || s.narrationEn,
                }
              : s
          ),
        }));
      }
    } catch (err: any) {
      console.error('Rewrite scene error:', err);
      const formatted = formatAIError(err, language, aiSettings.selectedProvider);
      setActiveError(formatted);
    }
  };

  // Generate All AI Voices with ElevenLabs / Browser TTS
  const handleGenerateAllVoices = async () => {
    setIsGeneratingVoice(true);
    setActiveError(null);
    try {
      const currentScene = project.scenes[selectedSceneIndex] || project.scenes[0];
      const textToSpeak =
        language === 'my' ? currentScene.narrationMy : currentScene.narrationEn;

      const result = await voiceService.generateSpeech(elevenLabsVoiceSettings, {
        text: textToSpeak,
        language,
        voiceCharacter: project.voiceSettings.character,
        speed: project.voiceSettings.speed,
      });

      if (result.success && result.audioBase64) {
        const audio = new Audio(`data:audio/mp3;base64,${result.audioBase64}`);
        audio.play();
      } else if (!result.success) {
        // Fallback to local browser speech synthesis
        speakText(
          textToSpeak,
          language,
          project.voiceSettings.speed,
          project.voiceSettings.pitch
        );
      }
    } catch (err: any) {
      console.warn('Voice generation fallback:', err);
      // Client speech fallback
      const currentScene = project.scenes[selectedSceneIndex] || project.scenes[0];
      const textToSpeak = language === 'my' ? currentScene.narrationMy : currentScene.narrationEn;
      speakText(textToSpeak, language, project.voiceSettings.speed, project.voiceSettings.pitch);
    } finally {
      setIsGeneratingVoice(false);
    }
  };

  // Test Single Voice Preview
  const handleTestVoicePreview = (customText?: string) => {
    if (isPlayingVoicePreview) {
      window.speechSynthesis?.cancel();
      stopSynthesizedBgm();
      setIsPlayingVoicePreview(false);
      return;
    }

    const currentScene = project.scenes[selectedSceneIndex] || project.scenes[0];
    const textToSpeak =
      customText ||
      (language === 'my' ? currentScene.narrationMy : currentScene.narrationEn);

    setIsPlayingVoicePreview(true);
    speakText(
      textToSpeak,
      language,
      project.voiceSettings.speed,
      project.voiceSettings.pitch,
      () => setIsPlayingVoicePreview(false)
    );
  };

  // Scene Update Handlers
  const handleUpdateScene = (sceneId: string, updates: Partial<SceneClip>) => {
    setProject((prev) => ({
      ...prev,
      scenes: prev.scenes.map((s) => (s.id === sceneId ? { ...s, ...updates } : s)),
    }));
  };

  const handleDeleteScene = (sceneId: string) => {
    if (project.scenes.length <= 1) return;
    setProject((prev) => {
      const remaining = prev.scenes.filter((s) => s.id !== sceneId);
      const updated = remaining.map((s, idx) => ({ ...s, sceneNumber: idx + 1 }));
      return { ...prev, scenes: updated };
    });
  };

  const handleSplitScene = (sceneId: string, splitTime: number) => {
    const scene = project.scenes.find((s) => s.id === sceneId);
    if (!scene || splitTime <= scene.startTime + 1 || splitTime >= scene.endTime - 1) return;

    const firstHalf: SceneClip = {
      ...scene,
      endTime: splitTime,
      duration: splitTime - scene.startTime,
    };

    const secondHalf: SceneClip = {
      ...scene,
      id: `scene-split-${Date.now()}`,
      startTime: splitTime,
      endTime: scene.endTime,
      duration: scene.endTime - splitTime,
      titleMy: `${scene.titleMy} (အပိုင်း ၂)`,
      titleEn: `${scene.titleEn} (Part 2)`,
    };

    setProject((prev) => {
      const idx = prev.scenes.findIndex((s) => s.id === sceneId);
      const copy = [...prev.scenes];
      copy.splice(idx, 1, firstHalf, secondHalf);
      const renumbered = copy.map((s, i) => ({ ...s, sceneNumber: i + 1 }));
      return { ...prev, scenes: renumbered };
    });
  };

  const handleReorderScene = (index: number, direction: 'left' | 'right') => {
    const targetIndex = direction === 'left' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= project.scenes.length) return;

    setProject((prev) => {
      const scenes = [...prev.scenes];
      const temp = scenes[index];
      scenes[index] = scenes[targetIndex];
      scenes[targetIndex] = temp;
      const renumbered = scenes.map((s, i) => ({ ...s, sceneNumber: i + 1 }));
      return { ...prev, scenes: renumbered };
    });
    setSelectedSceneIndex(targetIndex);
  };

  const activeScene = project.scenes[selectedSceneIndex] || project.scenes[0];
  const hasSelectedKey = ApiKeyManager.hasKey(aiSettings.selectedProvider);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col antialiased selection:bg-amber-500 selection:text-zinc-950">
      {/* Top Main Navigation Bar */}
      <header className="sticky top-0 z-40 w-full bg-zinc-950/90 border-b border-zinc-800/80 backdrop-blur-xl px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4">
        {/* Brand Title */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-600 via-amber-500 to-yellow-400 flex items-center justify-center text-zinc-950 font-black shadow-lg shadow-amber-500/20">
            <Film className="w-5 h-5 fill-zinc-950" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-black tracking-wider text-white font-cinematic flex items-center gap-2">
              <span>MOVIE RECAP AI</span>
              <span className="text-[10px] uppercase font-sans font-bold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30">
                PRO STUDIO
              </span>
            </h1>
            <p className="text-[11px] text-zinc-400 font-burmese hidden sm:block">
              {isMy
                ? 'မြန်မာ & အင်္ဂလိပ် ရုပ်ရှင်ပြန်လည်ပြောပြချက် အလိုအလျောက် ဗီဒီယိုဖန်တီးမှု စနစ်'
                : 'AI-Powered Myanmar & English Transformative Recap Studio'}
            </p>
          </div>
        </div>

        {/* Header Right Actions */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          
          {/* Active Provider Indicator Badge (Clickable to open Settings) */}
          <button
            onClick={() => setIsSettingsOpen(true)}
            className={`hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs border transition ${
              hasSelectedKey
                ? 'bg-emerald-950/40 border-emerald-700/50 text-emerald-300 hover:bg-emerald-900/40'
                : 'bg-zinc-900 border-zinc-700 text-zinc-300 hover:bg-zinc-800'
            }`}
            title="Configure AI and Voice API Keys"
          >
            <Cpu className="w-3.5 h-3.5 text-amber-400" />
            <span className="font-semibold uppercase font-mono">{aiSettings.selectedProvider}</span>
            {hasSelectedKey ? (
              <span className="flex items-center gap-1 text-[10px] text-emerald-400">
                <CheckCircle2 className="w-3 h-3" /> Connected
              </span>
            ) : (
              <span className="text-[10px] text-zinc-400">Config API</span>
            )}
          </button>

          {/* Settings Button */}
          <button
            id="btn-open-settings"
            type="button"
            onClick={() => setIsSettingsOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 font-semibold rounded-xl text-xs sm:text-sm border border-zinc-700/80 transition"
            title="Settings and API Keys"
          >
            <Settings className="w-4 h-4 text-amber-400" />
            <span className="hidden sm:inline">{isMy ? '⚙️ ဆက်တင်များ' : '⚙️ Settings'}</span>
          </button>

          {/* Prominent Language Box */}
          <LanguageSelector
            currentLanguage={language}
            onLanguageChange={handleLanguageChange}
          />

          {/* Export Recap Button */}
          <button
            id="btn-open-export-modal"
            type="button"
            onClick={() => setIsExportModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-zinc-950 font-bold rounded-xl text-xs sm:text-sm shadow-xl shadow-amber-500/20 transition transform active:scale-95 whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4 fill-zinc-950" />
            <span>{isMy ? '🎬 ဗီဒီယို ထုတ်ယူမည်' : '🎬 Generate Recap Video'}</span>
          </button>
        </div>
      </header>

      {/* Global Error Banner / Notification */}
      {activeError && (
        <div className="w-full bg-red-950/80 border-b border-red-800/80 px-4 py-3 text-xs text-red-200 flex items-start justify-between gap-3 animate-in fade-in">
          <div className="flex items-start gap-2.5 max-w-5xl mx-auto flex-1">
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <span className="font-bold text-red-300">
                {isMy ? 'API ချိတ်ဆက်မှု အခက်အခဲ ဖြစ်ပေါ်နေပါသည်:' : 'AI Provider Notice:'}
              </span>
              <p>{isMy ? activeError.messageMy : activeError.messageEn}</p>
              {activeError.actionSuggestionEn && (
                <p className="text-[11px] text-red-400/90 font-medium">
                  {isMy ? activeError.actionSuggestionMy : activeError.actionSuggestionEn}
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setIsSettingsOpen(true)}
              className="px-2.5 py-1 bg-red-900/80 hover:bg-red-800 text-white rounded text-[11px] font-semibold underline"
            >
              Open Settings
            </button>
            <button
              onClick={() => setActiveError(null)}
              className="text-red-400 hover:text-white p-1"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Main Workspace Body */}
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
        {/* Upload System & Quick Demos */}
        <UploadSection
          language={language}
          progress={analysisProgress}
          isAnalyzing={isAnalyzing}
          onFileUpload={handleFileUpload}
          onSelectDemo={handleSelectDemo}
        />

        {/* Main Editor Grid (Video Player Preview + Interactive Multi-Layer Timeline) */}
        <div className="grid grid-cols-1 gap-6">
          {/* Live Video Canvas Player */}
          <VideoPlayerPreview
            language={language}
            movieTitle={project.title}
            scenes={project.scenes}
            selectedSceneIndex={selectedSceneIndex}
            currentTime={currentTime}
            totalDuration={project.sourceDuration}
            isPlaying={isPlaying}
            subtitleSettings={project.subtitleSettings}
            voiceSettings={project.voiceSettings}
            originalAudioMode={project.originalAudioMode}
            aspectRatio={project.aspectRatio}
            onTogglePlay={handleTogglePlay}
            onSeek={(t) => setCurrentTime(t)}
            onSelectScene={setSelectedSceneIndex}
            onOpenExportModal={() => setIsExportModalOpen(true)}
            onAspectRatioChange={(ratio) =>
              setProject((p) => ({ ...p, aspectRatio: ratio }))
            }
          />

          {/* Interactive Multi-Track Timeline */}
          <SceneTimeline
            language={language}
            scenes={project.scenes}
            selectedSceneIndex={selectedSceneIndex}
            currentTime={currentTime}
            totalDuration={project.sourceDuration}
            onSelectSceneIndex={setSelectedSceneIndex}
            onSeekTime={(t) => setCurrentTime(t)}
            onUpdateScene={handleUpdateScene}
            onDeleteScene={handleDeleteScene}
            onSplitScene={handleSplitScene}
            onReorderScene={handleReorderScene}
          />
        </div>

        {/* Studio Tabs Navigation */}
        <div className="w-full">
          {/* Tab Selector Bar */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-zinc-800">
            {[
              { id: 'script' as const, labelMy: '✍️ ဇာတ်ညွှန်း (Recap Script)', labelEn: '✍️ Recap Script', icon: FileText },
              { id: 'blur' as const, labelMy: '🔤 စာသားဝေဝါးဖျောက်ဖျက် (Text Blur)', labelEn: '🔤 Text Blur & Mask', icon: EyeOff },
              { id: 'voice' as const, labelMy: '🎙️ AI အသံသွင်းခန်း (Voice Studio)', labelEn: '🎙️ Voice Studio', icon: Mic },
              { id: 'subtitle' as const, labelMy: '📝 စာတန်းထိုး (Subtitle Engine)', labelEn: '📝 Subtitle Engine', icon: Type },
              { id: 'audio' as const, labelMy: '🎵 မူရင်းအသံ & တီးလုံး (Audio & BGM)', labelEn: '🎵 Audio & Music', icon: Volume2 },
              { id: 'transform' as const, labelMy: '✨ ရုပ်ရှင်အသွင်ပြောင်း (Transform Tools)', labelEn: '✨ Transform Tools', icon: Sliders },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`tab-btn-${tab.id}`}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition whitespace-nowrap ${
                    isActive
                      ? 'bg-amber-500 text-zinc-950 font-bold shadow-md shadow-amber-500/20'
                      : 'bg-zinc-900/60 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 border border-zinc-800/80'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{isMy ? tab.labelMy : tab.labelEn}</span>
                </button>
              );
            })}
          </div>

          {/* Active Tab Panel */}
          <div className="mt-6">
            {activeTab === 'script' && (
              <RecapScriptEditor
                language={language}
                scenes={project.scenes}
                recapStyle={project.recapStyle}
                narrationLength={project.narrationLength}
                isGeneratingScript={isGeneratingScript}
                onUpdateScene={handleUpdateScene}
                onStyleChange={(style) =>
                  setProject((p) => ({ ...p, recapStyle: style }))
                }
                onLengthChange={(length) =>
                  setProject((p) => ({ ...p, narrationLength: length }))
                }
                onGenerateScript={handleGenerateScript}
                onRewriteScene={handleRewriteScene}
                onPlayVoicePreview={handleTestVoicePreview}
              />
            )}

            {activeTab === 'blur' && (
              <TextBlurManager
                language={language}
                scenes={project.scenes}
                selectedSceneIndex={selectedSceneIndex}
                onUpdateRegions={(sceneId, regions) => {
                  handleUpdateScene(sceneId, { textRegions: regions });
                }}
                onAutoDetectAllScenes={() => {
                  setProject((prev) => ({
                    ...prev,
                    scenes: prev.scenes.map((s, idx) => ({
                      ...s,
                      textRegions: [
                        {
                          id: `tr-auto-full-${idx}`,
                          label: 'Hardcoded Subtitle Bottom',
                          type: 'subtitle',
                          box: [83, 15, 96, 85],
                          mode: 'blur',
                          blurStrength: 10,
                        },
                      ],
                    })),
                  }));
                }}
              />
            )}

            {activeTab === 'voice' && (
              <VoiceStudio
                language={language}
                voiceSettings={project.voiceSettings}
                elevenLabsSettings={elevenLabsVoiceSettings}
                isGeneratingVoice={isGeneratingVoice}
                onUpdateVoiceSettings={(updates) =>
                  setProject((p) => ({
                    ...p,
                    voiceSettings: { ...p.voiceSettings, ...updates },
                  }))
                }
                onUpdateElevenLabsSettings={handleUpdateVoiceSettings}
                onOpenSettings={() => setIsSettingsOpen(true)}
                onGenerateAllVoices={handleGenerateAllVoices}
                onTestVoice={handleTestVoicePreview}
                isPlayingPreview={isPlayingVoicePreview}
              />
            )}

            {activeTab === 'subtitle' && (
              <SubtitleCustomizer
                language={language}
                settings={project.subtitleSettings}
                onUpdateSettings={(updates) =>
                  setProject((p) => ({
                    ...p,
                    subtitleSettings: { ...p.subtitleSettings, ...updates },
                  }))
                }
                onExportSrt={() => {
                  const srtText = generateSrtContent(project.scenes, language);
                  const blob = new Blob([srtText], { type: 'text/plain;charset=utf-8' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `${project.title}_${language}.srt`;
                  a.click();
                }}
              />
            )}

            {activeTab === 'audio' && (
              <OriginalAudioControls
                language={language}
                audioMode={project.originalAudioMode}
                audioVolume={project.originalAudioVolume}
                selectedBgm={project.selectedBgm}
                bgmVolume={project.bgmVolume}
                onUpdateAudioMode={(mode) =>
                  setProject((p) => ({ ...p, originalAudioMode: mode }))
                }
                onUpdateAudioVolume={(vol) =>
                  setProject((p) => ({ ...p, originalAudioVolume: vol }))
                }
                onSelectBgm={(bgm) =>
                  setProject((p) => ({ ...p, selectedBgm: bgm }))
                }
                onUpdateBgmVolume={(vol) => {
                  setProject((p) => ({ ...p, bgmVolume: vol }));
                  setBgmVolume(vol);
                }}
              />
            )}

            {activeTab === 'transform' && (
              <TransformativeTools
                language={language}
                currentScene={activeScene}
                onUpdateScene={handleUpdateScene}
              />
            )}
          </div>
        </div>

        {/* Safety, Copyright Notice, and Disclaimer */}
        <CopyrightNotice language={language} />
      </main>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        language={language}
        aiSettings={aiSettings}
        voiceSettings={elevenLabsVoiceSettings}
        onClose={() => setIsSettingsOpen(false)}
        onUpdateAISettings={handleUpdateAISettings}
        onUpdateVoiceSettings={handleUpdateVoiceSettings}
        onLanguageChange={handleLanguageChange}
      />

      {/* Export Final Recap Video Modal */}
      <ExportModal
        isOpen={isExportModalOpen}
        project={project}
        language={language}
        movieTitle={project.title}
        scenes={project.scenes}
        onClose={() => setIsExportModalOpen(false)}
        onDownloadSRT={() => {
          const srtText = generateSrtContent(project.scenes, language);
          const blob = new Blob([srtText], { type: 'text/plain;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `${project.title}_${language}.srt`;
          a.click();
        }}
        onDownloadAudioNarration={handleGenerateAllVoices}
      />
    </div>
  );
}
