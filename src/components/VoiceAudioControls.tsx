import React from 'react';
import {
  Mic,
  Volume2,
  Sliders,
  Sparkles,
  Music,
  Play,
  VolumeX,
  Radio
} from 'lucide-react';
import {
  VoiceSettings,
  VoiceCharacter,
  OriginalAudioMode,
  AppLanguage,
  MusicTrack
} from '../types';
import { BGM_TRACKS } from '../data/demoMovies';

interface VoiceAudioControlsProps {
  language: AppLanguage;
  voiceSettings: VoiceSettings;
  originalAudioMode: OriginalAudioMode;
  originalAudioVolume: number;
  selectedBgm: MusicTrack | null;
  bgmVolume: number;
  isPlayingPreview: boolean;
  onUpdateVoice: (updates: Partial<VoiceSettings>) => void;
  onUpdateOriginalAudio: (mode: OriginalAudioMode, volume: number) => void;
  onUpdateBgm: (track: MusicTrack | null, volume: number) => void;
  onTestVoice: () => void;
  onTestBgm: (genre: any) => void;
}

const MYANMAR_VOICES: { id: VoiceCharacter; name: string; desc: string; icon: string }[] = [
  { id: 'my-male-cinematic', name: 'ဦးမင်းသူ (U Min Thu)', desc: 'ရုပ်ရှင်ဆန်သော အသံနက် (Cinematic Deep)', icon: '🎙️' },
  { id: 'my-female-calm', name: 'ဒေါ်ခင်ခင် (Daw Khin Khin)', desc: 'တည်ငြိမ်အေးဆေးသော ပုံပြင်ပြောသံ (Calm Storyteller)', icon: '🌸' },
  { id: 'my-male-energetic', name: 'ကိုကျော် (Ko Kyaw)', desc: 'တက်ကြွသွက်လက်သော အက်ရှင်အသံ (Energetic Action)', icon: '⚡' },
  { id: 'my-female-emotional', name: 'မသီတာ (Ma Thidar)', desc: 'ခံစားချက်ပြင်းပြသော ဒရာမာအသံ (Emotional Drama)', icon: '✨' },
];

const ENGLISH_VOICES: { id: VoiceCharacter; name: string; desc: string; icon: string }[] = [
  { id: 'en-male-cinematic', name: 'Arthur Vance', desc: 'Epic Cinematic Narrator', icon: '🎬' },
  { id: 'en-female-doc', name: 'Victoria Stone', desc: 'Clear Documentary Voice', icon: '🎙️' },
  { id: 'en-male-suspense', name: 'Marcus Blackwood', desc: 'Deep Mystery & Suspense', icon: '🔥' },
];

