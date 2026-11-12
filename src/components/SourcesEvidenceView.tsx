import React, { useState } from 'react';
import { 
  Database, 
  ExternalLink, 
  CheckCheck, 
  AlertTriangle, 
  ShieldCheck, 
  Filter, 
  Search, 
  FileText, 
  Layers, 
  Calendar,
  Building,
  Award,
  ChevronDown,
  Info
} from 'lucide-react';
import { ResearchProject, ResearchSource, EvidenceClaim, ReliabilityLevel, EvidenceStatus } from '../types';

interface SourcesEvidenceViewProps {
  projects: ResearchProject[];
  selectedProjectId?: string;
  onSelectProject: (id: string) => void;
}

export const SourcesEvidenceView: React.FC<SourcesEvidenceViewProps> = ({
  projects,
  selectedProjectId,
  onSelectProject,
}) => {
  const [activeProjectTab, setActiveProjectTab] = useState<'sources' | 'claims'>('claims');
  const [reliabilityFilter, setReliabilityFilter] = useState<'all' | ReliabilityLevel>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | EvidenceStatus>('all');
  const [searchFilter, setSearchFilter] = useState('');
  const [inspectedSource, setInspectedSource] = useState<ResearchSource | null>(null);

  const activeProject = projects.find(p => p.id === selectedProjectId) || projects[0] || null;

  if (!activeProject) {
    return (
      <div className="p-16 text-center max-w-md mx-auto space-y-4">
        <Database className="w-12 h-12 text-slate-600 mx-auto" />
        <h2 className="text-lg font-semibold text-slate-200">No Evidence Found</h2>
        <p className="text-xs text-slate-400">Launch an investigation to populate the evidence repository.</p>
      </div>
    );
  }

  // Filter sources
  const filteredSources = (activeProject.sources || []).filter(src => {
    const matchesSearch = src.title.toLowerCase().includes(searchFilter.toLowerCase()) || 
                          src.publisher.toLowerCase().includes(searchFilter.toLowerCase()) ||
                          src.extractedContent.toLowerCase().includes(searchFilter.toLowerCase());
    const matchesReliability = reliabilityFilter === 'all' || src.reliability === reliabilityFilter;
    return matchesSearch && matchesReliability;
  });

  // Filter claims
  const filteredClaims = (activeProject.claims || []).filter(claim => {
    const matchesSearch = claim.claim.toLowerCase().includes(searchFilter.toLowerCase()) || 
                          claim.dimension.toLowerCase().includes(searchFilter.toLowerCase()) ||
                          claim.verificationNotes.toLowerCase().includes(searchFilter.toLowerCase());
    const matchesStatus = statusFilter === 'all' || claim.evidenceStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-cyan-400">
            <span>EVIDENCE MANAGEMENT SYSTEM</span>
            <span aria-hidden="true">·</span>
            <span>CROSS-VERIFICATION REPOSITORY</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white font-sans">
            Sources & Corroborated Evidence
          </h1>
        </div>

        {/* Project Selector */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 font-mono hidden sm:inline">Project:</span>
          <select
            value={activeProject.id}
            onChange={(e) => onSelectProject(e.target.value)}
            className="px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-cyan-500 max-w-xs"
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title.slice(0, 45)}...
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800">
          <span className="text-[11px] font-mono text-slate-400 uppercase">Total Sources</span>
          <div className="text-xl font-bold font-mono text-white tabular-nums">
            {activeProject.sources?.length || 0}
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800">
          <span className="text-[11px] font-mono text-slate-400 uppercase">Extracted Claims</span>
          <div className="text-xl font-bold font-mono text-cyan-300 tabular-nums">
            {activeProject.claims?.length || 0}
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800">
          <span className="text-[11px] font-mono text-slate-400 uppercase">Corroborated Claims</span>
          <div className="text-xl font-bold font-mono text-emerald-400 tabular-nums">
            {activeProject.claims?.filter(c => c.evidenceStatus === 'corroborated').length || 0}
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800">
          <span className="text-[11px] font-mono text-slate-400 uppercase">Conflicting Claims</span>
          <div className="text-xl font-bold font-mono text-amber-400 tabular-nums">
            {activeProject.claims?.filter(c => c.evidenceStatus === 'conflicting').length || 0}
          </div>
        </div>
      </div>

      {/* Tabs & Search Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Toggle between Claims and Sources */}
        <div className="flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg w-fit text-xs">
          <button
            onClick={() => setActiveProjectTab('claims')}
            className={`px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer ${
              activeProjectTab === 'claims'
                ? 'bg-slate-800 text-cyan-300 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Verified Claims ({activeProject.claims?.length || 0})
          </button>
          <button
            onClick={() => setActiveProjectTab('sources')}
            className={`px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer ${
              activeProjectTab === 'sources'
                ? 'bg-slate-800 text-cyan-300 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Retrieved Sources ({activeProject.sources?.length || 0})
          </button>
        </div>

        {/* Filter Controls */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={activeProjectTab === 'claims' ? 'Search claims or dimensions...' : 'Search sources or publishers...'}
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              className="pl-9 pr-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-400 focus:outline-none focus:border-cyan-500 w-52 sm:w-64"
            />
          </div>

          {activeProjectTab === 'claims' ? (
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
            >
              <option value="all">All Verification Statuses</option>
              <option value="corroborated">Independently Corroborated</option>
              <option value="single_source">Single Reliable Source</option>
              <option value="conflicting">Conflicting Evidence</option>
            </select>
          ) : (
            <select
              value={reliabilityFilter}
              onChange={(e) => setReliabilityFilter(e.target.value as any)}
              className="px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
            >
              <option value="all">All Reliability Tiers</option>
              <option value="high">High Reliability</option>
              <option value="moderate">Moderate Reliability</option>
              <option value="limited">Limited Evidence</option>
            </select>
          )}
        </div>
      </div>

      {/* Tab 1: Claims & Cross-Verification Layer */}
      {activeProjectTab === 'claims' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3">
            {filteredClaims.length === 0 ? (
              <div className="p-12 text-center text-slate-400 text-xs bg-slate-900/30 border border-slate-800 rounded-xl">
                No claims match your search filter.
              </div>
            ) : (
              filteredClaims.map((claim, idx) => (
                <div
                  key={claim.id}
                  className={`p-5 rounded-2xl border transition-all space-y-3 ${
                    claim.evidenceStatus === 'conflicting'
                      ? 'bg-amber-950/15 border-amber-800/50'
                      : claim.evidenceStatus === 'corroborated'
                      ? 'bg-slate-900/50 border-slate-800 hover:border-slate-700'
                      : 'bg-slate-900/40 border-slate-800'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/60 pb-2">
                    <div className="flex items-center gap-2 text-xs font-mono">
                      <span className="font-semibold text-cyan-400">CLAIM #{idx + 1}</span>
                      <span aria-hidden="true" className="text-slate-600">·</span>
                      <span className="text-slate-400">{claim.dimension}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-mono px-2.5 py-0.5 rounded font-medium ${
                        claim.evidenceStatus === 'corroborated'
                          ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-800/60'
                          : claim.evidenceStatus === 'conflicting'
                          ? 'bg-amber-950/80 text-amber-300 border border-amber-800/60'
                          : 'bg-slate-800 text-slate-300'
                      }`}>
                        {claim.evidenceStatus === 'corroborated' && 'INDEPENDENTLY CORROBORATED'}
                        {claim.evidenceStatus === 'single_source' && 'SUPPORTED BY 1 SOURCE'}
                        {claim.evidenceStatus === 'conflicting' && 'CONFLICTING EVIDENCE DETECTED'}
                      </span>

                      <span className="text-[10px] font-mono text-slate-400 px-2 py-0.5 rounded bg-slate-800/80">
                        CONFIDENCE: {claim.confidenceLevel.toUpperCase()}
                      </span>
                    </div>
                  </div>

                  <p className="text-sm font-semibold text-slate-100 leading-relaxed">
                    "{claim.claim}"
                  </p>

                  {/* Discrepancy details if conflicting */}
                  {claim.discrepancyDetails && (
                    <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-800/40 text-xs text-amber-200/90 space-y-1">
                      <div className="font-bold flex items-center gap-1.5 text-amber-400">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        Discrepancy Analysis:
                      </div>
                      <p>{claim.discrepancyDetails}</p>
                    </div>
                  )}

                  {/* Verification Notes */}
                  <div className="text-xs text-slate-400 leading-relaxed">
                    <strong className="text-slate-300">Verification Rationale: </strong>
                    {claim.verificationNotes}
                  </div>

                  {/* Linked Supporting Sources */}
                  <div className="pt-2 border-t border-slate-800/60 flex flex-wrap items-center gap-2 text-xs">
                    <span className="text-slate-400 font-mono text-[11px]">Supporting Sources:</span>
                    {claim.sourceIds.map((sId) => {
                      const src = activeProject.sources.find(s => s.id === sId);
                      if (!src) return null;
                      return (
                        <a
                          key={sId}
                          href={src.url}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs flex items-center gap-1.5 transition-colors"
                        >
                          <span className="truncate max-w-[200px]">{src.title}</span>
                          <ExternalLink className="w-3 h-3 text-cyan-400" />
                        </a>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Sources Table & Details */}
      {activeProjectTab === 'sources' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredSources.length === 0 ? (
              <div className="col-span-2 p-12 text-center text-slate-400 text-xs bg-slate-900/30 border border-slate-800 rounded-xl">
                No sources match your search filter.
              </div>
            ) : (
              filteredSources.map((src, idx) => (
                <div
                  key={src.id}
                  className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800 hover:border-slate-700 transition-all space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
                      <span className="text-cyan-400 font-semibold">SOURCE #{idx + 1} · {src.publisher}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded font-medium ${
                        src.reliability === 'high' ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-800/60' : 'bg-slate-800 text-slate-300'
                      }`}>
                        {src.reliability.toUpperCase()}
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-white line-clamp-2">
                      {src.title}
                    </h3>

                    <div className="flex items-center gap-3 text-xs text-slate-400 font-mono">
                      <span>Category: <strong className="text-slate-300 capitalize">{src.category.replace('_', ' ')}</strong></span>
                      {src.publicationDate && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{src.publicationDate}</span>
                        </>
                      )}
                    </div>

                    <p className="text-xs text-slate-300 line-clamp-3 leading-relaxed bg-slate-950/40 p-3 rounded-lg border border-slate-800/60">
                      {src.extractedContent}
                    </p>

                    {src.keyFacts && src.keyFacts.length > 0 && (
                      <div className="space-y-1 text-xs">
                        <span className="text-[11px] font-semibold text-slate-400 uppercase font-mono">Extracted Key Facts:</span>
                        <ul className="space-y-0.5 text-slate-300 text-[11px]">
                          {src.keyFacts.map((fact, fIdx) => (
                            <li key={fIdx} className="flex items-start gap-1.5">
                              <span className="text-cyan-400">•</span>
                              <span>{fact}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-800/60 flex items-center justify-between text-xs">
                    <span className="font-mono text-slate-400 text-[11px]">
                      Relevance Score: <strong className="text-cyan-300">{Math.round(src.relevanceScore * 100)}%</strong>
                    </span>

                    <a
                      href={src.url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-300 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors"
                    >
                      <span>Open Original Source</span>
                      <ExternalLink className="w-3 h-3 text-cyan-400" />
                    </a>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
