import React, { useState } from 'react';
import {
  EyeOff,
  Sparkles,
  Sliders,
  Plus,
  Trash2,
  ShieldAlert,
  Layers,
  Check
} from 'lucide-react';
import {
  TextRegion,
  BlurMode,
  AppLanguage,
  SceneClip
} from '../types';

interface TextBlurManagerProps {
  language: AppLanguage;
  scenes: SceneClip[];
  selectedSceneIndex: number;
  onUpdateRegions: (sceneId: string, regions: TextRegion[]) => void;
  onAutoDetectAllScenes: () => void;
}

export const TextBlurManager: React.FC<TextBlurManagerProps> = ({
  language,
  scenes,
  selectedSceneIndex,
  onUpdateRegions,
  onAutoDetectAllScenes,
}) => {
  const currentScene = scenes[selectedSceneIndex] || scenes[0];
  const isMy = language === 'my';

  const [activeRegionId, setActiveRegionId] = useState<string | null>(
    currentScene?.textRegions?.[0]?.id || null
  );

  const handleAddRegion = () => {
    if (!currentScene) return;
    const newRegion: TextRegion = {
      id: `tr-custom-${Date.now()}`,
      label: isMy ? 'စိတ်ကြိုက် ဝေဝါးမှု ဧရိယာ' : 'Custom Mask Region',
      type: 'custom',
      box: [80, 20, 94, 80],
      mode: 'blur',
      blurStrength: 10,
    };
    onUpdateRegions(currentScene.id, [...currentScene.textRegions, newRegion]);
    setActiveRegionId(newRegion.id);
  };

  const handleUpdateRegion = (regionId: string, updates: Partial<TextRegion>) => {
    if (!currentScene) return;
    const updated = currentScene.textRegions.map((r) =>
      r.id === regionId ? { ...r, ...updates } : r
    );
    onUpdateRegions(currentScene.id, updated);
  };

  const handleDeleteRegion = (regionId: string) => {
    if (!currentScene) return;
    const filtered = currentScene.textRegions.filter((r) => r.id !== regionId);
    onUpdateRegions(currentScene.id, filtered);
    if (activeRegionId === regionId) {
      setActiveRegionId(filtered[0]?.id || null);
    }
  };

  const currentRegion = currentScene?.textRegions?.find((r) => r.id === activeRegionId);

  return (
    <div className="w-full bg-zinc-900/80 border border-zinc-800 rounded-2xl p-6 shadow-xl backdrop-blur-md">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-5 border-b border-zinc-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-amber-500/10 text-amber-400 rounded-lg border border-amber-500/20">
              <EyeOff className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-bold text-white tracking-wide">
              {isMy ? 'မူရင်းစာသား ဖျောက်ဖျက် / ဝေဝါးခြင်း (Text Blur & Mask)' : 'Original Text Detection & Blur'}
            </h2>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            {isMy
              ? 'မူရင်း နိုင်ငံခြား စာတန်းထိုးများ၊ Logo များနှင့် စာသားများကို အလိုအလျောက် ဝေဝါးဖျောက်ဖျက်ပေးပါသည်'
              : 'Automatically detects hardcoded subtitles, watermarks, and burned-in captions with customizable blur/masking.'}
          </p>
        </div>

        {/* Global Auto Detect */}
        <button
          id="btn-auto-detect-text"
          type="button"
          onClick={onAutoDetectAllScenes}
          className="flex items-center gap-2 px-3.5 py-2 bg-zinc-800 hover:bg-zinc-700 text-amber-400 hover:text-amber-300 border border-zinc-700 hover:border-amber-500/40 rounded-xl text-xs font-semibold transition"
        >
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>{isMy ? '✨ အားလုံးကို အလိုအလျောက် စစ်ဆေးမည်' : '✨ Auto Detect All Scenes'}</span>
        </button>
      </div>

      {/* Main Container */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
        {/* Regions List in Current Scene */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-amber-400" />
              <span>
                {isMy
                  ? `အခန်း (${currentScene ? currentScene.sceneNumber : 1}) ရှိ စာသားဧရိယာများ`
                  : `Detected Text in Scene ${currentScene ? currentScene.sceneNumber : 1}`}
              </span>
            </span>

            <button
              id="btn-add-blur-region"
              type="button"
              onClick={handleAddRegion}
              className="flex items-center gap-1 px-2.5 py-1 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 rounded-lg text-xs font-medium border border-amber-500/30 transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isMy ? 'ဧရိယာအသစ်ထည့်မည်' : 'Add Box'}</span>
            </button>
          </div>

          {/* Region Cards */}
          <div className="space-y-2">
            {currentScene?.textRegions && currentScene.textRegions.length > 0 ? (
              currentScene.textRegions.map((region) => {
                const isSelected = region.id === activeRegionId;
                return (
                  <div
                    key={region.id}
                    onClick={() => setActiveRegionId(region.id)}
                    className={`p-3 rounded-xl border cursor-pointer transition flex items-center justify-between gap-3 ${
                      isSelected
                        ? 'bg-amber-500/10 border-amber-500/50 text-white shadow-sm'
                        : 'bg-zinc-950/60 border-zinc-800/80 text-zinc-300 hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-2.5 h-2.5 rounded-full ${
                          region.mode === 'keep'
                            ? 'bg-zinc-500'
                            : region.mode === 'mask'
                            ? 'bg-red-400'
                            : 'bg-amber-400'
                        }`}
                      />
                      <div>
                        <div className="text-xs font-semibold">{region.label}</div>
                        <div className="text-[11px] text-zinc-400 font-mono">
                          Y: {region.box[0]}%-{region.box[2]}% | X: {region.box[1]}%-{region.box[3]}%
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 border border-zinc-700">
                        {region.mode}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteRegion(region.id);
                        }}
                        className="p-1 text-zinc-500 hover:text-red-400 transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="p-4 bg-zinc-950/40 rounded-xl border border-zinc-800 text-center text-xs text-zinc-400">
                {isMy
                  ? 'ဤအခန်းတွင် စာသားဝေဝါးရန် ဧရိယာ မရှိသေးပါ။'
                  : 'No blur/mask regions in this scene. Click "Add Box" or "Auto Detect".'}
              </div>
            )}
          </div>
        </div>

        {/* Region Editor Settings */}
        <div className="lg:col-span-7 bg-zinc-950/70 border border-zinc-800 rounded-xl p-5">
          {currentRegion ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-amber-400" />
                  <span>{currentRegion.label}</span>
                </h4>
                <span className="text-xs text-zinc-400">ID: {currentRegion.id}</span>
              </div>

              {/* Blur Mode Selector */}
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-2">
                  {isMy ? 'လုပ်ဆောင်ချက် ပုံစံ (Masking Mode):' : 'Original Text Handling:'}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'blur' as BlurMode, labelMy: 'ဝေဝါးမည် (Blur)', labelEn: 'Blur Glass' },
                    { id: 'mask' as BlurMode, labelMy: 'အမည်းဖုံး (Solid Mask)', labelEn: 'Solid Matte' },
                    { id: 'pixelate' as BlurMode, labelMy: 'ပစ်ဆယ်ခွဲမည် (Pixelate)', labelEn: 'Pixelate' },
                    { id: 'keep' as BlurMode, labelMy: 'မူရင်းထားမည် (Keep)', labelEn: 'Keep Text' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => handleUpdateRegion(currentRegion.id, { mode: m.id })}
                      className={`p-2.5 rounded-xl border text-xs font-medium transition flex items-center justify-center gap-1.5 ${
                        currentRegion.mode === m.id
                          ? 'bg-amber-500 text-zinc-950 font-bold border-amber-400 shadow'
                          : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                      }`}
                    >
                      <span>{isMy ? m.labelMy : m.labelEn}</span>
                      {currentRegion.mode === m.id && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Blur Strength Slider */}
              {currentRegion.mode !== 'keep' && currentRegion.mode !== 'mask' && (
                <div>
                  <div className="flex justify-between text-xs font-semibold text-zinc-300 mb-1">
                    <span>{isMy ? 'ဝေဝါးမှု အား (Blur Strength)' : 'Blur Strength'}</span>
                    <span className="text-amber-400">{currentRegion.blurStrength} px</span>
                  </div>
                  <input
                    type="range"
                    min="2"
                    max="24"
                    value={currentRegion.blurStrength}
                    onChange={(e) =>
                      handleUpdateRegion(currentRegion.id, { blurStrength: Number(e.target.value) })
                    }
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                </div>
              )}

              {/* Bounding Box Coordinates Editor */}
              <div className="p-3 bg-zinc-900/90 rounded-xl border border-zinc-800 space-y-2">
                <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block">
                  {isMy ? 'ဧရိယာ အနေအထား ရာခိုင်နှုန်း (Bounding Box %)' : 'Box Coordinates (% of Frame)'}
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div>
                    <span className="text-[10px] text-zinc-400 block mb-0.5">Top (Y Min)</span>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={currentRegion.box[0]}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        handleUpdateRegion(currentRegion.id, {
                          box: [val, currentRegion.box[1], currentRegion.box[2], currentRegion.box[3]],
                        });
                      }}
                      className="w-full bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-xs text-white"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-zinc-400 block mb-0.5">Left (X Min)</span>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={currentRegion.box[1]}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        handleUpdateRegion(currentRegion.id, {
                          box: [currentRegion.box[0], val, currentRegion.box[2], currentRegion.box[3]],
                        });
                      }}
                      className="w-full bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-xs text-white"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-zinc-400 block mb-0.5">Bottom (Y Max)</span>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={currentRegion.box[2]}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        handleUpdateRegion(currentRegion.id, {
                          box: [currentRegion.box[0], currentRegion.box[1], val, currentRegion.box[3]],
                        });
                      }}
                      className="w-full bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-xs text-white"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-zinc-400 block mb-0.5">Right (X Max)</span>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={currentRegion.box[3]}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        handleUpdateRegion(currentRegion.id, {
                          box: [currentRegion.box[0], currentRegion.box[1], currentRegion.box[2], val],
                        });
                      }}
                      className="w-full bg-zinc-950 border border-zinc-700 rounded px-2 py-1 text-xs text-white"
                    />
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center p-8 text-zinc-400 text-xs">
              {isMy ? 'ဘယ်ဘက်မှ ဧရိယာတစ်ခုကို ရွေးချယ်ပါ' : 'Select a mask box to customize parameters'}
            </div>
          )}
        </div>
      </div>

      {/* Mandatory Safety Notice */}
      <div className="mt-5 p-3.5 bg-amber-950/30 border border-amber-500/20 rounded-xl text-xs text-amber-300 flex items-start gap-2.5">
        <ShieldAlert className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          {isMy
            ? 'သတိပေးချက်: မူပိုင်ခွင့် လိုက်နာမှုသည် အသုံးပြုသူ၏ လုပ်ဆောင်မှုပေါ် မူတည်ပါသည်။ မူရင်းပိုင်ရှင်၏ ရပိုင်ခွင့်အမှတ်အသားများကို ဖုံးကွယ်ရန် ရည်ရွယ်ချက်ဖြင့် မဖျက်ဆီးသင့်ဘဲ ခွင့်ပြုချက်ရရှိထားသော အကြောင်းအရာများအတွက်သာ ပြင်ဆင်အသုံးပြုပါ။'
            : 'Notice: Do not remove ownership watermarks or copyright notices for the purpose of concealing ownership. Provide manual editing controls so users can handle content they are authorized to edit.'}
        </p>
      </div>
    </div>
  );
};
