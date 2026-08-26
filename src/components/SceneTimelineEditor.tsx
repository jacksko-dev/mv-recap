import React, { useState } from 'react';
import {
  Film,
  Scissors,
  Trash2,
  MoveLeft,
  MoveRight,
  ZoomIn,
  Crop,
  Layers,
  Sparkles,
  Mic,
  Subtitles,
  Music,
  Plus,
  Play,
  Pause,
  Maximize2
} from 'lucide-react';
import { SceneClip, AppLanguage, MusicTrack } from '../types';

interface SceneTimelineEditorProps {
  language: AppLanguage;
  scenes: SceneClip[];
  selectedSceneIndex: number;
  currentTime: number;
  totalDuration: number;
  isPlaying: boolean;
  selectedBgm: MusicTrack | null;
  onSelectScene: (index: number) => void;
  onSeek: (time: number) => void;
  onTogglePlay: () => void;
  onSplitScene: (sceneIndex: number) => void;
  onDeleteScene: (sceneIndex: number) => void;
  onReorderScene: (fromIndex: number, toIndex: number) => void;
  onUpdateScene: (sceneId: string, updates: Partial<SceneClip>) => void;
  onAddScene: () => void;
}

export const SceneTimelineEditor: React.FC<SceneTimelineEditorProps> = ({
  language,
  scenes,
  selectedSceneIndex,
  currentTime,
  totalDuration,
  isPlaying,
  selectedBgm,
  onSelectScene,
  onSeek,
  onTogglePlay,
  onSplitScene,
  onDeleteScene,
  onReorderScene,
  onUpdateScene,
  onAddScene,
}) => {
  const isMy = language === 'my';
  const activeScene = scenes[selectedSceneIndex] || scenes[0];

  // Calculate timeline playhead percentage
  const playheadPercent = totalDuration > 0 ? (currentTime / totalDuration) * 100 : 0;

  return (
    <div className="w-full bg-zinc-900/90 border border-zinc-800 rounded-2xl p-6 shadow-xl backdrop-blur-md">
      {/* Timeline Controls & Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-zinc-800">
        <div className="flex items-center gap-3">
          <span className="p-2 bg-amber-500/10 text-amber-400 rounded-lg border border-amber-500/20">
            <Film className="w-5 h-5" />
          </span>
          <div>
            <h2 className="text-lg font-bold text-white tracking-wide flex items-center gap-2">
              <span>{isMy ? '🎬 စမတ် အခန်း တည်းဖြတ်မှုနှင့် အချိန်မှတ်တမ်း (Timeline)' : '🎬 Smart Scene Timeline Editor'}</span>
              <span className="text-xs font-mono font-normal text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                {scenes.length} Scenes
              </span>
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              {isMy
                ? 'အခန်းများကို ခွဲထုတ်ခြင်း၊ နေရာရွှေ့ခြင်း၊ အသံနှင့် စာတန်းထိုး အလွှာများကို စိတ်ကြိုက်ပြင်ဆင်နိုင်ပါသည်'
                : 'Multi-layer timeline: Video cuts, AI voice track, Subtitle track, and BGM audio layer.'}
            </p>
          </div>
        </div>

        {/* Global Playback & Timecode */}
        <div className="flex items-center gap-3">
          <div className="font-mono text-xs bg-zinc-950 px-3 py-1.5 rounded-lg border border-zinc-800 text-zinc-300">
            <span className="text-amber-400 font-bold">{formatDuration(currentTime)}</span>
            <span className="text-zinc-500"> / {formatDuration(totalDuration)}</span>
          </div>

          <button
            type="button"
            onClick={onTogglePlay}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold rounded-xl text-xs shadow-md transition transform active:scale-95"
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5 fill-current" />
                <span>{isMy ? 'ခေတ္တရပ်' : 'Pause'}</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{isMy ? 'ဖွင့်မည်' : 'Play'}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Selected Scene Quick Action Bar */}
      {activeScene && (
        <div className="my-4 p-3 bg-zinc-950/70 rounded-xl border border-zinc-800/90 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 bg-amber-500/20 text-amber-300 font-mono font-bold rounded">
              Scene {String(activeScene.sceneNumber).padStart(2, '0')}
            </span>
            <span className="font-semibold text-white">
              {isMy ? activeScene.titleMy : activeScene.titleEn}
            </span>
            <span className="text-zinc-500 font-mono">
              ({activeScene.duration}s | {activeScene.startTime}s - {activeScene.endTime}s)
            </span>
          </div>

          {/* Quick Scene Editing Tools */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onSplitScene(selectedSceneIndex)}
              className="flex items-center gap-1 px-2.5 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 hover:text-white rounded-lg border border-zinc-700 transition"
              title="Split this scene at current playhead"
            >
              <Scissors className="w-3.5 h-3.5 text-amber-400" />
              <span>{isMy ? 'အခန်းခွဲမည်' : 'Split'}</span>
            </button>

            <button
              type="button"
              disabled={selectedSceneIndex === 0}
              onClick={() => onReorderScene(selectedSceneIndex, selectedSceneIndex - 1)}
              className="p-1.5 bg-zinc-800 hover:bg-zinc-700 disabled:opacity-30 text-zinc-300 rounded-lg border border-zinc-700 transition"
              title="Move Scene Left"
            >
              <MoveLeft className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              disabled={selectedSceneIndex === scenes.length - 1}
              onClick={() => onReorderScene(selectedSceneIndex, selectedSceneIndex + 1)}
              className="p-1.5 bg-zinc-800 hover:bg-zinc-700 disabled:opacity-30 text-zinc-300 rounded-lg border border-zinc-700 transition"
              title="Move Scene Right"
            >
              <MoveRight className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              disabled={scenes.length <= 1}
              onClick={() => onDeleteScene(selectedSceneIndex)}
              className="p-1.5 bg-zinc-800 hover:bg-red-500/20 text-zinc-400 hover:text-red-400 disabled:opacity-30 rounded-lg border border-zinc-700 transition"
              title="Delete Scene"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Multi-Layer Visual Timeline Canvas */}
      <div className="relative mt-4 bg-zinc-950 rounded-xl border border-zinc-800 p-4 select-none overflow-x-auto">
        {/* Playhead Marker */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-amber-400 z-30 pointer-events-none transition-all duration-75"
          style={{ left: `${Math.min(100, Math.max(0, playheadPercent))}%` }}
        >
          <div className="w-3 h-3 bg-amber-400 rotate-45 -ml-[5px] -mt-1 rounded-xs shadow-lg shadow-amber-400/50" />
        </div>

        <div className="space-y-3 min-w-[700px]">
          {/* TRACK 1: Video Scene Clips Strip */}
          <div>
            <div className="text-[11px] font-bold text-zinc-400 mb-1.5 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Film className="w-3 h-3 text-amber-400" />
                <span>VIDEO CLIPS & SCENE CUTS</span>
              </span>
              <span className="text-[10px] text-zinc-500">Click a clip to select / edit</span>
            </div>

            <div className="flex gap-1.5 w-full">
              {scenes.map((scene, idx) => {
                const isSelected = idx === selectedSceneIndex;
                const widthPercent = totalDuration > 0 ? (scene.duration / totalDuration) * 100 : 100 / scenes.length;

                return (
                  <div
                    key={scene.id}
                    onClick={() => {
                      onSelectScene(idx);
                      onSeek(scene.startTime);
                    }}
                    style={{ width: `${Math.max(8, widthPercent)}%` }}
                    className={`h-16 rounded-xl border cursor-pointer p-2 flex flex-col justify-between transition-all relative overflow-hidden group ${
                      isSelected
                        ? 'bg-amber-500/20 border-amber-400 ring-2 ring-amber-400/30'
                        : 'bg-zinc-900 border-zinc-700/80 hover:border-zinc-500 hover:bg-zinc-800/80'
                    }`}
                  >
                    {/* Scene Number & Type Badge */}
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold text-amber-300">
                        S{String(scene.sceneNumber).padStart(2, '0')}
                      </span>
                      <span className="text-[9px] uppercase px-1 rounded bg-zinc-950/80 text-zinc-400 border border-zinc-800">
                        {scene.type}
                      </span>
                    </div>

                    {/* Title */}
                    <div className="text-[11px] font-semibold text-zinc-200 truncate group-hover:text-white">
                      {isMy ? scene.titleMy.replace(/^အခန်း\s*\d+\s*-\s*/, '') : scene.titleEn.replace(/^Scene\s*\d+\s*-\s*/, '')}
                    </div>

                    {/* Duration / Transition indicator */}
                    <div className="flex items-center justify-between text-[9px] text-zinc-400 font-mono">
                      <span>{scene.duration}s</span>
                      {scene.transition !== 'none' && (
                        <span className="text-amber-400/80">⚡ {scene.transition}</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* TRACK 2: AI Voice Narration Track */}
          <div>
            <div className="text-[11px] font-bold text-zinc-400 mb-1 flex items-center gap-1.5">
              <Mic className="w-3 h-3 text-cyan-400" />
              <span>🎙️ AI VOICE NARRATION TRACK</span>
            </div>

            <div className="flex gap-1.5 w-full">
              {scenes.map((scene, idx) => {
                const widthPercent = totalDuration > 0 ? (scene.duration / totalDuration) * 100 : 100 / scenes.length;
                const isSelected = idx === selectedSceneIndex;

                return (
                  <div
                    key={`voice-${scene.id}`}
                    style={{ width: `${Math.max(8, widthPercent)}%` }}
                    className={`h-9 rounded-lg border px-2 py-1 flex items-center gap-2 overflow-hidden text-xs transition ${
                      isSelected
                        ? 'bg-cyan-950/40 border-cyan-500 text-cyan-200'
                        : 'bg-zinc-900/90 border-zinc-800 text-zinc-400'
                    }`}
                  >
                    <div className="flex items-center gap-0.5">
                      <span className="w-1 h-3 bg-cyan-400/80 rounded-full animate-pulse" />
                      <span className="w-1 h-4 bg-cyan-400/80 rounded-full" />
                      <span className="w-1 h-2 bg-cyan-400/80 rounded-full" />
                    </div>
                    <span className="truncate text-[10px] font-mono">
                      {isMy ? scene.narrationMy : scene.narrationEn}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* TRACK 3: Subtitles Track */}
          <div>
            <div className="text-[11px] font-bold text-zinc-400 mb-1 flex items-center gap-1.5">
              <Subtitles className="w-3 h-3 text-emerald-400" />
              <span>📝 SYNCHRONIZED SUBTITLES TRACK</span>
            </div>

            <div className="flex gap-1.5 w-full">
              {scenes.map((scene, idx) => {
                const widthPercent = totalDuration > 0 ? (scene.duration / totalDuration) * 100 : 100 / scenes.length;
                const isSelected = idx === selectedSceneIndex;

                return (
                  <div
                    key={`sub-${scene.id}`}
                    style={{ width: `${Math.max(8, widthPercent)}%` }}
                    className={`h-8 rounded-lg border px-2 py-1 flex items-center overflow-hidden text-xs transition ${
                      isSelected
                        ? 'bg-emerald-950/40 border-emerald-500 text-emerald-200'
                        : 'bg-zinc-900/80 border-zinc-800 text-zinc-400'
                    }`}
                  >
                    <span className="truncate text-[10px] font-burmese">
                      {isMy ? scene.narrationMy : scene.narrationEn}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* TRACK 4: Background Music Track */}
          <div>
            <div className="text-[11px] font-bold text-zinc-400 mb-1 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Music className="w-3 h-3 text-purple-400" />
                <span>🎵 BACKGROUND MUSIC (BGM DUCKING)</span>
              </span>
              <span className="text-[10px] text-purple-300 font-mono">
                {selectedBgm ? selectedBgm.titleEn : 'No BGM Attached'}
              </span>
            </div>

            <div className="w-full h-8 rounded-lg bg-purple-950/30 border border-purple-800/40 px-3 flex items-center justify-between text-xs text-purple-300">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1">
                  <span className="w-1.5 h-3 bg-purple-400/80 rounded-full" />
                  <span className="w-1.5 h-4 bg-purple-400/80 rounded-full" />
                  <span className="w-1.5 h-2 bg-purple-400/80 rounded-full" />
                  <span className="w-1.5 h-5 bg-purple-400/80 rounded-full" />
                </div>
                <span className="text-[11px]">
                  {selectedBgm ? (isMy ? selectedBgm.titleMy : selectedBgm.titleEn) : 'Auto Ducking Active (-60% on narration)'}
                </span>
              </div>
              <span className="text-[10px] text-purple-400 uppercase font-mono">
                Audio Ducking On
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
