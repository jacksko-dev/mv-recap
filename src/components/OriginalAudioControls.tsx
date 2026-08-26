import React from 'react';
import { Volume2, VolumeX, Volume1, Music, Sliders, Check } from 'lucide-react';
import { OriginalAudioMode, MusicTrack, AppLanguage } from '../types';
import { BGM_TRACKS } from '../data/demoMovies';

interface OriginalAudioControlsProps {
  language: AppLanguage;
  audioMode: OriginalAudioMode;
  audioVolume: number;
  selectedBgm: MusicTrack | null;
  bgmVolume: number;
  onUpdateAudioMode: (mode: OriginalAudioMode) => void;
  onUpdateAudioVolume: (vol: number) => void;
  onSelectBgm: (bgm: MusicTrack | null) => void;
  onUpdateBgmVolume: (vol: number) => void;
}

export const OriginalAudioControls: React.FC<OriginalAudioControlsProps> = ({
  language,
  audioMode,
  audioVolume,
  selectedBgm,
  bgmVolume,
  onUpdateAudioMode,
  onUpdateAudioVolume,
  onSelectBgm,
  onUpdateBgmVolume,
}) => {
  const isMy = language === 'my';

  return (
    <div className="w-full bg-zinc-900/80 border border-zinc-800 rounded-2xl p-6 shadow-xl backdrop-blur-md">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-5 border-b border-zinc-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-amber-500/10 text-amber-400 rounded-lg border border-amber-500/20">
              <Volume2 className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-bold text-white tracking-wide">
              {isMy ? 'မူရင်းအသံနှင့် နောက်ခံတီးလုံး (Audio Handling & BGM)' : 'Original Audio & Background Music'}
            </h2>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            {isMy
              ? 'မူရင်းရုပ်ရှင် စကားပြောများကို လျှော့ချခြင်း/ပိတ်ထားပြီး AI အသံဖြင့် အစားထိုးကာ နောက်ခံတီးလုံး ထည့်သွင်းပါသည်'
              : 'Ducks or mutes original video dialogue to focus on transformative AI narration with cinematic music scores.'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 my-6">
        {/* Original Movie Audio Handling */}
        <div className="p-5 bg-zinc-950/70 border border-zinc-800 rounded-xl space-y-4">
          <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-2">
            <Volume1 className="w-4 h-4 text-amber-400" />
            <span>{isMy ? 'မူရင်း ရုပ်ရှင်အသံ (Original Movie Audio):' : 'Original Movie Audio:'}</span>
          </label>

          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'mute' as OriginalAudioMode, labelMy: '🔇 အသံပိတ် (Mute)', labelEn: 'Mute Original', icon: VolumeX },
              { id: 'lower' as OriginalAudioMode, labelMy: '🔉 လျှော့ချ (Lower 15%)', labelEn: 'Lower Volume', icon: Volume1 },
              { id: 'keep' as OriginalAudioMode, labelMy: '🔊 မူရင်းအတိုင်း (Keep)', labelEn: 'Keep Original', icon: Volume2 },
            ].map((item) => {
              const Icon = item.icon;
              const isSelected = audioMode === item.id;
              return (
                <button
                  key={item.id}
                  id={`btn-audio-mode-${item.id}`}
                  type="button"
                  onClick={() => onUpdateAudioMode(item.id)}
                  className={`p-3 rounded-xl border text-xs font-medium transition flex flex-col items-center justify-center gap-1.5 ${
                    isSelected
                      ? 'bg-amber-500 text-zinc-950 font-bold border-amber-400 shadow-md'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{isMy ? item.labelMy : item.labelEn}</span>
                </button>
              );
            })}
          </div>

          {audioMode !== 'mute' && (
            <div>
              <div className="flex justify-between text-xs font-semibold text-zinc-300 mb-1">
                <span>{isMy ? 'မူရင်းအသံ ပမာဏ' : 'Original Audio Volume'}</span>
                <span className="font-mono text-amber-400">{audioVolume}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={audioVolume}
                onChange={(e) => onUpdateAudioVolume(Number(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />
            </div>
          )}
        </div>

        {/* Background Music Score Selection */}
        <div className="p-5 bg-zinc-950/70 border border-zinc-800 rounded-xl space-y-4">
          <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-2">
            <Music className="w-4 h-4 text-amber-400" />
            <span>{isMy ? 'ရုပ်ရှင်နောက်ခံ တီးလုံး (Cinematic BGM):' : 'Cinematic Background Music:'}</span>
          </label>

          <div className="space-y-2">
            {BGM_TRACKS.map((track) => {
              const isSelected = selectedBgm?.id === track.id;
              return (
                <div
                  key={track.id}
                  onClick={() => onSelectBgm(isSelected ? null : track)}
                  className={`p-2.5 rounded-xl border cursor-pointer transition flex items-center justify-between ${
                    isSelected
                      ? 'bg-amber-500/15 border-amber-500 text-white'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Music className={`w-4 h-4 ${isSelected ? 'text-amber-400' : 'text-zinc-500'}`} />
                    <span className="text-xs font-medium">{isMy ? track.titleMy : track.titleEn}</span>
                  </div>
                  {isSelected && <Check className="w-4 h-4 text-amber-400" />}
                </div>
              );
            })}
          </div>

          {selectedBgm && (
            <div>
              <div className="flex justify-between text-xs font-semibold text-zinc-300 mb-1">
                <span>{isMy ? 'တီးလုံး အသံပမာဏ' : 'Music Volume Level'}</span>
                <span className="font-mono text-amber-400">{bgmVolume}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={bgmVolume}
                onChange={(e) => onUpdateBgmVolume(Number(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
