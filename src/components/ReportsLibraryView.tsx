import React, { useState } from 'react';
import { 
  FileText, 
  Search, 
  Download, 
  Copy, 
  Check, 
  Trash2, 
  ExternalLink, 
  MessageSquare, 
  Send, 
  Sparkles, 
  Layers, 
  Calendar, 
  ArrowLeft,
  Share2,
  FileDown,
  Clock,
  RotateCcw,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { ResearchProject, FollowUpMessage } from '../types';
import { downloadPdfReport, downloadMarkdownFile, copyMarkdownToClipboard } from '../utils/exportUtils';
import { NavTab } from './Sidebar';

interface ReportsLibraryViewProps {
  projects: ResearchProject[];
  selectedProjectId?: string;
  onSelectProject: (id: string) => void;
  onDeleteProject: (id: string) => void;
  onRerunQuery: (query: string, category: string, depth?: any) => void;
  setActiveTab: (tab: NavTab) => void;
}

export const ReportsLibraryView: React.FC<ReportsLibraryViewProps> = ({
  projects,
  selectedProjectId,
  onSelectProject,
  onDeleteProject,
  onRerunQuery,
  setActiveTab,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [copied, setCopied] = useState(false);
  const [followUpInput, setFollowUpInput] = useState('');
  const [isSubmittingFollowUp, setIsSubmittingFollowUp] = useState(false);
  const [localFollowUps, setLocalFollowUps] = useState<Record<string, FollowUpMessage[]>>({});

  const completedProjects = projects.filter(p => p.status === 'completed' && p.report);

  // Active project being viewed
  const activeProject = completedProjects.find(p => p.id === selectedProjectId) || completedProjects[0] || null;

  // Filtered list
  const filteredProjects = completedProjects.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.originalQuery.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const uniqueCategories = Array.from(new Set(completedProjects.map(p => p.category)));

  const handleCopyMarkdown = async () => {
    if (!activeProject) return;
    const ok = await copyMarkdownToClipboard(activeProject);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSendFollowUp = async (customText?: string) => {
    const textToSend = customText || followUpInput;
    if (!textToSend.trim() || !activeProject || isSubmittingFollowUp) return;

    const projectId = activeProject.id;
    setIsSubmittingFollowUp(true);

    // Optimistic user message
    const tempUserMsg: FollowUpMessage = {
      id: `msg-${Date.now()}-u`,
      sender: 'user',
      text: textToSend.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour12: false })
    };

    const currentList = localFollowUps[projectId] || activeProject.followUps || [];
    setLocalFollowUps({
      ...localFollowUps,
      [projectId]: [...currentList, tempUserMsg]
    });
    setFollowUpInput('');

    try {
      const res = await fetch(`/api/projects/${projectId}/follow-up`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: textToSend.trim() })
      });
      const data = await res.json();
      if (data.message) {
        setLocalFollowUps(prev => ({
          ...prev,
          [projectId]: [...(prev[projectId] || []), data.message]
        }));
      }
    } catch (err) {
      console.error('Follow-up request failed:', err);
    } finally {
      setIsSubmittingFollowUp(false);
    }
  };

  const followUpSuggestions = [
    "What are the biggest regulatory and market risks?",
    "Which competitor has the strongest pricing advantage?",
    "What key technological shifts will happen in the next 2 years?",
    "What are the highest-margin underserved customer segments?"
  ];

  const projectFollowUps = activeProject 
    ? (localFollowUps[activeProject.id] || activeProject.followUps || [])
    : [];

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white font-sans">
            Intelligence Reports Library
          </h1>
          <p className="text-xs text-slate-400">
            Consulting-grade reports synthesized from live autonomous multi-agent investigations
          </p>
        </div>

        {/* Search & Filter Bar */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search reports by keyword..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-400 focus:outline-none focus:border-cyan-500 w-48 sm:w-64"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
          >
            <option value="all">All Categories ({completedProjects.length})</option>
            {uniqueCategories.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      {completedProjects.length === 0 ? (
        <div className="p-16 text-center bg-slate-900/30 border border-slate-800 rounded-2xl space-y-4">
          <FileText className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-base font-semibold text-slate-300">No Completed Reports Yet</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Launch your first autonomous investigation from the New Research tab to generate verified reports.
          </p>
          <button
            onClick={() => setActiveTab('new_research')}
            className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-xs font-semibold cursor-pointer"
          >
            Start First Investigation
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Report Selector Sidebar (4 Cols) */}
          <div className="lg:col-span-4 space-y-2.5 max-h-[calc(100vh-14rem)] overflow-y-auto pr-1">
            <span className="text-xs font-mono text-slate-400 px-1">
              {filteredProjects.length} AVAILABLE REPORTS
            </span>

            {filteredProjects.map((p) => {
              const isSelected = activeProject?.id === p.id;
              return (
                <div
                  key={p.id}
                  onClick={() => onSelectProject(p.id)}
                  className={`p-4 rounded-xl border text-left transition-all cursor-pointer space-y-2 ${
                    isSelected
                      ? 'bg-slate-900 border-cyan-500/80 shadow-md shadow-cyan-950/40'
                      : 'bg-slate-900/40 border-slate-800/80 hover:bg-slate-900/80 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span className="font-semibold text-cyan-400 truncate max-w-[140px]">{p.category}</span>
                    <span className="font-mono">{new Date(p.completedAt || p.createdAt).toLocaleDateString()}</span>
                  </div>

                  <h3 className={`text-xs font-semibold line-clamp-2 ${isSelected ? 'text-white' : 'text-slate-300'}`}>
                    {p.report?.title || p.title}
                  </h3>

                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-800/60 font-mono">
                    <span>{p.stats.sourcesAnalyzed} Sources</span>
                    <span className="text-emerald-400/90">{p.stats.claimsCorroborated} Corroborated</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Column: Full Report Reader & AI Follow-Up (8 Cols) */}
          {activeProject && (
            <div className="lg:col-span-8 space-y-6">
              {/* Report Action Header Toolbar */}
              <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
                  <span>ID: {activeProject.id}</span>
                  <span aria-hidden="true">·</span>
                  <span className="capitalize">{activeProject.depth} Mode</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeProject.stats.researchTimeSeconds}s Elapsed</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => downloadPdfReport(activeProject)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-medium transition-colors cursor-pointer"
                    title="Export PDF Report"
                  >
                    <Download className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Download PDF</span>
                  </button>

                  <button
                    onClick={() => downloadMarkdownFile(activeProject)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-medium transition-colors cursor-pointer"
                    title="Download Markdown Document"
                  >
                    <FileDown className="w-3.5 h-3.5 text-blue-400" />
                    <span>Download .MD</span>
                  </button>

                  <button
                    onClick={handleCopyMarkdown}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-medium transition-colors cursor-pointer"
                    title="Copy Markdown to Clipboard"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
                    <span>{copied ? 'Copied!' : 'Copy'}</span>
                  </button>

                  <button
                    onClick={() => onRerunQuery(activeProject.originalQuery, activeProject.category, activeProject.depth)}
                    className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 border border-slate-700 rounded-lg transition-colors cursor-pointer"
                    title="Rerun Live Investigation"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => onDeleteProject(activeProject.id)}
                    className="p-1.5 bg-slate-800 hover:bg-rose-950/60 text-slate-400 hover:text-rose-400 border border-slate-700 rounded-lg transition-colors cursor-pointer"
                    title="Delete Project"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Formatted Report Document View */}
              <div className="p-8 rounded-2xl bg-slate-900/50 border border-slate-800 shadow-xl space-y-8 font-sans">
                {/* Document Cover Header */}
                <div className="border-b border-slate-800 pb-6 space-y-3">
                  <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                    <span className="text-cyan-400 font-bold tracking-wider">NEXUS INTEL EXECUTIVE INTELLIGENCE</span>
                    <span>{new Date(activeProject.completedAt || activeProject.createdAt).toLocaleDateString()}</span>
                  </div>

                  <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-white text-balance">
                    {activeProject.report?.title || activeProject.title}
                  </h1>

                  {activeProject.report?.subtitle && (
                    <p className="text-sm font-medium text-slate-400 italic">
                      {activeProject.report.subtitle}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 pt-1">
                    <span>Category: <strong className="text-slate-200">{activeProject.category}</strong></span>
                    <span aria-hidden="true">·</span>
                    <span>Scope: <strong className="text-slate-200">{activeProject.geographicScope}</strong></span>
                    <span aria-hidden="true">·</span>
                    <span>Sources Cited: <strong className="text-cyan-400">{activeProject.sources.length}</strong></span>
                  </div>
                </div>

                {/* Section 1: Executive Summary */}
                {activeProject.report?.executiveSummary && (
                  <div className="space-y-2">
                    <h2 className="text-xs font-mono font-bold tracking-wider text-cyan-400 uppercase">
                      01. Executive Summary
                    </h2>
                    <div className="p-5 rounded-xl bg-slate-950/60 border border-slate-800 text-sm text-slate-200 leading-relaxed">
                      {activeProject.report.executiveSummary}
                    </div>
                  </div>
                )}

                {/* Section 2: Research Scope & Methodology */}
                {activeProject.report?.methodology && (
                  <div className="space-y-2">
                    <h2 className="text-xs font-mono font-bold tracking-wider text-cyan-400 uppercase">
                      02. Objectives & Methodology
                    </h2>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {activeProject.report.methodology}
                    </p>
                  </div>
                )}

                {/* Section 3: Industry Overview */}
                {activeProject.report?.industryOverview && (
                  <div className="space-y-2">
                    <h2 className="text-xs font-mono font-bold tracking-wider text-cyan-400 uppercase">
                      03. Industry Background & Dynamics
                    </h2>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {activeProject.report.industryOverview}
                    </p>
                  </div>
                )}

                {/* Section 4: Detailed Evidence Findings */}
                {activeProject.report?.detailedFindings && activeProject.report.detailedFindings.length > 0 && (
                  <div className="space-y-4">
                    <h2 className="text-xs font-mono font-bold tracking-wider text-cyan-400 uppercase">
                      04. Detailed Market & Competitive Findings
                    </h2>

                    <div className="space-y-4">
                      {activeProject.report.detailedFindings.map((finding, idx) => (
                        <div key={idx} className="p-4 rounded-xl bg-slate-950/40 border border-slate-800/80 space-y-2">
                          <h3 className="text-sm font-semibold text-slate-100">
                            {finding.heading}
                          </h3>
                          <p className="text-xs text-slate-300 leading-relaxed">
                            {finding.content}
                          </p>

                          {finding.citations && finding.citations.length > 0 && (
                            <div className="pt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400 font-mono">
                              <span>Verified Citations:</span>
                              {finding.citations.map((cIdx) => {
                                const src = activeProject.sources[cIdx - 1];
                                if (!src) return <span key={cIdx}>[{cIdx}]</span>;
                                return (
                                  <a
                                    key={cIdx}
                                    href={src.url}
                                    target="_blank"
                                    rel="noreferrer noopener"
                                    className="px-2 py-0.5 rounded bg-slate-800 text-cyan-300 hover:bg-slate-700 hover:underline inline-flex items-center gap-1"
                                    title={src.title}
                                  >
                                    <span>[{cIdx}] {src.publisher}</span>
                                    <ExternalLink className="w-2.5 h-2.5" />
                                  </a>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Section 5: Sources & References Footnotes */}
                <div className="space-y-3 pt-6 border-t border-slate-800">
                  <h2 className="text-xs font-mono font-bold tracking-wider text-cyan-400 uppercase">
                    05. Sources & Attribution Table
                  </h2>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                    {activeProject.sources.map((src, idx) => (
                      <div 
                        key={src.id}
                        className="p-3 rounded-lg bg-slate-950/50 border border-slate-800/60 flex items-start justify-between gap-2"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <span className="font-mono text-cyan-400 text-[10px]">[{idx + 1}]</span>{' '}
                          <span className="font-semibold text-slate-200 text-xs">{src.title}</span>
                          <div className="text-[11px] text-slate-400 font-mono truncate">
                            {src.publisher} {src.publicationDate ? `· ${src.publicationDate}` : ''}
                          </div>
                        </div>

                        <a
                          href={src.url}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="text-cyan-400 hover:text-cyan-300 shrink-0 p-1"
                          title="Open external source"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Section 16 Requirement: AI Follow-Up Investigation Module */}
              <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-cyan-400" />
                    AI Follow-Up Investigation
                  </h3>
                  <p className="text-xs text-slate-400">
                    Ask follow-up questions about this report. The agent leverages the gathered evidence to synthesize targeted answers.
                  </p>
                </div>

                {/* Suggested follow-up prompt chips */}
                <div className="flex flex-wrap gap-2">
                  {followUpSuggestions.map((sug, i) => (
                    <button
                      key={i}
                      onClick={() => handleSendFollowUp(sug)}
                      disabled={isSubmittingFollowUp}
                      className="px-2.5 py-1 rounded-lg bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 text-[11px] text-slate-300 hover:text-white transition-colors cursor-pointer text-left"
                    >
                      {sug}
                    </button>
                  ))}
                </div>

                {/* Follow-Up Chat History */}
                {projectFollowUps.length > 0 && (
                  <div className="space-y-3 pt-2 max-h-72 overflow-y-auto pr-1">
                    {projectFollowUps.map((msg) => (
                      <div
                        key={msg.id}
                        className={`p-3.5 rounded-xl text-xs space-y-1 ${
                          msg.sender === 'user'
                            ? 'bg-cyan-950/40 border border-cyan-800/60 text-cyan-100 ml-8'
                            : 'bg-slate-950/70 border border-slate-800 text-slate-200 mr-8 leading-relaxed'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 mb-1">
                          <span className="font-semibold text-cyan-400">
                            {msg.sender === 'user' ? 'You' : 'NEXUS Follow-Up Analyst'}
                          </span>
                          <span>{msg.timestamp}</span>
                        </div>
                        <p className="whitespace-pre-wrap">{msg.text}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Follow-Up Input Box */}
                <form
                  onSubmit={(e) => { e.preventDefault(); handleSendFollowUp(); }}
                  className="flex items-center gap-2 pt-2"
                >
                  <input
                    type="text"
                    value={followUpInput}
                    onChange={(e) => setFollowUpInput(e.target.value)}
                    placeholder="e.g., Which competitor has the highest profit margin and lowest churn?"
                    disabled={isSubmittingFollowUp}
                    className="flex-1 px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 placeholder-slate-400 focus:outline-none focus:border-cyan-500"
                  />
                  <button
                    type="submit"
                    disabled={!followUpInput.trim() || isSubmittingFollowUp}
                    className="px-4 py-2.5 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-800 disabled:text-slate-500 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                  >
                    {isSubmittingFollowUp ? (
                      <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>Ask Agent</span>
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
