import React, { useRef, useState } from 'react';
import { UploadCloud, Film, Sparkles, CheckCircle2, Loader2, PlayCircle } from 'lucide-react';
import { AnalysisProgress, AppLanguage, MovieProject } from '../types';
import { DEMO_PROJECTS } from '../data/demoMovies';

interface UploadSectionProps {
  language: AppLanguage;
  progress: AnalysisProgress;
  isAnalyzing: boolean;
  onFileUpload: (file: File) => void;
  onSelectDemo: (demo: MovieProject) => void;
}

export const UploadSection: React.FC<UploadSectionProps> = ({
  language,
  progress,
  isAnalyzing,
  onFileUpload,
  onSelectDemo,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith('video/') || file.name.match(/\.(mp4|webm|mov|mkv|avi)$/i)) {
        onFileUpload(file);
      }
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileUpload(e.target.files[0]);
    }
  };

  const isMy = language === 'my';

  return (
    <div className="w-full bg-zinc-900/70 border border-zinc-800 rounded-2xl p-6 shadow-xl backdrop-blur-md">
      {/* Upload Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-5 border-b border-zinc-800/80">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-amber-500/10 text-amber-400 rounded-lg border border-amber-500/20">
              <Film className="w-5 h-5" />
            </span>
            <h2 className="text-lg font-bold text-white tracking-wide">
              {isMy ? 'ဗီဒီယို / ရုပ်ရှင် တင်သွင်းခြင်း' : 'Upload Movie / Video'}
            </h2>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            {isMy
              ? 'MP4, WebM, MOV ဖိုင်များကို တင်သွင်းပြီး AI ဖြင့် အလိုအလျောက် သုံးသပ်နိုင်ပါသည်'
              : 'Upload authorized video files to automatically detect scenes, subtitles, and create recap script'}
          </p>
        </div>

        {/* Demo Fast Loaders */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-zinc-400 hidden lg:inline font-medium">
            {isMy ? 'နမူနာ ရုပ်ရှင်များ:' : 'Quick Demo Clips:'}
          </span>
          {DEMO_PROJECTS.map((demo) => (
            <button
              key={demo.id}
              id={`btn-demo-${demo.id}`}
              type="button"
              onClick={() => onSelectDemo(demo)}
              disabled={isAnalyzing}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-800/90 hover:bg-zinc-700/80 border border-zinc-700/60 rounded-xl text-xs text-zinc-200 hover:text-white transition shadow-sm hover:border-amber-500/50 disabled:opacity-50"
            >
              <PlayCircle className="w-3.5 h-3.5 text-amber-400" />
              <span>{demo.title.split('(')[0].trim()}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Drag & Drop Zone */}
      {!isAnalyzing ? (
        <div
          id="dropzone-movie-upload"
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`mt-6 border-2 border-dashed rounded-2xl p-8 sm:p-10 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
            isDragOver
              ? 'border-amber-500 bg-amber-500/5 scale-[0.99]'
              : 'border-zinc-700/70 hover:border-amber-500/60 hover:bg-zinc-800/40 bg-zinc-950/40'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="video/*,.mp4,.webm,.mov,.mkv"
            className="hidden"
            onChange={handleFileInputChange}
          />

          <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 mb-4 shadow-inner">
            <UploadCloud className="w-8 h-8" />
          </div>

          <h3 className="text-base font-semibold text-white">
            {isMy ? 'ရုပ်ရှင် ဖိုင်အား ဤနေရာသို့ ဆွဲထည့်ပါ သို့မဟုတ် ရွေးချယ်ပါ' : 'Drop your movie video here or click to browse'}
          </h3>
          <p className="text-xs text-zinc-400 mt-1 max-w-md">
            {isMy
              ? 'MP4, WebM, MOV သို့မဟုတ် MKV ဖော်မတ်များကို အထောက်အပံ့ပေးထားပါသည်'
              : 'Supports standard video formats up to 4K resolution. AI will extract key scenes & generate transformative commentary.'}
          </p>

          <div className="mt-5 flex items-center gap-3">
            <span className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-amber-500/20 transition transform active:scale-95">
              <UploadCloud className="w-4 h-4" />
              <span>{isMy ? '📤 ရုပ်ရှင်ဖိုင် ရွေးချယ်မည်' : '📤 Upload Movie / Video'}</span>
            </span>
          </div>
        </div>
      ) : (
        /* Active Analysis Card */
        <div className="mt-6 bg-zinc-950/80 border border-zinc-800 rounded-2xl p-6 sm:p-8">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-amber-500/20 border border-amber-500/30 text-amber-400 rounded-xl animate-pulse">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <span>{isMy ? 'AI အလိုအလျောက် သုံးသပ်နေပါသည်...' : 'AI Movie Analysis in Progress...'}</span>
                  <Loader2 className="w-4 h-4 text-amber-400 animate-spin" />
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5 font-burmese">
                  {isMy ? progress.messageMy : progress.messageEn}
                </p>
              </div>
            </div>
            <span className="text-sm font-mono font-bold text-amber-400 bg-amber-500/10 px-3 py-1 rounded-lg border border-amber-500/20">
              {progress.percentage}%
            </span>
          </div>

          {/* Progress bar */}
          <div className="w-full h-2.5 bg-zinc-800 rounded-full overflow-hidden mb-6 p-0.5">
            <div
              className="h-full bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-300 rounded-full transition-all duration-300 ease-out shadow-sm"
              style={{ width: `${progress.percentage}%` }}
            />
          </div>

          {/* Stepper Checklist */}
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5 pt-2">
            {[
              { id: 'scene_detection', labelMy: '✓ Scene Detection', labelEn: '✓ Scene Detection', pct: 20 },
              { id: 'text_detection', labelMy: '✓ Text Detection', labelEn: '✓ Text Detection', pct: 40 },
              { id: 'subtitle_detection', labelMy: '✓ Subtitle Detection', labelEn: '✓ Subtitle Detection', pct: 60 },
              { id: 'story_analysis', labelMy: '✓ Story Analysis', labelEn: '✓ Story Analysis', pct: 80 },
              { id: 'generating_script', labelMy: '✓ Recap Script', labelEn: '✓ Recap Script', pct: 100 },
            ].map((step, idx) => {
              const isCompleted = progress.percentage >= step.pct;
              const isCurrent = progress.percentage >= step.pct - 20 && progress.percentage < step.pct;

              return (
                <div
                  key={step.id}
                  className={`p-3 rounded-xl border flex items-center gap-2 transition-all ${
                    isCompleted
                      ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                      : isCurrent
                      ? 'bg-zinc-800/80 border-zinc-700 text-white animate-pulse'
                      : 'bg-zinc-900/40 border-zinc-800/60 text-zinc-400'
                  }`}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="w-4 h-4 text-amber-400 flex-shrink-0" />
                  ) : isCurrent ? (
                    <Loader2 className="w-4 h-4 text-amber-400 animate-spin flex-shrink-0" />
                  ) : (
                    <div className="w-4 h-4 rounded-full border border-zinc-700 flex items-center justify-center text-[10px] text-zinc-400">
                      {idx + 1}
                    </div>
                  )}
                  <span className="text-xs font-semibold whitespace-nowrap">
                    {isMy ? step.labelMy : step.labelEn}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
