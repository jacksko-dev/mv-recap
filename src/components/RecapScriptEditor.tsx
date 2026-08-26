import React, { useState } from 'react';
import {
  FileText,
  Sparkles,
  RefreshCw,
  Clock,
  Layers,
  Wand2,
  CheckCircle,
  Volume2,
  ShieldCheck,
  Edit3
} from 'lucide-react';
import {
  SceneClip,
  RecapStyle,
  NarrationLength,
  AppLanguage
} from '../types';

interface RecapScriptEditorProps {
  language: AppLanguage;
  scenes: SceneClip[];
  recapStyle: RecapStyle;
  narrationLength: NarrationLength;
  isGeneratingScript: boolean;
  onUpdateScene: (sceneId: string, updates: Partial<SceneClip>) => void;
  onStyleChange: (style: RecapStyle) => void;
  onLengthChange: (length: NarrationLength) => void;
  onGenerateScript: () => void;
  onRewriteScene: (sceneId: string, instruction: string) => void;
  onPlayVoicePreview: (text: string) => void;
}

const RECAP_STYLES: RecapStyle[] = [
  'Short',
  'Normal',
  'Detailed',
  'Cinematic',
  'YouTube Movie Recap',
  'Suspense',
  'Emotional',
  'Fast-paced',
];

const LENGTH_OPTIONS: { id: NarrationLength; labelMy: string; labelEn: string }[] = [
  { id: '3m', labelMy: '၃ မိနစ် (3 Mins)', labelEn: '3 Minutes' },
  { id: '5m', labelMy: '၅ မိနစ် (5 Mins)', labelEn: '5 Minutes' },
  { id: '10m', labelMy: '၁၀ မိနစ် (10 Mins)', labelEn: '10 Minutes' },
  { id: 'custom', labelMy: 'စိတ်ကြိုက် (Custom)', labelEn: 'Custom' },
];

