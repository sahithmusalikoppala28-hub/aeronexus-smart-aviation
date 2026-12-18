import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Bell,
  Bot,
  Briefcase,
  ClipboardCheck,
  Database,
  DoorOpen,
  FileBarChart2,
  LayoutDashboard,
  Menu,
  Plane,
  Radar,
  ShieldAlert,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useAeroNexus } from '../context/AeroNexusContext';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Operations Dashboard', icon: LayoutDashboard },
  { id: 'flights', label: 'Flight Management', icon: Plane },
  { id: 'disruptions', label: 'Disruption Monitor', icon: ShieldAlert },
  { id: 'agents', label: 'Six AI Agents', icon: Bot },
  { id: 'recovery', label: 'AI Recovery Plans', icon: ClipboardCheck },
  { id: 'passengers', label: 'Passenger Care', icon: Users },
  { id: 'gates', label: 'Gate Allocation', icon: DoorOpen },
  { id: 'baggage', label: 'Baggage Tracking', icon: Briefcase },
  { id: 'crew', label: 'Crew & FDTL Rules', icon: UserCheck },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'reports', label: 'Reports & Audit Logs', icon: FileBarChart2 },
];

export default function Layout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const {
    activePage,
    setActivePage,
    selectedAirport,
    setSelectedAirport,
    airports,
    backendConnected,
    aiEngineMode,
    notifications,
    disruptions,
    apiNotice,
    setApiNotice,
  } = useAeroNexus();

  const currentAirportLabel =
    selectedAirport === 'ALL'
      ? 'All Airports (VTZ · BOM · HYD)'
      : airports.find((a) => a.id === selectedAirport)?.name || selectedAirport;

  const navContent = (
    <div className="flex flex-col h-full">
      {/* Brand */}
      <div className="p-5 border-b border-cyan-500/15">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/25">
            <Radar className="w-6 h-6 text-slate-950" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white leading-none">AeroNexus</h1>
            <p className="text-[11px] text-cyan-300/90 mt-1 leading-tight">
              Intelligent Airport Ops
            </p>
          </div>
        </div>
        <p className="mt-3 text-[11px] text-slate-400 leading-relaxed">
          Intelligent Airport Operations. Smarter Disruption Recovery.
        </p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activePage === item.id || (activePage === 'flight-details' && item.id === 'flights');
          const badgeCount =
            item.id === 'disruptions'
              ? disruptions.filter((d) => d.status === 'Pending Review').length
              : item.id === 'notifications'
              ? notifications.length
              : null;
          return (
            <button
              key={item.id}
              onClick={() => {
                setActivePage(item.id);
                setMobileOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                active
                  ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 shadow-sm'
                  : 'text-slate-300 hover:bg-slate-800/70 hover:text-white border border-transparent'
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-cyan-400' : 'text-slate-400'}`} />
                <span className="truncate">{item.label}</span>
              </span>
              {badgeCount > 0 && (
                <span className="ml-2 px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  {badgeCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Data Transparency Footer */}
      <div className="p-4 border-t border-cyan-500/15 bg-[#060d1f]/60 space-y-2">
        <div className="flex items-center gap-2 text-xs">
          <span
            className={`w-2 h-2 rounded-full ${
              backendConnected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
            }`}
          />
          <span className="font-medium text-slate-200">
            {backendConnected ? 'Flask Backend Connected' : 'Standalone Simulated Mode'}
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
          <Database className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
          <span className="truncate" title={aiEngineMode}>
            {aiEngineMode}
          </span>
        </div>
        <div className="text-[10px] text-amber-300/90 bg-amber-500/10 border border-amber-500/25 rounded-md px-2 py-1">
          SIMULATED TELEMETRY · Demo Ops Only
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#060d1f] text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-[#0a1628] border-r border-cyan-500/15 sticky top-0 h-screen">
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/70" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-72 max-w-[85vw] bg-[#0a1628] border-r border-cyan-500/20 h-full z-10">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white bg-slate-800/80"
              aria-label="Close navigation"
            >
              <X className="w-4 h-4" />
            </button>
            {navContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Control Bar */}
        <header className="sticky top-0 z-30 bg-[#060d1f]/90 backdrop-blur-md border-b border-cyan-500/15 px-4 lg:px-6 py-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => setMobileOpen(true)}
                className="lg:hidden p-2 rounded-lg bg-[#0a1628] border border-slate-700 text-slate-200"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span className="text-sm font-semibold text-white truncate">
                    {currentAirportLabel}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 hidden sm:block">
                  Decision-Support Mode · AI recommendations require human operator approval
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 flex-wrap">
              {/* Quick Airport Filter */}
              <select
                value={selectedAirport}
                onChange={(e) => setSelectedAirport(e.target.value)}
                aria-label="Select Airport"
                className="aero-input py-1.5 text-xs font-medium"
              >
                <option value="ALL">All Airports (VTZ, BOM, HYD)</option>
                {airports.map((ap) => (
                  <option key={ap.id} value={ap.id}>
                    {ap.code} – {ap.shortName}
                  </option>
                ))}
              </select>

              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                <AlertTriangle className="w-3 h-3" />
                Simulated Data Active
              </span>

              <button
                onClick={() => setActivePage('notifications')}
                className="relative p-2 rounded-lg bg-[#0a1628] border border-slate-700/80 hover:border-cyan-400/50 text-slate-200"
                title="Notifications"
              >
                <Bell className="w-4 h-4" />
                {notifications.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-cyan-500 text-slate-950 text-[10px] font-bold flex items-center justify-center">
                    {notifications.length}
                  </span>
                )}
              </button>
            </div>
          </div>

          {apiNotice && (
            <div className="mt-2 flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200">
              <span>{apiNotice}</span>
              <button onClick={() => setApiNotice(null)} className="text-amber-300 hover:text-white font-semibold">
                Dismiss
              </button>
            </div>
          )}
        </header>

        <main className="flex-1 p-4 lg:p-6 max-w-[1600px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