export const VoiceAudioControls: React.FC<VoiceAudioControlsProps> = ({
  language,
  voiceSettings,
  originalAudioMode,
  originalAudioVolume,
  selectedBgm,
  bgmVolume,
  isPlayingPreview,
  onUpdateVoice,
  onUpdateOriginalAudio,
  onUpdateBgm,
  onTestVoice,
  onTestBgm,
}) => {
  const isMy = language === 'my';
  const currentVoiceList = isMy ? MYANMAR_VOICES : ENGLISH_VOICES;

  return (
    <div className="w-full bg-zinc-900/80 border border-zinc-800 rounded-2xl p-6 shadow-xl backdrop-blur-md">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-5 border-b border-zinc-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-amber-500/10 text-amber-400 rounded-lg border border-amber-500/20">
              <Mic className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-bold text-white tracking-wide">
              {isMy ? '🎙️ မြန်မာ AI အသံနှင့် နောက်ခံတီးလုံး (AI Voice & Audio)' : '🎙️ AI Voice & Audio Controls'}
            </h2>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            {isMy
              ? 'ရုပ်ရှင်ဆန်သော မြန်မာ/အင်္ဂလိပ် အသံသရုပ်ဆောင်များနှင့် မူရင်းအသံ လျှော့ချ/ပိတ်ခြင်း စနစ်'
              : 'Cinematic AI voice-over narration, dynamic background music ducking, and original audio mixing.'}
          </p>
        </div>

        {/* Test Voice Sample Button */}
        <button
          id="btn-test-voice-sample"
          type="button"
          onClick={onTestVoice}
          className="flex items-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold rounded-xl text-xs shadow-lg shadow-amber-500/20 transition transform active:scale-95"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>{isMy ? '🔊 အသံနမူနာ စမ်းသပ်မည်' : '🔊 Test Voice Sample'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
        {/* Left: Voice Selection & Character Cards */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>{isMy ? 'အသံရွေးချယ်မှု (Voice Characters)' : 'AI Voice Character'}</span>
            </label>
            <span className="text-[11px] text-zinc-400">
              {isMy ? 'သဘာဝကျသော အသံထွက်' : 'Natural Neural Synthesis'}
            </span>
          </div>

          {/* Voice Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {currentVoiceList.map((v) => {
              const isSelected = voiceSettings.character === v.id;
              return (
                <div
                  key={v.id}
                  onClick={() => onUpdateVoice({ character: v.id })}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all flex items-start gap-3 ${
                    isSelected
                      ? 'bg-amber-500/15 border-amber-500 text-white shadow-md shadow-amber-500/10 ring-1 ring-amber-500/50'
                      : 'bg-zinc-950/60 border-zinc-800 text-zinc-300 hover:border-zinc-700 hover:bg-zinc-800/40'
                  }`}
                >
                  <span className="text-2xl p-1 bg-zinc-900 rounded-lg border border-zinc-800">
                    {v.icon}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold text-white flex items-center justify-between">
                      <span className="truncate">{v.name}</span>
                      {isSelected && (
                        <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                      )}
                    </div>
                    <div className="text-[11px] text-zinc-400 mt-0.5 leading-tight">
                      {v.desc}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Voice Fine-Tuning Sliders */}
          <div className="bg-zinc-950/70 border border-zinc-800 rounded-xl p-4 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-amber-400" />
              <span>{isMy ? 'အသံ အသေးစိတ် ချိန်ညှိချက်များ' : 'Voice Fine-Tuning'}</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Voice Speed */}
              <div>
                <div className="flex justify-between text-xs text-zinc-300 mb-1">
                  <span>{isMy ? 'အသံ အမြန်နှုန်း (Speed)' : 'Voice Speed'}</span>
                  <span className="text-amber-400 font-mono">{voiceSettings.speed}x</span>
                </div>
                <input
                  type="range"
                  min="0.75"
                  max="1.35"
                  step="0.05"
                  value={voiceSettings.speed}
                  onChange={(e) => onUpdateVoice({ speed: Number(e.target.value) })}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>

              {/* Voice Pitch */}
              <div>
                <div className="flex justify-between text-xs text-zinc-300 mb-1">
                  <span>{isMy ? 'အသံ အနိမ့်အမြင့် (Pitch)' : 'Pitch Tone'}</span>
                  <span className="text-amber-400 font-mono">{voiceSettings.pitch}x</span>
                </div>
                <input
                  type="range"
                  min="0.8"
                  max="1.25"
                  step="0.05"
                  value={voiceSettings.pitch}
                  onChange={(e) => onUpdateVoice({ pitch: Number(e.target.value) })}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>

              {/* Voice Volume */}
              <div>
                <div className="flex justify-between text-xs text-zinc-300 mb-1">
                  <span>{isMy ? 'အသံကျယ်အား (Volume)' : 'Narrator Volume'}</span>
                  <span className="text-amber-400 font-mono">{voiceSettings.volume}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={voiceSettings.volume}
                  onChange={(e) => onUpdateVoice({ volume: Number(e.target.value) })}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>

              {/* Pause Duration */}
              <div>
                <div className="flex justify-between text-xs text-zinc-300 mb-1">
                  <span>{isMy ? 'စာကြောင်းကြား ရပ်နားချိန် (Pause)' : 'Pause Duration'}</span>
                  <span className="text-amber-400 font-mono">{voiceSettings.pauseDuration}s</span>
                </div>
                <input
                  type="range"
                  min="0.2"
                  max="1.0"
                  step="0.1"
                  value={voiceSettings.pauseDuration}
                  onChange={(e) => onUpdateVoice({ pauseDuration: Number(e.target.value) })}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right: Audio Handling & Background Music */}
        <div className="lg:col-span-5 space-y-4">
          {/* Original Audio Handling Mode */}
          <div className="bg-zinc-950/70 border border-zinc-800 rounded-xl p-4 space-y-3">
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Volume2 className="w-3.5 h-3.5 text-amber-400" />
                <span>{isMy ? 'မူရင်းရုပ်ရှင် အသံ ကိုင်တွယ်မှု' : 'Original Movie Audio Handling'}</span>
              </span>
            </label>

            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'mute' as OriginalAudioMode, labelMy: 'အသံပိတ် (Mute)', labelEn: 'Mute Original' },
                { id: 'lower' as OriginalAudioMode, labelMy: 'လျှော့မည် (Lower)', labelEn: 'Lower (Duck)' },
                { id: 'keep' as OriginalAudioMode, labelMy: 'မူရင်းအတိုင်း (Keep)', labelEn: 'Keep Original' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onUpdateOriginalAudio(item.id, originalAudioVolume)}
                  className={`py-2 px-2 rounded-lg text-xs font-medium border transition text-center ${
                    originalAudioMode === item.id
                      ? 'bg-amber-500 text-zinc-950 font-bold border-amber-400 shadow'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                  }`}
                >
                  {isMy ? item.labelMy : item.labelEn}
                </button>
              ))}
            </div>

            {originalAudioMode === 'lower' && (
              <div className="pt-2">
                <div className="flex justify-between text-[11px] text-zinc-400 mb-1">
                  <span>{isMy ? 'မူရင်းအသံ ရာခိုင်နှုန်း:' : 'Original Audio Volume:'}</span>
                  <span className="text-amber-400 font-mono">{originalAudioVolume}%</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="40"
                  value={originalAudioVolume}
                  onChange={(e) => onUpdateOriginalAudio('lower', Number(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>
            )}
          </div>

          {/* Background Music (BGM) */}
          <div className="bg-zinc-950/70 border border-zinc-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
                <Music className="w-3.5 h-3.5 text-amber-400" />
                <span>{isMy ? 'နောက်ခံ တီးလုံး (Cinematic BGM)' : 'Background Music'}</span>
              </label>
              <button
                type="button"
                onClick={() => onUpdateBgm(null, bgmVolume)}
                className="text-[10px] text-zinc-400 hover:text-red-400 transition flex items-center gap-1"
              >
                <VolumeX className="w-3 h-3" />
                <span>{isMy ? 'တီးလုံးမသုံးပါ' : 'No Music'}</span>
              </button>
            </div>

            <div className="space-y-2">
              {BGM_TRACKS.map((track) => {
                const isSelected = selectedBgm?.id === track.id;
                return (
                  <div
                    key={track.id}
                    onClick={() => {
                      onUpdateBgm(track, bgmVolume);
                      onTestBgm(track.genre);
                    }}
                    className={`p-2.5 rounded-lg border cursor-pointer transition flex items-center justify-between text-xs ${
                      isSelected
                        ? 'bg-amber-500/15 border-amber-500 text-amber-300 font-medium'
                        : 'bg-zinc-900/80 border-zinc-800/80 text-zinc-300 hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <Radio className={`w-3.5 h-3.5 ${isSelected ? 'text-amber-400 animate-pulse' : 'text-zinc-500'}`} />
                      <span className="truncate">{isMy ? track.titleMy : track.titleEn}</span>
                    </div>
                    <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400 border border-zinc-700 ml-2">
                      {track.genre}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* BGM Volume */}
            {selectedBgm && (
              <div className="pt-2 border-t border-zinc-800/80">
                <div className="flex justify-between text-[11px] text-zinc-400 mb-1">
                  <span>{isMy ? 'တီးလုံးအသံကျယ်အား:' : 'BGM Volume:'}</span>
                  <span className="text-amber-400 font-mono">{bgmVolume}%</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="80"
                  value={bgmVolume}
                  onChange={(e) => onUpdateBgm(selectedBgm, Number(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
