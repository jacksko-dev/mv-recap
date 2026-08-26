import React, { useRef, useEffect, useState } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  RotateCcw,
  SkipBack,
  SkipForward,
  Download,
  Sparkles,
  ShieldCheck,
  Eye,
  Layers,
  Settings2,
  Film
} from 'lucide-react';
import {
  SceneClip,
  SubtitleSettings,
  VoiceSettings,
  OriginalAudioMode,
  AppLanguage,
  TextRegion
} from '../types';

interface VideoPlayerPreviewProps {
  language: AppLanguage;
  movieTitle: string;
  scenes: SceneClip[];
  selectedSceneIndex: number;
  currentTime: number;
  totalDuration: number;
  isPlaying: boolean;
  subtitleSettings: SubtitleSettings;
  voiceSettings: VoiceSettings;
  originalAudioMode: OriginalAudioMode;
  aspectRatio: '16:9' | '9:16' | '1:1';
  onTogglePlay: () => void;
  onSeek: (time: number) => void;
  onSelectScene: (index: number) => void;
  onOpenExportModal: () => void;
  onAspectRatioChange: (aspect: '16:9' | '9:16' | '1:1') => void;
}

export const VideoPlayerPreview: React.FC<VideoPlayerPreviewProps> = ({
  language,
  movieTitle,
  scenes,
  selectedSceneIndex,
  currentTime,
  totalDuration,
  isPlaying,
  subtitleSettings,
  voiceSettings,
  originalAudioMode,
  aspectRatio,
  onTogglePlay,
  onSeek,
  onSelectScene,
  onOpenExportModal,
  onAspectRatioChange,
}) => {
  const isMy = language === 'my';
  const playerContainerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [showMasksOverlay, setShowMasksOverlay] = useState(true);
  const [isMuted, setIsMuted] = useState(false);

  // Active scene
  const currentScene = scenes[selectedSceneIndex] || scenes[0];

  // Active subtitle text
  const currentSubtitleText = isMy
    ? currentScene?.narrationMy || ''
    : currentScene?.narrationEn || '';

  // Calculate filter class based on scene color grade
  const getColorGradeStyle = (grade: SceneClip['colorGrade']) => {
    switch (grade) {
      case 'teal_orange':
        return { filter: 'contrast(1.2) saturate(1.25) hue-rotate(-10deg) sepia(0.15)' };
      case 'cinematic':
        return { filter: 'contrast(1.25) saturate(1.1) brightness(0.95)' };
      case 'dark_suspense':
        return { filter: 'contrast(1.4) brightness(0.8) saturate(0.85) hue-rotate(15deg)' };
      case 'vintage':
        return { filter: 'sepia(0.35) contrast(1.1) brightness(0.95) saturate(0.9)' };
      default:
        return { filter: 'none' };
    }
  };

  // Render animated procedural video preview canvas for scenes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let frame = 0;

    const render = () => {
      frame++;
      const w = canvas.width;
      const h = canvas.height;

      // Draw rich cinematic background based on current scene type
      const grad = ctx.createLinearGradient(0, 0, w, h);

      if (currentScene?.type === 'action') {
        grad.addColorStop(0, '#1c1917');
        grad.addColorStop(0.5, '#78350f');
        grad.addColorStop(1, '#0c0a09');
      } else if (currentScene?.type === 'suspense') {
        grad.addColorStop(0, '#030712');
        grad.addColorStop(0.5, '#1e1b4b');
        grad.addColorStop(1, '#020617');
      } else if (currentScene?.type === 'climax') {
        grad.addColorStop(0, '#450a0a');
        grad.addColorStop(0.5, '#18181b');
        grad.addColorStop(1, '#7c2d12');
      } else {
        grad.addColorStop(0, '#0f172a');
        grad.addColorStop(0.5, '#1e293b');
        grad.addColorStop(1, '#020617');
      }

      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Draw subtle cinematic moving grid & atmosphere particles
      ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
      for (let i = 0; i < 8; i++) {
        const particleX = (Math.sin(frame * 0.01 + i) * 0.5 + 0.5) * w;
        const particleY = (Math.cos(frame * 0.015 + i * 2) * 0.5 + 0.5) * h;
        const radius = 30 + Math.sin(frame * 0.02 + i) * 15;
        ctx.beginPath();
        ctx.arc(particleX, particleY, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw cinematic vignette
      const vignette = ctx.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, h * 0.7);
      vignette.addColorStop(0, 'rgba(0,0,0,0)');
      vignette.addColorStop(1, 'rgba(0,0,0,0.6)');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, w, h);

      // Draw scene graphics & illustration text
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Scene Identifier in middle of video
      ctx.font = 'bold 28px "Playfair Display", serif';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.fillText(
        isMy ? currentScene?.titleMy || '' : currentScene?.titleEn || '',
        w / 2,
        h / 2 - 20
      );

      ctx.font = '14px monospace';
      ctx.fillStyle = '#fbbf24';
      ctx.fillText(
        `[ SCENE ${String(currentScene?.sceneNumber || 1).padStart(2, '0')} | TIME: ${currentTime.toFixed(1)}s / ${totalDuration}s ]`,
        w / 2,
        h / 2 + 25
      );

      if (isPlaying) {
        animId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      if (animId) cancelAnimationFrame(animId);
    };
  }, [currentScene, isPlaying, currentTime, totalDuration, isMy]);

  // Fullscreen helper
  const handleToggleFullscreen = () => {
    if (!playerContainerRef.current) return;
    if (document.fullscreenElement) {
      document.exitFullscreen();
    } else {
      playerContainerRef.current.requestFullscreen();
    }
  };

  return (
    <div className="w-full bg-zinc-900/90 border border-zinc-800 rounded-2xl p-6 shadow-2xl backdrop-blur-md">
      {/* Header & Aspect Ratio Selector */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-zinc-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-amber-500/10 text-amber-400 rounded-lg border border-amber-500/20">
              <Film className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-white tracking-wide flex items-center gap-2">
                <span>{movieTitle || (isMy ? 'ရုပ်ရှင် ပြန်လည်ပြောပြချက်' : 'Movie Recap Preview')}</span>
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                {isMy
                  ? 'အသံ၊ စာတန်းထိုး၊ မူရင်းစာသား ဖုံးအုပ်မှုနှင့် အရောင်တို့ကို တိုက်ရိုက် ကြည့်ရှုစစ်ဆေးနိုင်ပါသည်'
                  : 'Live preview with real-time text masks, Myanmar subtitles, audio mix, and color grading.'}
              </p>
            </div>
          </div>
        </div>

        {/* Aspect Ratio Switcher & Export Trigger */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex bg-zinc-950 p-1 rounded-xl border border-zinc-800">
            {(['16:9', '9:16', '1:1'] as const).map((aspect) => (
              <button
                key={aspect}
                type="button"
                onClick={() => onAspectRatioChange(aspect)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                  aspectRatio === aspect
                    ? 'bg-amber-500 text-zinc-950 font-bold shadow'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {aspect === '16:9' ? '16:9 Widescreen' : aspect === '9:16' ? '9:16 Shorts' : '1:1'}
              </button>
            ))}
          </div>

          <button
            id="btn-export-video-modal"
            type="button"
            onClick={onOpenExportModal}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-zinc-950 font-bold rounded-xl text-xs shadow-lg shadow-amber-500/25 transition transform active:scale-95"
          >
            <Download className="w-4 h-4 text-zinc-950 stroke-[2.5]" />
            <span>{isMy ? '📥 ဗီဒီယို ထုတ်ယူမည် (Export)' : '📥 Export Video'}</span>
          </button>
        </div>
      </div>

      {/* Main Video Viewport Canvas Container */}
      <div className="flex justify-center my-6 bg-zinc-950/80 p-4 rounded-2xl border border-zinc-800/80">
        <div
          ref={playerContainerRef}
          className={`relative overflow-hidden rounded-xl bg-black shadow-2xl border border-zinc-700/60 transition-all ${
            aspectRatio === '16:9'
              ? 'w-full max-w-4xl aspect-video'
              : aspectRatio === '9:16'
              ? 'w-full max-w-[360px] aspect-[9/16]'
              : 'w-full max-w-[480px] aspect-square'
          }`}
        >
          {/* Animated Canvas Video Layer with Zoom/Pan and Color Grade */}
          <div
            className="w-full h-full relative transition-all duration-300"
            style={{
              ...getColorGradeStyle(currentScene?.colorGrade || 'none'),
              transform: `scale(${currentScene?.zoomLevel || 1}) translate(${currentScene?.panX || 0}%, 0)`,
            }}
          >
            <canvas
              ref={canvasRef}
              width={1280}
              height={720}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Hardcoded Text Blur & Mask Overlay Layers */}
          {showMasksOverlay && currentScene?.textRegions && (
            <div className="absolute inset-0 pointer-events-none z-10">
              {currentScene.textRegions.map((region) => {
                if (region.mode === 'keep') return null;

                const top = `${region.box[0]}%`;
                const left = `${region.box[1]}%`;
                const height = `${region.box[2] - region.box[0]}%`;
                const width = `${region.box[3] - region.box[1]}%`;

                return (
                  <div
                    key={region.id}
                    className="absolute border border-amber-400/40 transition-all"
                    style={{
                      top,
                      left,
                      width,
                      height,
                      backdropFilter:
                        region.mode === 'blur'
                          ? `blur(${region.blurStrength}px)`
                          : region.mode === 'pixelate'
                          ? 'blur(12px) contrast(1.5)'
                          : 'none',
                      backgroundColor:
                        region.mode === 'mask'
                          ? 'rgba(0, 0, 0, 0.95)'
                          : 'rgba(0, 0, 0, 0.45)',
                    }}
                  >
                    <span className="absolute top-1 left-1.5 text-[9px] font-mono font-bold text-amber-300 bg-black/70 px-1 rounded uppercase">
                      {region.mode} ({region.label})
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {/* Dynamic Synchronized Subtitles Overlay */}
          {subtitleSettings.enabled && currentSubtitleText && (
            <div
              className={`absolute left-0 right-0 z-20 flex justify-center px-4 transition-all pointer-events-none ${
                subtitleSettings.position === 'top'
                  ? 'top-6'
                  : subtitleSettings.position === 'above_mask'
                  ? 'bottom-24'
                  : subtitleSettings.position === 'lower_third'
                  ? 'bottom-16'
                  : 'bottom-6'
              }`}
            >
              <div
                className={`max-w-[90%] text-center transition-all ${
                  subtitleSettings.bgStyle === 'pill'
                    ? 'px-4 py-2 bg-black/75 rounded-full backdrop-blur-sm border border-zinc-700/50 shadow-lg'
                    : subtitleSettings.bgStyle === 'box'
                    ? 'px-4 py-2.5 bg-black/85 rounded-lg border border-zinc-800 shadow-xl'
                    : subtitleSettings.bgStyle === 'cinematic_bar'
                    ? 'w-full py-2.5 bg-black/90'
                    : 'px-2 py-1'
                }`}
                style={{
                  color: subtitleSettings.fontColor,
                  fontSize: `${subtitleSettings.fontSize}px`,
                  fontWeight: subtitleSettings.isBold ? 'bold' : 'normal',
                  textShadow:
                    subtitleSettings.bgStyle === 'shadow'
                      ? '0 2px 8px rgba(0,0,0,0.9), 0 0 4px #000'
                      : 'none',
                }}
              >
                <p className="leading-snug tracking-wide font-burmese">
                  {currentSubtitleText}
                </p>
              </div>
            </div>
          )}

          {/* Quick On-Video Overlay Badges */}
          <div className="absolute top-3 left-3 z-20 flex items-center gap-2">
            <span className="px-2.5 py-1 bg-black/70 backdrop-blur-md rounded-lg text-[11px] font-mono font-bold text-white border border-zinc-700/60">
              {currentScene?.type.toUpperCase()}
            </span>
            {currentScene?.colorGrade !== 'none' && (
              <span className="px-2 py-1 bg-amber-500/80 text-zinc-950 font-bold rounded-lg text-[10px]">
                {currentScene?.colorGrade}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Video Scrubber & Playback Controls Bar */}
      <div className="space-y-3 bg-zinc-950 p-4 rounded-xl border border-zinc-800">
        {/* Scrubber Range Slider */}
        <div className="relative">
          <input
            type="range"
            min="0"
            max={totalDuration || 100}
            step="0.1"
            value={currentTime}
            onChange={(e) => onSeek(Number(e.target.value))}
            className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
          />
        </div>

        {/* Buttons Controls Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          {/* Play/Pause, Skip & Timecode */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onSeek(0)}
              className="p-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 rounded-lg border border-zinc-800 transition"
              title="Restart from beginning"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              type="button"
              disabled={selectedSceneIndex === 0}
              onClick={() => onSelectScene(Math.max(0, selectedSceneIndex - 1))}
              className="p-2 bg-zinc-900 hover:bg-zinc-800 disabled:opacity-40 text-zinc-300 rounded-lg border border-zinc-800 transition"
              title="Previous Scene"
            >
              <SkipBack className="w-4 h-4" />
            </button>

            <button
              id="btn-play-pause-video"
              type="button"
              onClick={onTogglePlay}
              className="p-2.5 bg-amber-500 hover:bg-amber-400 text-zinc-950 rounded-xl font-bold shadow transition transform active:scale-95"
            >
              {isPlaying ? (
                <Pause className="w-4 h-4 fill-current" />
              ) : (
                <Play className="w-4 h-4 fill-current" />
              )}
            </button>

            <button
              type="button"
              disabled={selectedSceneIndex === scenes.length - 1}
              onClick={() => onSelectScene(Math.min(scenes.length - 1, selectedSceneIndex + 1))}
              className="p-2 bg-zinc-900 hover:bg-zinc-800 disabled:opacity-40 text-zinc-300 rounded-lg border border-zinc-800 transition"
              title="Next Scene"
            >
              <SkipForward className="w-4 h-4" />
            </button>

            <div className="font-mono text-zinc-300 ml-2">
              <span className="text-amber-400 font-bold">{formatSeconds(currentTime)}</span>
              <span className="text-zinc-500"> / {formatSeconds(totalDuration)}</span>
            </div>
          </div>

          {/* Quick Visual Toggles */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowMasksOverlay(!showMasksOverlay)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition ${
                showMasksOverlay
                  ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                  : 'bg-zinc-900 border-zinc-800 text-zinc-400'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{isMy ? 'စာသားဝေဝါးမှု ပြသမည်' : 'Show Text Masks'}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsMuted(!isMuted)}
              className="p-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 rounded-lg border border-zinc-800 transition"
              title={isMuted ? 'Unmute' : 'Mute'}
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={handleToggleFullscreen}
              className="p-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 rounded-lg border border-zinc-800 transition"
              title="Fullscreen"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

function formatSeconds(secs: number): string {
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
