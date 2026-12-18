import React from 'react';
import { Lock, ShieldCheck, UserCheck } from 'lucide-react';
import AirportSelector from '../components/AirportSelector';
import { useAeroNexus } from '../context/AeroNexusContext';

export default function CrewPage() {
  const { filteredCrew } = useAeroNexus();

  return (
    <div className="space-y-6">
      <AirportSelector compact />

      {/* Deterministic Regulation Guardrail */}
      <div className="aero-card p-4 border-emerald-500/30 bg-emerald-500/5 flex items-start gap-3">
        <Lock className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
        <div className="text-xs text-slate-200 space-y-1">
          <p className="font-bold text-emerald-300">
            Deterministic Aviation Duty-Time Guardrail Active (DGCA FDTL Rules)
          </p>
          <p className="text-slate-300">
            All duty hours and minimum rest requirements are verified by hard-coded Python/JS deterministic rules. AI recommendations are strictly blocked from overriding regulatory crew duty caps or rest minimums.
          </p>
        </div>
      </div>

      <div className="aero-card p-5 space-y-4">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-cyan-400" />
            Crew Roster & Regulatory Compliance
          </h2>
          <p className="text-xs text-slate-400">
            Real-time simulated crew duty-time margins and standby reserve availability.
          </p>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#060d1f] text-slate-400 uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="px-3.5 py-3">Crew ID</th>
                <th className="px-3.5 py-3">Crew Member</th>
                <th className="px-3.5 py-3">Role</th>
                <th className="px-3.5 py-3">Assigned Flight</th>
                <th className="px-3.5 py-3">Availability</th>
                <th className="px-3.5 py-3">Duty Hours</th>
                <th className="px-3.5 py-3">Rest Completed</th>
                <th className="px-3.5 py-3">Rule Check & Conflicts</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredCrew.map((c) => {
                const dutyOk = c.dutyHoursUsed <= c.maxDutyHours;
                const restOk = c.restHoursCompleted >= c.minRestRequired;
                const hasConflict = c.conflict !== 'None';
                return (
                  <tr key={c.id} className="hover:bg-cyan-500/5">
                    <td className="px-3.5 py-3 font-mono text-cyan-300 whitespace-nowrap">
                      {c.id} <span className="text-[10px] text-slate-400">({c.airportId})</span>
                    </td>
                    <td className="px-3.5 py-3 font-medium text-white whitespace-nowrap">{c.name}</td>
                    <td className="px-3.5 py-3 text-slate-300 whitespace-nowrap">{c.role}</td>
                    <td className="px-3.5 py-3 font-mono text-slate-200 whitespace-nowrap">{c.assignedFlight}</td>
                    <td className="px-3.5 py-3 whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                          c.availability.includes('Breach')
                            ? 'bg-rose-500/15 text-rose-300 border-rose-500/40'
                            : c.availability.includes('Warning')
                            ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                            : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                        }`}
                      >
                        {c.availability}
                      </span>
                    </td>
                    <td className="px-3.5 py-3 font-mono whitespace-nowrap">
                      <span className={dutyOk ? 'text-slate-200' : 'text-rose-400 font-bold'}>
                        {c.dutyHoursUsed}h / {c.maxDutyHours}h
                      </span>
                    </td>
                    <td className="px-3.5 py-3 font-mono whitespace-nowrap">
                      <span className={restOk ? 'text-emerald-300' : 'text-rose-400 font-bold'}>
                        {c.restHoursCompleted}h (min {c.minRestRequired}h)
                      </span>
                    </td>
                    <td className="px-3.5 py-3">
                      {hasConflict ? (
                        <span className="text-rose-300">{c.conflict}</span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-emerald-300">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          Rule-Verified Compliant
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
