import React from 'react';
import {
  Mic,
  Volume2,
  Sliders,
  Sparkles,
  Play,
  Square,
  Activity,
  Gauge,
  Music2,
  Settings
} from 'lucide-react';
import {
  VoiceCharacter,
  VoiceSettings,
  AppLanguage,
  ElevenLabsVoiceSettings
} from '../types';

interface VoiceStudioProps {
  language: AppLanguage;
  voiceSettings: VoiceSettings;
  elevenLabsSettings?: ElevenLabsVoiceSettings;
  isGeneratingVoice: boolean;
  onUpdateVoiceSettings: (updates: Partial<VoiceSettings>) => void;
  onUpdateElevenLabsSettings?: (updates: Partial<ElevenLabsVoiceSettings>) => void;
  onOpenSettings?: () => void;
  onGenerateAllVoices: () => void;
  onTestVoice: () => void;
  isPlayingPreview: boolean;
}

interface VoiceProfile {
  id: VoiceCharacter;
  nameMy: string;
  nameEn: string;
  descMy: string;
  descEn: string;
  tag: string;
  gender: 'male' | 'female';
  lang: 'my' | 'en';
}

const VOICE_PROFILES: VoiceProfile[] = [
  {
    id: 'my-male-cinematic',
    nameMy: '🇲🇲 ဦးမင်းသူ (Cinematic Deep)',
    nameEn: '🇲🇲 U Min Thu (Cinematic Deep)',
    descMy: 'ရုပ်ရှင်ဆန်ပြီး သြဇာညောင်းသော ရေဒီယိုနှင့် ရုပ်ရှင်အသံ',
    descEn: 'Deep, resonant cinematic storyteller voice',
    tag: 'Cinematic Deep',
    gender: 'male',
    lang: 'my',
  },
  {
    id: 'my-female-calm',
    nameMy: '🇲🇲 ဒေါ်ခင်ခင် (Calm Storyteller)',
    nameEn: '🇲🇲 Daw Khin Khin (Calm Storyteller)',
    descMy: 'ငြိမ်းချမ်းပြီး ကြည်လင်ပြတ်သားသော ဇာတ်လမ်းပြော အသံ',
    descEn: 'Warm, clear, and engaging storytelling voice',
    tag: 'Calm & Clear',
    gender: 'female',
    lang: 'my',
  },
  {
    id: 'my-male-energetic',
    nameMy: '🇲🇲 ကိုကျော် (Energetic Action)',
    nameEn: '🇲🇲 Ko Kyaw (Energetic Action)',
    descMy: 'သွက်လက်ပြီး စိတ်လှုပ်ရှားဖွယ် Action ဇာတ်ကားများအတွက်',
    descEn: 'High-energy, fast-paced action narration',
    tag: 'Energetic Action',
    gender: 'male',
    lang: 'my',
  },
  {
    id: 'my-female-emotional',
    nameMy: '🇲🇲 မသီတာ (Emotional Drama)',
    nameEn: '🇲🇲 Ma Thidar (Emotional Drama)',
    descMy: 'ဒရာမာနှင့် အလွမ်းဇာတ်လမ်းများအတွက် နူးညံ့သောအသံ',
    descEn: 'Expressive and touching dramatic voice',
    tag: 'Emotional Drama',
    gender: 'female',
    lang: 'my',
  },
  {
    id: 'en-male-cinematic',
    nameEn: '🇬🇧 Arthur (Epic Movie Narrator)',
    nameMy: '🇬🇧 အာသာ (Cinematic Narrator)',
    descEn: 'Authoritative, legendary Hollywood trailer voice',
    descMy: 'ဟောလိဝုဒ် စတိုင်လ် အင်္ဂလိပ် ရုပ်ရှင်အသံ',
    tag: 'Hollywood Epic',
    gender: 'male',
    lang: 'en',
  },
  {
    id: 'en-female-doc',
    nameEn: '🇬🇧 Victoria (Documentary & Mystery)',
    nameMy: '🇬🇧 ဗစ်တိုရီးယား (Documentary Voice)',
    descEn: 'Captivating, crisp British documentary narration',
    descMy: 'ကြည်လင်ပြတ်သားသော အင်္ဂလိပ် မှတ်တမ်းအသံ',
    tag: 'Documentary',
    gender: 'female',
    lang: 'en',
  },
];

