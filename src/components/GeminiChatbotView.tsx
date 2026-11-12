import React, { useState, useRef, useEffect } from 'react';
import { 
  Bot, 
  Send, 
  Mic, 
  MicOff, 
  Search, 
  MapPin, 
  Sparkles, 
  Trash2, 
  Cpu, 
  ExternalLink,
  Volume2,
  RefreshCw,
  Radio,
  User,
  ShieldCheck,
  AlertCircle,
  X,
  Check,
  Loader2,
  Square
} from 'lucide-react';

interface ChatMessage {
  id: string | number;
  role: 'user' | 'assistant';
  content: string;
  model: string;
  timestamp: string;
  sources?: Array<{ title: string; url: string }>;
}

export const GeminiChatbotView: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: "Hello! I am NEXUS INTEL's conversational intelligence partner. You can ask me to analyze industries, evaluate competitor moats, query live Google Search or Maps grounding, or speak via your microphone.",
      model: 'gemini-3.8-flash',
      timestamp: new Date().toLocaleTimeString([], { hour12: false })
    }
  ]);
  const [input, setInput] = useState('');
  const [selectedModel, setSelectedModel] = useState<string>('gemini-3.8-flash');
  const [useSearchGrounding, setUseSearchGrounding] = useState(true);
  const [useMapsGrounding, setUseMapsGrounding] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // Audio & Speech Recognition states
  const [isListening, setIsListening] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [speechError, setSpeechError] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const recognitionRef = useRef<any>(null);
  const timerIntervalRef = useRef<any>(null);
  const hasWebSpeechResultsRef = useRef(false);
  const baseInputBeforeRecordingRef = useRef('');

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Clean up media streams and speech recognition on unmount
  useEffect(() => {
    return () => {
      cleanupMedia();
    };
  }, []);

  const cleanupMedia = () => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {}
      recognitionRef.current = null;
    }
    if (streamRef.current) {
      try {
        streamRef.current.getTracks().forEach(track => track.stop());
      } catch {}
      streamRef.current = null;
    }
    mediaRecorderRef.current = null;
    audioChunksRef.current = [];
  };

  // Load chat history from Cloud SQL PostgreSQL
  useEffect(() => {
    fetch('/api/chat/history')
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setMessages(data);
        }
      })
      .catch(() => {});
  }, []);

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || input;
    if (!text.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}-u`,
      role: 'user',
      content: text.trim(),
      model: selectedModel,
      timestamp: new Date().toLocaleTimeString([], { hour12: false })
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(false);

    try {
      setIsLoading(true);
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text.trim(),
          model: selectedModel,
          useSearchGrounding,
          useMapsGrounding,
        })
      });

      const data = await res.json();
      if (data.reply) {
        const assistantMsg: ChatMessage = {
          id: `msg-${Date.now()}-a`,
          role: 'assistant',
          content: data.reply,
          model: selectedModel,
          timestamp: new Date().toLocaleTimeString([], { hour12: false }),
          sources: data.sources || []
        };
        setMessages(prev => [...prev, assistantMsg]);
      } else if (data.error) {
        const errReply: ChatMessage = {
          id: `msg-${Date.now()}-err`,
          role: 'assistant',
          content: `Error: ${data.error}`,
          model: selectedModel,
          timestamp: new Date().toLocaleTimeString([], { hour12: false })
        };
        setMessages(prev => [...prev, errReply]);
      }
    } catch (err: any) {
      console.error('Chat error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Dual-Engine Speech Recognition (Web Speech API + Gemini-3.5-Transcribe Fallback)
  const startRecording = async () => {
    setSpeechError(null);
    baseInputBeforeRecordingRef.current = input;
    hasWebSpeechResultsRef.current = false;
    audioChunksRef.current = [];
    setRecordingSeconds(0);

    // 1. Try starting Web Speech API for instantaneous streaming dictation
    const SpeechRecognitionClass = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    let webSpeechActive = false;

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
            const prefix = baseInputBeforeRecordingRef.current ? `${baseInputBeforeRecordingRef.current.trim()} ` : '';
            setInput(`${prefix}${combined}`);
          }
        };

        recognition.onerror = (event: any) => {
          console.warn('Web Speech API event:', event.error);
          if (event.error === 'not-allowed') {
            setSpeechError('Microphone permission was denied. Please allow microphone access in your browser settings.');
          }
        };

        recognition.start();
        recognitionRef.current = recognition;
        webSpeechActive = true;
      } catch (e) {
        console.warn('Web Speech Recognition could not start, falling back to MediaRecorder:', e);
      }
    }

    // 2. Start MediaRecorder for high-fidelity audio capture (processed by Gemini transcribe if needed)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        }
      });
      streamRef.current = stream;

      // Select supported MIME type
      let chosenMime = 'audio/webm';
      if (typeof MediaRecorder !== 'undefined') {
        const candidates = [
          'audio/webm;codecs=opus',
          'audio/webm',
          'audio/mp4',
          'audio/ogg;codecs=opus',
          'audio/wav'
        ];
        for (const candidate of candidates) {
          if (MediaRecorder.isTypeSupported(candidate)) {
            chosenMime = candidate;
            break;
          }
        }
      }

      const mediaRecorder = new MediaRecorder(stream, chosenMime ? { mimeType: chosenMime } : undefined);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = async () => {
        // If Web Speech already populated text, don't re-transcribe over it
        if (hasWebSpeechResultsRef.current) {
          cleanupMedia();
          return;
        }

        const audioBlob = new Blob(audioChunksRef.current, { type: mediaRecorder.mimeType || 'audio/webm' });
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
                    mimeType: mediaRecorder.mimeType || 'audio/webm' 
                  })
                });
                const data = await res.json();
                if (data.transcript && data.transcript.trim()) {
                  const prefix = baseInputBeforeRecordingRef.current ? `${baseInputBeforeRecordingRef.current.trim()} ` : '';
                  setInput(`${prefix}${data.transcript.trim()}`);
                } else if (data.error) {
                  setSpeechError(`Transcription notice: ${data.error}`);
                }
              } catch (err: any) {
                console.error('Transcription request failed:', err);
                setSpeechError('Transcription request could not be completed. Please try speaking again.');
              } finally {
                setIsTranscribing(false);
              }
            };
          } catch (err) {
            console.error('FileReader error:', err);
            setIsTranscribing(false);
          }
        }
        cleanupMedia();
      };

      mediaRecorder.start(250);
      setIsListening(true);

      // Start elapsed timer
      timerIntervalRef.current = setInterval(() => {
        setRecordingSeconds(prev => prev + 1);
      }, 1000);

    } catch (err: any) {
      console.error('Microphone access issue:', err);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setSpeechError('Microphone permission blocked. Please allow microphone permissions in your browser URL bar.');
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        setSpeechError('No microphone detected. Please connect an audio input device.');
      } else {
        setSpeechError(`Microphone notice: ${err.message || 'Microphone unavailable'}`);
      }
      cleanupMedia();
      setIsListening(false);
    }
  };

  const stopRecording = () => {
    setIsListening(false);

    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
    }

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {}
    } else {
      cleanupMedia();
    }
  };

  const cancelRecording = () => {
    setIsListening(false);
    setInput(baseInputBeforeRecordingRef.current);
    cleanupMedia();
  };

  const handleClearHistory = async () => {
    try {
      await fetch('/api/chat/history', { method: 'DELETE' });
      setMessages([
        {
          id: 'welcome-reset',
          role: 'assistant',
          content: "Conversation history cleared. Ready for your next investigation.",
          model: selectedModel,
          timestamp: new Date().toLocaleTimeString([], { hour12: false })
        }
      ]);
    } catch (err) {
      console.error('Failed to clear chat:', err);
    }
  };

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto space-y-6 flex flex-col h-[calc(100vh-6rem)]">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4 shrink-0">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-cyan-400">
            <span>MULTI-MODEL INTELLIGENCE CHAT</span>
            <span aria-hidden="true">·</span>
            <span>CLOUDSQL PERSISTED</span>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-white font-sans">
            Autonomous Research Assistant
          </h1>
        </div>

        {/* Model Selector & Grounding Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Model Switcher */}
          <select
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
            className="px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 font-mono focus:outline-none focus:border-cyan-500"
          >
            <option value="gemini-3.8-flash">gemini-3.8-flash (General Intelligence)</option>
            <option value="gemini-3.1-flash-lite">gemini-3.1-flash-lite (Fast Queries)</option>
            <option value="gemini-4-argon">gemini-4-argon (Complex Interactive)</option>
            <option value="gemini-4-carbon">gemini-4-carbon (Deep Reasoning)</option>
          </select>

          {/* Search Grounding Toggle */}
          <button
            onClick={() => setUseSearchGrounding(!useSearchGrounding)}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
              useSearchGrounding
                ? 'bg-cyan-950/80 border-cyan-700 text-cyan-300'
                : 'bg-slate-900 border-slate-800 text-slate-400'
            }`}
            title="Toggle Google Search Grounding"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Search</span>
          </button>

          {/* Maps Grounding Toggle */}
          <button
            onClick={() => setUseMapsGrounding(!useMapsGrounding)}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
              useMapsGrounding
                ? 'bg-blue-950/80 border-blue-700 text-blue-300'
                : 'bg-slate-900 border-slate-800 text-slate-400'
            }`}
            title="Toggle Google Maps Grounding"
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>Maps</span>
          </button>

          {/* Clear History */}
          <button
            onClick={handleClearHistory}
            className="p-1.5 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-rose-400 border border-slate-800 rounded-lg transition-colors cursor-pointer"
            title="Clear Chat History"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages Thread */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-2">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-start gap-3 ${
              msg.role === 'user' ? 'justify-end' : 'justify-start'
            }`}
          >
            {msg.role === 'assistant' && (
              <div className="w-8 h-8 rounded-lg bg-cyan-600/20 border border-cyan-500/30 flex items-center justify-center shrink-0 mt-1">
                <Bot className="w-4 h-4 text-cyan-400" />
              </div>
            )}

            <div
              className={`p-4 rounded-2xl max-w-2xl text-xs space-y-2 leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-cyan-600 text-white rounded-tr-sm shadow-md'
                  : 'bg-slate-900/80 border border-slate-800 text-slate-200 rounded-tl-sm shadow-md'
              }`}
            >
              <div className="flex items-center justify-between text-[10px] font-mono opacity-80 pb-1 border-b border-white/10">
                <span>{msg.role === 'user' ? 'You' : `Agent (${msg.model})`}</span>
                <span>{msg.timestamp}</span>
              </div>

              <div className="whitespace-pre-wrap font-sans">
                {msg.content}
              </div>

              {msg.sources && msg.sources.length > 0 && (
                <div className="pt-2 border-t border-slate-800 flex flex-wrap gap-1.5">
                  <span className="text-[10px] text-slate-400 font-mono">Grounding Sources:</span>
                  {msg.sources.map((s, idx) => (
                    <a
                      key={idx}
                      href={s.url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="px-2 py-0.5 rounded bg-slate-800 text-cyan-300 hover:bg-slate-700 text-[10px] inline-flex items-center gap-1 font-mono"
                    >
                      <span className="truncate max-w-[150px]">{s.title}</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  ))}
                </div>
              )}
            </div>

            {msg.role === 'user' && (
              <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0 mt-1">
                <User className="w-4 h-4 text-slate-300" />
              </div>
            )}
          </div>
        ))}
        {isLoading && (
          <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 p-3 bg-slate-900/60 rounded-xl w-fit">
            <div className="w-3.5 h-3.5 border-2 border-cyan-400/20 border-t-cyan-400 rounded-full animate-spin" />
            <span>Agent synthesizing response with {selectedModel}...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Speech Error Banner (dismissible) */}
      {speechError && (
        <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-amber-950/60 border border-amber-800/80 text-amber-200 text-xs shrink-0">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{speechError}</span>
          </div>
          <button
            type="button"
            onClick={() => setSpeechError(null)}
            className="p-1 hover:bg-amber-900/60 rounded text-amber-400 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Active Listening / Recording Status Bar */}
      {isListening && (
        <div className="flex items-center justify-between p-3 rounded-xl bg-rose-950/40 border border-rose-800/60 text-xs shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
              <span className="font-semibold text-rose-300">Listening... Speak now</span>
            </div>
            <span className="font-mono text-rose-200/90 bg-rose-900/50 px-2 py-0.5 rounded text-[11px]">
              00:{recordingSeconds < 10 ? `0${recordingSeconds}` : recordingSeconds}
            </span>
            {/* Audio Waveform Visualizer */}
            <div className="flex items-end gap-0.5 h-4">
              <span className="w-1 bg-rose-400 rounded-full animate-bounce [animation-delay:-0.3s] h-2" />
              <span className="w-1 bg-rose-400 rounded-full animate-bounce [animation-delay:-0.15s] h-4" />
              <span className="w-1 bg-rose-400 rounded-full animate-bounce h-3" />
              <span className="w-1 bg-rose-400 rounded-full animate-bounce [animation-delay:-0.2s] h-4" />
              <span className="w-1 bg-rose-400 rounded-full animate-bounce [animation-delay:-0.35s] h-2.5" />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={cancelRecording}
              className="px-2.5 py-1 text-slate-400 hover:text-white bg-slate-900/80 hover:bg-slate-800 rounded-lg text-xs flex items-center gap-1 cursor-pointer transition-colors"
            >
              <X className="w-3.5 h-3.5" />
              <span>Cancel</span>
            </button>
            <button
              type="button"
              onClick={stopRecording}
              className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors shadow-sm"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Done Speaking</span>
            </button>
          </div>
        </div>
      )}

      {/* Backend Transcribing Indicator */}
      {isTranscribing && (
        <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 p-2.5 bg-cyan-950/40 border border-cyan-800/50 rounded-xl w-fit shrink-0">
          <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-400" />
          <span>Transcribing audio with Gemini Intelligence...</span>
        </div>
      )}

      {/* Input Box with Microphone & Send */}
      <form
        onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}
        className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800 shrink-0 space-y-2 shadow-2xl"
      >
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={isListening ? "Listening... your spoken words will appear here in real time" : "Ask anything or speak using the microphone..."}
            className="flex-1 px-4 py-2 bg-transparent text-xs text-slate-100 placeholder-slate-400 focus:outline-none font-sans"
          />

          {/* Microphone Audio Transcription button (Web Speech + gemini-3.5-transcribe) */}
          <button
            type="button"
            onClick={isListening ? stopRecording : startRecording}
            disabled={isTranscribing}
            className={`p-2 rounded-xl text-xs font-medium transition-all cursor-pointer ${
              isListening
                ? 'bg-rose-600 hover:bg-rose-500 text-white animate-pulse ring-2 ring-rose-400/50'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-cyan-400'
            }`}
            title={isListening ? 'Click to finish speaking' : 'Speak to dictate (Dual Web Speech & Gemini 3.5 Transcribe)'}
          >
            {isListening ? <Square className="w-4 h-4 fill-white" /> : <Mic className="w-4 h-4" />}
          </button>

          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-800 disabled:text-slate-500 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Send</span>
          </button>
        </div>

        <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-800/80 px-2 font-mono">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            Grounded Reasoning: {useSearchGrounding ? 'Google Search' : ''} {useMapsGrounding ? '+ Maps' : ''}
          </span>
          <span className="flex items-center gap-1 text-slate-400">
            <Mic className="w-3 h-3 text-cyan-400" />
            Voice Input: Web Speech + gemini-3.5-transcribe
          </span>
        </div>
      </form>
    </div>
  );
};
