import React, { useMemo, useState } from 'react';
import { ArrowUpDown, Eye, Filter, Plane, Search, ShieldAlert } from 'lucide-react';
import AirportSelector from '../components/AirportSelector';
import { FlightStatusBadge } from '../components/StatusBadge';
import { useAeroNexus } from '../context/AeroNexusContext';

export default function FlightsPage() {
  const { filteredFlights, openFlightDetails, setActivePage } = useAeroNexus();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [airlineFilter, setAirlineFilter] = useState('ALL');
  const [sortField, setSortField] = useState('scheduledDeparture');
  const [sortAsc, setSortAsc] = useState(true);

  const airlines = useMemo(
    () => Array.from(new Set(filteredFlights.map((f) => f.airline))).sort(),
    [filteredFlights]
  );

  const visibleFlights = useMemo(() => {
    const q = search.trim().toLowerCase();
    return filteredFlights
      .filter((f) => {
        const matchesQuery =
          !q ||
          f.flightNumber.toLowerCase().includes(q) ||
          f.airline.toLowerCase().includes(q) ||
          f.origin.toLowerCase().includes(q) ||
          f.destination.toLowerCase().includes(q) ||
          f.aircraft.toLowerCase().includes(q) ||
          f.gate.toLowerCase().includes(q);
        const matchesStatus = statusFilter === 'ALL' || f.status === statusFilter;
        const matchesAirline = airlineFilter === 'ALL' || f.airline === airlineFilter;
        return matchesQuery && matchesStatus && matchesAirline;
      })
      .sort((a, b) => {
        let cmp = 0;
        if (sortField === 'delayMinutes') {
          cmp = (a.delayMinutes || 0) - (b.delayMinutes || 0);
        } else {
          cmp = String(a[sortField] || '').localeCompare(String(b[sortField] || ''));
        }
        return sortAsc ? cmp : -cmp;
      });
  }, [filteredFlights, search, statusFilter, airlineFilter, sortField, sortAsc]);

  const toggleSort = (field) => {
    if (sortField === field) {
      setSortAsc((prev) => !prev);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  return (
    <div className="space-y-6">
      <AirportSelector compact />

      <div className="aero-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Plane className="w-5 h-5 text-cyan-400" />
              Flight Operations & Schedule Board
            </h2>
            <p className="text-xs text-slate-400">
              Click any flight to inspect complete aircraft, gate, crew, and disruption recovery details (Simulated Schedule).
            </p>
          </div>
          <button onClick={() => setActivePage('disruptions')} className="aero-btn-secondary text-xs">
            <ShieldAlert className="w-4 h-4 text-amber-400" />
            Simulate Disruption
          </button>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="relative md:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search flight #, airline, route, gate, or aircraft..."
              className="aero-input w-full pl-9"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400 shrink-0" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="aero-input w-full"
            >
              <option value="ALL">All Statuses</option>
              <option value="On Time">On Time (Green)</option>
              <option value="Delayed">Delayed (Yellow)</option>
              <option value="Cancelled">Cancelled (Red)</option>
              <option value="Diverted">Diverted (Purple)</option>
            </select>
          </div>
          <div>
            <select
              value={airlineFilter}
              onChange={(e) => setAirlineFilter(e.target.value)}
              className="aero-input w-full"
            >
              <option value="ALL">All Airlines</option>
              {airlines.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-lg border border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#060d1f] text-slate-400 uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="px-3.5 py-3">
                  <button onClick={() => toggleSort('flightNumber')} className="inline-flex items-center gap-1 hover:text-cyan-300">
                    Flight <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="px-3.5 py-3">Airline</th>
                <th className="px-3.5 py-3">Route</th>
                <th className="px-3.5 py-3">
                  <button onClick={() => toggleSort('scheduledDeparture')} className="inline-flex items-center gap-1 hover:text-cyan-300">
                    STD / ETD <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="px-3.5 py-3">STA</th>
                <th className="px-3.5 py-3">Status</th>
                <th className="px-3.5 py-3">Gate</th>
                <th className="px-3.5 py-3">
                  <button onClick={() => toggleSort('delayMinutes')} className="inline-flex items-center gap-1 hover:text-cyan-300">
                    Delay <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="px-3.5 py-3">Aircraft</th>
                <th className="px-3.5 py-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {visibleFlights.map((f) => (
                <tr
                  key={f.id}
                  onClick={() => openFlightDetails(f.id)}
                  className="hover:bg-cyan-500/5 cursor-pointer transition-colors"
                >
                  <td className="px-3.5 py-3 font-mono font-bold text-cyan-300 whitespace-nowrap">
                    {f.flightNumber}
                    <span className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">
                      {f.airportId}
                    </span>
                  </td>
                  <td className="px-3.5 py-3 text-slate-200 whitespace-nowrap">{f.airline}</td>
                  <td className="px-3.5 py-3 font-mono text-slate-200 whitespace-nowrap">
                    {f.origin} → {f.destination}
                  </td>
                  <td className="px-3.5 py-3 font-mono whitespace-nowrap">
                    <span className="text-slate-200">{f.scheduledDeparture}</span>
                    <span className="text-slate-500 mx-1">/</span>
                    <span className={f.status === 'On Time' ? 'text-emerald-300' : 'text-amber-300'}>
                      {f.estimatedDeparture}
                    </span>
                  </td>
                  <td className="px-3.5 py-3 font-mono text-slate-300 whitespace-nowrap">{f.scheduledArrival}</td>
                  <td className="px-3.5 py-3 whitespace-nowrap">
                    <FlightStatusBadge status={f.status} />
                  </td>
                  <td className="px-3.5 py-3 font-mono text-slate-200 whitespace-nowrap">{f.gate}</td>
                  <td className="px-3.5 py-3 font-mono whitespace-nowrap">
                    {f.delayMinutes > 0 ? (
                      <span className="text-amber-300">+{f.delayMinutes}m</span>
                    ) : (
                      <span className="text-slate-500">0m</span>
                    )}
                  </td>
                  <td className="px-3.5 py-3 text-slate-300 whitespace-nowrap">{f.aircraft}</td>
                  <td className="px-3.5 py-3 text-right whitespace-nowrap">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        openFlightDetails(f.id);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-800 hover:bg-cyan-500/20 text-cyan-300 border border-slate-700"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Inspect
                    </button>
                  </td>
                </tr>
              ))}
              {visibleFlights.length === 0 && (
                <tr>
                  <td colSpan={10} className="px-4 py-8 text-center text-slate-400">
                    No flights match your current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
