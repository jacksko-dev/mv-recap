import React from 'react';
import { ShieldCheck, Info, Scale } from 'lucide-react';
import { AppLanguage } from '../types';

interface CopyrightNoticeProps {
  language: AppLanguage;
}

export const CopyrightNotice: React.FC<CopyrightNoticeProps> = ({ language }) => {
  const isMy = language === 'my';

  return (
    <footer className="w-full mt-10 p-5 rounded-2xl bg-zinc-900/60 border border-zinc-800 text-zinc-400 text-xs backdrop-blur-md">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        {/* Badge & Mission */}
        <div className="flex items-center gap-3">
          <div className="p-2 bg-amber-500/10 text-amber-400 rounded-lg border border-amber-500/20">
            <Scale className="w-4 h-4" />
          </div>
          <div>
            <div className="text-zinc-200 font-semibold text-xs flex items-center gap-2">
              <span>{isMy ? 'AI-generated transformative movie recap content' : 'AI-generated transformative movie recap content'}</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30">
                Commentary & Analysis
              </span>
            </div>
            <p className="text-[11px] text-zinc-400 mt-0.5">
              {isMy
                ? 'မူရင်းရုပ်ရှင်၏ စကားပြောများကို တိုက်ရိုက်မကူးယူဘဲ သီးသန့်ဆန်းသစ်သော ဇာတ်လမ်းပြောပြချက်နှင့် သုံးသပ်ဝေဖန်မှုများကိုသာ ဖန်တီးပေးထားပါသည်'
                : 'Prioritizes original narration, critical commentary, analysis, and storytelling rather than verbatim dialogue reproduction.'}
            </p>
          </div>
        </div>

        {/* Legal Disclaimer */}
        <div className="max-w-md text-[11px] text-zinc-400 border-t sm:border-t-0 sm:border-l border-zinc-800 pt-2 sm:pt-0 sm:pl-4">
          <p className="italic">
            “Copyright protection depends on how copyrighted material is used and on applicable law. Users are responsible for ensuring they have the necessary rights or permissions.”
          </p>
        </div>
      </div>
    </footer>
  );
};
