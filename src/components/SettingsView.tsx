import React, { useState, useEffect } from 'react';
import { 
  Settings, 
  Key, 
  Cpu, 
  Sliders, 
  Database, 
  RotateCcw, 
  CheckCircle2, 
  AlertCircle, 
  ShieldCheck, 
  Zap,
  Server
} from 'lucide-react';

interface SettingsViewProps {
  onResetDemos: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ onResetDemos }) => {
  const [tavilyKey, setTavilyKey] = useState('');
  const [tavilyConfigured, setTavilyConfigured] = useState(false);
  const [maskedKey, setMaskedKey] = useState<string | undefined>();
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [maxIterations, setMaxIterations] = useState(2);
  const [maxSources, setMaxSources] = useState(5);
  const [autoGapFilling, setAutoGapFilling] = useState(true);
  const [strictVerification, setStrictVerification] = useState(true);

  useEffect(() => {
    fetch('/api/settings')
      .then(r => r.json())
      .then(data => {
        setTavilyConfigured(data.tavilyApiKeyConfigured);
        setMaskedKey(data.tavilyApiKeyMasked);
        setMaxIterations(data.maxSearchIterations || 2);
        setMaxSources(data.maxSourcesPerQuery || 5);
        setAutoGapFilling(data.autoGapFilling ?? true);
        setStrictVerification(data.strictVerification ?? true);
      })
      .catch(err => console.error('Failed to load settings:', err));
  }, []);

  const handleSaveTavilyKey = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveStatus('saving');
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tavilyApiKey: tavilyKey })
      });
      const data = await res.json();
      setTavilyConfigured(data.tavilyApiKeyConfigured);
      setSaveStatus('saved');
      setTavilyKey('');
      setTimeout(() => setSaveStatus('idle'), 2500);
    } catch (err) {
      console.error('Failed to save key:', err);
      setSaveStatus('idle');
    }
  };

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="space-y-2 border-b border-slate-800 pb-5">
        <div className="flex items-center gap-2 text-xs font-mono text-cyan-400">
          <span>SYSTEM CONFIGURATION</span>
          <span aria-hidden="true">·</span>
          <span>AUTONOMOUS ENGINE CONTROLS</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-white font-sans">
          Engine Settings & API Integrations
        </h1>
        <p className="text-xs text-slate-400">
          Configure live internet retrieval providers, LLM reasoning parameters, and verification strictness.
        </p>
      </div>

      {/* Tavily Search API Section */}
      <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Key className="w-4 h-4 text-cyan-400" />
              Tavily Search API Integration
            </h2>
            <p className="text-xs text-slate-400 max-w-xl">
              NEXUS INTEL uses Tavily Search API to execute targeted live web queries, scrape clean DOM text, and discover verified business sources. If absent, the engine seamlessly uses Gemini Google Search Grounding.
            </p>
          </div>

          <div className="shrink-0">
            {tavilyConfigured ? (
              <span className="px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-800 text-emerald-400 text-xs font-mono flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Live Tavily Active
              </span>
            ) : (
              <span className="px-3 py-1 rounded-full bg-blue-950/80 border border-blue-800 text-blue-300 text-xs font-mono flex items-center gap-1.5">
                <Server className="w-3.5 h-3.5" />
                Gemini Web Grounding Fallback
              </span>
            )}
          </div>
        </div>

        {maskedKey && (
          <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800/80 text-xs text-slate-300 font-mono">
            Active Key: <span className="text-cyan-400">{maskedKey}</span>
          </div>
        )}

        <form onSubmit={handleSaveTavilyKey} className="space-y-3 pt-2">
          <label htmlFor="tavily-input" className="text-xs font-medium text-slate-300">
            Update or Provide Custom Tavily API Key:
          </label>
          <div className="flex gap-2">
            <input
              id="tavily-input"
              type="password"
              value={tavilyKey}
              onChange={(e) => setTavilyKey(e.target.value)}
              placeholder="tvly-xxxxxxxxxxxxxxxxxxxxxxxx"
              className="flex-1 px-4 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-400 focus:outline-none focus:border-cyan-500 font-mono"
            />
            <button
              type="submit"
              disabled={saveStatus === 'saving'}
              className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-xs font-semibold cursor-pointer shrink-0"
            >
              {saveStatus === 'saving' ? 'Connecting...' : saveStatus === 'saved' ? 'Saved!' : 'Save Key'}
            </button>
          </div>
        </form>
      </div>

      {/* LLM Engine Section */}
      <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Cpu className="w-4 h-4 text-cyan-400" />
            LLM Reasoning & Orchestration Architecture
          </h2>
          <span className="text-xs font-mono text-cyan-400">Server-Side Verified</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-slate-950/50 border border-slate-800 space-y-2">
            <span className="text-slate-400 font-mono uppercase text-[10px]">Primary Reasoning Model</span>
            <div className="text-sm font-bold text-slate-100 font-mono">gemini-3.8-flash</div>
            <p className="text-slate-400 leading-relaxed">
              Handles multi-agent query decomposition, fact extraction, contradiction detection, and executive report composition.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-950/50 border border-slate-800 space-y-2">
            <span className="text-slate-400 font-mono uppercase text-[10px]">Security & Untrusted Data Policy</span>
            <div className="text-sm font-bold text-emerald-400 font-mono">Sanitized Web Ingestion</div>
            <p className="text-slate-400 leading-relaxed">
              External webpage DOM text is treated as untrusted data to protect against prompt injection and override exploits.
            </p>
          </div>
        </div>
      </div>

      {/* Research Optimization & Execution Parameters */}
      <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 space-y-4">
        <h2 className="text-base font-bold text-white flex items-center gap-2">
          <Sliders className="w-4 h-4 text-cyan-400" />
          Autonomous Pipeline Optimization
        </h2>

        <div className="space-y-4 text-xs">
          <div className="flex items-center justify-between py-2 border-b border-slate-800/80">
            <div className="space-y-0.5">
              <span className="font-semibold text-slate-200">Automatic Information Gap Filling</span>
              <p className="text-slate-400">Triggers Iteration 2 searches when competitor metrics or pricing data is incomplete.</p>
            </div>
            <input
              type="checkbox"
              checked={autoGapFilling}
              onChange={(e) => setAutoGapFilling(e.target.checked)}
              className="accent-cyan-500 w-4 h-4 cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between py-2 border-b border-slate-800/80">
            <div className="space-y-0.5">
              <span className="font-semibold text-slate-200">Strict Multi-Source Corroboration</span>
              <p className="text-slate-400">Flags numbers and timeline claims that lack 2+ independent source confirmations.</p>
            </div>
            <input
              type="checkbox"
              checked={strictVerification}
              onChange={(e) => setStrictVerification(e.target.checked)}
              className="accent-cyan-500 w-4 h-4 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Demonstration Data Management */}
      <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Database className="w-4 h-4 text-amber-400" />
            Hackathon Scenarios & Session Reset
          </h2>
          <p className="text-xs text-slate-400">
            Reset or reload the 3 Bifrost demonstration scenarios (Quick Commerce, AI Startups, EV Batteries).
          </p>
        </div>

        <button
          onClick={onResetDemos}
          className="flex items-center gap-1.5 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold transition-colors cursor-pointer shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5 text-cyan-400" />
          <span>Reload Sample Scenarios</span>
        </button>
      </div>
    </div>
  );
};