export const VoiceStudio: React.FC<VoiceStudioProps> = ({
  language,
  voiceSettings,
  elevenLabsSettings,
  isGeneratingVoice,
  onUpdateVoiceSettings,
  onUpdateElevenLabsSettings,
  onOpenSettings,
  onGenerateAllVoices,
  onTestVoice,
  isPlayingPreview,
}) => {
  const isMy = language === 'my';

  return (
    <div className="w-full bg-zinc-900/80 border border-zinc-800 rounded-2xl p-6 shadow-xl backdrop-blur-md space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-5 border-b border-zinc-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-amber-500/10 text-amber-400 rounded-lg border border-amber-500/20">
              <Mic className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-bold text-white tracking-wide">
              {isMy ? '🎙️ မြန်မာ & အင်္ဂလိပ် AI အသံသွင်းခန်း (Voice Studio)' : '🎙️ Myanmar & English AI Voice Studio'}
            </h2>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            {isMy
              ? 'သဘာဝကျပြီး ရုပ်ရှင်ဆန်သော မြန်မာ/အင်္ဂလိပ် အသံဖြင့် ဇာတ်လမ်းကို အလိုအလျောက် ပြောပြပေးပါသည် (ElevenLabs & Neural TTS)'
              : 'Natural Burmese & English neural voice synthesis with pitch, speed, auto ducking, and ElevenLabs API support.'}
          </p>
        </div>

        {/* Global Action Generator & Settings */}
        <div className="flex items-center gap-2.5">
          {onOpenSettings && (
            <button
              type="button"
              onClick={onOpenSettings}
              className="flex items-center gap-1.5 px-3 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-xl text-xs font-semibold border border-zinc-700 transition"
              title="Voice API Settings"
            >
              <Settings className="w-3.5 h-3.5 text-amber-400" />
              <span>{isMy ? 'အသံ API ဆက်တင်' : 'Voice API Settings'}</span>
            </button>
          )}

          <button
            id="btn-test-voice-preview"
            type="button"
            onClick={onTestVoice}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl text-xs font-semibold border border-zinc-700 transition"
          >
            {isPlayingPreview ? (
              <>
                <Square className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                <span>{isMy ? 'ရပ်မည်' : 'Stop Test'}</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                <span>{isMy ? 'အသံ စမ်းသပ်နားထောင်မည်' : 'Test Voice Preview'}</span>
              </>
            )}
          </button>

          <button
            id="btn-generate-all-voices"
            type="button"
            disabled={isGeneratingVoice}
            onClick={onGenerateAllVoices}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 disabled:opacity-50 text-zinc-950 font-bold rounded-xl text-xs sm:text-sm shadow-lg shadow-amber-500/20 transition transform active:scale-95"
          >
            {isGeneratingVoice ? (
              <>
                <Activity className="w-4 h-4 animate-spin text-zinc-950" />
                <span>{isMy ? 'အသံဖိုင် ဖန်တီးနေသည်...' : 'Synthesizing Audio...'}</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 fill-zinc-950 text-zinc-950" />
                <span>{isMy ? 'ဇာတ်လမ်း အသံအားလုံးထုတ်ယူမည်' : 'Generate Full Voiceover'}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Voice Character Cards Selection */}
      <div className="space-y-3">
        <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-1.5">
          <Volume2 className="w-4 h-4 text-amber-400" />
          <span>{isMy ? 'အသံဇာတ်ကောင် ရွေးချယ်ပါ' : 'Select Voice Character Profile'}</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {VOICE_PROFILES.map((profile) => {
            const isSelected = voiceSettings.character === profile.id;
            return (
              <div
                key={profile.id}
                id={`voice-card-${profile.id}`}
                onClick={() => onUpdateVoiceSettings({ character: profile.id })}
                className={`p-4 rounded-xl border transition cursor-pointer relative overflow-hidden flex flex-col justify-between ${
                  isSelected
                    ? 'bg-amber-500/10 border-amber-500 ring-1 ring-amber-500/50 shadow-lg shadow-amber-500/10'
                    : 'bg-zinc-900/60 border-zinc-800 hover:border-zinc-700 hover:bg-zinc-800/40'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="font-bold text-sm text-white">
                      {isMy ? profile.nameMy : profile.nameEn}
                    </span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-zinc-800 text-amber-400 border border-zinc-700">
                      {profile.tag}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 line-clamp-2">
                    {isMy ? profile.descMy : profile.descEn}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-zinc-800/80 flex items-center justify-between text-[11px] text-zinc-400">
                  <span className="capitalize">{profile.gender} • {profile.lang === 'my' ? 'Myanmar' : 'English'}</span>
                  {isSelected && (
                    <span className="text-amber-400 font-bold flex items-center gap-1">
                      ✓ {isMy ? 'ရွေးချယ်ထားသည်' : 'Active'}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Sliders and Audio Modulation Engine */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-zinc-800">
        {/* Speed Slider */}
        <div className="bg-zinc-950/60 border border-zinc-800/80 p-4 rounded-xl space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-zinc-300 flex items-center gap-1.5">
              <Gauge className="w-3.5 h-3.5 text-amber-400" />
              {isMy ? 'အသံ အမြန်နှုန်း (Speed)' : 'Narration Speed'}
            </span>
            <span className="font-mono text-amber-400 font-bold">{voiceSettings.speed}x</span>
          </div>
          <input
            id="slider-voice-speed"
            type="range"
            min="0.75"
            max="1.5"
            step="0.05"
            value={voiceSettings.speed}
            onChange={(e) =>
              onUpdateVoiceSettings({ speed: parseFloat(e.target.value) })
            }
            className="w-full accent-amber-500 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-zinc-500">
            <span>0.75x (Slow)</span>
            <span>1.0x (Normal)</span>
            <span>1.5x (Fast Recap)</span>
          </div>
        </div>

        {/* Pitch Slider */}
        <div className="bg-zinc-950/60 border border-zinc-800/80 p-4 rounded-xl space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-zinc-300 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-amber-400" />
              {isMy ? 'အသံ အနိမ့်အမြင့် (Pitch)' : 'Voice Pitch / Tone'}
            </span>
            <span className="font-mono text-amber-400 font-bold">{voiceSettings.pitch}x</span>
          </div>
          <input
            id="slider-voice-pitch"
            type="range"
            min="0.7"
            max="1.3"
            step="0.05"
            value={voiceSettings.pitch}
            onChange={(e) =>
              onUpdateVoiceSettings({ pitch: parseFloat(e.target.value) })
            }
            className="w-full accent-amber-500 cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-zinc-500">
            <span>Deep Resonant</span>
            <span>Natural</span>
            <span>Bright</span>
          </div>
        </div>

        {/* Auto Audio Ducking & Sync */}
        <div className="bg-zinc-950/60 border border-zinc-800/80 p-4 rounded-xl space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-zinc-300 flex items-center gap-1.5">
              <Music2 className="w-3.5 h-3.5 text-amber-400" />
              {isMy ? 'နောက်ခံတီးလုံး အသံလျှော့ချမှု (Auto-Ducking)' : 'Auto Audio Ducking'}
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 font-bold">
              {voiceSettings.autoDucking ? 'ON' : 'OFF'}
            </span>
          </div>
          <p className="text-[11px] text-zinc-400 leading-relaxed">
            {isMy
              ? 'ဇာတ်လမ်းပြောချိန်တွင် နောက်ခံတီးလုံးအသံကို ၈၀% အလိုအလျောက် တိုးပေးသည်'
              : 'Automatically reduces background music by 80% during active narration segments.'}
          </p>
          <button
            type="button"
            onClick={() =>
              onUpdateVoiceSettings({ autoDucking: !voiceSettings.autoDucking })
            }
            className={`w-full py-1.5 rounded-lg text-xs font-semibold transition ${
              voiceSettings.autoDucking
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'bg-zinc-800 text-zinc-400 hover:text-white'
            }`}
          >
            {voiceSettings.autoDucking ? '✓ Ducking Active (-18dB)' : 'Enable Ducking'}
          </button>
        </div>
      </div>
    </div>
  );
};
