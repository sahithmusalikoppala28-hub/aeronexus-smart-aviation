import React from 'react';
import { AlertTriangle, CheckCircle2, Clock, DoorOpen, Sparkles } from 'lucide-react';
import AirportSelector from '../components/AirportSelector';
import { useAeroNexus } from '../context/AeroNexusContext';

export default function GatesPage() {
  const { filteredGates, setActivePage } = useAeroNexus();

  const available = filteredGates.filter((g) => g.status === 'Available');
  const conflicts = filteredGates.filter((g) => g.status === 'Conflict');

  return (
    <div className="space-y-6">
      <AirportSelector compact />

      {/* Summary Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="aero-card p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400">Monitored Gates</p>
            <p className="text-2xl font-bold font-mono text-white mt-1">{filteredGates.length}</p>
          </div>
          <DoorOpen className="w-7 h-7 text-cyan-400" />
        </div>
        <div className="aero-card p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400">Available Gates</p>
            <p className="text-2xl font-bold font-mono text-emerald-400 mt-1">{available.length}</p>
          </div>
          <CheckCircle2 className="w-7 h-7 text-emerald-400" />
        </div>
        <div className="aero-card p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400">Active Gate Conflicts</p>
            <p className="text-2xl font-bold font-mono text-rose-400 mt-1">{conflicts.length}</p>
          </div>
          <AlertTriangle className="w-7 h-7 text-rose-400" />
        </div>
      </div>

      {/* Visual Gate Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredGates.map((gate) => {
          const suggestedAlt = available.find((a) => a.airportId === gate.airportId);
          return (
            <div
              key={gate.id}
              className={`aero-card p-5 space-y-3 border ${
                gate.status === 'Conflict'
                  ? 'border-rose-500/40 bg-rose-500/5'
                  : gate.status === 'Available'
                  ? 'border-emerald-500/30'
                  : 'border-cyan-500/20'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-base font-bold text-white">{gate.gateNumber}</span>
                  <span className="text-[11px] px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                    {gate.airportId} · {gate.terminal}
                  </span>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                    gate.status === 'Available'
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                      : gate.status === 'Conflict'
                      ? 'bg-rose-500/15 text-rose-300 border-rose-500/40'
                      : 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40'
                  }`}
                >
                  {gate.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs bg-[#060d1f] p-3 rounded-lg border border-slate-800">
                <div>
                  <span className="text-slate-400 block text-[11px]">Current Flight</span>
                  <span className="font-mono font-semibold text-white">{gate.currentFlight || 'Stand Open'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Next Scheduled</span>
                  <span className="font-mono text-slate-200">{gate.nextFlight}</span>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-cyan-400" />
                  Occupancy: {gate.occupancyMinutes} mins
                </span>
              </div>

              {gate.conflictAlert && (
                <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs space-y-1.5">
                  <p className="text-rose-200 font-medium">{gate.conflictAlert}</p>
                  <p className="text-cyan-300 flex items-center gap-1 text-[11px]">
                    <Sparkles className="w-3.5 h-3.5" />
                    Simulated Gate Recommendation:{' '}
                    {suggestedAlt ? `Reassign to ${suggestedAlt.gateNumber} (${suggestedAlt.terminal})` : 'Use Remote Apron Stand'}
                  </p>
                  <button
                    onClick={() => setActivePage('recovery')}
                    className="text-[11px] font-semibold underline text-cyan-300 hover:text-cyan-200"
                  >
                    Review in AI Recovery Planner →
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
