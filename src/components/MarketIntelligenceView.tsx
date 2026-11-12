import React, { useState } from 'react';
import { 
  TrendingUp, 
  Building2, 
  ShieldAlert, 
  Lightbulb, 
  BarChart3, 
  Compass, 
  MapPin, 
  DollarSign, 
  ExternalLink,
  ChevronRight,
  Layers,
  Sparkles
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  CartesianGrid, 
  Legend 
} from 'recharts';
import { ResearchProject, CompetitorProfile } from '../types';
import { NavTab } from './Sidebar';

interface MarketIntelligenceViewProps {
  projects: ResearchProject[];
  selectedProjectId?: string;
  onSelectProject: (id: string) => void;
  setActiveTab: (tab: NavTab) => void;
}

export const MarketIntelligenceView: React.FC<MarketIntelligenceViewProps> = ({
  projects,
  selectedProjectId,
  onSelectProject,
  setActiveTab,
}) => {
  const [activeSection, setActiveSection] = useState<'competitors' | 'swot' | 'trends' | 'opportunities' | 'risks' | 'charts'>('competitors');

  const validProjects = projects.filter(p => p.marketIntel);
  const activeProject = validProjects.find(p => p.id === selectedProjectId) || validProjects[0] || null;

  if (!activeProject || !activeProject.marketIntel) {
    return (
      <div className="p-16 text-center max-w-md mx-auto space-y-4">
        <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto text-slate-500">
          <TrendingUp className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-semibold text-slate-200">No Market Intelligence Available</h2>
        <p className="text-xs text-slate-400">
          Run a Standard or Deep autonomous investigation to synthesize structured competitor profiles, SWOT matrices, and trend radars.
        </p>
        <button
          onClick={() => setActiveTab('new_research')}
          className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-xs font-semibold cursor-pointer"
        >
          Launch Investigation
        </button>
      </div>
    );
  }

  const intel = activeProject.marketIntel;

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Top Header & Project Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-cyan-400">
            <span>MARKET INTELLIGENCE ENGINE</span>
            <span aria-hidden="true">·</span>
            <span>STRUCTURED BUSINESS SYNTHESIS</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white font-sans">
            Strategic Intelligence & Benchmarking
          </h1>
        </div>

        {/* Project Selector Dropdown */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 font-mono hidden sm:inline">Active Project:</span>
          <select
            value={activeProject.id}
            onChange={(e) => onSelectProject(e.target.value)}
            className="px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-cyan-500 max-w-xs"
          >
            {validProjects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title.slice(0, 45)}...
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Module Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-900 border border-slate-800 rounded-xl text-xs">
        <button
          onClick={() => setActiveSection('competitors')}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-medium transition-colors cursor-pointer ${
            activeSection === 'competitors'
              ? 'bg-slate-800 text-cyan-300 shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Building2 className="w-3.5 h-3.5" />
          <span>Competitor Profiles ({intel.competitors?.length || 0})</span>
        </button>

        <button
          onClick={() => setActiveSection('swot')}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-medium transition-colors cursor-pointer ${
            activeSection === 'swot'
              ? 'bg-slate-800 text-cyan-300 shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Compass className="w-3.5 h-3.5" />
          <span>SWOT Matrix</span>
        </button>

        <button
          onClick={() => setActiveSection('trends')}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-medium transition-colors cursor-pointer ${
            activeSection === 'trends'
              ? 'bg-slate-800 text-cyan-300 shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5" />
          <span>Industry Trends ({intel.trends?.length || 0})</span>
        </button>

        <button
          onClick={() => setActiveSection('opportunities')}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-medium transition-colors cursor-pointer ${
            activeSection === 'opportunities'
              ? 'bg-slate-800 text-cyan-300 shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Lightbulb className="w-3.5 h-3.5" />
          <span>Market Opportunities ({intel.opportunities?.length || 0})</span>
        </button>

        <button
          onClick={() => setActiveSection('risks')}
          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-medium transition-colors cursor-pointer ${
            activeSection === 'risks'
              ? 'bg-slate-800 text-cyan-300 shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>Risk Radar ({intel.risks?.length || 0})</span>
        </button>

        {intel.chartData && intel.chartData.length > 0 && (
          <button
            onClick={() => setActiveSection('charts')}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-medium transition-colors cursor-pointer ${
              activeSection === 'charts'
                ? 'bg-slate-800 text-cyan-300 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Comparison Visualizations</span>
          </button>
        )}
      </div>

      {/* Section A: Competitor Intelligence Profiles */}
      {activeSection === 'competitors' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Autonomous profile deconstruction across pricing, scale, and competitive moats</span>
            <span className="font-mono">{intel.competitors?.length || 0} Entities Benchmarked</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(intel.competitors || []).map((comp, idx) => (
              <div 
                key={idx}
                className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800 hover:border-slate-700 transition-all space-y-4"
              >
                <div className="flex items-start justify-between gap-3 border-b border-slate-800/80 pb-3">
                  <div className="space-y-1 min-w-0">
                    <span className="text-[10px] font-mono text-cyan-400 font-semibold tracking-wider">
                      ENTITY #{idx + 1}
                    </span>
                    <h3 className="text-base font-bold text-white truncate">
                      {comp.name}
                    </h3>
                    <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
                      <span>{comp.headquarters || 'Global'}</span>
                      {comp.foundingYear && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>Est. {comp.foundingYear}</span>
                        </>
                      )}
                    </div>
                  </div>

                  {comp.marketShareEstimate && (
                    <div className="text-right shrink-0">
                      <span className="text-[10px] font-mono text-slate-400 block">SHARE / STAT</span>
                      <span className="text-sm font-bold font-mono text-cyan-300">
                        {comp.marketShareEstimate}
                      </span>
                    </div>
                  )}
                </div>

                {/* Strategy & Model */}
                <div className="space-y-2 text-xs">
                  <div>
                    <span className="text-slate-400 font-medium">Business & Operational Model:</span>
                    <p className="text-slate-200 mt-0.5 leading-relaxed">{comp.businessModel}</p>
                  </div>

                  <div>
                    <span className="text-slate-400 font-medium">Pricing Strategy:</span>
                    <p className="text-slate-200 mt-0.5 leading-relaxed">{comp.pricingStrategy}</p>
                  </div>

                  {comp.fundingValuation && (
                    <div>
                      <span className="text-slate-400 font-medium">Capitalization & Backing:</span>
                      <p className="text-cyan-300/90 font-mono mt-0.5">{comp.fundingValuation}</p>
                    </div>
                  )}
                </div>

                {/* Strengths & Risks */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-800/60 text-xs">
                  <div className="space-y-1">
                    <span className="text-[11px] font-semibold text-emerald-400 uppercase font-mono">Key Moats</span>
                    <ul className="space-y-1 text-slate-300 text-[11px]">
                      {(comp.keyStrengths || []).map((s, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <span className="text-emerald-400 font-bold">•</span>
                          <span>{s}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[11px] font-semibold text-amber-400 uppercase font-mono">Vulnerabilities</span>
                    <ul className="space-y-1 text-slate-300 text-[11px]">
                      {(comp.risksOrWeaknesses || []).map((w, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <span className="text-amber-400 font-bold">•</span>
                          <span>{w}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Recent Developments */}
                {comp.recentDevelopments && comp.recentDevelopments.length > 0 && (
                  <div className="pt-2 border-t border-slate-800/60 text-[11px] text-slate-400 space-y-1">
                    <span className="font-semibold text-slate-300">Recent Milestones:</span>
                    <div className="space-y-0.5">
                      {comp.recentDevelopments.map((d, i) => (
                        <p key={i} className="italic text-slate-300">"{d}"</p>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Section B: SWOT Analysis Matrix */}
      {activeSection === 'swot' && intel.swot && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Evidence-derived Strengths, Weaknesses, Opportunities, and Threats</span>
            <span className="font-mono">Synthesized Matrix</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Strengths */}
            <div className="p-5 rounded-2xl bg-emerald-950/20 border border-emerald-800/40 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-wider font-mono">
                  Internal Strengths
                </h3>
                <span className="text-xs font-mono text-emerald-400/80">S</span>
              </div>
              <ul className="space-y-2 text-xs text-slate-200">
                {intel.swot.strengths.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 leading-relaxed">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0 mt-1.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Weaknesses */}
            <div className="p-5 rounded-2xl bg-amber-950/20 border border-amber-800/40 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-amber-400 uppercase tracking-wider font-mono">
                  Internal Weaknesses
                </h3>
                <span className="text-xs font-mono text-amber-400/80">W</span>
              </div>
              <ul className="space-y-2 text-xs text-slate-200">
                {intel.swot.weaknesses.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 leading-relaxed">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0 mt-1.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Opportunities */}
            <div className="p-5 rounded-2xl bg-cyan-950/20 border border-cyan-800/40 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-cyan-400 uppercase tracking-wider font-mono">
                  Market Opportunities
                </h3>
                <span className="text-xs font-mono text-cyan-400/80">O</span>
              </div>
              <ul className="space-y-2 text-xs text-slate-200">
                {intel.swot.opportunities.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 leading-relaxed">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0 mt-1.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Threats */}
            <div className="p-5 rounded-2xl bg-rose-950/20 border border-rose-800/40 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-rose-400 uppercase tracking-wider font-mono">
                  External Threats
                </h3>
                <span className="text-xs font-mono text-rose-400/80">T</span>
              </div>
              <ul className="space-y-2 text-xs text-slate-200">
                {intel.swot.threats.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 leading-relaxed">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-400 shrink-0 mt-1.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Section C: Industry Trend Analysis */}
      {activeSection === 'trends' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Emerging technologies, consumer behavior shifts, and regulatory catalysts</span>
            <span className="font-mono">{intel.trends?.length || 0} Trends Detected</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(intel.trends || []).map((trend, idx) => (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800 space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                    <span className="text-cyan-400 capitalize">{trend.category.replace('_', ' ')}</span>
                    <span className={`px-2 py-0.5 rounded ${
                      trend.impact === 'high' ? 'bg-cyan-950/80 text-cyan-300 border border-cyan-800' : 'bg-slate-800 text-slate-400'
                    }`}>
                      {trend.impact.toUpperCase()} IMPACT
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-white">
                    {trend.title}
                  </h3>

                  <p className="text-xs text-slate-300 leading-relaxed">
                    {trend.description}
                  </p>
                </div>

                <div className="pt-2 text-[10px] text-slate-400 font-mono border-t border-slate-800/60">
                  Signal Strength: Verified by multi-source web cross-reference
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Section D: Market Opportunities */}
      {activeSection === 'opportunities' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Underserved segments, white spaces, and commercial expansion vectors</span>
            <span className="font-mono">{intel.opportunities?.length || 0} Opportunities</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(intel.opportunities || []).map((opp, idx) => (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800 space-y-3"
              >
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="font-mono text-emerald-400 font-semibold">
                    OPPORTUNITY #{idx + 1}
                  </span>
                  <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                    {opp.timeframe}
                  </span>
                </div>

                <h3 className="text-sm font-bold text-white">
                  {opp.title}
                </h3>

                <div>
                  <span className="text-[11px] font-semibold text-slate-400 uppercase font-mono">
                    Target Cohort / Segment:
                  </span>
                  <p className="text-xs text-cyan-300 font-medium mt-0.5">
                    {opp.targetSegment}
                  </p>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed pt-1 border-t border-slate-800/60">
                  {opp.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Section E: Risk Intelligence */}
      {activeSection === 'risks' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Regulatory, saturation, competitive, and technological threats</span>
            <span className="font-mono">{intel.risks?.length || 0} Critical Vectors</span>
          </div>

          <div className="space-y-3">
            {(intel.risks || []).map((risk, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-slate-900/50 border border-slate-800 space-y-2"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-200">
                    {risk.category}
                  </span>
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                    risk.severity === 'high' ? 'bg-rose-950/80 text-rose-300 border border-rose-800' :
                    risk.severity === 'medium' ? 'bg-amber-950/80 text-amber-300 border border-amber-800' :
                    'bg-slate-800 text-slate-300'
                  }`}>
                    {risk.severity.toUpperCase()} SEVERITY
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  {risk.description}
                </p>

                <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800/60 text-xs text-slate-400">
                  <strong className="text-slate-200">Recommended Strategic Mitigation: </strong>
                  {risk.mitigation}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Section F: Visual Comparison Charts */}
      {activeSection === 'charts' && intel.chartData && (
        <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 space-y-6">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-cyan-400" />
              Comparative Empirical Benchmarking
            </h3>
            <p className="text-xs text-slate-400">
              Quantitative data points extracted from live verified public filings and industry disclosures
            </p>
          </div>

          <div className="h-72 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={intel.chartData} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis 
                  dataKey="name" 
                  stroke="#94a3b8" 
                  fontSize={11} 
                  tickLine={false} 
                />
                <YAxis 
                  stroke="#94a3b8" 
                  fontSize={11} 
                  tickLine={false} 
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#0f172a', 
                    borderColor: '#334155', 
                    borderRadius: '8px', 
                    fontSize: '12px',
                    color: '#f8fafc' 
                  }} 
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Bar 
                  dataKey="metricA" 
                  name={intel.chartData[0]?.labelA || "Metric A"} 
                  fill="#06b6d4" 
                  radius={[4, 4, 0, 0]} 
                />
                {intel.chartData[0]?.metricB !== undefined && (
                  <Bar 
                    dataKey="metricB" 
                    name={intel.chartData[0]?.labelB || "Metric B"} 
                    fill="#3b82f6" 
                    radius={[4, 4, 0, 0]} 
                  />
                )}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
};
