import React from 'react';
import { Download, FileBarChart2, History } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import AirportSelector from '../components/AirportSelector';
import { useAeroNexus } from '../context/AeroNexusContext';

function downloadCsv(filename, headers, rows) {
  const escapeCell = (val) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csv = [headers.join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function ReportsPage() {
  const {
    airports,
    airportStatsMap,
    filteredFlights,
    filteredDisruptions,
    allRecoveryPlans,
    auditLogs,
    selectedAirport,
  } = useAeroNexus();

  const delayedFlights = filteredFlights.filter((f) => f.delayMinutes > 0);
  const avgDelay = delayedFlights.length
    ? Math.round(delayedFlights.reduce((s, f) => s + f.delayMinutes, 0) / delayedFlights.length)
    : 0;
  const totalPaxImpacted = filteredDisruptions.reduce((s, d) => s + (d.affectedPassengers || 0), 0);
  const approvedPlans = allRecoveryPlans.filter((p) => p.decisionStatus === 'Approved').length;
  const rejectedPlans = allRecoveryPlans.filter((p) => p.decisionStatus === 'Rejected').length;

  const chartData = airports.map((ap) => {
    const s = airportStatsMap[ap.id];
    const apFlights = filteredFlights.filter((f) => f.airportId === ap.id);
    const apDelays = apFlights.filter((f) => f.delayMinutes > 0);
    const apAvgDelay = apDelays.length
      ? Math.round(apDelays.reduce((acc, f) => acc + f.delayMinutes, 0) / apDelays.length)
      : 0;
    return {
      airport: ap.code,
      Disruptions: s?.activeDisruptions ?? 0,
      AvgDelayMins: apAvgDelay,
    };
  });

  const handleExportFlights = () => {
    downloadCsv(
      `aeronexus-flights-${selectedAirport}.csv`,
      ['FlightID', 'Airport', 'FlightNumber', 'Airline', 'Origin', 'Destination', 'STD', 'ETD', 'Status', 'Gate', 'DelayMinutes'],
      filteredFlights.map((f) => [
        f.id,
        f.airportId,
        f.flightNumber,
        f.airline,
        f.origin,
        f.destination,
        f.scheduledDeparture,
        f.estimatedDeparture,
        f.status,
        f.gate,
        f.delayMinutes,
      ])
    );
  };

  const handleExportAuditLogs = () => {
    downloadCsv(
      `aeronexus-audit-logs-${selectedAirport}.csv`,
      ['LogID', 'Airport', 'Actor', 'Action', 'Target', 'Decision', 'Timestamp'],
      auditLogs.map((a) => [a.id, a.airportId, a.actor, a.action, a.target, a.decision, a.timestamp])
    );
  };

  const handleExportRecovery = () => {
    downloadCsv(
      `aeronexus-recovery-history-${selectedAirport}.csv`,
      ['PlanID', 'Airport', 'FlightNumber', 'Priority', 'DecisionStatus', 'CreatedAt', 'ProblemSummary'],
      allRecoveryPlans.map((p) => [
        p.id,
        p.airportId,
        p.flightNumber,
        p.priorityLevel,
        p.decisionStatus,
        p.createdAt,
        p.problemSummary,
      ])
    );
  };

  return (
    <div className="space-y-6">
      <AirportSelector compact />

      {/* Export Controls & Key Metrics */}
      <div className="aero-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <FileBarChart2 className="w-5 h-5 text-cyan-400" />
            Analytics, Recovery History & System Audit Logs
          </h2>
          <p className="text-xs text-slate-400">
            Simulated operational statistics and verifiable human-in-the-loop audit history.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button onClick={handleExportFlights} className="aero-btn-secondary text-xs">
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            Export Flights CSV
          </button>
          <button onClick={handleExportRecovery} className="aero-btn-secondary text-xs">
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            Export Recovery CSV
          </button>
          <button onClick={handleExportAuditLogs} className="aero-btn-primary text-xs">
            <Download className="w-3.5 h-3.5" />
            Export Audit Logs CSV
          </button>
        </div>
      </div>

      {/* Analytics KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="aero-card p-4">
          <p className="text-xs text-slate-400">Daily Flights (Scope)</p>
          <p className="text-2xl font-bold font-mono text-white mt-1">{filteredFlights.length}</p>
        </div>
        <div className="aero-card p-4">
          <p className="text-xs text-slate-400">Average Delay Duration</p>
          <p className="text-2xl font-bold font-mono text-amber-300 mt-1">{avgDelay} mins</p>
        </div>
        <div className="aero-card p-4">
          <p className="text-xs text-slate-400">Passengers Impacted</p>
          <p className="text-2xl font-bold font-mono text-cyan-300 mt-1">{totalPaxImpacted}</p>
        </div>
        <div className="aero-card p-4">
          <p className="text-xs text-slate-400">Est. AI Plan Gen Time</p>
          <p className="text-2xl font-bold font-mono text-emerald-300 mt-1">~2.1s</p>
        </div>
        <div className="aero-card p-4">
          <p className="text-xs text-slate-400">Approved / Rejected AI Plans</p>
          <p className="text-2xl font-bold font-mono text-white mt-1">
            <span className="text-emerald-400">{approvedPlans}</span> /{' '}
            <span className="text-rose-400">{rejectedPlans}</span>
          </p>
        </div>
      </div>

      {/* Chart + AI History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="aero-card p-5">
          <h3 className="text-sm font-semibold text-white mb-1">Airport-Wise Disruption & Delay Profile</h3>
          <p className="text-xs text-slate-400 mb-4">Disruption counts vs average delay duration (minutes)</p>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="airport" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0a1628', borderColor: '#1e3a5f', borderRadius: 8, color: '#f8fafc' }}
                />
                <Bar dataKey="Disruptions" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                <Bar dataKey="AvgDelayMins" name="Avg Delay (m)" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="aero-card p-5 space-y-3">
          <h3 className="text-sm font-semibold text-white">AI Recommendation History</h3>
          <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
            {allRecoveryPlans.map((p) => (
              <div key={p.id} className="p-3 rounded-lg bg-[#060d1f] border border-slate-800 text-xs space-y-1">
                <div className="flex justify-between items-center">
                  <span className="font-mono font-bold text-cyan-300">
                    {p.id} · {p.flightNumber} ({p.airportId})
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                      p.decisionStatus === 'Approved'
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                        : p.decisionStatus === 'Rejected'
                        ? 'bg-rose-500/15 text-rose-300 border-rose-500/40'
                        : 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                    }`}
                  >
                    {p.decisionStatus}
                  </span>
                </div>
                <p className="text-slate-300">{p.problemSummary}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* System Activity Audit Log Table */}
      <div className="aero-card p-5 space-y-3">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <History className="w-4 h-4 text-cyan-400" />
          System Activity & Decision Audit Log
        </h3>
        <div className="overflow-x-auto rounded-lg border border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#060d1f] text-slate-400 uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="px-3.5 py-3">Log ID</th>
                <th className="px-3.5 py-3">Airport</th>
                <th className="px-3.5 py-3">Actor</th>
                <th className="px-3.5 py-3">Action</th>
                <th className="px-3.5 py-3">Target</th>
                <th className="px-3.5 py-3">Decision</th>
                <th className="px-3.5 py-3">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {auditLogs.map((log) => (
                <tr key={log.id} className="hover:bg-cyan-500/5">
                  <td className="px-3.5 py-3 font-mono text-cyan-300 whitespace-nowrap">{log.id}</td>
                  <td className="px-3.5 py-3 font-mono text-slate-300">{log.airportId}</td>
                  <td className="px-3.5 py-3 text-slate-200">{log.actor}</td>
                  <td className="px-3.5 py-3 text-slate-200">{log.action}</td>
                  <td className="px-3.5 py-3 font-mono text-slate-300">{log.target}</td>
                  <td className="px-3.5 py-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                        log.decision === 'Approved'
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                          : log.decision === 'Rejected'
                          ? 'bg-rose-500/15 text-rose-300 border-rose-500/40'
                          : 'bg-slate-800 text-slate-300 border-slate-700'
                      }`}
                    >
                      {log.decision}
                    </span>
                  </td>
                  <td className="px-3.5 py-3 font-mono text-slate-400 whitespace-nowrap">{log.timestamp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
