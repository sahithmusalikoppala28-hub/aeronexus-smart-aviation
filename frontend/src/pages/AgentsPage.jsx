import React from 'react';
import {
  ArrowRight,
  Bot,
  Briefcase,
  CheckCircle2,
  Clock,
  Cpu,
  DoorOpen,
  Play,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react';
import { useAeroNexus } from '../context/AeroNexusContext';

const AGENT_ICONS = {
  flight_delay_agent: Clock,
  passenger_agent: Users,
  gate_agent: DoorOpen,
  baggage_agent: Briefcase,
  crew_agent: UserCheck,
  resolution_agent: Sparkles,
};

export default function AgentsPage() {
  const {
    agentStates,
    isAnalysing,
    filteredDisruptions,
    analyseDisruptionWithAI,
    setActivePage,
    aiEngineMode,
    allRecoveryPlans,
  } = useAeroNexus();

  const targetDisruption = filteredDisruptions[0];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="aero-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-cyan-400" />
            <h2 className="text-lg font-bold text-white">Six Specialised AI Agents (LangGraph Sequential Pipeline)</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Execution Mode: <span className="text-cyan-300 font-medium">{aiEngineMode}</span> · Agents execute sequentially and pass validated JSON state to the Resolution Agent.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {targetDisruption && (
            <button
              onClick={() => analyseDisruptionWithAI(targetDisruption)}
              disabled={isAnalysing}
              className="aero-btn-primary text-xs"
            >
              <Play className="w-3.5 h-3.5" />
              {isAnalysing ? 'Running LangGraph Pipeline...' : `Run Pipeline on ${targetDisruption.flightNumber}`}
            </button>
          )}
          <button
            onClick={() => setActivePage('recovery')}
            disabled={allRecoveryPlans.length === 0}
            className="aero-btn-secondary text-xs"
          >
            View Recovery Plan
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Sequential Pipeline Diagram */}
      <div className="aero-card p-4 overflow-x-auto">
        <div className="flex items-center gap-2 min-w-max">
          {agentStates.map((agent, idx) => (
            <React.Fragment key={agent.id}>
              <div
                className={`px-3 py-2 rounded-lg border text-xs flex items-center gap-2 ${
                  agent.status === 'Completed'
                    ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300'
                    : agent.status === 'Running'
                    ? 'bg-cyan-500/15 border-cyan-400 text-cyan-200 animate-pulse'
                    : 'bg-[#060d1f] border-slate-800 text-slate-400'
                }`}
              >
                <span className="font-mono font-bold">{idx + 1}.</span>
                <span className="font-medium">{agent.name}</span>
              </div>
              {idx < agentStates.length - 1 && <ArrowRight className="w-4 h-4 text-slate-600 shrink-0" />}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* 6 Independent Agent Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {agentStates.map((agent) => {
          const Icon = AGENT_ICONS[agent.id] || Bot;
          return (
            <div key={agent.id} className="aero-card-hover p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center">
                      <Icon className="w-5 h-5 text-cyan-400" />
                    </div>
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-400">
                        Agent 0{agent.order}
                      </span>
                      <h3 className="text-sm font-bold text-white">{agent.name}</h3>
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                      agent.status === 'Completed'
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                        : agent.status === 'Running'
                        ? 'bg-cyan-500/20 text-cyan-200 border-cyan-400'
                        : agent.status === 'Queued'
                        ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                        : 'bg-slate-800 text-slate-300 border-slate-700'
                    }`}
                  >
                    {agent.status}
                  </span>
                </div>

                <p className="text-xs text-slate-400 leading-relaxed">{agent.responsibility}</p>

                {/* Execution Progress */}
                <div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                    <span>Execution Progress</span>
                    <span className="font-mono text-cyan-300">{agent.progress}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${
                        agent.status === 'Completed' ? 'bg-emerald-400' : 'bg-cyan-400'
                      }`}
                      style={{ width: `${agent.progress}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Analysis Result */}
              <div className="p-3 rounded-lg bg-[#060d1f] border border-slate-800 space-y-1.5">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-cyan-300">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Analysis Output
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">{agent.resultSummary}</p>
                {agent.details?.recommendation && (
                  <p className="text-[11px] text-emerald-300/90 pt-1 border-t border-slate-800/80">
                    <strong>Action:</strong> {agent.details.recommendation}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
