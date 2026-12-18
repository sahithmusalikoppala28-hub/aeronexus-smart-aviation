import React from 'react';
import { Building2, Globe, MapPin, Plane, AlertTriangle, DoorOpen, XCircle } from 'lucide-react';
import { useAeroNexus } from '../context/AeroNexusContext';
import { AirportOpBadge } from './StatusBadge';

export default function AirportSelector({ compact = false }) {
  const { airports, selectedAirport, setSelectedAirport, airportStatsMap, flights, gates, disruptions } =
    useAeroNexus();

  const totalCombinedFlights = flights.length;
  const totalCombinedDelays = flights.filter((f) => f.status === 'Delayed').length;
  const totalCombinedCancelled = flights.filter((f) => f.status === 'Cancelled').length;
  const totalAvailableGates = gates.filter((g) => g.status === 'Available').length;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-cyan-300 flex items-center gap-2">
            <MapPin className="w-4 h-4" />
            Airport Control Scope
          </h2>
          {!compact && (
            <p className="text-xs text-slate-400">
              Select an airport or view combined network operations across VTZ, BOM, and HYD.
            </p>
          )}
        </div>
        <button
          onClick={() => setSelectedAirport('ALL')}
          className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
            selectedAirport === 'ALL'
              ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-md shadow-cyan-500/20'
              : 'bg-[#0a1628] text-slate-200 border-slate-700 hover:border-cyan-500/50'
          }`}
        >
          <Globe className="w-3.5 h-3.5" />
          All Airports Overview ({totalCombinedFlights} Flights · {disruptions.length} Disruptions)
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
        {/* All Airports Card */}
        <button
          type="button"
          onClick={() => setSelectedAirport('ALL')}
          className={`text-left p-4 rounded-xl border transition-all duration-200 ${
            selectedAirport === 'ALL'
              ? 'bg-gradient-to-br from-cyan-500/15 via-[#0f203c] to-[#0a1628] border-cyan-400 shadow-lg shadow-cyan-500/10'
              : 'bg-[#0a1628]/90 border-slate-800 hover:border-cyan-500/40'
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="inline-block font-mono text-xs font-bold px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                ALL · NETWORK
              </span>
              <h3 className="mt-2 font-semibold text-white text-sm">All Three Indian Airports</h3>
              <p className="text-xs text-slate-400">VTZ + BOM + HYD Combined</p>
            </div>
            <Globe className="w-5 h-5 text-cyan-400 shrink-0" />
          </div>
          <div className="mt-3 pt-3 border-t border-slate-800/80 grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center gap-1.5 text-slate-300">
              <Plane className="w-3.5 h-3.5 text-cyan-400" />
              <span>{totalCombinedFlights} Flights</span>
            </div>
            <div className="flex items-center gap-1.5 text-amber-300">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>{totalCombinedDelays} Delays</span>
            </div>
            <div className="flex items-center gap-1.5 text-rose-300">
              <XCircle className="w-3.5 h-3.5" />
              <span>{totalCombinedCancelled} Cancelled</span>
            </div>
            <div className="flex items-center gap-1.5 text-emerald-300">
              <DoorOpen className="w-3.5 h-3.5" />
              <span>{totalAvailableGates} Open Gates</span>
            </div>
          </div>
        </button>

        {/* Individual Airport Cards */}
        {airports.map((ap) => {
          const stats = airportStatsMap[ap.id];
          const isSelected = selectedAirport === ap.id;
          return (
            <button
              key={ap.id}
              type="button"
              onClick={() => setSelectedAirport(ap.id)}
              className={`text-left p-4 rounded-xl border transition-all duration-200 ${
                isSelected
                  ? 'bg-gradient-to-br from-cyan-500/15 via-[#0f203c] to-[#0a1628] border-cyan-400 shadow-lg shadow-cyan-500/10'
                  : 'bg-[#0a1628]/90 border-slate-800 hover:border-cyan-500/40'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-800 text-cyan-300 border border-cyan-500/30">
                      {ap.code}
                    </span>
                    <AirportOpBadge status={ap.operationalStatus} />
                  </div>
                  <h3 className="mt-2 font-semibold text-white text-sm truncate" title={ap.name}>
                    {ap.name}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {ap.city}, {ap.state}
                  </p>
                </div>
                <Building2 className={`w-5 h-5 shrink-0 ${isSelected ? 'text-cyan-300' : 'text-slate-500'}`} />
              </div>

              <div className="mt-3 pt-3 border-t border-slate-800/80 grid grid-cols-2 gap-2 text-xs">
                <div className="flex items-center gap-1.5 text-slate-300">
                  <Plane className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{stats?.totalFlights ?? 0} Flights</span>
                </div>
                <div className="flex items-center gap-1.5 text-amber-300">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>{stats?.delayedFlights ?? 0} Delays</span>
                </div>
                <div className="flex items-center gap-1.5 text-rose-300">
                  <XCircle className="w-3.5 h-3.5" />
                  <span>{stats?.cancelledFlights ?? 0} Cancelled</span>
                </div>
                <div className="flex items-center gap-1.5 text-emerald-300">
                  <DoorOpen className="w-3.5 h-3.5" />
                  <span>{stats?.availableGates ?? 0} Open Gates</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
