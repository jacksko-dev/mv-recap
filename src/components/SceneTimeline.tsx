import React, { useState } from 'react';
import {
  Film,
  Scissors,
  Trash2,
  MoveRight,
  MoveLeft,
  ZoomIn,
  Sparkles,
  Layers,
  Mic,
  FileText,
  Music,
  Maximize2,
  ChevronRight,
  ChevronLeft
} from 'lucide-react';
import { SceneClip, AppLanguage } from '../types';

interface SceneTimelineProps {
  language: AppLanguage;
  scenes: SceneClip[];
  selectedSceneIndex: number;
  currentTime: number;
  totalDuration: number;
  onSelectSceneIndex: (index: number) => void;
  onSeekTime: (time: number) => void;
  onUpdateScene: (sceneId: string, updates: Partial<SceneClip>) => void;
  onDeleteScene: (sceneId: string) => void;
  onSplitScene: (sceneId: string, splitTime: number) => void;
  onReorderScene: (index: number, direction: 'left' | 'right') => void;
}

export const SceneTimeline: React.FC<SceneTimelineProps> = ({
  language,
  scenes,
  selectedSceneIndex,
  currentTime,
  totalDuration,
  onSelectSceneIndex,
  onSeekTime,
  onUpdateScene,
  onDeleteScene,
  onSplitScene,
  onReorderScene,
}) => {
  const isMy = language === 'my';
  const selectedScene = scenes[selectedSceneIndex] || scenes[0];

  const handleTimelineClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const ratio = Math.max(0, Math.min(1, clickX / rect.width));
    const targetTime = ratio * totalDuration;
    onSeekTime(targetTime);
  };

  const playheadPercent = totalDuration > 0 ? (currentTime / totalDuration) * 100 : 0;

  return (
    <div className="w-full bg-zinc-900/90 border border-zinc-800 rounded-2xl p-6 shadow-xl backdrop-blur-md">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-zinc-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-amber-500/10 text-amber-400 rounded-lg border border-amber-500/20">
              <Film className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-bold text-white tracking-wide">
              {isMy ? 'ပရော်ဖက်ရှင်နယ် တည်းဖြတ်မှု Timeline (Multi-Layer Timeline)' : 'Professional Video Timeline'}
            </h2>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            {isMy
              ? 'အခန်းများကို ဖြတ်တောက်ခြင်း (Split)၊ နေရာပြောင်းခြင်း (Reorder)၊ ချဲ့ခြင်း (Zoom) နှင့် Transitions ထည့်သွင်းနိုင်ပါသည်'
              : 'Interactive multi-track editor: Video scenes, AI Voiceover, Subtitles, and Background Music.'}
          </p>
        </div>

        {/* Action Controls for Active Scene */}
        {selectedScene && (
          <div className="flex items-center gap-2">
            <button
              id="btn-split-scene"
              type="button"
              onClick={() => onSplitScene(selectedScene.id, currentTime)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 hover:text-white rounded-lg text-xs font-medium border border-zinc-700 transition"
              title="Split scene at current playhead"
            >
              <Scissors className="w-3.5 h-3.5 text-amber-400" />
              <span>{isMy ? 'ဖြတ်မည် (Split)' : 'Split'}</span>
            </button>

            <button
              type="button"
              onClick={() => onReorderScene(selectedSceneIndex, 'left')}
              disabled={selectedSceneIndex === 0}
              className="p-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-lg text-xs border border-zinc-700 disabled:opacity-40"
              title="Move Scene Left"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => onReorderScene(selectedSceneIndex, 'right')}
              disabled={selectedSceneIndex === scenes.length - 1}
              className="p-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-lg text-xs border border-zinc-700 disabled:opacity-40"
              title="Move Scene Right"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => onDeleteScene(selectedScene.id)}
              disabled={scenes.length <= 1}
              className="p-1.5 bg-zinc-800 hover:bg-red-500/20 text-zinc-400 hover:text-red-400 rounded-lg text-xs border border-zinc-700 disabled:opacity-40 transition"
              title="Delete Scene"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Interactive Timeline Container */}
      <div className="relative mt-6 pt-4 pb-2 select-none">
        {/* Playhead Time Ruler */}
        <div className="flex justify-between text-[11px] font-mono text-zinc-400 pb-1.5 px-2">
          <span>00:00</span>
          <span>{Math.round(totalDuration / 2)}s</span>
          <span>{Math.round(totalDuration)}s</span>
        </div>

        {/* Global Timeline Area with Scrubbing */}
        <div
          id="timeline-track-area"
          onClick={handleTimelineClick}
          className="relative bg-zinc-950 rounded-2xl border border-zinc-800 p-3 space-y-3 cursor-pointer overflow-hidden"
        >
          {/* Vertical Playhead Needle */}
          <div
            className="absolute top-0 bottom-0 z-30 w-0.5 bg-amber-400 pointer-events-none shadow-[0_0_8px_rgba(251,191,36,0.8)]"
            style={{ left: `${playheadPercent}%` }}
          >
            <div className="w-3.5 h-3.5 bg-amber-400 text-zinc-950 rounded-full -ml-[6px] -mt-1 flex items-center justify-center text-[8px] font-bold shadow-md">
              ▼
            </div>
          </div>

          {/* TRACK 1: Video Scene Blocks */}
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-zinc-400 px-1">
              <Film className="w-3.5 h-3.5 text-amber-400" />
              <span>{isMy ? 'ဗီဒီယို အခန်းများ (Video Scenes Track)' : 'Video Scenes Track'}</span>
            </div>

            <div className="flex gap-2 w-full h-14">
              {scenes.map((scene, idx) => {
                const isSelected = idx === selectedSceneIndex;
                const widthPercent = totalDuration > 0 ? (scene.duration / totalDuration) * 100 : 20;

                return (
                  <div
                    key={scene.id}
                    id={`timeline-scene-${scene.id}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectSceneIndex(idx);
                      onSeekTime(scene.startTime);
                    }}
                    style={{ width: `${Math.max(10, widthPercent)}%` }}
                    className={`relative rounded-xl p-2 flex flex-col justify-between transition-all border group ${
                      isSelected
                        ? 'bg-amber-500/20 border-amber-400 text-white shadow-lg ring-1 ring-amber-400'
                        : 'bg-zinc-900/90 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[11px] font-bold truncate">
                        {isMy ? `အခန်း ${scene.sceneNumber}` : `Scene ${scene.sceneNumber}`}
                      </span>
                      <span className="text-[10px] font-mono text-zinc-400">
                        {scene.duration}s
                      </span>
                    </div>

                    <div className="text-[10px] text-zinc-300 truncate font-burmese">
                      {isMy ? scene.titleMy.split('-')[1] || scene.titleMy : scene.titleEn}
                    </div>

                    {/* Transition badge if present */}
                    {scene.transition && scene.transition !== 'none' && (
                      <div className="absolute right-1 bottom-1 text-[9px] px-1 py-0.2 bg-zinc-800 text-amber-300 rounded font-mono">
                        {scene.transition}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* TRACK 2: AI Voice Track */}
          <div className="space-y-1 pt-1">
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-amber-400/90 px-1">
              <Mic className="w-3.5 h-3.5 text-amber-400" />
              <span>{isMy ? '🎙️ AI အသံသွင်းလိုင်း (AI Voiceover Track)' : '🎙️ AI Voice Layer'}</span>
            </div>

            <div className="w-full h-8 bg-amber-500/10 border border-amber-500/20 rounded-xl px-3 flex items-center gap-3 overflow-hidden">
              <div className="flex items-center gap-1 w-full opacity-80">
                {Array.from({ length: 48 }).map((_, i) => (
                  <div
                    key={i}
                    className="flex-1 bg-amber-400 rounded-full"
                    style={{
                      height: `${15 + Math.sin(i * 0.8) * 12 + ((i % 3) * 6)}px`,
                      opacity: i % 7 === 0 ? 0.2 : 0.85,
                    }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* TRACK 3: Subtitle Track */}
          <div className="space-y-1 pt-1">
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-zinc-400 px-1">
              <FileText className="w-3.5 h-3.5 text-blue-400" />
              <span>{isMy ? '📝 စာတန်းထိုးလိုင်း (Subtitle Track)' : '📝 Subtitle Layer'}</span>
            </div>

            <div className="flex gap-2 w-full h-7">
              {scenes.map((scene) => {
                const widthPercent = totalDuration > 0 ? (scene.duration / totalDuration) * 100 : 20;
                return (
                  <div
                    key={scene.id}
                    style={{ width: `${Math.max(10, widthPercent)}%` }}
                    className="h-full bg-blue-500/10 border border-blue-500/30 rounded-lg px-2 flex items-center justify-center text-[10px] text-blue-300 font-mono truncate"
                  >
                    📝 Sub {scene.sceneNumber}
                  </div>
                );
              })}
            </div>
          </div>

          {/* TRACK 4: Background Music Track */}
          <div className="space-y-1 pt-1">
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-zinc-400 px-1">
              <Music className="w-3.5 h-3.5 text-emerald-400" />
              <span>{isMy ? '🎵 နောက်ခံတီးလုံးလိုင်း (BGM Track)' : '🎵 Music Layer'}</span>
            </div>

            <div className="w-full h-7 bg-emerald-500/10 border border-emerald-500/30 rounded-lg px-3 flex items-center justify-between text-[10px] text-emerald-300 font-mono">
              <span className="flex items-center gap-1.5">
                <Music className="w-3 h-3 text-emerald-400" />
                <span>Cinematic Score (Ducked during narration)</span>
              </span>
              <span>100% Synced</span>
            </div>
          </div>
        </div>
      </div>

      {/* Scene Settings (Transformative Tools: Zoom, Transitions, Color Grade) */}
      {selectedScene && (
        <div className="mt-5 p-4 bg-zinc-950/60 rounded-xl border border-zinc-800/80">
          <div className="text-xs font-bold uppercase tracking-wider text-zinc-300 mb-3 flex items-center gap-2">
            <Layers className="w-4 h-4 text-amber-400" />
            <span>
              {isMy
                ? `အခန်း (${selectedScene.sceneNumber}) ၏ ရုပ်ရှင်ဆန်သော ပြင်ဆင်မှုများ`
                : `Scene ${selectedScene.sceneNumber} Cinematic Transforms`}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Color Grade */}
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Color Grade</label>
              <select
                value={selectedScene.colorGrade}
                onChange={(e) => onUpdateScene(selectedScene.id, { colorGrade: e.target.value as any })}
                className="w-full bg-zinc-900 border border-zinc-700 text-white rounded-lg px-2.5 py-1.5 text-xs"
              >
                <option value="none">Normal / Original</option>
                <option value="cinematic">Cinematic 2.35:1 High Contrast</option>
                <option value="teal_orange">Teal & Orange Hollywood</option>
                <option value="dark_suspense">Dark Suspense Thriller</option>
                <option value="vintage">Warm Vintage Classic</option>
              </select>
            </div>

            {/* Transitions */}
            <div>
              <label className="block text-xs text-zinc-400 mb-1">Transition</label>
              <select
                value={selectedScene.transition}
                onChange={(e) => onUpdateScene(selectedScene.id, { transition: e.target.value as any })}
                className="w-full bg-zinc-900 border border-zinc-700 text-white rounded-lg px-2.5 py-1.5 text-xs"
              >
                <option value="none">Cut / Direct</option>
                <option value="dissolve">Cross Dissolve</option>
                <option value="fade_black">Fade to Black</option>
                <option value="whip_pan">Whip Pan Fast</option>
                <option value="zoom_in">Cinematic Zoom In</option>
              </select>
            </div>

            {/* Zoom / Ken Burns */}
            <div>
              <div className="flex justify-between text-xs text-zinc-400 mb-1">
                <span>Ken Burns Zoom</span>
                <span className="text-amber-400">{selectedScene.zoomLevel.toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min="1.0"
                max="1.5"
                step="0.05"
                value={selectedScene.zoomLevel}
                onChange={(e) => onUpdateScene(selectedScene.id, { zoomLevel: Number(e.target.value) })}
                className="w-full accent-amber-500"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
