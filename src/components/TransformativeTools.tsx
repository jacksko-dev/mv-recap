import React from 'react';
import {
  Sliders,
  Crop,
  ZoomIn,
  Move,
  Palette,
  Sparkles,
  Zap,
  ShieldAlert,
  Layers,
  Ratio
} from 'lucide-react';
import { SceneClip, AppLanguage } from '../types';

interface TransformativeToolsProps {
  language: AppLanguage;
  currentScene: SceneClip;
  onUpdateScene: (sceneId: string, updates: Partial<SceneClip>) => void;
}

const COLOR_GRADES: { id: SceneClip['colorGrade']; nameMy: string; nameEn: string }[] = [
  { id: 'none', nameMy: 'မူရင်းအတိုင်း (None)', nameEn: 'Natural / None' },
  { id: 'teal_orange', nameMy: 'တီလ်နှင့်လိမ္မော်ရောင် (Teal & Orange)', nameEn: 'Blockbuster Teal & Orange' },
  { id: 'cinematic', nameMy: 'ရုပ်ရှင်ဆန်သော (Cinematic High-Contrast)', nameEn: 'Cinematic High-Contrast' },
  { id: 'dark_suspense', nameMy: 'သည်းထိတ်ရင်ဖို အမှောင် (Dark Suspense)', nameEn: 'Dark Mystery & Suspense' },
  { id: 'vintage', nameMy: 'ရှေးဟောင်း ရုပ်ရှင်ပုံစံ (Vintage Film)', nameEn: 'Vintage 35mm Warm Film' },
];

const TRANSITIONS: { id: SceneClip['transition']; nameMy: string; nameEn: string }[] = [
  { id: 'none', nameMy: 'မသုံးပါ (Direct Cut)', nameEn: 'Direct Hard Cut' },
  { id: 'fade_black', nameMy: 'အမည်းရောင်မှေးမှိန် (Fade to Black)', nameEn: 'Cinematic Black Fade' },
  { id: 'dissolve', nameMy: 'ပျော်ဝင်ကူးပြောင်း (Cross Dissolve)', nameEn: 'Cross Dissolve' },
  { id: 'whip_pan', nameMy: 'အမြန်လှည့်ကူးပြောင်း (Whip Pan)', nameEn: 'Whip Pan Transition' },
  { id: 'zoom_in', nameMy: 'ချဲ့ကူးပြောင်း (Zoom Punch)', nameEn: 'Dynamic Zoom Punch' },
];

