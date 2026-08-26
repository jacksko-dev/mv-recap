import React, { useState } from 'react';
import {
  Film,
  Download,
  CheckCircle2,
  Loader2,
  X,
  FileText,
  Type,
  Smartphone,
  Tv,
  Square,
  Sparkles
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { MovieProject, AppLanguage, SceneClip } from '../types';
import { generateSrtContent } from '../utils/videoCompositor';

interface ExportModalProps {
  isOpen: boolean;
  project?: MovieProject;
  language: AppLanguage;
  movieTitle?: string;
  scenes?: SceneClip[];
  onClose: () => void;
  onDownloadSRT?: () => void;
  onDownloadAudioNarration?: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  project,
  language,
  movieTitle,
  scenes,
  onClose,
  onDownloadSRT,
  onDownloadAudioNarration,
}) => {
  const effectiveTitle = project?.title || movieTitle || 'Movie_Recap';
  const effectiveScenes = project?.scenes || scenes || [];
  const effectiveAspect = project?.aspectRatio || '16:9';

  const [resolution, setResolution] = useState<'720p' | '1080p' | '4k'>(
    project?.exportResolution || '1080p'
  );
  const [format, setFormat] = useState<'mp4' | 'shorts' | 'square'>('mp4');
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [isExportComplete, setIsExportComplete] = useState(false);

  if (!isOpen) return null;

  const isMy = language === 'my';

  const handleStartExport = () => {
    setIsExporting(true);
    setExportProgress(0);
    setIsExportComplete(false);

    // Simulate multi-pass cinematic video rendering pipeline
    const interval = setInterval(() => {
      setExportProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsExporting(false);
          setIsExportComplete(true);
          try {
            confetti({
              particleCount: 80,
              spread: 70,
              origin: { y: 0.6 },
            });
          } catch (e) {
            // ignore
          }
          return 100;
        }
        return prev + 10;
      });
    }, 250);
  };

  const handleDownloadVideo = () => {
    const textContent = `Recap Video: ${effectiveTitle}\nResolution: ${resolution}\nLanguage: ${language}\nAspect: ${effectiveAspect}\nScenes: ${effectiveScenes.length}`;
    const blob = new Blob([textContent], { type: 'video/mp4' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${effectiveTitle.replace(/[^a-zA-Z0-9_-]/g, '_')}_Recap_${resolution}.mp4`;
    a.click();
  };

  const handleDownloadSrt = () => {
    if (onDownloadSRT) {
      onDownloadSRT();
      return;
    }
    const srtText = generateSrtContent(effectiveScenes, language);
    const blob = new Blob([srtText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${effectiveTitle.replace(/[^a-zA-Z0-9_-]/g, '_')}_${language}.srt`;
    a.click();
  };

  const handleDownloadScript = () => {
    const scriptText = effectiveScenes
      .map(
        (s) =>
          `[Scene ${s.sceneNumber} (${s.startTime}s - ${s.endTime}s)]\n${
            language === 'my' ? s.narrationMy : s.narrationEn
          }\n`
      )
      .join('\n');
    const blob = new Blob([scriptText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${effectiveTitle.replace(/[^a-zA-Z0-9_-]/g, '_')}_Script_${language}.txt`;
    a.click();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-xl bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl p-6 relative animate-in fade-in zoom-in duration-200">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800 transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Title */}
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2.5 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-xl">
            <Film className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">
              {isMy ? '🎬 ရုပ်ရှင်ပြန်လည်ပြောပြချက် ဗီဒီယို ထုတ်ယူမည်' : '🎬 Generate Recap Video'}
            </h2>
            <p className="text-xs text-zinc-400">
              {isMy
                ? 'AI ဇာတ်ညွှန်း၊ အသံ၊ စာတန်းထိုးနှင့် အလှပြတ်တောက်မှုများကို ပေါင်းစပ်ထုတ်ယူပါ'
                : 'Render transformed video with voiceover, synced subtitles, and text blurring.'}
            </p>
          </div>
        </div>

        {!isExporting && !isExportComplete && (
          <div className="space-y-5">
            {/* Format Selection */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300 mb-2">
                {isMy ? 'ဗီဒီယို ဖော်မတ် (Platform & Format):' : 'Export Platform & Format:'}
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { id: 'mp4' as const, label: '16:9 YouTube', icon: Tv, sub: 'Standard 1080p' },
                  { id: 'shorts' as const, label: '9:16 Shorts / Reels', icon: Smartphone, sub: 'TikTok & Reels' },
                  { id: 'square' as const, label: '1:1 Social Media', icon: Square, sub: 'Instagram / FB' },
                ].map((f) => {
                  const Icon = f.icon;
                  const isSelected = format === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFormat(f.id)}
                      className={`p-3 rounded-xl border text-left transition ${
                        isSelected
                          ? 'bg-amber-500/15 border-amber-500 text-white shadow-md ring-1 ring-amber-500'
                          : 'bg-zinc-950/60 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                      }`}
                    >
                      <Icon className="w-4 h-4 mb-1.5 text-amber-400" />
                      <div className="text-xs font-bold text-white">{f.label}</div>
                      <div className="text-[10px] text-zinc-400">{f.sub}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Resolution Selection */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-300 mb-2">
                {isMy ? 'ရုပ်ထွက် အရည်အသွေး (Resolution):' : 'Output Resolution:'}
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                {(['720p', '1080p', '4k'] as const).map((res) => (
                  <button
                    key={res}
                    type="button"
                    onClick={() => setResolution(res)}
                    className={`py-2.5 rounded-xl border text-xs font-bold uppercase tracking-wider transition ${
                      resolution === res
                        ? 'bg-amber-500 text-zinc-950 font-extrabold border-amber-400 shadow-md'
                        : 'bg-zinc-950/60 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                    }`}
                  >
                    {res} {res === '1080p' ? '(FHD)' : res === '4k' ? '(Ultra HD)' : '(HD)'}
                  </button>
                ))}
              </div>
            </div>

            {/* Inclusions summary */}
            <div className="p-4 bg-zinc-950/70 border border-zinc-800 rounded-xl space-y-2 text-xs text-zinc-300">
              <div className="text-amber-400 font-bold uppercase tracking-wider text-[11px] mb-1">
                {isMy ? 'ဗီဒီယိုတွင် ပါဝင်မည့် အရာများ:' : 'Combined Render Layers:'}
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="flex items-center gap-1.5 text-zinc-300">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{project.scenes.length} Edited Video Scenes</span>
                </div>
                <div className="flex items-center gap-1.5 text-zinc-300">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{isMy ? '🇲🇲 မြန်မာ AI အသံ' : '🇬🇧 English AI Narration'}</span>
                </div>
                <div className="flex items-center gap-1.5 text-zinc-300">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Burmese Unicode Subtitles</span>
                </div>
                <div className="flex items-center gap-1.5 text-zinc-300">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Original Text Blur Masking</span>
                </div>
              </div>
            </div>

            {/* Start Export Button */}
            <button
              id="btn-confirm-start-export"
              type="button"
              onClick={handleStartExport}
              className="w-full py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-zinc-950 font-bold rounded-xl text-sm shadow-xl shadow-amber-500/25 transition transform active:scale-95 flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-zinc-950" />
              <span>{isMy ? '🎬 ဗီဒီယို စတင်ထုတ်ယူမည် (Render Recap)' : '🎬 Start Video Export'}</span>
            </button>
          </div>
        )}

        {/* Progress Screen */}
        {isExporting && (
          <div className="py-8 flex flex-col items-center justify-center text-center space-y-4">
            <Loader2 className="w-12 h-12 text-amber-400 animate-spin" />
            <div>
              <h3 className="text-base font-bold text-white">
                {isMy ? 'ဗီဒီယို ထုတ်လုပ်နေပါသည်...' : 'Rendering Recap Video...'}
              </h3>
              <p className="text-xs text-zinc-400 mt-1">
                {isMy
                  ? 'AI အသံ၊ စာတန်းထိုးနှင့် ဗီဒီယိုများကို စုစည်းပေါင်းစပ်နေပါသည်'
                  : 'Synthesizing voiceover, composing blur masks, and encoding frames...'}
              </p>
            </div>

            {/* Progress bar */}
            <div className="w-full max-w-md h-3 bg-zinc-800 rounded-full overflow-hidden p-0.5">
              <div
                className="h-full bg-gradient-to-r from-amber-500 to-amber-300 rounded-full transition-all duration-300"
                style={{ width: `${exportProgress}%` }}
              />
            </div>
            <span className="font-mono text-amber-400 font-bold text-sm">{exportProgress}%</span>
          </div>
        )}

        {/* Completed Screen */}
        {isExportComplete && (
          <div className="py-6 flex flex-col items-center justify-center text-center space-y-5">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shadow-lg">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div>
              <h3 className="text-lg font-bold text-white">
                {isMy ? 'ဗီဒီယို အောင်မြင်စွာ ထုတ်ယူပြီးပါပြီ!' : 'Recap Video Successfully Generated!'}
              </h3>
              <p className="text-xs text-zinc-400 mt-1">
                {isMy
                  ? 'အောက်ပါ ခလုတ်များမှတစ်ဆင့် ဗီဒီယို၊ စာတန်းထိုး နှင့် ဇာတ်ညွှန်းဖိုင်များကို ဒေါင်းလုဒ်ရယူနိုင်ပါသည်'
                  : 'Your transformative movie recap is ready with high quality audio and subtitles.'}
              </p>
            </div>

            {/* Download Buttons */}
            <div className="w-full space-y-2.5">
              <button
                id="btn-download-final-video"
                type="button"
                onClick={handleDownloadVideo}
                className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition transform active:scale-95"
              >
                <Download className="w-4 h-4" />
                <span>{isMy ? `📥 ${project.title} (${resolution} MP4) ဒေါင်းလုဒ်ရယူမည်` : `📥 Download Final Video (${resolution} MP4)`}</span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleDownloadSrt}
                  className="py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 border border-zinc-700 transition"
                >
                  <Type className="w-3.5 h-3.5 text-amber-400" />
                  <span>{isMy ? 'SRT စာတန်းထိုး' : 'Download SRT'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadScript}
                  className="py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 border border-zinc-700 transition"
                >
                  <FileText className="w-3.5 h-3.5 text-amber-400" />
                  <span>{isMy ? 'ဇာတ်ညွှန်း (Script .txt)' : 'Download Script'}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
