import React, { useState, useRef, useEffect } from 'react';
import { 
  SearchCode, 
  Sparkles, 
  Globe, 
  Clock, 
  Layers, 
  Building2, 
  FileCheck2, 
  Sliders, 
  Zap, 
  ShieldCheck,
  Send,
  HelpCircle,
  CheckCircle2,
  Mic,
  Square,
  AlertCircle,
  X,
  Loader2
} from 'lucide-react';
import { ResearchDepth, ReportFormat } from '../types';

interface NewResearchViewProps {
  onStartResearch: (params: {
    query: string;
    category: string;
    depth: ResearchDepth;
    outputFormat: ReportFormat;
    geographicScope: string;
    timeRange: string;
    competitorCount: number;
    additionalInstructions: string;
  }) => void;
  initialQuery?: string;
  initialCategory?: string;
  initialDepth?: ResearchDepth;
  isStarting: boolean;
}

export const NewResearchView: React.FC<NewResearchViewProps> = ({
  onStartResearch,
  initialQuery = '',
  initialCategory = 'Artificial Intelligence',
  initialDepth = 'standard',
  isStarting,
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [depth, setDepth] = useState<ResearchDepth>(initialDepth);
  const [outputFormat, setOutputFormat] = useState<ReportFormat>('market_research');
  const [geographicScope, setGeographicScope] = useState('Global');
  const [timeRange, setTimeRange] = useState('Past year');
  const [competitorCount, setCompetitorCount] = useState(5);
  const [additionalInstructions, setAdditionalInstructions] = useState('');

  // Voice dictation state
  const [isListening, setIsListening] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [voiceError, setVoiceError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const recognitionRef = useRef<any>(null);
  const timerIntervalRef = useRef<any>(null);
  const hasWebSpeechResultsRef = useRef(false);
  const baseQueryBeforeRecordingRef = useRef('');

  useEffect(() => {
    return () => {
      cleanupVoice();
    };
  }, []);

  const cleanupVoice = () => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    if (recognitionRef.current) {
      try { recognitionRef.current.abort(); } catch {}
      recognitionRef.current = null;
    }
    if (streamRef.current) {
      try { streamRef.current.getTracks().forEach(t => t.stop()); } catch {}
      streamRef.current = null;
    }
    mediaRecorderRef.current = null;
    audioChunksRef.current = [];
  };

  const startVoiceDictation = async () => {
    setVoiceError(null);
    baseQueryBeforeRecordingRef.current = query;
    hasWebSpeechResultsRef.current = false;
    audioChunksRef.current = [];
    setRecordingSeconds(0);

    const SpeechRecognitionClass = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognitionClass) {
      try {
        const recognition = new SpeechRecognitionClass();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onresult = (event: any) => {
          let finalTranscript = '';
          let interimTranscript = '';
          for (let i = 0; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              finalTranscript += transcript + ' ';
            } else {
              interimTranscript += transcript;
            }
          }
          const combined = (finalTranscript + interimTranscript).trim();
          if (combined) {
            hasWebSpeechResultsRef.current = true;
            const prefix = baseQueryBeforeRecordingRef.current ? `${baseQueryBeforeRecordingRef.current.trim()} ` : '';
            setQuery(`${prefix}${combined}`);
          }
        };

        recognition.onerror = (event: any) => {
          if (event.error === 'not-allowed') {
            setVoiceError('Microphone permission was denied. Please allow microphone access in your browser settings.');
          }
        };

        recognition.start();
        recognitionRef.current = recognition;
      } catch (e) {
        console.warn('Web Speech Recognition unavailable, falling back to MediaRecorder:', e);
      }
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true }
      });
      streamRef.current = stream;

      let chosenMime = 'audio/webm';
      if (typeof MediaRecorder !== 'undefined') {
        const candidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg', 'audio/wav'];
        for (const candidate of candidates) {
          if (MediaRecorder.isTypeSupported(candidate)) {
            chosenMime = candidate;
            break;
          }
        }
      }

      const recorder = new MediaRecorder(stream, chosenMime ? { mimeType: chosenMime } : undefined);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      recorder.onstop = async () => {
        if (hasWebSpeechResultsRef.current) {
          cleanupVoice();
          return;
        }

        const audioBlob = new Blob(audioChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (audioBlob.size > 2000) {
          setIsTranscribing(true);
          try {
            const reader = new FileReader();
            reader.readAsDataURL(audioBlob);
            reader.onloadend = async () => {
              const base64Audio = (reader.result as string).split(',')[1];
              try {
                const res = await fetch('/api/transcribe', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ 
                    audioBase64: base64Audio, 
                    mimeType: recorder.mimeType || 'audio/webm' 
                  })
                });
                const data = await res.json();
                if (data.transcript && data.transcript.trim()) {
                  const prefix = baseQueryBeforeRecordingRef.current ? `${baseQueryBeforeRecordingRef.current.trim()} ` : '';
                  setQuery(`${prefix}${data.transcript.trim()}`);
                }
              } catch (err) {
                console.error('Transcription failed:', err);
                setVoiceError('Transcription request could not be completed.');
              } finally {
                setIsTranscribing(false);
              }
            };
          } catch {
            setIsTranscribing(false);
          }
        }
        cleanupVoice();
      };

      recorder.start(250);
      setIsListening(true);

      timerIntervalRef.current = setInterval(() => {
        setRecordingSeconds(prev => prev + 1);
      }, 1000);
    } catch (err: any) {
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setVoiceError('Microphone permission blocked. Please allow microphone permissions in your browser URL bar.');
      } else {
        setVoiceError('Microphone unavailable. Please check your audio input device.');
      }
      cleanupVoice();
      setIsListening(false);
    }
  };

  const stopVoiceDictation = () => {
    setIsListening(false);
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch {}
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try { mediaRecorderRef.current.stop(); } catch {}
    } else {
      cleanupVoice();
    }
  };

  const categories = [
    'Artificial Intelligence',
    'Startups & Entrepreneurship',
    'Finance & Business',
    'Technology',
    'Healthcare & Biotech',
    'Agriculture',
    'Climate & Sustainability',
    'E-commerce & Retail',
    'Cybersecurity',
    'Global Markets'
  ];

  const scopes = [
    'Global',
    'India',
    'North America',
    'Europe',
    'Asia-Pacific',
    'Latin America',
    'Middle East & Africa'
  ];

  const timeRanges = [
    'Past 24 hours',
    'Past week',
    'Past month',
    'Past year',
    'Past 3 years',
    'All time'
  ];

  const outputFormats: Array<{ id: ReportFormat; label: string; desc: string }> = [
    { id: 'executive', label: 'Executive Summary', desc: 'High-level decision synthesis & key takeaways' },
    { id: 'market_research', label: 'Market Research Report', desc: 'Thorough industry sizing, trends & dynamics' },
    { id: 'competitive', label: 'Competitive Analysis', desc: 'Direct benchmarking, pricing & moats' },
    { id: 'swot', label: 'SWOT Analysis', desc: 'Structured matrix of internal & external factors' },
    { id: 'industry_intel', label: 'Industry Intelligence', desc: 'Regulatory shifts & technological horizon' },
    { id: 'investment', label: 'Investment Research', desc: 'Valuations, funding rounds & capital efficiency' },
    { id: 'tech_landscape', label: 'Technology Landscape', desc: 'Technical architectures, maturity & tradeoffs' },
    { id: 'custom', label: 'Custom Report', desc: 'Tailored to custom prompt instructions' },
  ];

  const templates = [
    {
      title: "India Quick-Commerce Competitors",
      query: "Analyze the top 5 emerging competitors in India's quick-commerce sector and compare their pricing strategies, dark store networks, and unit economics.",
      cat: "E-commerce & Retail",
      scope: "India",
      depth: 'deep' as const
    },
    {
      title: "AI Startups & Foundation Models",
      query: "Identify the most promising AI startups in India and evaluate their business models, funding, and competitive advantages.",
      cat: "Artificial Intelligence",
      scope: "India",
      depth: 'deep' as const
    },
    {
      title: "EV Battery Market & Solid State",
      query: "Research the global electric vehicle battery market and identify emerging technologies and investment opportunities.",
      cat: "Technology",
      scope: "Global",
      depth: 'deep' as const
    },
    {
      title: "Cybersecurity Vendor Benchmark",
      query: "Compare the cybersecurity strategies and product offerings of the top 10 cybersecurity companies regarding AI agent threat defense.",
      cat: "Cybersecurity",
      scope: "Global",
      depth: 'standard' as const
    }
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim() || isStarting) return;
    onStartResearch({
      query: query.trim(),
      category,
      depth,
      outputFormat,
      geographicScope,
      timeRange,
      competitorCount,
      additionalInstructions: additionalInstructions.trim()
    });
  };

  const handleApplyTemplate = (tpl: typeof templates[0]) => {
    setQuery(tpl.query);
    setCategory(tpl.cat);
    setGeographicScope(tpl.scope);
    setDepth(tpl.depth);
  };

  return (
    <div className="p-8 max-w-5xl mx-auto space-y-8">
      {/* Title & Introduction */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs font-mono text-cyan-400">
          <span>AUTONOMOUS RESEARCH QUERY INTERFACE</span>
          <span aria-hidden="true">·</span>
          <span>MULTI-AGENT PIPELINE</span>
        </div>
        <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-white font-sans">
          Launch New Autonomous Investigation
        </h1>
        <p className="text-sm text-slate-400 max-w-3xl">
          Enter a detailed business, market, technological, or financial query. NEXUS INTEL will automatically deconstruct your inquiry into targeted sub-queries, execute live web searches via Tavily, corroborate facts across independent sources, and deliver a consulting-grade executive report.
        </p>
      </div>

      {/* Query Template Presets */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          Example Query Templates
        </label>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {templates.map((tpl, i) => (
            <button
              key={i}
              type="button"
              onClick={() => handleApplyTemplate(tpl)}
              className="text-left p-3 rounded-lg bg-slate-900/60 border border-slate-800 hover:border-cyan-500/40 hover:bg-slate-900 transition-all group cursor-pointer"
            >
              <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                <span className="font-semibold text-slate-200 group-hover:text-cyan-300 transition-colors">
                  {tpl.title}
                </span>
                <span className="font-mono text-[10px] text-cyan-400/80">{tpl.scope}</span>
              </div>
              <p className="text-xs text-slate-400 line-clamp-1 group-hover:text-slate-300">
                "{tpl.query}"
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Main Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Research Query Input */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label htmlFor="research-query" className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Primary Research Question / Inquiry <span className="text-rose-400">*</span>
            </label>
            <div className="flex items-center gap-3">
              {/* Voice Dictation Button */}
              <button
                type="button"
                onClick={isListening ? stopVoiceDictation : startVoiceDictation}
                disabled={isTranscribing}
                className={`px-2.5 py-1 rounded-lg text-xs font-mono font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                  isListening
                    ? 'bg-rose-600 text-white animate-pulse ring-2 ring-rose-400/50'
                    : 'bg-slate-800 hover:bg-slate-700 text-cyan-300 hover:text-cyan-200 border border-slate-700/80'
                }`}
                title={isListening ? 'Click to stop dictation' : 'Click to dictate your inquiry via microphone'}
              >
                {isListening ? (
                  <>
                    <Square className="w-3.5 h-3.5 fill-white" />
                    <span>Stop (00:{recordingSeconds < 10 ? `0${recordingSeconds}` : recordingSeconds})</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Voice Input</span>
                  </>
                )}
              </button>
              <span className="text-xs font-mono text-slate-400">
                {query.length} characters
              </span>
            </div>
          </div>

          {/* Voice Error Alert */}
          {voiceError && (
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-amber-950/60 border border-amber-800/80 text-amber-200 text-xs">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{voiceError}</span>
              </div>
              <button
                type="button"
                onClick={() => setVoiceError(null)}
                className="p-1 hover:bg-amber-900/60 rounded text-amber-400 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Active Listening Waveform Bar */}
          {isListening && (
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-rose-950/40 border border-rose-800/60 text-xs">
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
                <span className="font-semibold text-rose-300">Listening to your inquiry... Speak now</span>
                <div className="flex items-end gap-0.5 h-3.5 ml-2">
                  <span className="w-1 bg-rose-400 rounded-full animate-bounce [animation-delay:-0.3s] h-2" />
                  <span className="w-1 bg-rose-400 rounded-full animate-bounce [animation-delay:-0.15s] h-3.5" />
                  <span className="w-1 bg-rose-400 rounded-full animate-bounce h-2.5" />
                  <span className="w-1 bg-rose-400 rounded-full animate-bounce [animation-delay:-0.2s] h-3.5" />
                  <span className="w-1 bg-rose-400 rounded-full animate-bounce [animation-delay:-0.35s] h-2" />
                </div>
              </div>
              <button
                type="button"
                onClick={stopVoiceDictation}
                className="px-2.5 py-0.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-xs font-semibold cursor-pointer"
              >
                Done Speaking
              </button>
            </div>
          )}

          {/* Transcribing Indicator */}
          {isTranscribing && (
            <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 p-2 bg-cyan-950/40 border border-cyan-800/50 rounded-lg">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Transcribing audio with Gemini Intelligence...</span>
            </div>
          )}

          <div className="relative rounded-xl border border-slate-800 bg-slate-900/70 focus-within:border-cyan-500/80 focus-within:ring-1 focus-within:ring-cyan-500/50 transition-all">
            <textarea
              id="research-query"
              rows={4}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={isListening ? "Listening... your spoken words will appear here in real time" : "e.g., Analyze the top 5 emerging competitors in India's quick-commerce sector and compare their business models, pricing strategies, geographical presence, and competitive advantages."}
              className="w-full p-4 bg-transparent text-slate-100 placeholder-slate-400 text-sm focus:outline-none resize-none leading-relaxed font-sans"
              required
            />
            <div className="px-4 py-2 border-t border-slate-800/80 bg-slate-950/40 flex items-center justify-between text-xs text-slate-400">
              <span className="flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-cyan-400" />
                Will be autonomously decomposed into 4–10 focused search vectors
              </span>
              <span className="font-mono text-emerald-400/90 text-[11px]">
                Live Web Grounding Active
              </span>
            </div>
          </div>
        </div>

        {/* Configuration Parameters Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Research Category */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-cyan-400" />
              Industry / Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-cyan-500/80"
            >
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Geographic Scope */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-blue-400" />
              Geographic Scope
            </label>
            <select
              value={geographicScope}
              onChange={(e) => setGeographicScope(e.target.value)}
              className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-cyan-500/80"
            >
              {scopes.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          {/* Time Range */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              Time Horizon
            </label>
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-cyan-500/80"
            >
              {timeRanges.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          {/* Target Competitor / Entity Count */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-violet-400" />
                Entities to Analyze
              </span>
              <span className="font-mono text-cyan-400 font-semibold">{competitorCount}</span>
            </label>
            <input
              type="range"
              min={2}
              max={10}
              value={competitorCount}
              onChange={(e) => setCompetitorCount(Number(e.target.value))}
              className="w-full accent-cyan-500 h-2 bg-slate-800 rounded-lg cursor-pointer mt-2"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>2</span>
              <span>5 (Standard)</span>
              <span>10 (Max)</span>
            </div>
          </div>
        </div>

        {/* Research Depth Selection (Section 5 requirement) */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <Sliders className="w-3.5 h-3.5 text-cyan-400" />
              Research Depth
            </label>
            <span className="text-xs text-slate-400">
              Determines search decomposition breadth & verification iterations
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* Quick */}
            <div
              onClick={() => setDepth('quick')}
              className={`p-4 rounded-xl border text-left cursor-pointer transition-all ${
                depth === 'quick'
                  ? 'bg-cyan-950/40 border-cyan-500/80 shadow-md shadow-cyan-950/50'
                  : 'bg-slate-900/50 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-slate-100">Quick Research</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">~1 min</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Focused web searches (2-3 queries). Short evidence-backed summary with essential findings and sources.
              </p>
            </div>

            {/* Standard */}
            <div
              onClick={() => setDepth('standard')}
              className={`p-4 rounded-xl border text-left cursor-pointer transition-all ${
                depth === 'standard'
                  ? 'bg-cyan-950/40 border-cyan-500/80 shadow-md shadow-cyan-950/50'
                  : 'bg-slate-900/50 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-slate-100">Standard Research</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">~2-3 min</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Multiple search queries (4-6 queries). Broader source collection, cross-referencing, and structured analysis.
              </p>
            </div>

            {/* Deep */}
            <div
              onClick={() => setDepth('deep')}
              className={`p-4 rounded-xl border text-left cursor-pointer transition-all ${
                depth === 'deep'
                  ? 'bg-cyan-950/40 border-cyan-500/80 shadow-md shadow-cyan-950/50'
                  : 'bg-slate-900/50 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-slate-100 flex items-center gap-1.5">
                  Deep Autonomous
                  <span className="text-[10px] font-mono text-cyan-400">RECOMMENDED</span>
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">~3-5 min</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Multi-stage autonomous pipeline (7-10 queries). Multi-iteration search, gap detection, contradiction verification & executive report.
              </p>
            </div>
          </div>
        </div>

        {/* Output Format Selector */}
        <div className="space-y-3">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-2">
            <FileCheck2 className="w-3.5 h-3.5 text-cyan-400" />
            Executive Output Format
          </label>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {outputFormats.map((fmt) => (
              <button
                key={fmt.id}
                type="button"
                onClick={() => setOutputFormat(fmt.id)}
                className={`p-3 rounded-lg text-left text-xs transition-all border cursor-pointer ${
                  outputFormat === fmt.id
                    ? 'bg-cyan-600/20 border-cyan-500/80 text-cyan-200 shadow-sm'
                    : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="font-semibold truncate mb-0.5">{fmt.label}</div>
                <div className="text-[11px] text-slate-400 line-clamp-1">{fmt.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Additional Instructions Optional Field */}
        <div className="space-y-1.5">
          <label htmlFor="additional-instructions" className="text-xs font-medium text-slate-300">
            Optional Focus Areas or Constraints
          </label>
          <input
            id="additional-instructions"
            type="text"
            value={additionalInstructions}
            onChange={(e) => setAdditionalInstructions(e.target.value)}
            placeholder="e.g., Focus specifically on dark store expansion economics, average order values (AOV), and EBITDA breakeven horizons."
            className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-400 focus:outline-none focus:border-cyan-500/80"
          />
        </div>

        {/* Submit CTA */}
        <div className="pt-4 flex items-center justify-between border-t border-slate-800">
          <div className="text-xs text-slate-400 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Untrusted external web pages sanitized. Zero hallucinated claims standard.</span>
          </div>

          <button
            type="submit"
            disabled={!query.trim() || isStarting}
            className={`flex items-center gap-2.5 px-6 py-3 rounded-xl font-semibold text-sm text-white shadow-xl transition-all cursor-pointer ${
              !query.trim() || isStarting
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                : 'bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 shadow-cyan-900/50 hover:scale-[1.02] active:scale-[0.98]'
            }`}
          >
            {isStarting ? (
              <>
                <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                <span>Initializing Autonomous Pipeline...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Start Investigation</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
