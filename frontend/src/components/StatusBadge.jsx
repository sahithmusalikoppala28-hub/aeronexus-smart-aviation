import React from 'react';

export function FlightStatusBadge({ status }) {
  const styles = {
    'On Time': 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
    Delayed: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
    Cancelled: 'bg-rose-500/15 text-rose-300 border-rose-500/40',
    Diverted: 'bg-purple-500/15 text-purple-300 border-purple-500/40',
  };
  const dot = {
    'On Time': 'bg-emerald-400',
    Delayed: 'bg-amber-400',
    Cancelled: 'bg-rose-400',
    Diverted: 'bg-purple-400',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${
        styles[status] || 'bg-slate-700/40 text-slate-200 border-slate-600'
      }`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dot[status] || 'bg-slate-400'}`} />
      {status}
    </span>
  );
}

export function SeverityBadge({ severity }) {
  const styles = {
    Critical: 'bg-rose-500/15 text-rose-300 border-rose-500/40',
    High: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
    Moderate: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40',
    Low: 'bg-slate-600/20 text-slate-300 border-slate-500/40',
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
        styles[severity] || styles.Moderate
      }`}
    >
      {severity}
    </span>
  );
}

export function AirportOpBadge({ status }) {
  const styles = {
    Normal: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
    Advisory: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
    Congested: 'bg-rose-500/15 text-rose-300 border-rose-500/40',
  };
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
        styles[status] || styles.Normal
      }`}
    >
      {status}
    </span>
  );
}
