import React, { useState } from 'react';
import { Briefcase, Filter } from 'lucide-react';
import AirportSelector from '../components/AirportSelector';
import { useAeroNexus } from '../context/AeroNexusContext';

export default function BaggagePage() {
  const { filteredBaggage, updateBaggageStatus } = useAeroNexus();
  const [onlyImpacted, setOnlyImpacted] = useState(false);

  const visible = onlyImpacted
    ? filteredBaggage.filter((b) => b.affectedReason !== 'None')
    : filteredBaggage;

  return (
    <div className="space-y-6">
      <AirportSelector compact />

      <div className="aero-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-cyan-400" />
              Baggage Tracking & Transfer Recovery
            </h2>
            <p className="text-xs text-slate-400">
              Monitors baggage affected by delays, cancellations, diversions, and tight transfer MCT windows.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-xs text-slate-200 bg-[#060d1f] px-3 py-2 rounded-lg border border-slate-800 cursor-pointer">
            <Filter className="w-3.5 h-3.5 text-cyan-400" />
            <input
              type="checkbox"
              checked={onlyImpacted}
              onChange={(e) => setOnlyImpacted(e.target.checked)}
              className="rounded border-slate-600 bg-slate-900 text-cyan-500"
            />
            Disrupted Baggage Only
          </label>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#060d1f] text-slate-400 uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="px-3.5 py-3">Baggage ID</th>
                <th className="px-3.5 py-3">Airport</th>
                <th className="px-3.5 py-3">Associated Flight</th>
                <th className="px-3.5 py-3">Passenger ID</th>
                <th className="px-3.5 py-3">Baggage Status</th>
                <th className="px-3.5 py-3">Transfer Requirements</th>
                <th className="px-3.5 py-3">Handling Priority</th>
                <th className="px-3.5 py-3">Disruption Cause</th>
                <th className="px-3.5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {visible.map((b) => {
                const nextStatus = b.status === 'Cleared' ? 'Rerouted' : 'Cleared';
                return (
                  <tr key={b.id} className="hover:bg-cyan-500/5">
                    <td className="px-3.5 py-3 font-mono font-bold text-cyan-300 whitespace-nowrap">{b.id}</td>
                    <td className="px-3.5 py-3 font-mono text-slate-300">{b.airportId}</td>
                    <td className="px-3.5 py-3 font-mono text-white">{b.flightNumber}</td>
                    <td className="px-3.5 py-3 font-mono text-slate-300">{b.passengerId}</td>
                    <td className="px-3.5 py-3">
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-amber-300 border border-slate-700">
                        {b.status}
                      </span>
                    </td>
                    <td className="px-3.5 py-3 text-slate-200">{b.transferRequired}</td>
                    <td className="px-3.5 py-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                          b.priority.includes('Critical')
                            ? 'bg-rose-500/15 text-rose-300 border-rose-500/40'
                            : b.priority.includes('High')
                            ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                            : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                        }`}
                      >
                        {b.priority}
                      </span>
                    </td>
                    <td className="px-3.5 py-3 text-slate-300">{b.affectedReason}</td>
                    <td className="px-3.5 py-3 text-right whitespace-nowrap">
                      <button
                        onClick={() => updateBaggageStatus(b.id, nextStatus)}
                        className="px-2.5 py-1 rounded bg-slate-800 hover:bg-cyan-500/20 text-cyan-300 border border-slate-700"
                      >
                        {b.status === 'Cleared' ? 'Re-tag' : 'Mark Cleared'}
                      </button>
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