export const TransformativeTools: React.FC<TransformativeToolsProps> = ({
  language,
  currentScene,
  onUpdateScene,
}) => {
  const isMy = language === 'my';

  if (!currentScene) {
    return null;
  }

  return (
    <div className="w-full bg-zinc-900/80 border border-zinc-800 rounded-2xl p-6 shadow-xl backdrop-blur-md">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-5 border-b border-zinc-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-amber-500/10 text-amber-400 rounded-lg border border-amber-500/20">
              <Sparkles className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-bold text-white tracking-wide">
              {isMy ? 'ဆန်းသစ်သော ရုပ်ရှင်တည်းဖြတ်မှု ကိရိယာများ (Transformative Tools)' : 'Transformative Video Editing Tools'}
            </h2>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            {isMy
              ? 'ချုံ့ချဲ့ခြင်း (Zoom)၊ နေရာရွှေ့ခြင်း (Pan)၊ အရောင်ဆိုးခြင်း (Color Grade) နှင့် အကူးအပြောင်းများ (Transitions)'
              : 'Cinematic crop, smart zoom/pan reframing, Hollywood color grading, and dynamic scene transitions.'}
          </p>
        </div>

        <span className="text-xs font-mono bg-amber-500/10 text-amber-400 border border-amber-500/20 px-3 py-1.5 rounded-xl font-bold">
          Scene {String(currentScene.sceneNumber).padStart(2, '0')} Controls
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
        {/* 1. Zoom & Dynamic Framing */}
        <div className="bg-zinc-950/70 border border-zinc-800 rounded-xl p-4 space-y-3">
          <div className="flex justify-between items-center">
            <label className="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
              <ZoomIn className="w-3.5 h-3.5 text-amber-400" />
              <span>{isMy ? 'ဗီဒီယို ချဲ့အား (Zoom)' : 'Smart Zoom'}</span>
            </label>
            <span className="text-xs text-amber-400 font-mono">{currentScene.zoomLevel}x</span>
          </div>

          <input
            type="range"
            min="1.0"
            max="1.6"
            step="0.05"
            value={currentScene.zoomLevel}
            onChange={(e) => onUpdateScene(currentScene.id, { zoomLevel: Number(e.target.value) })}
            className="w-full accent-amber-500 cursor-pointer"
          />

          {/* Pan X/Y */}
          <div className="pt-2 border-t border-zinc-800 space-y-2">
            <div className="flex justify-between text-[11px] text-zinc-400">
              <span className="flex items-center gap-1">
                <Move className="w-3 h-3 text-amber-400" />
                <span>{isMy ? 'ဘယ်/ညာ နေရာရွှေ့ (Pan X):' : 'Pan X:'}</span>
              </span>
              <span className="font-mono text-white">{currentScene.panX}%</span>
            </div>
            <input
              type="range"
              min="-30"
              max="30"
              value={currentScene.panX}
              onChange={(e) => onUpdateScene(currentScene.id, { panX: Number(e.target.value) })}
              className="w-full accent-amber-500 cursor-pointer"
            />
          </div>
        </div>

        {/* 2. Color Grading Preset */}
        <div className="bg-zinc-950/70 border border-zinc-800 rounded-xl p-4 space-y-3">
          <label className="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
            <Palette className="w-3.5 h-3.5 text-amber-400" />
            <span>{isMy ? 'ရုပ်ရှင် အရောင် (Color Grade)' : 'Color Grading'}</span>
          </label>

          <select
            value={currentScene.colorGrade}
            onChange={(e) => onUpdateScene(currentScene.id, { colorGrade: e.target.value as any })}
            className="w-full bg-zinc-900 border border-zinc-700 text-white rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none"
          >
            {COLOR_GRADES.map((cg) => (
              <option key={cg.id} value={cg.id}>
                {isMy ? cg.nameMy : cg.nameEn}
              </option>
            ))}
          </select>

          <p className="text-[11px] text-zinc-400 mt-2">
            {isMy
              ? 'မြင်ကွင်းကို ရုပ်ရှင်ဆန်စေရန် အရောင်ချိန်ညှိမှု ထည့်သွင်းပေးပါသည်'
              : 'Adds cinematic tone curves to transform the visual mood.'}
          </p>
        </div>

        {/* 3. Transitions */}
        <div className="bg-zinc-950/70 border border-zinc-800 rounded-xl p-4 space-y-3">
          <label className="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <span>{isMy ? 'အကူးအပြောင်း (Transition)' : 'Scene Transition'}</span>
          </label>

          <select
            value={currentScene.transition}
            onChange={(e) => onUpdateScene(currentScene.id, { transition: e.target.value as any })}
            className="w-full bg-zinc-900 border border-zinc-700 text-white rounded-lg px-3 py-2 text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none"
          >
            {TRANSITIONS.map((tr) => (
              <option key={tr.id} value={tr.id}>
                {isMy ? tr.nameMy : tr.nameEn}
              </option>
            ))}
          </select>

          <p className="text-[11px] text-zinc-400 mt-2">
            {isMy
              ? 'အခန်းတစ်ခုနှင့်တစ်ခုကြား ချောမွေ့စွာ ကူးပြောင်းရန် ထိန်းချုပ်ပါ'
              : 'Blends between movie cuts for smooth narrative recap flow.'}
          </p>
        </div>

        {/* 4. Aspect Ratio & Framing */}
        <div className="bg-zinc-950/70 border border-zinc-800 rounded-xl p-4 space-y-3">
          <label className="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
            <Ratio className="w-3.5 h-3.5 text-amber-400" />
            <span>{isMy ? 'မြင်ကွင်း အချိုး (Framing)' : 'Scene Framing'}</span>
          </label>

          <div className="grid grid-cols-2 gap-2">
            {[
              { id: '16:9' as const, label: '16:9 Cinema' },
              { id: '9:16' as const, label: '9:16 Shorts' },
              { id: '1:1' as const, label: '1:1 Square' },
              { id: '2.35:1' as const, label: '2.35:1 Anamorphic' },
            ].map((asp) => (
              <button
                key={asp.id}
                type="button"
                onClick={() => onUpdateScene(currentScene.id, { cropAspect: asp.id })}
                className={`py-1.5 px-2 rounded-lg text-xs font-medium border transition text-center ${
                  currentScene.cropAspect === asp.id
                    ? 'bg-amber-500 text-zinc-950 font-bold border-amber-400'
                    : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                }`}
              >
                {asp.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Mandatory Transformative Copyright Notice Required by System Instructions */}
      <div className="mt-5 p-4 bg-zinc-950 border border-zinc-800 rounded-xl text-xs text-zinc-400 flex items-start gap-3">
        <ShieldAlert className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="text-zinc-300 font-semibold">
            {isMy ? 'မူပိုင်ခွင့်နှင့် တရားဝင်မှုဆိုင်ရာ အသိပေးချက် (Copyright Notice):' : 'Legal & Copyright Compliance Notice:'}
          </p>
          <p className="leading-relaxed">
            “Copyright protection depends on how copyrighted material is used and on applicable law. Users are responsible for ensuring they have the necessary rights or permissions.”
          </p>
          <p className="text-zinc-500 text-[11px]">
            {isMy
              ? 'ဤစနစ်သည် မူရင်းကားကို အပြည့်အစုံ ပြန်လည်ထုတ်လွှင့်ခြင်း မဟုတ်ဘဲ ဝေဖန်သုံးသပ်မှုနှင့် ပြန်လည်ပြောပြချက် (Transformative Movie Recap) အဖြစ်သာ ထုတ်လုပ်ပေးပါသည်။'
              : 'The application focuses strictly on generating transformative commentary and recap narration, not reproducing full copyrighted works.'}
          </p>
        </div>
      </div>
    </div>
  );
};