export const RecapScriptEditor: React.FC<RecapScriptEditorProps> = ({
  language,
  scenes,
  recapStyle,
  narrationLength,
  isGeneratingScript,
  onUpdateScene,
  onStyleChange,
  onLengthChange,
  onGenerateScript,
  onRewriteScene,
  onPlayVoicePreview,
}) => {
  const [activeTabLang, setActiveTabLang] = useState<AppLanguage>(language);
  const [editingSceneId, setEditingSceneId] = useState<string | null>(null);
  const [customPrompt, setCustomPrompt] = useState<string>('');

  const isMy = language === 'my';

  return (
    <div className="w-full bg-zinc-900/80 border border-zinc-800 rounded-2xl p-6 shadow-xl backdrop-blur-md">
      {/* Header Controls Bar */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 pb-5 border-b border-zinc-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-amber-500/10 text-amber-400 rounded-lg border border-amber-500/20">
              <FileText className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-bold text-white tracking-wide">
              {isMy ? 'AI ပြန်လည်ပြောပြချက် ဇာတ်ညွှန်း (Recap Script)' : 'AI Transformative Recap Script'}
            </h2>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            {isMy
              ? 'မူရင်းစကားပြောများကို တိုက်ရိုက်မကူးယူဘဲ မူပိုင်ခွင့်လွတ်လပ်သော သုံးသပ်ချက်နှင့် ဆန်းသစ်သော ဇာတ်လမ်းပြောပြချက်'
              : 'Creates 100% original narrative commentary & analysis instead of reproducing copyrighted dialogues.'}
          </p>
        </div>

        {/* Global Action Generator */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            id="btn-generate-full-script"
            type="button"
            onClick={onGenerateScript}
            disabled={isGeneratingScript || scenes.length === 0}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-zinc-950 font-bold rounded-xl text-xs shadow-lg shadow-amber-500/25 transition transform active:scale-95 disabled:opacity-50"
          >
            {isGeneratingScript ? (
              <RefreshCw className="w-4 h-4 animate-spin text-zinc-950" />
            ) : (
              <Wand2 className="w-4 h-4 text-zinc-950" />
            )}
            <span>{isMy ? '✍️ ဇာတ်ညွှန်း အသစ်ပြန်ရေးမည်' : '✍️ Generate Script'}</span>
          </button>
        </div>
      </div>

      {/* Style & Length Config Box */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 my-5 p-4 bg-zinc-950/60 rounded-xl border border-zinc-800/80">
        {/* Style Selector */}
        <div>
          <label className="block text-xs font-semibold text-zinc-300 mb-1.5 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-amber-400" />
            <span>{isMy ? 'ပြန်လည်ပြောပြချက် ပုံစံ (Recap Style)' : 'Recap Style'}</span>
          </label>
          <select
            id="select-recap-style"
            value={recapStyle}
            onChange={(e) => onStyleChange(e.target.value as RecapStyle)}
            className="w-full bg-zinc-900 border border-zinc-700 text-white rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none transition"
          >
            {RECAP_STYLES.map((style) => (
              <option key={style} value={style}>
                {style}
              </option>
            ))}
          </select>
        </div>

        {/* Narration Length */}
        <div>
          <label className="block text-xs font-semibold text-zinc-300 mb-1.5 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span>{isMy ? 'ဇာတ်လမ်းကြာချိန် (Narration Length)' : 'Narration Length'}</span>
          </label>
          <select
            id="select-narration-length"
            value={narrationLength}
            onChange={(e) => onLengthChange(e.target.value as NarrationLength)}
            className="w-full bg-zinc-900 border border-zinc-700 text-white rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none transition"
          >
            {LENGTH_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {isMy ? opt.labelMy : opt.labelEn}
              </option>
            ))}
          </select>
        </div>

        {/* Script Language View Toggle */}
        <div>
          <label className="block text-xs font-semibold text-zinc-300 mb-1.5 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>{isMy ? 'ကြည့်ရှုမည့် ဘာသာစကား' : 'Script View Language'}</span>
          </label>
          <div className="flex rounded-lg bg-zinc-900 p-0.5 border border-zinc-700">
            <button
              type="button"
              onClick={() => setActiveTabLang('my')}
              className={`flex-1 py-1.5 rounded-md text-xs font-medium transition ${
                activeTabLang === 'my'
                  ? 'bg-amber-500 text-zinc-950 font-bold'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              🇲🇲 မြန်မာစာ
            </button>
            <button
              type="button"
              onClick={() => setActiveTabLang('en')}
              className={`flex-1 py-1.5 rounded-md text-xs font-medium transition ${
                activeTabLang === 'en'
                  ? 'bg-amber-500 text-zinc-950 font-bold'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              🇬🇧 English
            </button>
          </div>
        </div>
      </div>

      {/* Transformative Notice Badge */}
      <div className="flex items-center gap-2.5 px-4 py-2.5 bg-emerald-950/30 border border-emerald-500/20 rounded-xl mb-6 text-xs text-emerald-400">
        <ShieldCheck className="w-4 h-4 flex-shrink-0 text-emerald-400" />
        <span>
          {isMy
            ? 'ဤ AI ဇာတ်ညွှန်းသည် မူရင်းစကားပြောများကို တိုက်ရိုက်မကူးယူဘဲ ဆန်းသစ်သော သုံးသပ်ဝေဖန်မှုနှင့် ဇာတ်လမ်းအကျဉ်းကိုသာ ဖန်တီးပေးထားပါသည်'
            : 'Transformative Commentary Guarantee: AI explains events in its own voice and analytical narrative.'}
        </span>
      </div>

      {/* Scene-by-Scene Script List */}
      <div className="space-y-4">
        {scenes.map((scene, index) => {
          const isCurrentEditing = editingSceneId === scene.id;
          const currentText = activeTabLang === 'my' ? scene.narrationMy : scene.narrationEn;

          return (
            <div
              key={scene.id}
              className="bg-zinc-950/70 border border-zinc-800 hover:border-zinc-700 rounded-xl p-4 sm:p-5 transition shadow-sm"
            >
              {/* Scene Card Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2.5">
                  <span className="px-2.5 py-1 bg-amber-500/10 border border-amber-500/20 text-amber-400 font-mono font-bold text-xs rounded-lg">
                    Scene {String(scene.sceneNumber).padStart(2, '0')}
                  </span>
                  <h3 className="text-sm font-semibold text-white">
                    {isMy ? scene.titleMy : scene.titleEn}
                  </h3>
                  <span className="text-[11px] text-zinc-400 font-mono bg-zinc-900 px-2 py-0.5 rounded border border-zinc-800">
                    {scene.startTime}s - {scene.endTime}s ({scene.duration}s)
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onPlayVoicePreview(currentText)}
                    className="flex items-center gap-1 px-2.5 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white rounded-lg text-xs transition"
                    title="Listen to AI voice preview"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-amber-400" />
                    <span>{isMy ? 'အသံစမ်းနားထောင်မည်' : 'Voice Preview'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setEditingSceneId(isCurrentEditing ? null : scene.id)}
                    className="flex items-center gap-1 px-2.5 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white rounded-lg text-xs transition"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-zinc-400" />
                    <span>{isCurrentEditing ? (isMy ? 'သိမ်းမည်' : 'Done') : (isMy ? 'ပြင်ဆင်မည်' : 'Edit')}</span>
                  </button>
                </div>
              </div>

              {/* Narration Content */}
              {isCurrentEditing ? (
                <div className="space-y-3 mt-2">
                  <textarea
                    rows={4}
                    value={activeTabLang === 'my' ? scene.narrationMy : scene.narrationEn}
                    onChange={(e) => {
                      if (activeTabLang === 'my') {
                        onUpdateScene(scene.id, { narrationMy: e.target.value });
                      } else {
                        onUpdateScene(scene.id, { narrationEn: e.target.value });
                      }
                    }}
                    className={`w-full bg-zinc-900 border border-amber-500/50 rounded-xl p-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-amber-500 ${
                      activeTabLang === 'my' ? 'font-burmese' : ''
                    }`}
                  />

                  {/* AI Quick Rewrite Helpers */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="text-xs text-zinc-400 flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-amber-400" />
                      <span>{isMy ? 'AI ဖြင့် အမြန်ပြင်မည်:' : 'AI Tone Actions:'}</span>
                    </span>
                    {[
                      { labelMy: '🔥 သည်းထိတ်ရင်ဖို ပိုလုပ်မည်', labelEn: '🔥 More Suspense', inst: 'make it much more suspenseful with dramatic tension' },
                      { labelMy: '⚡ ပိုမိုမြန်ဆန်သွက်လက်စေရန်', labelEn: '⚡ Fast Paced Hook', inst: 'make it fast paced and punchy for viral social media' },
                      { labelMy: '🎭 ခံစားချက်ပိုမိုထည့်သွင်းရန်', labelEn: '🎭 Emotional Depth', inst: 'add emotional storytelling depth and character empathy' },
                    ].map((btn, bIdx) => (
                      <button
                        key={bIdx}
                        type="button"
                        onClick={() => onRewriteScene(scene.id, btn.inst)}
                        className="px-2.5 py-1 bg-zinc-800/80 hover:bg-amber-500/20 hover:text-amber-300 border border-zinc-700 rounded-lg text-xs text-zinc-300 transition"
                      >
                        {isMy ? btn.labelMy : btn.labelEn}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <p
                  className={`text-sm text-zinc-200 bg-zinc-900/60 p-3.5 rounded-xl border border-zinc-800/70 leading-relaxed ${
                    activeTabLang === 'my' ? 'font-burmese text-zinc-100' : ''
                  }`}
                >
                  {currentText || (
                    <span className="text-zinc-400 italic">
                      {isMy ? 'ဇာတ်ညွှန်းရေးသားထားခြင်းမရှိသေးပါ' : 'No script written for this scene yet.'}
                    </span>
                  )}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
