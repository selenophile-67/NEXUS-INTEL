import React, { useState } from 'react';
import { 
  Terminal, 
  CheckCircle2, 
  CircleDot, 
  Clock, 
  AlertCircle, 
  Globe2, 
  Search, 
  CheckCheck, 
  FileText, 
  TrendingUp, 
  Database, 
  ExternalLink, 
  Radio, 
  Cpu, 
  Sparkles,
  ArrowRight,
  ShieldAlert,
  ChevronRight
} from 'lucide-react';
import { ResearchProject, AgentStage, StageInfo } from '../types';
import { NavTab } from './Sidebar';

interface WorkspaceViewProps {
  project: ResearchProject | null;
  setActiveTab: (tab: NavTab) => void;
  onOpenReport: (projectId: string) => void;
}

export const WorkspaceView: React.FC<WorkspaceViewProps> = ({
  project,
  setActiveTab,
  onOpenReport,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'timeline' | 'feed' | 'sources' | 'evidence'>('timeline');

  if (!project) {
    return (
      <div className="p-12 text-center max-w-lg mx-auto space-y-4">
        <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto text-slate-500">
          <Terminal className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-semibold text-slate-200">No Active Research Project</h2>
        <p className="text-xs text-slate-400">
          Launch a new investigation or select a completed report from the library to view agent activity.
        </p>
        <button
          onClick={() => setActiveTab('new_research')}
          className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-xs font-semibold cursor-pointer"
        >
          Launch New Research
        </button>
      </div>
    );
  }

  const isCompleted = project.status === 'completed';
  const isFailed = project.status === 'failed';
  const isRunning = !isCompleted && !isFailed;

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Workspace Header / Project Banner */}
      <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 shadow-xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
              <span className="font-semibold text-cyan-400">{project.category}</span>
              <span aria-hidden="true">·</span>
              <span className="capitalize">{project.depth} Depth</span>
              <span aria-hidden="true">·</span>
              <span>{project.geographicScope}</span>
              {project.isDemo && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-amber-400 font-medium">Demonstration Scenario</span>
                </>
              )}
            </div>

            <h1 className="text-xl lg:text-2xl font-bold text-white tracking-tight truncate">
              {project.title}
            </h1>

            <p className="text-xs text-slate-400 line-clamp-1 italic">
              "{project.originalQuery}"
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {isRunning && (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-950/80 border border-cyan-800 text-cyan-300 text-xs font-mono">
                <Radio className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                <span>Agent Investigating</span>
              </div>
            )}

            {isCompleted && (
              <div className="flex items-center gap-2">
                <span className="px-3 py-1.5 rounded-full bg-emerald-950/80 border border-emerald-800 text-emerald-400 text-xs font-mono flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Investigation Completed
                </span>
                <button
                  onClick={() => onOpenReport(project.id)}
                  className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white rounded-lg text-xs font-semibold shadow-md shadow-cyan-900/30 transition-all cursor-pointer"
                >
                  <FileText className="w-4 h-4" />
                  <span>View Executive Report</span>
                </button>
              </div>
            )}

            {isFailed && (
              <span className="px-3 py-1.5 rounded-full bg-rose-950/80 border border-rose-800 text-rose-400 text-xs font-mono">
                Investigation Failed
              </span>
            )}
          </div>
        </div>

        {/* Live Counters Grid (Section 7 requirement) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-2">
          <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800/80">
            <span className="text-[11px] text-slate-400 uppercase tracking-wider block font-mono">Searches</span>
            <span className="text-xl font-bold font-mono text-cyan-300 tabular-nums">
              {project.stats.queriesExecuted}
            </span>
          </div>

          <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800/80">
            <span className="text-[11px] text-slate-400 uppercase tracking-wider block font-mono">Discovered</span>
            <span className="text-xl font-bold font-mono text-blue-300 tabular-nums">
              {project.stats.sourcesDiscovered}
            </span>
          </div>

          <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800/80">
            <span className="text-[11px] text-slate-400 uppercase tracking-wider block font-mono">Analyzed</span>
            <span className="text-xl font-bold font-mono text-slate-100 tabular-nums">
              {project.stats.sourcesAnalyzed}
            </span>
          </div>

          <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800/80">
            <span className="text-[11px] text-slate-400 uppercase tracking-wider block font-mono">Claims Extracted</span>
            <span className="text-xl font-bold font-mono text-violet-300 tabular-nums">
              {project.stats.claimsExtracted}
            </span>
          </div>

          <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800/80">
            <span className="text-[11px] text-slate-400 uppercase tracking-wider block font-mono">Corroborated</span>
            <span className="text-xl font-bold font-mono text-emerald-400 tabular-nums">
              {project.stats.claimsCorroborated}
            </span>
          </div>

          <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800/80">
            <span className="text-[11px] text-slate-400 uppercase tracking-wider block font-mono">Iterations</span>
            <span className="text-xl font-bold font-mono text-amber-300 tabular-nums">
              {project.stats.iterations}
            </span>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg w-fit text-xs">
        <button
          onClick={() => setActiveSubTab('timeline')}
          className={`px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer ${
            activeSubTab === 'timeline'
              ? 'bg-slate-800 text-cyan-300 shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          11-Stage Pipeline
        </button>
        <button
          onClick={() => setActiveSubTab('feed')}
          className={`px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer ${
            activeSubTab === 'feed'
              ? 'bg-slate-800 text-cyan-300 shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Live Activity Feed ({project.activities?.length || 0})
        </button>
        <button
          onClick={() => setActiveSubTab('sources')}
          className={`px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer ${
            activeSubTab === 'sources'
              ? 'bg-slate-800 text-cyan-300 shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Live Sources ({project.sources?.length || 0})
        </button>
        <button
          onClick={() => setActiveSubTab('evidence')}
          className={`px-3 py-1.5 rounded-md font-medium transition-colors cursor-pointer ${
            activeSubTab === 'evidence'
              ? 'bg-slate-800 text-cyan-300 shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Extracted Claims ({project.claims?.length || 0})
        </button>
      </div>

      {/* Sub-Tab 1: 11-Stage Agent Activity Timeline */}
      {activeSubTab === 'timeline' && (
        <div className="space-y-4">
          <div className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800">
            <h2 className="text-sm font-semibold text-slate-200 mb-4 flex items-center gap-2">
              <Cpu className="w-4 h-4 text-cyan-400" />
              Autonomous Agent Orchestration Stages
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {(project.stages || []).map((stage, idx) => {
                const isStageComplete = stage.status === 'completed';
                const isStageActive = stage.status === 'in_progress';
                const isStagePending = stage.status === 'pending';

                return (
                  <div
                    key={stage.id}
                    className={`p-3.5 rounded-xl border transition-all ${
                      isStageActive
                        ? 'bg-cyan-950/40 border-cyan-500/80 shadow-md shadow-cyan-950/40'
                        : isStageComplete
                        ? 'bg-slate-900/60 border-slate-800/80 text-slate-300'
                        : 'bg-slate-950/40 border-slate-900 text-slate-500'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] font-mono font-medium text-slate-400">
                        STAGE {String(idx + 1).padStart(2, '0')}
                      </span>
                      {isStageComplete && (
                        <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          Done
                        </span>
                      )}
                      {isStageActive && (
                        <span className="text-[10px] text-cyan-400 font-mono flex items-center gap-1 animate-pulse">
                          <CircleDot className="w-3 h-3" />
                          Active
                        </span>
                      )}
                      {isStagePending && (
                        <span className="text-[10px] text-slate-400 font-mono">
                          Pending
                        </span>
                      )}
                    </div>

                    <div className="font-semibold text-xs text-slate-100 mb-1">
                      {stage.label}
                    </div>

                    <div className="text-[11px] font-mono text-cyan-400/80 mb-1">
                      {stage.agent}
                    </div>

                    <p className="text-[11px] text-slate-400 line-clamp-2">
                      {stage.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Research Plan & Dimensions Box */}
          {project.plan && (
            <div className="p-5 rounded-2xl bg-slate-900/40 border border-slate-800 space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                Active Research Objectives & Sub-Query Decomposition
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <span className="text-xs font-medium text-slate-400">Research Dimensions:</span>
                  <ul className="space-y-1 text-xs text-slate-300">
                    {project.plan.dimensions.map((d, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-2">
                  <span className="text-xs font-medium text-slate-400">Decomposed Search Vectors ({project.plan.subQueries.length}):</span>
                  <div className="space-y-1 font-mono text-[11px] text-slate-400">
                    {project.plan.subQueries.map((q, i) => (
                      <div key={i} className="p-1.5 rounded bg-slate-950/60 border border-slate-800/60 truncate">
                        "{q}"
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Sub-Tab 2: Live Activity Feed */}
      {activeSubTab === 'feed' && (
        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4 font-mono text-xs">
          <div className="flex items-center justify-between text-slate-400 border-b border-slate-800 pb-3">
            <span className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-cyan-400" />
              Agent Activity Console
            </span>
            <span>{project.activities?.length || 0} Events Logged</span>
          </div>

          <div className="space-y-2.5 max-h-96 overflow-y-auto pr-2">
            {(project.activities || []).map((act) => (
              <div 
                key={act.id} 
                className="flex items-start gap-3 p-2.5 rounded-lg bg-slate-950/50 border border-slate-800/60"
              >
                <span className="text-slate-400 text-[10px] shrink-0 mt-0.5">
                  [{act.timestamp}]
                </span>
                <span className={`text-[11px] font-semibold shrink-0 ${
                  act.status === 'success' ? 'text-emerald-400' :
                  act.status === 'warning' ? 'text-amber-400' :
                  act.status === 'error' ? 'text-rose-400' : 'text-cyan-400'
                }`}>
                  {act.agentName}:
                </span>
                <span className="text-slate-300 flex-1 leading-relaxed">
                  {act.activityDescription}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sub-Tab 3: Live Sources Ticker */}
      {activeSubTab === 'sources' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Retrieved and parsed web documents</span>
            <span className="font-mono">{project.sources?.length || 0} Sources</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {(project.sources || []).map((src, i) => (
              <div 
                key={src.id}
                className="p-4 rounded-xl bg-slate-900/50 border border-slate-800 hover:border-slate-700 transition-all space-y-2"
              >
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="font-mono text-cyan-400 font-medium">#{i + 1} · {src.publisher}</span>
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                    src.reliability === 'high' ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-800/60' : 'bg-slate-800 text-slate-300'
                  }`}>
                    {src.reliability.toUpperCase()} RELIABILITY
                  </span>
                </div>

                <h3 className="text-xs font-semibold text-slate-200 line-clamp-1">
                  {src.title}
                </h3>

                <p className="text-[11px] text-slate-400 line-clamp-2">
                  {src.extractedContent}
                </p>

                <div className="pt-1 flex items-center justify-between text-[11px]">
                  <span className="font-mono text-slate-400 text-[10px]">
                    Relevance Score: {Math.round(src.relevanceScore * 100)}%
                  </span>
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="text-cyan-400 hover:underline flex items-center gap-1"
                  >
                    <span>View URL</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sub-Tab 4: Extracted Evidence & Claims */}
      {activeSubTab === 'evidence' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Verified claims with source attribution</span>
            <span className="font-mono">{project.claims?.length || 0} Claims</span>
          </div>

          <div className="space-y-3">
            {(project.claims || []).map((claim, idx) => (
              <div
                key={claim.id}
                className="p-4 rounded-xl bg-slate-900/50 border border-slate-800 space-y-2"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono text-slate-400">
                    CLAIM #{idx + 1} · {claim.dimension}
                  </span>
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                    claim.evidenceStatus === 'corroborated'
                      ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-800/60'
                      : claim.evidenceStatus === 'conflicting'
                      ? 'bg-amber-950/60 text-amber-300 border border-amber-800/60'
                      : 'bg-slate-800 text-slate-300'
                  }`}>
                    {claim.evidenceStatus.replace('_', ' ').toUpperCase()}
                  </span>
                </div>

                <p className="text-xs text-slate-100 font-medium leading-relaxed">
                  "{claim.claim}"
                </p>

                {claim.discrepancyDetails && (
                  <div className="p-2.5 rounded bg-amber-950/30 border border-amber-800/40 text-[11px] text-amber-200/90 flex items-start gap-2">
                    <ShieldAlert className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                    <span><strong>Discrepancy Note:</strong> {claim.discrepancyDetails}</span>
                  </div>
                )}

                <div className="text-[11px] text-slate-400 border-t border-slate-800/60 pt-2 flex items-center justify-between">
                  <span>Sources: {claim.sourceTitles.join('; ')}</span>
                  <span className="font-mono text-[10px]">Confidence: {claim.confidenceLevel.toUpperCase()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Completion CTA Strip */}
      {isCompleted && (
        <div className="p-4 rounded-xl bg-gradient-to-r from-cyan-950/60 via-slate-900 to-indigo-950/60 border border-cyan-800/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-0.5">
            <span className="text-xs font-semibold text-cyan-300">
              Autonomous Investigation Ready
            </span>
            <p className="text-xs text-slate-400">
              Executive report synthesized with citations, SWOT matrix, and competitive intelligence.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveTab('market_intel')}
              className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium cursor-pointer"
            >
              Explore Market Intel
            </button>
            <button
              onClick={() => onOpenReport(project.id)}
              className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <span>Read Full Report</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
