import React, { useState, useEffect } from 'react';
import {
  X,
  Key,
  Cpu,
  Mic,
  Sliders,
  Shield,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Trash2,
  Save,
  Zap,
  RefreshCw,
  Search,
  Globe,
  Film,
  Sparkles,
  Info
} from 'lucide-react';
import {
  AppLanguage,
  AIProviderId,
  VoiceProviderId,
  AISettings,
  ElevenLabsVoiceSettings,
  AIModelInfo,
  VoiceInfo,
} from '../types';
import { ApiKeyManager, maskApiKey } from '../services/api/apiKeyManager';
import { AIService } from '../services/ai/AIService';
import { VoiceService } from '../services/voice/VoiceService';

interface SettingsModalProps {
  isOpen: boolean;
  language: AppLanguage;
  aiSettings: AISettings;
  voiceSettings: ElevenLabsVoiceSettings;
  onClose: () => void;
  onUpdateAISettings: (settings: Partial<AISettings>) => void;
  onUpdateVoiceSettings: (settings: Partial<ElevenLabsVoiceSettings>) => void;
  onLanguageChange: (lang: AppLanguage) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  language,
  aiSettings,
  voiceSettings,
  onClose,
  onUpdateAISettings,
  onUpdateVoiceSettings,
  onLanguageChange,
}) => {
  const [activeTab, setActiveTab] = useState<'ai' | 'voice' | 'keys' | 'video' | 'privacy' | 'status'>('ai');

  // API Key Form Inputs
  const [geminiKeyInput, setGeminiKeyInput] = useState('');
  const [openaiKeyInput, setOpenaiKeyInput] = useState('');
  const [openrouterKeyInput, setOpenrouterKeyInput] = useState('');
  const [elevenlabsKeyInput, setElevenlabsKeyInput] = useState('');

  // Key Visibility toggles
  const [showGemini, setShowGemini] = useState(false);
  const [showOpenai, setShowOpenai] = useState(false);
  const [showOpenrouter, setShowOpenrouter] = useState(false);
  const [showElevenlabs, setShowElevenlabs] = useState(false);

  // Saved Keys State (for masked display)
  const [savedKeys, setSavedKeys] = useState(ApiKeyManager.getKeys());

  // Connection Test States
  const [testStates, setTestStates] = useState<Record<string, { loading: boolean; success?: boolean; message?: string }>>({});

  // Dynamic Models & Voices
  const [openrouterModels, setOpenrouterModels] = useState<AIModelInfo[]>([]);
  const [geminiModels, setGeminiModels] = useState<AIModelInfo[]>([]);
  const [openaiModels, setOpenaiModels] = useState<AIModelInfo[]>([]);
  const [elevenlabsVoices, setElevenlabsVoices] = useState<VoiceInfo[]>([]);
  
  // Model filters
  const [modelSearch, setModelSearch] = useState('');
  const [capabilityFilter, setCapabilityFilter] = useState<'all' | 'vision' | 'text'>('all');

  const aiService = AIService.getInstance();
  const voiceService = VoiceService.getInstance();

  useEffect(() => {
    if (isOpen) {
      const keys = ApiKeyManager.getKeys();
      setSavedKeys(keys);
      fetchModelsAndVoices();
    }
  }, [isOpen, aiSettings.selectedProvider]);

  const fetchModelsAndVoices = async () => {
    // OpenRouter models
    const orModels = await aiService.getAvailableModels('openrouter');
    setOpenrouterModels(orModels);

    // Gemini models
    const gModels = await aiService.getAvailableModels('gemini');
    setGeminiModels(gModels);

    // OpenAI models
    const oModels = await aiService.getAvailableModels('openai');
    setOpenaiModels(oModels);

    // ElevenLabs voices
    const voices = await voiceService.getVoices('elevenlabs');
    setElevenlabsVoices(voices);
  };

  const handleSaveKey = (provider: AIProviderId | VoiceProviderId, value: string) => {
    if (!value.trim()) return;
    ApiKeyManager.saveKey(provider, value.trim());
    setSavedKeys(ApiKeyManager.getKeys());
    
    // Clear the input field for security
    if (provider === 'gemini') setGeminiKeyInput('');
    if (provider === 'openai') setOpenaiKeyInput('');
    if (provider === 'openrouter') setOpenrouterKeyInput('');
    if (provider === 'elevenlabs') setElevenlabsKeyInput('');

    // Trigger auto-test
    handleTestConnection(provider);
    fetchModelsAndVoices();
  };

  const handleRemoveKey = (provider: AIProviderId | VoiceProviderId) => {
    ApiKeyManager.removeKey(provider);
    setSavedKeys(ApiKeyManager.getKeys());
    setTestStates((prev) => ({
      ...prev,
      [provider]: { loading: false, success: undefined, message: 'Key removed' },
    }));
    fetchModelsAndVoices();
  };

  const handleTestConnection = async (provider: AIProviderId | VoiceProviderId) => {
    setTestStates((prev) => ({
      ...prev,
      [provider]: { loading: true, message: undefined },
    }));

    try {
      if (provider === 'elevenlabs') {
        const res = await voiceService.testConnection('elevenlabs');
        setTestStates((prev) => ({
          ...prev,
          [provider]: { loading: false, success: res.success, message: res.message },
        }));
      } else {
        const model = provider === 'gemini' ? aiSettings.geminiModel :
                      provider === 'openai' ? aiSettings.openaiModel :
                      aiSettings.openrouterModel;
        const res = await aiService.testConnection(provider as AIProviderId, undefined, model);
        setTestStates((prev) => ({
          ...prev,
          [provider]: {
            loading: false,
            success: res.success,
            message: res.success ? `✓ ${res.message} (${res.latencyMs}ms)` : `✕ ${res.message}`,
          },
        }));
      }
    } catch (err: any) {
      setTestStates((prev) => ({
        ...prev,
        [provider]: { loading: false, success: false, message: `✕ Connection error: ${err.message}` },
      }));
    }
  };

  if (!isOpen) return null;

  const currentModels = aiSettings.selectedProvider === 'openrouter'
    ? openrouterModels
    : aiSettings.selectedProvider === 'openai'
    ? openaiModels
    : geminiModels;

  const filteredModels = currentModels.filter((m) => {
    const matchesSearch = !modelSearch || m.name.toLowerCase().includes(modelSearch.toLowerCase()) || m.id.toLowerCase().includes(modelSearch.toLowerCase()) || m.provider.toLowerCase().includes(modelSearch.toLowerCase());
    if (!matchesSearch) return false;
    if (capabilityFilter === 'vision') return !!m.supportsVision;
    if (capabilityFilter === 'text') return !m.supportsVision;
    return true;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="bg-zinc-900 border border-zinc-700/80 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800 bg-zinc-950/70">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center text-zinc-950 shadow-lg shadow-amber-500/20">
              <Sliders className="w-5 h-5 font-bold" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-zinc-100 flex items-center gap-2">
                ⚙️ {language === 'my' ? 'စနစ်ဆက်တင်များနှင့် API ချိတ်ဆက်မှု' : 'Settings & API Configuration'}
              </h2>
              <p className="text-xs text-zinc-400">
                {language === 'my'
                  ? 'Gemini, OpenAI, OpenRouter နှင့် ElevenLabs API Key များကို လုံခြုံစွာ စီမံခန့်ခွဲပါ'
                  : 'Manage Gemini, OpenAI, OpenRouter, and ElevenLabs API keys securely'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-zinc-800 bg-zinc-950/40 px-6 gap-2 overflow-x-auto text-sm">
          {[
            { id: 'ai' as const, labelMy: '🧠 AI Providers', labelEn: '🧠 AI Providers', icon: Cpu },
            { id: 'voice' as const, labelMy: '🎙️ Voice AI', labelEn: '🎙️ Voice AI', icon: Mic },
            { id: 'keys' as const, labelMy: '🔑 API Keys', labelEn: '🔑 API Keys', icon: Key },
            { id: 'video' as const, labelMy: '🎬 Video & Lang', labelEn: '🎬 Video & Lang', icon: Film },
            { id: 'privacy' as const, labelMy: '🔒 Privacy', labelEn: '🔒 Privacy', icon: Shield },
            { id: 'status' as const, labelMy: '📊 API Status', labelEn: '📊 API Status', icon: Zap },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 py-3 px-3 border-b-2 font-medium transition-all whitespace-nowrap ${
                  isActive
                    ? 'border-amber-500 text-amber-400 font-semibold'
                    : 'border-transparent text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{language === 'my' ? tab.labelMy : tab.labelEn}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content Container */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 text-zinc-200">
          
          {/* TAB 1: AI PROVIDERS & MODELS */}
          {activeTab === 'ai' && (
            <div className="space-y-6">
              <div className="bg-zinc-950/60 border border-zinc-800 rounded-xl p-5 space-y-4">
                <h3 className="text-sm font-semibold text-zinc-200 uppercase tracking-wider flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-amber-500" />
                  {language === 'my' ? 'အဓိက AI Provider ရွေးချယ်မှု' : 'Primary AI Provider'}
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {[
                    { id: 'gemini' as const, name: 'Google Gemini', desc: 'Fast, native vision & multimodal' },
                    { id: 'openai' as const, name: 'OpenAI', desc: 'GPT-4o, GPT-4o-mini, o3-mini' },
                    { id: 'openrouter' as const, name: 'OpenRouter', desc: 'Claude 3.7, DeepSeek R1, Llama 3.3' },
                  ].map((p) => {
                    const isSelected = aiSettings.selectedProvider === p.id;
                    const hasKey = savedKeys[`${p.id}Key` as keyof typeof savedKeys];
                    return (
                      <div
                        key={p.id}
                        onClick={() => onUpdateAISettings({ selectedProvider: p.id })}
                        className={`p-4 rounded-xl border cursor-pointer transition-all ${
                          isSelected
                            ? 'bg-amber-500/10 border-amber-500 ring-1 ring-amber-500'
                            : 'bg-zinc-900 border-zinc-800 hover:border-zinc-700'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-zinc-100">{p.name}</span>
                          {hasKey ? (
                            <span className="text-[11px] bg-emerald-950 border border-emerald-700/50 text-emerald-400 px-2 py-0.5 rounded-full flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" /> Connected
                            </span>
                          ) : (
                            <span className="text-[11px] bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded-full">
                              Not Configured
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-zinc-400 mt-1">{p.desc}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Dynamic Model Selector */}
              <div className="bg-zinc-950/60 border border-zinc-800 rounded-xl p-5 space-y-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-zinc-200">
                      {aiSettings.selectedProvider === 'openrouter' ? 'OpenRouter Model Selector' :
                       aiSettings.selectedProvider === 'openai' ? 'OpenAI Model Selector' : 'Google Gemini Model Selector'}
                    </h3>
                    <p className="text-xs text-zinc-400">
                      {language === 'my'
                        ? 'ရုပ်ရှင်ဇာတ်လမ်း သုံးသပ်ချက်နှင့် အသံသွင်းဇာတ်ညွှန်းအတွက် Model ရွေးချယ်ပါ'
                        : 'Select the AI model for story analysis, scene breakdown, and recap generation'}
                    </p>
                  </div>
                  
                  {/* Search and Filters */}
                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <div className="relative flex-1 sm:w-48">
                      <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-zinc-500" />
                      <input
                        type="text"
                        placeholder="Search models..."
                        value={modelSearch}
                        onChange={(e) => setModelSearch(e.target.value)}
                        className="w-full bg-zinc-900 border border-zinc-700/80 rounded-lg pl-8 pr-2.5 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    <select
                      value={capabilityFilter}
                      onChange={(e) => setCapabilityFilter(e.target.value as any)}
                      className="bg-zinc-900 border border-zinc-700/80 rounded-lg px-2.5 py-1.5 text-xs text-zinc-200 focus:outline-none"
                    >
                      <option value="all">All Capabilities</option>
                      <option value="vision">Vision / Multimodal</option>
                      <option value="text">Text Only</option>
                    </select>
                  </div>
                </div>

                {/* Selected Model Highlight */}
                <div className="p-3 bg-zinc-900/80 border border-zinc-700/80 rounded-lg flex items-center justify-between">
                  <span className="text-xs text-zinc-400">Currently Active Model:</span>
                  <span className="text-xs font-mono font-bold text-amber-400">
                    {aiSettings.selectedProvider === 'openrouter' ? aiSettings.openrouterModel :
                     aiSettings.selectedProvider === 'openai' ? aiSettings.openaiModel : aiSettings.geminiModel}
                  </span>
                </div>

                {/* Model List Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-60 overflow-y-auto pr-1">
                  {filteredModels.map((m) => {
                    const activeModelId = aiSettings.selectedProvider === 'openrouter' ? aiSettings.openrouterModel :
                                          aiSettings.selectedProvider === 'openai' ? aiSettings.openaiModel : aiSettings.geminiModel;
                    const isSelected = activeModelId === m.id;
                    return (
                      <div
                        key={m.id}
                        onClick={() => {
                          if (aiSettings.selectedProvider === 'openrouter') onUpdateAISettings({ openrouterModel: m.id });
                          if (aiSettings.selectedProvider === 'openai') onUpdateAISettings({ openaiModel: m.id });
                          if (aiSettings.selectedProvider === 'gemini') onUpdateAISettings({ geminiModel: m.id });
                        }}
                        className={`p-3 rounded-lg border cursor-pointer transition-all ${
                          isSelected
                            ? 'bg-amber-500/15 border-amber-500 ring-1 ring-amber-500/50'
                            : 'bg-zinc-900/60 border-zinc-800 hover:border-zinc-700'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-zinc-100 truncate">{m.name}</span>
                          {m.supportsVision && (
                            <span className="text-[10px] bg-indigo-950 border border-indigo-700/50 text-indigo-300 px-1.5 py-0.5 rounded shrink-0">
                              Vision
                            </span>
                          )}
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-zinc-400 mt-1">
                          <span className="font-mono">{m.provider}</span>
                          {m.inputPrice && <span>{m.inputPrice} / {m.outputPrice}</span>}
                        </div>
                        {m.description && (
                          <p className="text-[11px] text-zinc-500 mt-1 line-clamp-1">{m.description}</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Automatic Fallback System */}
              <div className="bg-zinc-950/60 border border-zinc-800 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-zinc-200">
                      {language === 'my' ? 'အလိုအလျောက် အရန် Provider ပြောင်းလဲမှု (Automatic AI Fallback)' : 'Automatic AI Fallback'}
                    </h3>
                    <p className="text-xs text-zinc-400">
                      {language === 'my'
                        ? 'ရွေးချယ်ထားသော အဓိက AI Provider Error တက်ပါက အရန် Provider သို့ အလိုအလျောက် ကူးပြောင်းအသုံးပြုခြင်း'
                        : 'Automatically failover to a secondary configured provider if the primary provider hits quota or rate limits'}
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={aiSettings.enableFallback}
                      onChange={(e) => onUpdateAISettings({ enableFallback: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
                  </label>
                </div>

                {aiSettings.enableFallback && (
                  <div className="flex items-center gap-3 pt-2 border-t border-zinc-800/80">
                    <span className="text-xs text-zinc-400">Fallback Provider:</span>
                    <select
                      value={aiSettings.fallbackProvider}
                      onChange={(e) => onUpdateAISettings({ fallbackProvider: e.target.value as AIProviderId })}
                      className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-1.5 text-xs text-zinc-200 focus:outline-none"
                    >
                      <option value="gemini" disabled={aiSettings.selectedProvider === 'gemini'}>Google Gemini</option>
                      <option value="openai" disabled={aiSettings.selectedProvider === 'openai'}>OpenAI</option>
                      <option value="openrouter" disabled={aiSettings.selectedProvider === 'openrouter'}>OpenRouter</option>
                    </select>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: VOICE PROVIDERS */}
          {activeTab === 'voice' && (
            <div className="space-y-6">
              <div className="bg-zinc-950/60 border border-zinc-800 rounded-xl p-5 space-y-4">
                <h3 className="text-sm font-semibold text-zinc-200 uppercase tracking-wider flex items-center gap-2">
                  <Mic className="w-4 h-4 text-amber-500" />
                  {language === 'my' ? 'အသံသွင်း AI Provider' : 'Voice Provider'}
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {[
                    { id: 'elevenlabs' as const, name: 'ElevenLabs', desc: 'Realistic neural voices with Myanmar/English multilingual support' },
                    { id: 'browser' as const, name: 'Browser TTS / Fallback', desc: 'Built-in local speech synthesis with zero API cost' },
                  ].map((p) => {
                    const isSelected = voiceSettings.selectedProvider === p.id;
                    const hasKey = savedKeys.elevenlabsKey;
                    return (
                      <div
                        key={p.id}
                        onClick={() => onUpdateVoiceSettings({ selectedProvider: p.id })}
                        className={`p-4 rounded-xl border cursor-pointer transition-all ${
                          isSelected
                            ? 'bg-amber-500/10 border-amber-500 ring-1 ring-amber-500'
                            : 'bg-zinc-900 border-zinc-800 hover:border-zinc-700'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-zinc-100">{p.name}</span>
                          {p.id === 'elevenlabs' && (
                            hasKey ? (
                              <span className="text-[11px] bg-emerald-950 border border-emerald-700/50 text-emerald-400 px-2 py-0.5 rounded-full flex items-center gap-1">
                                <CheckCircle2 className="w-3 h-3" /> Connected
                              </span>
                            ) : (
                              <span className="text-[11px] bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded-full">
                                Not Configured
                              </span>
                            )
                          )}
                        </div>
                        <p className="text-xs text-zinc-400 mt-1">{p.desc}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* ElevenLabs Voice Selection */}
              {voiceSettings.selectedProvider === 'elevenlabs' && (
                <div className="bg-zinc-950/60 border border-zinc-800 rounded-xl p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-semibold text-zinc-200">
                        {language === 'my' ? 'ElevenLabs အသံရွေးချယ်မှု' : 'ElevenLabs Voice Selection'}
                      </h3>
                      <p className="text-xs text-zinc-400">
                        {language === 'my'
                          ? 'သင်နှစ်သက်ရာ ဇာတ်ကြောင်းပြော အသံဇာတ်ကောင်ကို ရွေးချယ်ပါ'
                          : 'Choose from official and custom multilingual story voices'}
                      </p>
                    </div>
                    <button
                      onClick={fetchModelsAndVoices}
                      className="flex items-center gap-1.5 text-xs text-amber-400 hover:text-amber-300"
                    >
                      <RefreshCw className="w-3.5 h-3.5" /> Refresh Voices
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-56 overflow-y-auto">
                    {elevenlabsVoices.map((v) => {
                      const isSelected = voiceSettings.voiceId === v.voiceId;
                      return (
                        <div
                          key={v.voiceId}
                          onClick={() => onUpdateVoiceSettings({ voiceId: v.voiceId })}
                          className={`p-3 rounded-lg border cursor-pointer transition-all ${
                            isSelected
                              ? 'bg-amber-500/15 border-amber-500 ring-1 ring-amber-500/50'
                              : 'bg-zinc-900/60 border-zinc-800 hover:border-zinc-700'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-zinc-100">{v.name}</span>
                            <span className="text-[10px] text-zinc-500 font-mono">{v.category}</span>
                          </div>
                          <p className="text-[11px] text-zinc-400 mt-1">{v.language || 'Multilingual v2'}</p>
                        </div>
                      );
                    })}
                  </div>

                  {/* Sliders for Voice Synthesis Parameters */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-zinc-800">
                    <div>
                      <label className="text-xs text-zinc-400 block mb-1">
                        Stability: {voiceSettings.stability}
                      </label>
                      <input
                        type="range"
                        min="0.1"
                        max="1.0"
                        step="0.05"
                        value={voiceSettings.stability}
                        onChange={(e) => onUpdateVoiceSettings({ stability: parseFloat(e.target.value) })}
                        className="w-full accent-amber-500"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-zinc-400 block mb-1">
                        Similarity Boost: {voiceSettings.similarityBoost}
                      </label>
                      <input
                        type="range"
                        min="0.1"
                        max="1.0"
                        step="0.05"
                        value={voiceSettings.similarityBoost}
                        onChange={(e) => onUpdateVoiceSettings({ similarityBoost: parseFloat(e.target.value) })}
                        className="w-full accent-amber-500"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-zinc-400 block mb-1">
                        Narration Speed: {voiceSettings.speed}x
                      </label>
                      <input
                        type="range"
                        min="0.75"
                        max="1.5"
                        step="0.05"
                        value={voiceSettings.speed}
                        onChange={(e) => onUpdateVoiceSettings({ speed: parseFloat(e.target.value) })}
                        className="w-full accent-amber-500"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: API KEYS MANAGEMENT */}
          {activeTab === 'keys' && (
            <div className="space-y-6">
              
              {/* Security Banner */}
              <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 flex items-start gap-3">
                <Shield className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div className="text-xs text-amber-200/90 leading-relaxed">
                  <p className="font-semibold text-amber-300">
                    {language === 'my' ? 'လုံခြုံရေး အသိပေးချက် (Security Notice)' : 'API Key Security Notice'}
                  </p>
                  <p className="mt-0.5">
                    {language === 'my'
                      ? 'API Key များကို Browser Local Storage တွင် လုံခြုံစွာ Mask ပြုလုပ်သိမ်းဆည်းပေးပါသည်။ Production တွင် သုံးစွဲရန် Backend Proxy (သို့) Environment Variables များကို အသုံးပြုရန် အကြံပြုပါသည်။'
                      : 'API keys entered here are stored locally in your browser and proxied securely. Never expose secret keys publicly.'}
                  </p>
                </div>
              </div>

              {/* 1. Google Gemini API Key */}
              <div className="bg-zinc-950/60 border border-zinc-800 rounded-xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-zinc-200">Google Gemini API Key</span>
                  {savedKeys.geminiKey ? (
                    <span className="text-xs font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-800/40 px-2 py-0.5 rounded">
                      {maskApiKey(savedKeys.geminiKey)}
                    </span>
                  ) : (
                    <span className="text-xs text-zinc-500">Not Configured</span>
                  )}
                </div>

                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      type={showGemini ? 'text' : 'password'}
                      placeholder={savedKeys.geminiKey ? 'Enter new key to replace...' : 'Paste AIzaSy... API key'}
                      value={geminiKeyInput}
                      onChange={(e) => setGeminiKeyInput(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-zinc-100 font-mono focus:outline-none focus:border-amber-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowGemini(!showGemini)}
                      className="absolute right-2.5 top-2.5 text-zinc-400 hover:text-white"
                    >
                      {showGemini ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  
                  <button
                    onClick={() => handleSaveKey('gemini', geminiKeyInput)}
                    disabled={!geminiKeyInput.trim()}
                    className="px-3.5 py-2 bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-zinc-950 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-colors"
                  >
                    <Save className="w-3.5 h-3.5" /> Save
                  </button>

                  {savedKeys.geminiKey && (
                    <button
                      onClick={() => handleRemoveKey('gemini')}
                      className="px-3 py-2 bg-zinc-800 hover:bg-red-950 hover:text-red-400 text-zinc-400 text-xs rounded-lg transition-colors"
                      title="Remove Key"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}

                  <button
                    onClick={() => handleTestConnection('gemini')}
                    disabled={testStates.gemini?.loading || (!savedKeys.geminiKey && !geminiKeyInput)}
                    className="px-3.5 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs rounded-lg flex items-center gap-1.5 transition-colors"
                  >
                    {testStates.gemini?.loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5 text-amber-400" />}
                    Test
                  </button>
                </div>

                {testStates.gemini?.message && (
                  <p className={`text-xs ${testStates.gemini.success ? 'text-emerald-400' : 'text-red-400'}`}>
                    {testStates.gemini.message}
                  </p>
                )}
              </div>

              {/* 2. OpenAI API Key */}
              <div className="bg-zinc-950/60 border border-zinc-800 rounded-xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-zinc-200">OpenAI API Key</span>
                  {savedKeys.openaiKey ? (
                    <span className="text-xs font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-800/40 px-2 py-0.5 rounded">
                      {maskApiKey(savedKeys.openaiKey)}
                    </span>
                  ) : (
                    <span className="text-xs text-zinc-500">Not Configured</span>
                  )}
                </div>

                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      type={showOpenai ? 'text' : 'password'}
                      placeholder={savedKeys.openaiKey ? 'Enter new key to replace...' : 'Paste sk-... API key'}
                      value={openaiKeyInput}
                      onChange={(e) => setOpenaiKeyInput(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-zinc-100 font-mono focus:outline-none focus:border-amber-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowOpenai(!showOpenai)}
                      className="absolute right-2.5 top-2.5 text-zinc-400 hover:text-white"
                    >
                      {showOpenai ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  
                  <button
                    onClick={() => handleSaveKey('openai', openaiKeyInput)}
                    disabled={!openaiKeyInput.trim()}
                    className="px-3.5 py-2 bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-zinc-950 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-colors"
                  >
                    <Save className="w-3.5 h-3.5" /> Save
                  </button>

                  {savedKeys.openaiKey && (
                    <button
                      onClick={() => handleRemoveKey('openai')}
                      className="px-3 py-2 bg-zinc-800 hover:bg-red-950 hover:text-red-400 text-zinc-400 text-xs rounded-lg transition-colors"
                      title="Remove Key"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}

                  <button
                    onClick={() => handleTestConnection('openai')}
                    disabled={testStates.openai?.loading || (!savedKeys.openaiKey && !openaiKeyInput)}
                    className="px-3.5 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs rounded-lg flex items-center gap-1.5 transition-colors"
                  >
                    {testStates.openai?.loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5 text-amber-400" />}
                    Test
                  </button>
                </div>

                {testStates.openai?.message && (
                  <p className={`text-xs ${testStates.openai.success ? 'text-emerald-400' : 'text-red-400'}`}>
                    {testStates.openai.message}
                  </p>
                )}
              </div>

              {/* 3. OpenRouter API Key */}
              <div className="bg-zinc-950/60 border border-zinc-800 rounded-xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-zinc-200">OpenRouter API Key</span>
                  {savedKeys.openrouterKey ? (
                    <span className="text-xs font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-800/40 px-2 py-0.5 rounded">
                      {maskApiKey(savedKeys.openrouterKey)}
                    </span>
                  ) : (
                    <span className="text-xs text-zinc-500">Not Configured</span>
                  )}
                </div>

                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      type={showOpenrouter ? 'text' : 'password'}
                      placeholder={savedKeys.openrouterKey ? 'Enter new key to replace...' : 'Paste sk-or-v1-... API key'}
                      value={openrouterKeyInput}
                      onChange={(e) => setOpenrouterKeyInput(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-zinc-100 font-mono focus:outline-none focus:border-amber-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowOpenrouter(!showOpenrouter)}
                      className="absolute right-2.5 top-2.5 text-zinc-400 hover:text-white"
                    >
                      {showOpenrouter ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  
                  <button
                    onClick={() => handleSaveKey('openrouter', openrouterKeyInput)}
                    disabled={!openrouterKeyInput.trim()}
                    className="px-3.5 py-2 bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-zinc-950 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-colors"
                  >
                    <Save className="w-3.5 h-3.5" /> Save
                  </button>

                  {savedKeys.openrouterKey && (
                    <button
                      onClick={() => handleRemoveKey('openrouter')}
                      className="px-3 py-2 bg-zinc-800 hover:bg-red-950 hover:text-red-400 text-zinc-400 text-xs rounded-lg transition-colors"
                      title="Remove Key"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}

                  <button
                    onClick={() => handleTestConnection('openrouter')}
                    disabled={testStates.openrouter?.loading || (!savedKeys.openrouterKey && !openrouterKeyInput)}
                    className="px-3.5 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs rounded-lg flex items-center gap-1.5 transition-colors"
                  >
                    {testStates.openrouter?.loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5 text-amber-400" />}
                    Test
                  </button>
                </div>

                {testStates.openrouter?.message && (
                  <p className={`text-xs ${testStates.openrouter.success ? 'text-emerald-400' : 'text-red-400'}`}>
                    {testStates.openrouter.message}
                  </p>
                )}
              </div>

              {/* 4. ElevenLabs API Key */}
              <div className="bg-zinc-950/60 border border-zinc-800 rounded-xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-zinc-200">ElevenLabs API Key</span>
                  {savedKeys.elevenlabsKey ? (
                    <span className="text-xs font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-800/40 px-2 py-0.5 rounded">
                      {maskApiKey(savedKeys.elevenlabsKey)}
                    </span>
                  ) : (
                    <span className="text-xs text-zinc-500">Not Configured</span>
                  )}
                </div>

                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      type={showElevenlabs ? 'text' : 'password'}
                      placeholder={savedKeys.elevenlabsKey ? 'Enter new key to replace...' : 'Paste ElevenLabs API key'}
                      value={elevenlabsKeyInput}
                      onChange={(e) => setElevenlabsKeyInput(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-xs text-zinc-100 font-mono focus:outline-none focus:border-amber-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowElevenlabs(!showElevenlabs)}
                      className="absolute right-2.5 top-2.5 text-zinc-400 hover:text-white"
                    >
                      {showElevenlabs ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  
                  <button
                    onClick={() => handleSaveKey('elevenlabs', elevenlabsKeyInput)}
                    disabled={!elevenlabsKeyInput.trim()}
                    className="px-3.5 py-2 bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-zinc-950 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-colors"
                  >
                    <Save className="w-3.5 h-3.5" /> Save
                  </button>

                  {savedKeys.elevenlabsKey && (
                    <button
                      onClick={() => handleRemoveKey('elevenlabs')}
                      className="px-3 py-2 bg-zinc-800 hover:bg-red-950 hover:text-red-400 text-zinc-400 text-xs rounded-lg transition-colors"
                      title="Remove Key"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}

                  <button
                    onClick={() => handleTestConnection('elevenlabs')}
                    disabled={testStates.elevenlabs?.loading || (!savedKeys.elevenlabsKey && !elevenlabsKeyInput)}
                    className="px-3.5 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs rounded-lg flex items-center gap-1.5 transition-colors"
                  >
                    {testStates.elevenlabs?.loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Zap className="w-3.5 h-3.5 text-amber-400" />}
                    Test
                  </button>
                </div>

                {testStates.elevenlabs?.message && (
                  <p className={`text-xs ${testStates.elevenlabs.success ? 'text-emerald-400' : 'text-red-400'}`}>
                    {testStates.elevenlabs.message}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: VIDEO & LANGUAGE */}
          {activeTab === 'video' && (
            <div className="space-y-6">
              <div className="bg-zinc-950/60 border border-zinc-800 rounded-xl p-5 space-y-4">
                <h3 className="text-sm font-semibold text-zinc-200 flex items-center gap-2">
                  <Globe className="w-4 h-4 text-amber-500" />
                  {language === 'my' ? 'ဘာသာစကား ဦးစားပေး (Language)' : 'Default Language'}
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => onLanguageChange('my')}
                    className={`p-3 rounded-xl border flex items-center gap-3 transition-all ${
                      language === 'my'
                        ? 'bg-amber-500/15 border-amber-500 text-amber-300 font-bold'
                        : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                    }`}
                  >
                    <span className="text-xl">🇲🇲</span>
                    <div className="text-left">
                      <div className="text-xs font-semibold">မြန်မာစာ (Myanmar Unicode)</div>
                      <div className="text-[10px] text-zinc-400">Natural Burmese storytelling</div>
                    </div>
                  </button>

                  <button
                    onClick={() => onLanguageChange('en')}
                    className={`p-3 rounded-xl border flex items-center gap-3 transition-all ${
                      language === 'en'
                        ? 'bg-amber-500/15 border-amber-500 text-amber-300 font-bold'
                        : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                    }`}
                  >
                    <span className="text-xl">🇬🇧</span>
                    <div className="text-left">
                      <div className="text-xs font-semibold">English</div>
                      <div className="text-[10px] text-zinc-400">Fluent movie recap commentary</div>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: PRIVACY & DATA CLEARING */}
          {activeTab === 'privacy' && (
            <div className="space-y-6">
              <div className="bg-zinc-950/60 border border-zinc-800 rounded-xl p-5 space-y-4">
                <h3 className="text-sm font-semibold text-red-400 flex items-center gap-2">
                  <Trash2 className="w-4 h-4" />
                  {language === 'my' ? 'ဒေတာနှင့် ကီးများ ရှင်းလင်းခြင်း (Clear Data)' : 'Clear Storage & Session Data'}
                </h3>
                <p className="text-xs text-zinc-400">
                  {language === 'my'
                    ? 'Browser Storage တွင် သိမ်းဆည်းထားသော API Key များနှင့် ယာယီဒေတာများကို ရှင်းထုတ်ပါ'
                    : 'Permanently remove saved API keys, cached audio recordings, and temporary session state.'}
                </p>

                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    onClick={() => {
                      ApiKeyManager.clearAllKeys();
                      setSavedKeys({});
                      alert('All saved API keys have been removed.');
                    }}
                    className="px-4 py-2 bg-red-950/60 hover:bg-red-900/80 border border-red-800/50 text-red-300 text-xs font-medium rounded-lg transition-colors flex items-center gap-2"
                  >
                    <Key className="w-3.5 h-3.5" /> Clear All API Keys
                  </button>

                  <button
                    onClick={() => {
                      ApiKeyManager.clearAllSessionData();
                      setSavedKeys({});
                      alert('Session storage and temporary caches cleared.');
                    }}
                    className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium rounded-lg transition-colors flex items-center gap-2"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Clear Temporary Files & Session
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: API USAGE & STATUS */}
          {activeTab === 'status' && (
            <div className="space-y-6">
              <div className="bg-zinc-950/60 border border-zinc-800 rounded-xl p-5 space-y-4">
                <h3 className="text-sm font-semibold text-zinc-200 uppercase tracking-wider flex items-center gap-2">
                  <Zap className="w-4 h-4 text-amber-500" />
                  {language === 'my' ? 'လက်ရှိ API အခြေအနေ (API Status)' : 'Current API Status & Diagnostics'}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-xl space-y-1">
                    <span className="text-xs text-zinc-400">Active AI Provider:</span>
                    <div className="text-sm font-bold text-zinc-100 uppercase">{aiSettings.selectedProvider}</div>
                    <div className="text-xs text-amber-400 font-mono">
                      {aiSettings.selectedProvider === 'openrouter' ? aiSettings.openrouterModel :
                       aiSettings.selectedProvider === 'openai' ? aiSettings.openaiModel : aiSettings.geminiModel}
                    </div>
                  </div>

                  <div className="p-4 bg-zinc-900 border border-zinc-800 rounded-xl space-y-1">
                    <span className="text-xs text-zinc-400">Active Voice Provider:</span>
                    <div className="text-sm font-bold text-zinc-100 uppercase">{voiceSettings.selectedProvider}</div>
                    <div className="text-xs text-amber-400 font-mono">
                      {voiceSettings.selectedProvider === 'elevenlabs' ? (voiceSettings.voiceId || 'Default Voice') : 'Web Speech Synth'}
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-zinc-900/60 border border-zinc-800 rounded-xl space-y-2 text-xs">
                  <div className="flex justify-between text-zinc-400">
                    <span>Last Successful AI Request:</span>
                    <span className="text-zinc-200 font-mono">
                      {aiService.getLastSuccess() ? `${aiService.getLastSuccess()?.provider.toUpperCase()} at ${aiService.getLastSuccess()?.timestamp}` : 'None in current session'}
                    </span>
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <span>Last Successful Voice Synthesis:</span>
                    <span className="text-zinc-200 font-mono">
                      {voiceService.getLastSuccess() ? `${voiceService.getLastSuccess()?.provider.toUpperCase()} at ${voiceService.getLastSuccess()?.timestamp}` : 'None in current session'}
                    </span>
                  </div>
                  <div className="flex justify-between text-zinc-400">
                    <span>Provider Usage / Quota:</span>
                    <span className="text-zinc-400 italic">Usage information unavailable (live via provider console)</span>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-zinc-800 bg-zinc-950/70 flex items-center justify-between">
          <span className="text-xs text-zinc-400 flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-zinc-500" />
            {language === 'my' ? 'အပြောင်းအလဲများကို အလိုအလျောက် သိမ်းဆည်းပေးထားပါသည်' : 'Changes are automatically saved to your session'}
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold rounded-lg transition-colors shadow-lg shadow-amber-500/20"
          >
            {language === 'my' ? 'ပြီးပါပြီ (Done)' : 'Done'}
          </button>
        </div>

      </div>
    </div>
  );
};
