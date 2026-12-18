import React, { useState } from 'react';
import { Bell, MessageSquare, Send } from 'lucide-react';
import AirportSelector from '../components/AirportSelector';
import { useAeroNexus } from '../context/AeroNexusContext';

const CATEGORIES = [
  'All',
  'Flight Delay',
  'Cancellation Alert',
  'Rebooking Info',
  'Gate Change',
  'Recovery Status',
];

export default function NotificationsPage() {
  const { notifications } = useAeroNexus();
  const [category, setCategory] = useState('All');

  const visible =
    category === 'All' ? notifications : notifications.filter((n) => n.category === category);

  return (
    <div className="space-y-6">
      <AirportSelector compact />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Notifications Stream */}
        <div className="aero-card p-5 xl:col-span-2 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Bell className="w-5 h-5 text-cyan-400" />
                Operational & Passenger Notification Centre
              </h2>
              <p className="text-xs text-slate-400">
                Simulated dispatch logs for flight delays, cancellations, rebooking, gate changes, and recovery updates.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                  category === cat
                    ? 'bg-cyan-500 text-slate-950 border-cyan-400 font-semibold'
                    : 'bg-[#060d1f] text-slate-300 border-slate-800 hover:border-cyan-500/40'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {visible.map((n) => (
              <div key={n.id} className="p-4 rounded-xl bg-[#060d1f] border border-slate-800 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                      {n.category}
                    </span>
                    <span className="font-mono text-xs font-bold text-white">{n.flightNumber}</span>
                    <span className="text-[11px] text-slate-400">({n.airportId})</span>
                  </div>
                  <span className="text-[11px] text-slate-400 font-mono">{n.timestamp}</span>
                </div>
                <h4 className="text-sm font-semibold text-white">{n.title}</h4>
                <p className="text-xs text-slate-300 leading-relaxed">{n.message}</p>
                <div className="flex items-center justify-between pt-1 text-[11px] text-slate-400">
                  <span>Channel: {n.channel}</span>
                  <span className="text-amber-300 font-medium">{n.status}</span>
                </div>
              </div>
            ))}
            {visible.length === 0 && (
              <p className="text-sm text-slate-400 text-center py-8">No notifications in this category.</p>
            )}
          </div>
        </div>

        {/* Future WhatsApp Business Platform Card */}
        <div className="aero-card p-5 space-y-4 h-fit border-emerald-500/25">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">WhatsApp Business Platform</h3>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-300">
                Future Integration Blueprint
              </span>
            </div>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            Currently all notifications run in <strong>Simulated Mode</strong>. Production deployment supports the official{' '}
            <strong>Meta WhatsApp Business Cloud API</strong> using pre-approved utility templates for:
          </p>

          <ul className="text-xs text-slate-300 space-y-2 list-disc pl-4">
            <li>Instant gate change & boarding reminders</li>
            <li>Automated disruption delay alerts with rebooking links</li>
            <li>Baggage carousel & offload claim notifications</li>
            <li>QR digital boarding pass delivery</li>
          </ul>

          <div className="p-3 rounded-lg bg-[#060d1f] border border-slate-800 text-[11px] text-slate-400 space-y-1">
            <p className="font-mono text-cyan-300">POST /v20.0/&lt;PHONE_NUMBER_ID&gt;/messages</p>
            <p>Requires `WHATSAPP_ACCESS_TOKEN` &amp; `WHATSAPP_PHONE_ID` environment variables.</p>
          </div>

          <button
            disabled
            className="aero-btn-secondary w-full text-xs opacity-60 cursor-not-allowed"
            title="Configured for future production release"
          >
            <Send className="w-3.5 h-3.5" />
            WhatsApp Live Dispatch (Future Feature)
          </button>
        </div>
      </div>
    </div>
  );
}
