import React, { useState } from 'react';
import { Bot, PlusCircle, ShieldAlert, Zap } from 'lucide-react';
import AirportSelector from '../components/AirportSelector';
import { SeverityBadge } from '../components/StatusBadge';
import { useAeroNexus } from '../context/AeroNexusContext';
import { DISRUPTION_TYPES } from '../data/mockData';

export default function DisruptionsPage() {
  const {
    filteredFlights,
    filteredDisruptions,
    simulateDisruption,
    analyseDisruptionWithAI,
    isAnalysing,
  } = useAeroNexus();

  const [flightId, setFlightId] = useState(filteredFlights[0]?.id || '');
  const [type, setType] = useState(DISRUPTION_TYPES[0]);
  const [delayMinutes, setDelayMinutes] = useState(75);
  const [severity, setSeverity] = useState('High');
  const [impact, setImpact] = useState('');
  const [feedback, setFeedback] = useState(null);

  const activeFlightId =
    filteredFlights.some((f) => f.id === flightId) ? flightId : filteredFlights[0]?.id || '';

  const handleSimulate = async (e) => {
    e.preventDefault();
    if (!activeFlightId) return;
    const created = await simulateDisruption({
      flightId: activeFlightId,
      type,
      delayMinutes,
      severity,
      impact,
    });
    if (created) {
      setFeedback(`Simulated disruption ${created.id} logged for ${created.flightNumber}. Click "Analyse Disruption with AI" to run the 6-agent pipeline.`);
      setImpact('');
    }
  };

  return (
    <div className="space-y-6">
      <AirportSelector compact />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Simulator Form */}
        <div className="aero-card p-5 space-y-4">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Zap className="w-5 h-5 text-cyan-400" />
              Simulate Airport Disruption
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Select an affected flight and disruption scenario to model operational impact.
            </p>
          </div>

          <form onSubmit={handleSimulate} className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Affected Flight</label>
              <select
                value={activeFlightId}
                onChange={(e) => setFlightId(e.target.value)}
                className="aero-input w-full"
              >
                {filteredFlights.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.flightNumber} ({f.airportId}) · {f.origin}→{f.destination} [{f.status}]
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Disruption Type</label>
              <select value={type} onChange={(e) => setType(e.target.value)} className="aero-input w-full">
                {DISRUPTION_TYPES.map((dt) => (
                  <option key={dt} value={dt}>
                    {dt}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Delay Duration (mins)</label>
                <input
                  type="number"
                  min={0}
                  max={600}
                  value={delayMinutes}
                  onChange={(e) => setDelayMinutes(Number(e.target.value))}
                  className="aero-input w-full"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Severity</label>
                <select value={severity} onChange={(e) => setSeverity(e.target.value)} className="aero-input w-full">
                  <option value="Low">Low</option>
                  <option value="Moderate">Moderate</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Operational Context / Notes (Optional)
              </label>
              <textarea
                rows={3}
                value={impact}
                onChange={(e) => setImpact(e.target.value)}
                placeholder="e.g., Monsoon crosswind gusts impacting Runway 27 approach..."
                className="aero-input w-full resize-none"
              />
            </div>

            <button type="submit" className="aero-btn-primary w-full">
              <PlusCircle className="w-4 h-4" />
              Trigger Simulated Disruption
            </button>

            {feedback && (
              <p className="text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-2.5">
                {feedback}
              </p>
            )}
          </form>
        </div>

        {/* Active Disruptions Feed */}
        <div className="aero-card p-5 xl:col-span-2 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-rose-400" />
                Active & Simulated Disruption Records ({filteredDisruptions.length})
              </h2>
              <p className="text-xs text-slate-400">
                Launch the 6-agent LangGraph AI workflow on any disruption event.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {filteredDisruptions.map((d) => (
              <div
                key={d.id}
                className="p-4 rounded-xl bg-[#060d1f] border border-slate-800 hover:border-cyan-500/30 transition-all space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                      {d.id}
                    </span>
                    <span className="font-mono text-sm font-bold text-white">{d.flightNumber}</span>
                    <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                      Airport: {d.airportId}
                    </span>
                    <span className="text-xs text-amber-300 font-medium">{d.type}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <SeverityBadge severity={d.severity} />
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                      {d.status}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">{d.impact}</p>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/80">
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 font-mono">
                    <span>Delay: +{d.delayMinutes}m</span>
                    <span>Affected Pax: {d.affectedPassengers}</span>
                    <span>Logged: {d.createdAt}</span>
                  </div>
                  <button
                    onClick={() => analyseDisruptionWithAI(d)}
                    disabled={isAnalysing}
                    className="aero-btn-primary text-xs py-1.5 px-3.5"
                  >
                    <Bot className="w-4 h-4" />
                    Analyse Disruption with AI
                  </button>
                </div>
              </div>
            ))}
            {filteredDisruptions.length === 0 && (
              <p className="text-sm text-slate-400 text-center py-8">
                No disruptions recorded for the selected airport.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
