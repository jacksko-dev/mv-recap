import React from 'react';
import {
  Type,
  AlignVerticalJustifyCenter,
  Palette,
  Eye,
  Sliders,
  Sparkles,
  Download
} from 'lucide-react';
import { SubtitleSettings, AppLanguage } from '../types';

interface SubtitleCustomizerProps {
  language: AppLanguage;
  settings: SubtitleSettings;
  onUpdateSettings: (updates: Partial<SubtitleSettings>) => void;
  onExportSrt: () => void;
}

export const SubtitleCustomizer: React.FC<SubtitleCustomizerProps> = ({
  language,
  settings,
  onUpdateSettings,
  onExportSrt,
}) => {
  const isMy = language === 'my';

  return (
    <div className="w-full bg-zinc-900/80 border border-zinc-800 rounded-2xl p-6 shadow-xl backdrop-blur-md">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-5 border-b border-zinc-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-amber-500/10 text-amber-400 rounded-lg border border-amber-500/20">
              <Type className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-bold text-white tracking-wide">
              {isMy ? 'စာတန်းထိုး စိတ်ကြိုက်ပြင်ဆင်ခြင်း (Subtitle Engine)' : 'Automatic Subtitle Customizer'}
            </h2>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            {isMy
              ? 'မြန်မာ ယူနီကုဒ် နှင့် အင်္ဂလိပ် စာတန်းထိုးများ၏ ဖောင့်အရွယ်အစား၊ အနေအထားနှင့် နောက်ခံစတိုင်လ်ကို စိတ်ကြိုက်ရွေးချယ်ပါ'
              : 'Customize typography, Burmese Unicode rendering, position, and background style for captions.'}
          </p>
        </div>

        <button
          id="btn-export-srt-file"
          type="button"
          onClick={onExportSrt}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 hover:text-white rounded-xl text-xs font-semibold border border-zinc-700 transition"
        >
          <Download className="w-4 h-4 text-amber-400" />
          <span>{isMy ? 'SRT ဖိုင် ဒေါင်းလုဒ်ရယူမည်' : 'Export SRT File'}</span>
        </button>
      </div>

      {/* Subtitle Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 my-6">
        {/* Background Style */}
        <div>
          <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
            {isMy ? 'နောက်ခံ စတိုင်လ် (Background Style)' : 'Background Style'}
          </label>
          <select
            id="select-subtitle-bg-style"
            value={settings.bgStyle}
            onChange={(e) => onUpdateSettings({ bgStyle: e.target.value as any })}
            className="w-full bg-zinc-900 border border-zinc-700 text-white rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none"
          >
            <option value="pill">{isMy ? '💊 ဆေးတောင့်ပုံစံ (Pill Box)' : 'Pill Box'}</option>
            <option value="box">{isMy ? '⬛ လေးထောင့်ဘောက်စ် (Solid Box)' : 'Solid Box'}</option>
            <option value="cinematic_bar">{isMy ? '🎞️ ရုပ်ရှင် အနက်ဘား (Cinematic Bar)' : 'Cinematic Bar'}</option>
            <option value="outline">{isMy ? '✒️ အနက်လိုင်း ကွပ် (Text Outline)' : 'Text Outline'}</option>
            <option value="shadow">{isMy ? '👥 အရိပ်ထိုး (Drop Shadow)' : 'Drop Shadow'}</option>
          </select>
        </div>

        {/* Position */}
        <div>
          <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
            {isMy ? 'စာတန်းထိုး နေရာ (Position)' : 'Subtitle Position'}
          </label>
          <select
            id="select-subtitle-position"
            value={settings.position}
            onChange={(e) => onUpdateSettings({ position: e.target.value as any })}
            className="w-full bg-zinc-900 border border-zinc-700 text-white rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none"
          >
            <option value="bottom">{isMy ? '⬇️ အောက်ခြေ (Bottom 88%)' : 'Bottom (88%)'}</option>
            <option value="lower_third">{isMy ? '📐 အောက်ပိုင်း သုံးပုံတစ်ပုံ (Lower Third)' : 'Lower Third (75%)'}</option>
            <option value="above_mask">{isMy ? '🛡️ မူရင်းဝေဝါးမှု အထက် (Above Mask)' : 'Above Mask (78%)'}</option>
            <option value="top">{isMy ? '⬆️ အပေါ်ထိပ် (Top)' : 'Top Header'}</option>
          </select>
        </div>

        {/* Font Size */}
        <div>
          <div className="flex justify-between text-xs font-semibold text-zinc-300 mb-1.5">
            <span>{isMy ? 'ဖောင့် အရွယ်အစား (Size)' : 'Font Size'}</span>
            <span className="font-mono text-amber-400">{settings.fontSize}px</span>
          </div>
          <input
            type="range"
            min="16"
            max="38"
            value={settings.fontSize}
            onChange={(e) => onUpdateSettings({ fontSize: Number(e.target.value) })}
            className="w-full accent-amber-500 cursor-pointer"
          />
        </div>

        {/* Font Color */}
        <div>
          <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
            {isMy ? 'စာသား အရောင် (Font Color)' : 'Font Color'}
          </label>
          <div className="flex items-center gap-2">
            {[
              { label: 'White', color: '#ffffff' },
              { label: 'Yellow', color: '#fef08a' },
              { label: 'Cyan', color: '#67e8f9' },
              { label: 'Amber', color: '#fbbf24' },
            ].map((c) => (
              <button
                key={c.color}
                type="button"
                onClick={() => onUpdateSettings({ fontColor: c.color })}
                style={{ backgroundColor: c.color }}
                className={`w-7 h-7 rounded-full border-2 transition ${
                  settings.fontColor === c.color ? 'border-amber-500 scale-110 shadow-md' : 'border-zinc-700'
                }`}
                title={c.label}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Live Preview Box */}
      <div className="p-5 bg-zinc-950/80 rounded-xl border border-zinc-800 flex flex-col items-center justify-center text-center">
        <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider mb-2">
          {isMy ? 'စာတန်းထိုး နမူနာကြည့်ရှုခြင်း' : 'Live Subtitle Typography Preview'}
        </span>
        <div
          className={`px-4 py-2 rounded-xl text-base transition-all max-w-xl ${
            settings.bgStyle === 'pill'
              ? 'bg-black/85 rounded-full px-6 border border-white/10'
              : settings.bgStyle === 'cinematic_bar'
              ? 'bg-black/75 w-full py-3 rounded-none'
              : settings.bgStyle === 'box'
              ? 'bg-black/85 rounded-lg border border-white/10'
              : 'drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]'
          }`}
          style={{
            color: settings.fontColor,
            fontSize: `${settings.fontSize}px`,
            fontWeight: settings.isBold ? 700 : 500,
          }}
        >
          <span className={isMy ? 'font-burmese' : ''}>
            {isMy
              ? '“ဒီအချိန်မှာတော့ ဇာတ်ကောင်ရဲ့ဘဝဟာ မမျှော်လင့်ထားတဲ့ အခြေအနေတစ်ခုထဲကို ရောက်ရှိသွားပါတော့တယ်...”'
              : '"At this pivotal moment, our hero steps into an unforeseen reality..."'}
          </span>
        </div>
      </div>
    </div>
  );
};
