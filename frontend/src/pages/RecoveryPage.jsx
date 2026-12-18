import React from 'react';
import {
  AlertTriangle,
  Bot,
  Briefcase,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  DoorOpen,
  ShieldCheck,
  UserCheck,
  Users,
  XCircle,
} from 'lucide-react';
import { useAeroNexus } from '../context/AeroNexusContext';

export default function RecoveryPage() {
  const {
    allRecoveryPlans,
    activePlanId,
    setActivePlanId,
    decideRecoveryPlan,
    toggleChecklistItem,
    setActivePage,
  } = useAeroNexus();

  const plan = allRecoveryPlans.find((p) => p.id === activePlanId) || allRecoveryPlans[0];

  if (!plan) {
    return (
      <div className="aero-card p-8 text-center space-y-3">
        <ClipboardCheck className="w-10 h-10 text-cyan-400 mx-auto" />
        <h2 className="text-lg font-bold text-white">No AI Recovery Plans Generated Yet</h2>
        <p className="text-xs text-slate-400 max-w-md mx-auto">
          Go to the Disruption Monitor, select or simulate a disruption, and click &ldquo;Analyse Disruption with AI&rdquo;.
        </p>
        <button onClick={() => setActivePage('disruptions')} className="aero-btn-primary">
          Open Disruption Monitor
        </button>
      </div>
    );
  }

  const agents = plan.agentOutputs || {};

  return (
    <div className="space-y-6">
      {/* Decision Support Guardrail Banner */}
      <div className="aero-card px-4 py-3 border-amber-500/30 bg-amber-500/5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-xs text-amber-200">
          <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
          <span>
            <strong>Human-in-the-Loop Decision Support:</strong> AI recommendations are advisory only and are NOT automatically executed on live flight, gate, or crew systems.
          </span>
        </div>
        <select
          value={plan.id}
          onChange={(e) => setActivePlanId(e.target.value)}
          className="aero-input py-1 text-xs font-mono"
        >
          {allRecoveryPlans.map((p) => (
            <option key={p.id} value={p.id}>
              {p.id} · {p.flightNumber} ({p.decisionStatus})
            </option>
          ))}
        </select>
      </div>

      {/* Plan Header + Approve/Reject Actions */}
      <div className="aero-card p-6 flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="font-mono text-sm font-bold px-2.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
              {plan.id}
            </span>
            <span className="text-lg font-bold text-white">
              Recovery Plan for {plan.flightNumber} ({plan.airportId})
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-500/15 text-rose-300 border border-rose-500/40">
              {plan.priorityLevel}
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Source: {plan.source} · Generated at {plan.createdAt}
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <span
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
              plan.decisionStatus === 'Approved'
                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                : plan.decisionStatus === 'Rejected'
                ? 'bg-rose-500/15 text-rose-300 border-rose-500/40'
                : 'bg-amber-500/15 text-amber-300 border-amber-500/40'
            }`}
          >
            Status: {plan.decisionStatus}
          </span>
          <button
            onClick={() => decideRecoveryPlan(plan.id, 'Approved')}
            disabled={plan.decisionStatus === 'Approved'}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs disabled:opacity-50"
          >
            <CheckCircle2 className="w-4 h-4" />
            Approve Recommendation
          </button>
          <button
            onClick={() => decideRecoveryPlan(plan.id, 'Rejected')}
            disabled={plan.decisionStatus === 'Rejected'}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-200 font-semibold text-xs disabled:opacity-50"
          >
            <XCircle className="w-4 h-4" />
            Reject
          </button>
        </div>
      </div>

      {/* 6 Agent Analysis Breakdown */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-cyan-300">
          Sequential Six-Agent Analysis
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[
            { key: 'flight_delay_agent', title: '1. Flight Delay Agent', icon: Clock },
            { key: 'passenger_agent', title: '2. Passenger Agent', icon: Users },
            { key: 'gate_agent', title: '3. Gate Agent', icon: DoorOpen },
            { key: 'baggage_agent', title: '4. Baggage Agent', icon: Briefcase },
            { key: 'crew_agent', title: '5. Crew Agent (FDTL Checked)', icon: UserCheck },
            { key: 'resolution_agent', title: '6. Resolution Agent Final Synthesis', icon: Bot },
          ].map(({ key, title, icon: Icon }) => {
            const data = agents[key] || {};
            return (
              <div key={key} className="aero-card p-4 space-y-2">
                <div className="flex items-center gap-2 text-cyan-300 font-semibold text-xs">
                  <Icon className="w-4 h-4" />
                  {title}
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">{data.summary || 'Analysis recorded.'}</p>
                {data.recommendation && (
                  <p className="text-[11px] text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 rounded-md p-2">
                    {data.recommendation}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Structured Recovery Plan Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="aero-card p-4 space-y-1.5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-cyan-300">Problem Summary</h4>
            <p className="text-xs text-slate-200 leading-relaxed">{plan.problemSummary}</p>
          </div>
          <div className="aero-card p-4 space-y-1.5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-cyan-300">Operational Impact</h4>
            <p className="text-xs text-slate-200 leading-relaxed">{plan.operationalImpact}</p>
          </div>
          <div className="aero-card p-4 space-y-1.5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-cyan-300">Affected Passengers</h4>
            <p className="text-xs text-slate-200 leading-relaxed">{plan.affectedPassengersSummary}</p>
          </div>
          <div className="aero-card p-4 space-y-1.5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-cyan-300">Recommended Flight Changes</h4>
            <p className="text-xs text-slate-200 leading-relaxed">{plan.recommendedFlightChanges}</p>
          </div>
          <div className="aero-card p-4 space-y-1.5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-cyan-300">Gate Reassignment</h4>
            <p className="text-xs text-slate-200 leading-relaxed">{plan.gateReassignment}</p>
          </div>
          <div className="aero-card p-4 space-y-1.5">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-cyan-300">Baggage Handling Instructions</h4>
            <p className="text-xs text-slate-200 leading-relaxed">{plan.baggageHandlingInstructions}</p>
          </div>
          <div className="aero-card p-4 space-y-1.5 md:col-span-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5" />
              Crew Reassignment Recommendations (DGCA FDTL Enforced)
            </h4>
            <p className="text-xs text-slate-200 leading-relaxed">{plan.crewReassignmentRecommendations}</p>
          </div>
        </div>

        {/* Recovery Action Checklist */}
        <div className="aero-card p-5 space-y-3">
          <h4 className="text-sm font-bold text-white flex items-center gap-2">
            <ClipboardCheck className="w-4 h-4 text-cyan-400" />
            Recovery Action Checklist
          </h4>
          <p className="text-xs text-slate-400">
            Track manual execution steps after operator approval.
          </p>
          <div className="space-y-2.5">
            {(plan.checklist || []).map((item) => (
              <label
                key={item.id}
                className="flex items-start gap-2.5 p-2.5 rounded-lg bg-[#060d1f] border border-slate-800 cursor-pointer hover:border-cyan-500/40"
              >
                <input
                  type="checkbox"
                  checked={item.done}
                  onChange={() => toggleChecklistItem(plan.id, item.id)}
                  className="mt-0.5 rounded border-slate-600 bg-slate-900 text-cyan-500 focus:ring-cyan-500"
                />
                <span className={`text-xs leading-relaxed ${item.done ? 'line-through text-slate-500' : 'text-slate-200'}`}>
                  {item.text}
                </span>
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
