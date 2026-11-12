import React from 'react';
import { 
  FolderKanban, 
  FileCheck, 
  Globe2, 
  Clock, 
  Activity, 
  ArrowRight, 
  ExternalLink, 
  Sparkles, 
  SearchCode, 
  TrendingUp, 
  ShieldCheck, 
  Zap,
  Layers,
  ChevronRight
} from 'lucide-react';
import { ResearchProject } from '../types';
import { NavTab } from './Sidebar';

interface OverviewViewProps {
  projects: ResearchProject[];
  setActiveTab: (tab: NavTab) => void;
  onSelectProject: (projectId: string, tabToOpen?: NavTab) => void;
  onLaunchQueryPreset: (query: string, category: string, depth?: 'quick' | 'standard' | 'deep') => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  projects,
  setActiveTab,
  onSelectProject,
  onLaunchQueryPreset,
}) => {
  // Dynamically calculate metrics from actual application state
  const totalProjects = projects.length;
  const completedReports = projects.filter(p => p.status === 'completed' && p.report).length;
  const totalSourcesAnalyzed = projects.reduce((acc, p) => acc + (p.stats?.sourcesAnalyzed || p.sources?.length || 0), 0);
  const activeTasks = projects.filter(p => p.status !== 'completed' && p.status !== 'failed').length;
  
  // Calculate empirical research hours saved (industry benchmark: 4 hours of manual desk research per 15 web sources analyzed + executive reporting)
  const estimatedHoursSaved = Math.max(1, Math.round((totalSourcesAnalyzed * 0.28) + (completedReports * 3.5)));

  // Suggested research topics by category
  const suggestedTopics = [
    {
      category: 'Artificial Intelligence',
      query: "Analyze the top 5 emerging open-source LLM reasoning frameworks and compare their benchmark latency and developer adoption.",
      icon: 'AI',
      depth: 'deep' as const
    },
    {
      category: 'Quick-Commerce & Retail',
      query: "Analyze the top 5 emerging competitors in India's quick-commerce sector and compare their pricing strategies.",
      icon: 'QC',
      depth: 'deep' as const,
      isDemo: true
    },
    {
      category: 'Clean Energy & EV',
      query: "Research the global electric vehicle battery market and identify emerging solid-state and sodium-ion technologies.",
      icon: 'EV',
      depth: 'deep' as const,
      isDemo: true
    },
    {
      category: 'Cybersecurity',
      query: "Compare the autonomous agent security and prompt injection defense strategies of the top 10 cybersecurity providers.",
      icon: 'SEC',
      depth: 'standard' as const
    },
    {
      category: 'Startups & Venture',
      query: "Identify the most promising AI startups in India and evaluate their business models, funding, and competitive advantages.",
      icon: 'VC',
      depth: 'deep' as const,
      isDemo: true
    },
    {
      category: 'Agriculture Technology',
      query: "Identify emerging business opportunities and drone automation in the Indian agricultural technology sector.",
      icon: 'AG',
      depth: 'standard' as const
    }
  ];

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      {/* Hero Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl p-8 bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950/40 border border-slate-800 shadow-xl">
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 tracking-wider">
            <span>AUTONOMOUS AGENT ORCHESTRATION</span>
            <span aria-hidden="true">·</span>
            <span>LIVE WEB VERIFICATION</span>
            <span aria-hidden="true">·</span>
            <span>CONSULTING-GRADE REPORTS</span>
          </div>

          <h1 className="text-3xl lg:text-4xl font-bold tracking-tight text-white font-sans text-balance">
            Real-time Evidence-Backed Market Intelligence
          </h1>

          <p className="text-sm text-slate-300 leading-relaxed max-w-2xl">
            NEXUS INTEL deconstructs complex business and market inquiries into multi-vector web searches, verifies claims across independent sources, detects contradictions, and compiles executive consulting reports.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              onClick={() => setActiveTab('new_research')}
              className="flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 rounded-lg shadow-lg shadow-cyan-950/50 transition-all hover:scale-[1.02] cursor-pointer"
            >
              <SearchCode className="w-4 h-4" />
              <span>Start New Investigation</span>
            </button>
            <button
              onClick={() => onSelectProject('demo-quick-commerce', 'reports')}
              className="flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-slate-300 bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 rounded-lg transition-colors cursor-pointer"
            >
              <span>Explore Sample Intelligence Report</span>
              <ArrowRight className="w-3.5 h-3.5 text-cyan-400" />
            </button>
          </div>
        </div>

        {/* Ambient background decoration */}
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-cyan-500/10 via-transparent to-transparent pointer-events-none" />
      </div>

      {/* Dynamically Computed Statistics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {/* Total Projects */}
        <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Total Investigations</span>
            <FolderKanban className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-white">
            {totalProjects}
          </div>
          <div className="text-[11px] text-slate-400">
            Active session storage
          </div>
        </div>

        {/* Completed Reports */}
        <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Completed Reports</span>
            <FileCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-white">
            {completedReports}
          </div>
          <div className="text-[11px] text-slate-400">
            Executive syntheses ready
          </div>
        </div>

        {/* Sources Analyzed */}
        <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Sources Analyzed</span>
            <Globe2 className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-white">
            {totalSourcesAnalyzed}
          </div>
          <div className="text-[11px] text-slate-400">
            Primary & secondary web docs
          </div>
        </div>

        {/* Research Hours Saved */}
        <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Hours Saved</span>
            <Clock className="w-4 h-4 text-violet-400" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-white">
            {estimatedHoursSaved} <span className="text-sm font-normal text-slate-400">hrs</span>
          </div>
          <div className="text-[11px] text-slate-400">
            Automated desk research
          </div>
        </div>

        {/* Active Tasks */}
        <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2 col-span-2 md:col-span-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Active Tasks</span>
            <Activity className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-white">
            {activeTasks}
          </div>
          <div className="text-[11px] text-slate-400">
            {activeTasks > 0 ? 'Agents researching live' : 'All jobs finished'}
          </div>
        </div>
      </div>

      {/* Bifrost Global AI Hackathon Demonstration Scenarios */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400" />
              Featured Hackathon Scenarios
            </h2>
            <p className="text-xs text-slate-400">
              Pre-configured deep investigations executing live Tavily search decomposition and cross-verification
            </p>
          </div>
          <span className="text-xs font-mono text-slate-400">
            3 Scenarios Ready
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Scenario 1 */}
          <div className="p-5 rounded-xl bg-slate-900/50 border border-slate-800 hover:border-cyan-500/40 transition-all flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-semibold text-cyan-400">Scenario 1</span>
                <span>E-commerce & Retail</span>
              </div>
              <h3 className="text-sm font-semibold text-white">
                India Quick-Commerce Intelligence
              </h3>
              <p className="text-xs text-slate-400 line-clamp-3">
                Analyze Blinkit, Zepto, Swiggy Instamart, Flipkart Minutes, and BB Now. Compare dark store density, AOV, delivery fee structures, and the path to profitability.
              </p>
            </div>
            <div className="pt-2 flex items-center gap-2">
              <button
                onClick={() => onSelectProject('demo-quick-commerce', 'reports')}
                className="flex-1 py-1.5 px-3 rounded text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>View Report</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onLaunchQueryPreset(
                  "Analyze the top 5 competitors in India's quick-commerce market and compare their business models, pricing strategies, geographical presence, and competitive advantages.",
                  "E-commerce & Retail",
                  "deep"
                )}
                className="py-1.5 px-3 rounded text-xs font-medium bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-300 border border-cyan-500/30 transition-colors flex items-center gap-1 cursor-pointer"
                title="Rerun Live Investigation"
              >
                <Zap className="w-3 h-3 text-cyan-400" />
                <span>Rerun</span>
              </button>
            </div>
          </div>

          {/* Scenario 2 */}
          <div className="p-5 rounded-xl bg-slate-900/50 border border-slate-800 hover:border-cyan-500/40 transition-all flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-semibold text-cyan-400">Scenario 2</span>
                <span>Artificial Intelligence</span>
              </div>
              <h3 className="text-sm font-semibold text-white">
                India AI Startup Landscape
              </h3>
              <p className="text-xs text-slate-400 line-clamp-3">
                Investigate Sarvam AI, Krutrim, and Ema. Map sovereign Indic language models, enterprise agent architectures, GPU clusters, and VC funding inflows.
              </p>
            </div>
            <div className="pt-2 flex items-center gap-2">
              <button
                onClick={() => onSelectProject('demo-ai-startups', 'reports')}
                className="flex-1 py-1.5 px-3 rounded text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>View Report</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onLaunchQueryPreset(
                  "Identify emerging AI startups in India, analyze their products, funding developments, target markets, business models, and competitive positioning.",
                  "Artificial Intelligence",
                  "deep"
                )}
                className="py-1.5 px-3 rounded text-xs font-medium bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-300 border border-cyan-500/30 transition-colors flex items-center gap-1 cursor-pointer"
                title="Rerun Live Investigation"
              >
                <Zap className="w-3 h-3 text-cyan-400" />
                <span>Rerun</span>
              </button>
            </div>
          </div>

          {/* Scenario 3 */}
          <div className="p-5 rounded-xl bg-slate-900/50 border border-slate-800 hover:border-cyan-500/40 transition-all flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-semibold text-cyan-400">Scenario 3</span>
                <span>Technology & Mobility</span>
              </div>
              <h3 className="text-sm font-semibold text-white">
                Global EV Battery Technology
              </h3>
              <p className="text-xs text-slate-400 line-clamp-3">
                Evaluate CATL, BYD Blade, solid-state commercialization timelines (QuantumScape, Toyota), LFP market dominance, and sub-$100/kWh pack pricing.
              </p>
            </div>
            <div className="pt-2 flex items-center gap-2">
              <button
                onClick={() => onSelectProject('demo-ev-battery', 'reports')}
                className="flex-1 py-1.5 px-3 rounded text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>View Report</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onLaunchQueryPreset(
                  "Research the global electric vehicle battery market and identify emerging technologies and investment opportunities.",
                  "Technology & Clean Energy",
                  "deep"
                )}
                className="py-1.5 px-3 rounded text-xs font-medium bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-300 border border-cyan-500/30 transition-colors flex items-center gap-1 cursor-pointer"
                title="Rerun Live Investigation"
              >
                <Zap className="w-3 h-3 text-cyan-400" />
                <span>Rerun</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Investigations Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <Layers className="w-4 h-4 text-cyan-400" />
            Recent Investigations
          </h2>
          <button
            onClick={() => setActiveTab('reports')}
            className="text-xs text-cyan-400 hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>View All Reports Library</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="bg-slate-900/40 border border-slate-800 rounded-xl overflow-hidden divide-y divide-slate-800/80">
          {projects.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-sm">
              No investigations conducted yet. Click "Start New Investigation" to launch.
            </div>
          ) : (
            projects.slice(0, 5).map((project) => (
              <div
                key={project.id}
                onClick={() => onSelectProject(project.id, project.status === 'completed' ? 'reports' : 'workspace')}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-800/40 transition-colors cursor-pointer group"
              >
                <div className="space-y-1.5 min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span className="font-medium text-slate-300">{project.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{new Date(project.createdAt).toLocaleDateString()}</span>
                    <span aria-hidden="true">·</span>
                    <span className="capitalize">{project.depth} Depth</span>
                    {project.isDemo && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-amber-400/90 font-mono">Sample Investigation</span>
                      </>
                    )}
                  </div>

                  <h3 className="text-sm font-semibold text-slate-100 group-hover:text-cyan-300 transition-colors truncate">
                    {project.title}
                  </h3>

                  <p className="text-xs text-slate-400 line-clamp-1">
                    "{project.originalQuery}"
                  </p>
                </div>

                <div className="flex items-center gap-6 shrink-0 text-xs">
                  <div className="text-right hidden sm:block">
                    <div className="font-mono text-slate-200 font-medium">
                      {project.stats?.sourcesAnalyzed || project.sources?.length || 0} Sources
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {project.stats?.claimsCorroborated || 0} Corroborated
                    </div>
                  </div>

                  <div>
                    {project.status === 'completed' ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium text-emerald-400 bg-emerald-950/60 border border-emerald-800/60">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                        Report Ready
                      </span>
                    ) : project.status === 'failed' ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium text-rose-400 bg-rose-950/60 border border-rose-800/60">
                        Failed
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium text-cyan-400 bg-cyan-950/60 border border-cyan-800/60">
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                        Investigating...
                      </span>
                    )}
                  </div>

                  <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-slate-300 group-hover:translate-x-0.5 transition-all" />
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Suggested Autonomous Research Prompts */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            Suggested Research Inquiries
          </h2>
          <span className="text-xs text-slate-400">Click to launch live agent</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {suggestedTopics.map((item, idx) => (
            <button
              key={idx}
              onClick={() => onLaunchQueryPreset(item.query, item.category, item.depth)}
              className="text-left p-4 rounded-xl bg-slate-900/40 border border-slate-800/80 hover:border-cyan-500/40 hover:bg-slate-900/80 transition-all space-y-2 group cursor-pointer"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono text-cyan-400/90 font-medium">{item.category}</span>
                <span className="text-[10px] text-slate-400 font-mono capitalize">{item.depth}</span>
              </div>
              <p className="text-xs text-slate-300 group-hover:text-white transition-colors line-clamp-2">
                {item.query}
              </p>
              <div className="flex items-center text-[11px] text-slate-400 group-hover:text-cyan-300 transition-colors gap-1 pt-1">
                <span>Dispatch Autonomous Agent</span>
                <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
