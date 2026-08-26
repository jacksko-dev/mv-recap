import React from 'react';
import {
  Subtitles,
  Type,
  AlignLeft,
  Layout,
  Palette,
  Sparkles,
  Check
} from 'lucide-react';
import { SubtitleSettings, AppLanguage } from '../types';

interface SubtitleSettingsProps {
  language: AppLanguage;
  subtitleSettings: SubtitleSettings;
  onUpdateSubtitles: (updates: Partial<SubtitleSettings>) => void;
}

export const SubtitleSettingsManager: React.FC<SubtitleSettingsProps> = ({
  language,
  subtitleSettings,
  onUpdateSubtitles,
}) => {
  const isMy = language === 'my';

  return (
    <div className="w-full bg-zinc-900/80 border border-zinc-800 rounded-2xl p-6 shadow-xl backdrop-blur-md">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-5 border-b border-zinc-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-amber-500/10 text-amber-400 rounded-lg border border-amber-500/20">
              <Subtitles className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-bold text-white tracking-wide">
              {isMy ? '📝 မြန်မာ / အင်္ဂလိပ် စာတန်းထိုး ချိန်ညှိချက် (Subtitles)' : '📝 Subtitle Customization & Styling'}
            </h2>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            {isMy
              ? 'မြန်မာ ယူနီကုဒ် ဖောင့်၊ အရွယ်အစား၊ နောက်ခံပုံစံနှင့် နေရာချထားမှု အလိုအလျောက် ချိန်ညှိခြင်း'
              : 'Synchronized Myanmar Unicode & English captions with custom typography, backdrop styles, and positioning.'}
          </p>
        </div>

        {/* Enable / Disable Toggle */}
        <label className="flex items-center gap-3 cursor-pointer bg-zinc-950/80 px-3.5 py-2 rounded-xl border border-zinc-800">
          <span className="text-xs font-semibold text-zinc-300">
            {isMy ? 'စာတန်းထိုး ဖွင့်မည်' : 'Show Subtitles'}
          </span>
          <input
            type="checkbox"
            checked={subtitleSettings.enabled}
            onChange={(e) => onUpdateSubtitles({ enabled: e.target.checked })}
            className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
          />
        </label>
      </div>

      {/* Main Settings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
        {/* Style Preset */}
        <div className="bg-zinc-950/70 border border-zinc-800 rounded-xl p-4 space-y-3">
          <label className="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
            <Layout className="w-3.5 h-3.5 text-amber-400" />
            <span>{isMy ? 'နောက်ခံ ပုံစံ (Style)' : 'Backdrop Style'}</span>
          </label>

          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'pill' as const, labelMy: 'ဘဲဥပုံ (Pill)', labelEn: 'Pill Badge' },
              { id: 'box' as const, labelMy: 'လေးထောင့် (Box)', labelEn: 'Solid Box' },
              { id: 'cinematic_bar' as const, labelMy: 'ရုပ်ရှင်ဘား (Full Bar)', labelEn: 'Cinema Bar' },
              { id: 'shadow' as const, labelMy: 'အရိပ်မည်း (Shadow)', labelEn: 'Text Shadow' },
            ].map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => onUpdateSubtitles({ bgStyle: st.id })}
                className={`py-2 px-2 rounded-lg text-xs font-medium border transition text-center ${
                  subtitleSettings.bgStyle === st.id
                    ? 'bg-amber-500 text-zinc-950 font-bold border-amber-400'
                    : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                }`}
              >
                {isMy ? st.labelMy : st.labelEn}
              </button>
            ))}
          </div>
        </div>

        {/* Position */}
        <div className="bg-zinc-950/70 border border-zinc-800 rounded-xl p-4 space-y-3">
          <label className="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
            <AlignLeft className="w-3.5 h-3.5 text-amber-400" />
            <span>{isMy ? 'နေရာချထားမှု (Position)' : 'Vertical Position'}</span>
          </label>

          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'bottom' as const, labelMy: 'အောက်ခြေ (Bottom)', labelEn: 'Bottom (88%)' },
              { id: 'above_mask' as const, labelMy: 'မတ်စ်ပေါ် (Above Mask)', labelEn: 'Above Mask' },
              { id: 'lower_third' as const, labelMy: 'အောက်အလယ် (Lower 3rd)', labelEn: 'Lower Third' },
              { id: 'top' as const, labelMy: 'ထိပ်ပိုင်း (Top)', labelEn: 'Top Banner' },
            ].map((pos) => (
              <button
                key={pos.id}
                type="button"
                onClick={() => onUpdateSubtitles({ position: pos.id })}
                className={`py-2 px-2 rounded-lg text-xs font-medium border transition text-center ${
                  subtitleSettings.position === pos.id
                    ? 'bg-amber-500 text-zinc-950 font-bold border-amber-400'
                    : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                }`}
              >
                {isMy ? pos.labelMy : pos.labelEn}
              </button>
            ))}
          </div>
        </div>

        {/* Font Size & Weight */}
        <div className="bg-zinc-950/70 border border-zinc-800 rounded-xl p-4 space-y-3">
          <div className="flex justify-between items-center">
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
              <Type className="w-3.5 h-3.5 text-amber-400" />
              <span>{isMy ? 'စာလုံး အရွယ်အစား' : 'Font Size'}</span>
            </label>
            <span className="text-xs text-amber-400 font-mono">{subtitleSettings.fontSize}px</span>
          </div>

          <input
            type="range"
            min="16"
            max="38"
            value={subtitleSettings.fontSize}
            onChange={(e) => onUpdateSubtitles({ fontSize: Number(e.target.value) })}
            className="w-full accent-amber-500 cursor-pointer"
          />

          <div className="flex items-center justify-between pt-1">
            <span className="text-xs text-zinc-400">{isMy ? 'စာလုံးအထူ (Bold):' : 'Bold Font:'}</span>
            <input
              type="checkbox"
              checked={subtitleSettings.isBold}
              onChange={(e) => onUpdateSubtitles({ isBold: e.target.checked })}
              className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
            />
          </div>
        </div>

        {/* Colors */}
        <div className="bg-zinc-950/70 border border-zinc-800 rounded-xl p-4 space-y-3">
          <label className="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
            <Palette className="w-3.5 h-3.5 text-amber-400" />
            <span>{isMy ? 'စာလုံး အရောင် (Color)' : 'Text & Accent Color'}</span>
          </label>

          <div className="flex items-center gap-2">
            {[
              { color: '#ffffff', label: 'White' },
              { color: '#fef08a', label: 'Yellow' },
              { color: '#38bdf8', label: 'Cyan' },
              { color: '#4ade80', label: 'Green' },
            ].map((c) => (
              <button
                key={c.color}
                type="button"
                onClick={() => onUpdateSubtitles({ fontColor: c.color })}
                className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition ${
                  subtitleSettings.fontColor === c.color ? 'border-amber-400 scale-110' : 'border-zinc-700'
                }`}
                style={{ backgroundColor: c.color }}
              >
                {subtitleSettings.fontColor === c.color && (
                  <Check className="w-3.5 h-3.5 text-zinc-950 stroke-[3]" />
                )}
              </button>
            ))}
          </div>

          <div className="pt-2 text-[11px] text-zinc-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>{isMy ? 'မြန်မာ ယူနီကုဒ် အပြည့်အဝ အထောက်အပံ့' : 'Full Unicode & Padauk Support'}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
