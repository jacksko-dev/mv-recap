import React from 'react';
import { AppLanguage } from '../types';
import { Globe, Check } from 'lucide-react';

interface LanguageSelectorProps {
  currentLanguage: AppLanguage;
  onLanguageChange: (lang: AppLanguage) => void;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  currentLanguage,
  onLanguageChange,
}) => {
  return (
    <div className="flex items-center gap-3 bg-zinc-900/90 border border-zinc-800 rounded-xl p-1.5 shadow-lg backdrop-blur-md">
      <div className="flex items-center gap-2 pl-3 pr-2 text-zinc-400 text-xs font-semibold uppercase tracking-wider">
        <Globe className="w-3.5 h-3.5 text-amber-400" />
        <span>Language</span>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          id="btn-lang-myanmar"
          type="button"
          onClick={() => onLanguageChange('my')}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
            currentLanguage === 'my'
              ? 'bg-amber-500 text-zinc-950 font-bold shadow-md shadow-amber-500/20'
              : 'text-zinc-300 hover:text-white hover:bg-zinc-800'
          }`}
        >
          <span className="text-sm">🇲🇲</span>
          <span className="font-burmese">မြန်မာ</span>
          {currentLanguage === 'my' && <Check className="w-3 h-3 stroke-[3]" />}
        </button>

        <button
          id="btn-lang-english"
          type="button"
          onClick={() => onLanguageChange('en')}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
            currentLanguage === 'en'
              ? 'bg-amber-500 text-zinc-950 font-bold shadow-md shadow-amber-500/20'
              : 'text-zinc-300 hover:text-white hover:bg-zinc-800'
          }`}
        >
          <span className="text-sm">🇬🇧</span>
          <span>English</span>
          {currentLanguage === 'en' && <Check className="w-3 h-3 stroke-[3]" />}
        </button>
      </div>
    </div>
  );
};
