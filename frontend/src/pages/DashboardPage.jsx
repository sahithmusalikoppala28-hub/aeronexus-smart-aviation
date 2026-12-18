import React from 'react';
import {
  Activity,
  AlertTriangle,
  Bot,
  CheckCircle2,
  Clock,
  DoorOpen,
  GitBranch,
  Plane,
  ShieldAlert,
  Users,
  XCircle,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import AirportSelector from '../components/AirportSelector';
import { SeverityBadge } from '../components/StatusBadge';
import { useAeroNexus } from '../context/AeroNexusContext';
import { HOURLY_ACTIVITY_TEMPLATE } from '../data/mockData';

const STATUS_COLORS = ['#10b981', '#f59e0b', '#f43f5e', '#a855f7'];

export default function DashboardPage() {
  const {
    overviewStats,
    airportStatsMap,
    airports,
    disruptions,
    allRecoveryPlans,
    selectedAirport,
    setActivePage,
    analyseDisruptionWithAI,
    backendConnected,
  } = useAeroNexus();

  const kpis = [
    { label: 'Total Flights', value: overviewStats.totalFlights, icon: Plane, tone: 'text-cyan-400', bg: 'bg-cyan-500/10 border-cyan-500/20' },
    { label: 'On-Time Flights', value: overviewStats.onTimeFlights, icon: CheckCircle2, tone: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },
    { label: 'Delayed Flights', value: overviewStats.delayedFlights, icon: Clock, tone: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20' },
    { label: 'Cancelled Flights', value: overviewStats.cancelledFlights, icon: XCircle, tone: 'text-rose-400', bg: 'bg-rose-500/10 border-rose-500/20' },
    { label: 'Diverted Flights', value: overviewStats.divertedFlights, icon: GitBranch, tone: 'text-purple-400', bg: 'bg-purple-500/10 border-purple-500/20' },
    { label: 'Active Disruptions', value: overviewStats.activeDisruptions, icon: ShieldAlert, tone: 'text-rose-300', bg: 'bg-rose-500/10 border-rose-500/20' },
    { label: 'Available Gates', value: overviewStats.availableGates, icon: DoorOpen, tone: 'text-emerald-300', bg: 'bg-emerald-500/10 border-emerald-500/20' },
    { label: 'Affected Passengers', value: overviewStats.affectedPassengers, icon: Users, tone: 'text-cyan-300', bg: 'bg-cyan-500/10 border-cyan-500/20' },
  ];

  const pieData = [
    { name: 'On Time', value: overviewStats.onTimeFlights },
    { name: 'Delayed', value: overviewStats.delayedFlights },
    { name: 'Cancelled', value: overviewStats.cancelledFlights },
    { name: 'Diverted', value: overviewStats.divertedFlights },
  ];

  const airportComparisonData = airports.map((ap) => {
    const s = airportStatsMap[ap.id];
    return {
      airport: ap.code,
      Delays: s?.delayedFlights ?? 0,
      Cancelled: s?.cancelledFlights ?? 0,
      Diverted: s?.divertedFlights ?? 0,
      Disruptions: s?.activeDisruptions ?? 0,
    };
  });

  const scaleFactor = selectedAirport === 'ALL' ? 1 : 0.4;
  const hourlyData = HOURLY_ACTIVITY_TEMPLATE.map((row) => ({
    hour: row.hour,
    onTime: Math.max(1, Math.round(row.onTime * scaleFactor)),
    delayed: Math.max(0, Math.round(row.delayed * scaleFactor)),
    disrupted: Math.max(0, Math.round(row.disrupted * scaleFactor)),
  }));

  const onTimeRate =
    overviewStats.totalFlights > 0
      ? Math.round((overviewStats.onTimeFlights / overviewStats.totalFlights) * 100)
      : 100;
  const healthLabel =
    onTimeRate >= 70 ? 'Healthy Operations' : onTimeRate >= 45 ? 'Elevated Disruption Watch' : 'High Strain – Recovery Active';
  const healthTone =
    onTimeRate >= 70 ? 'text-emerald-400' : onTimeRate >= 45 ? 'text-amber-400' : 'text-rose-400';

  const visibleDisruptions =
    selectedAirport === 'ALL' ? disruptions : disruptions.filter((d) => d.airportId === selectedAirport);

  return (
    <div className="space-y-6">
      {/* Data Source Notice */}
      <div className="aero-card px-4 py-3 flex flex-wrap items-center justify-between gap-3 border-cyan-500/25">
        <div className="flex items-center gap-2.5 text-xs text-slate-300">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
          <span>
            <strong>Data Transparency:</strong>{' '}
            {backendConnected
              ? 'Connected to Flask API with SQLAlchemy database. Flight telemetry, passenger manifests, and schedules are simulated demo data (external ADS-B/OpenSky feeds not active).'
              : 'Running with local simulated operational demo data for VTZ, BOM, and HYD. Not live ATC/flight feeds.'}
          </span>
        </div>
        <button onClick={() => setActivePage('disruptions')} className="aero-btn-primary text-xs py-1.5 px-3">
          Simulate Disruption
        </button>
      </div>

      {/* Airport Selection Section */}
      <AirportSelector />

      {/* 8 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-3">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="aero-card-hover p-3.5">
              <div className="flex items-center justify-between">
                <span className={`p-1.5 rounded-lg border ${kpi.bg}`}>
                  <Icon className={`w-4 h-4 ${kpi.tone}`} />
                </span>
              </div>
              <p className="mt-3 text-2xl font-bold text-white font-mono">{kpi.value}</p>
              <p className="text-xs text-slate-400 mt-0.5">{kpi.label}</p>
            </div>
          );
        })}
      </div>

      {/* Operational Health + Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Flight Status Pie Chart */}
        <div className="aero-card p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-semibold text-white">Flight Status Breakdown</h3>
              <p className="text-xs text-slate-400">Green: On Time · Yellow: Delayed · Red: Cancelled · Purple: Diverted</p>
            </div>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={78}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={entry.name} fill={STATUS_COLORS[index % STATUS_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#0a1628', borderColor: '#1e3a5f', borderRadius: 8, color: '#f8fafc' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs mt-2">
            {pieData.map((item, idx) => (
              <div key={item.name} className="flex items-center justify-between bg-[#060d1f] px-2.5 py-1.5 rounded-lg">
                <span className="flex items-center gap-1.5 text-slate-300">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: STATUS_COLORS[idx] }} />
                  {item.name}
                </span>
                <span className="font-mono font-semibold text-white">{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Hourly Flight Activity Graph */}
        <div className="aero-card p-5 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <h3 className="text-sm font-semibold text-white">Hourly Flight Activity (Simulated Schedule Wave)</h3>
              <p className="text-xs text-slate-400">On-time departures vs delayed and disrupted movements</p>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#060d1f] border border-slate-800">
              <Activity className={`w-4 h-4 ${healthTone}`} />
              <div className="text-right">
                <p className={`text-xs font-semibold ${healthTone}`}>{healthLabel}</p>
                <p className="text-[11px] text-slate-400">OTP Index: {onTimeRate}%</p>
              </div>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={hourlyData}>
                <defs>
                  <linearGradient id="onTimeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="hour" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0a1628', borderColor: '#1e3a5f', borderRadius: 8, color: '#f8fafc' }}
                />
                <Area type="monotone" dataKey="onTime" name="On Time" stroke="#06b6d4" fillOpacity={1} fill="url(#onTimeGrad)" />
                <Area type="monotone" dataKey="delayed" name="Delayed" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.15} />
                <Area type="monotone" dataKey="disrupted" name="Disrupted" stroke="#f43f5e" fill="#f43f5e" fillOpacity={0.2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Airport Comparison + Recent Disruption Alerts + AI Recovery Activity */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {/* Airport-wise disruption comparison */}
        <div className="aero-card p-5">
          <h3 className="text-sm font-semibold text-white">Airport-Wise Disruption Comparison</h3>
          <p className="text-xs text-slate-400 mb-4">Live simulated count across VTZ, BOM, and HYD</p>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={airportComparisonData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="airport" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0a1628', borderColor: '#1e3a5f', borderRadius: 8, color: '#f8fafc' }}
                />
                <Bar dataKey="Delays" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Cancelled" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Diverted" fill="#a855f7" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Disruptions" fill="#06b6d4" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Disruption Alerts */}
        <div className="aero-card p-5 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-semibold text-white">Recent Disruption Alerts</h3>
              <p className="text-xs text-slate-400">Trigger 6-agent AI recovery analysis</p>
            </div>
            <button onClick={() => setActivePage('disruptions')} className="text-xs text-cyan-400 hover:text-cyan-300 font-medium">
              View All
            </button>
          </div>
          <div className="space-y-2.5 flex-1 overflow-y-auto max-h-64 pr-1">
            {visibleDisruptions.map((d) => (
              <div key={d.id} className="p-3 rounded-lg bg-[#060d1f] border border-slate-800 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-cyan-300">{d.flightNumber}</span>
                    <span className="text-[11px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">{d.airportId}</span>
                  </div>
                  <SeverityBadge severity={d.severity} />
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{d.impact}</p>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] text-slate-400">
                    {d.type} · {d.affectedPassengers} pax
                  </span>
                  <button
                    onClick={() => analyseDisruptionWithAI(d)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-300 hover:text-cyan-200"
                  >
                    <Bot className="w-3.5 h-3.5" />
                    Analyse with AI
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* AI Recovery Activity */}
        <div className="aero-card p-5 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-semibold text-white">AI Recovery Activity</h3>
              <p className="text-xs text-slate-400">Decision-support plans generated by LangGraph</p>
            </div>
            <button onClick={() => setActivePage('recovery')} className="text-xs text-cyan-400 hover:text-cyan-300 font-medium">
              Open Planner
            </button>
          </div>
          <div className="space-y-2.5 flex-1 overflow-y-auto max-h-64 pr-1">
            {allRecoveryPlans.map((plan) => (
              <div key={plan.id} className="p-3 rounded-lg bg-[#060d1f] border border-slate-800 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-cyan-300">
                    {plan.id} · {plan.flightNumber}
                  </span>
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${
                      plan.decisionStatus === 'Approved'
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                        : plan.decisionStatus === 'Rejected'
                        ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                        : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                    }`}
                  >
                    {plan.decisionStatus}
                  </span>
                </div>
                <p className="text-xs text-slate-300 line-clamp-2">{plan.problemSummary}</p>
                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                  <span>{plan.priorityLevel}</span>
                  <span>{plan.createdAt}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
