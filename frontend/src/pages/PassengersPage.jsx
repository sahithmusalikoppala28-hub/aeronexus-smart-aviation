import React, { useMemo, useState } from 'react';
import { Bell, QrCode, Search, ShieldAlert, Users } from 'lucide-react';
import AirportSelector from '../components/AirportSelector';
import QrCodeModal from '../components/QrCodeModal';
import { useAeroNexus } from '../context/AeroNexusContext';

export default function PassengersPage() {
  const { filteredPassengers, sendPassengerNotification } = useAeroNexus();
  const [search, setSearch] = useState('');
  const [onlyAffected, setOnlyAffected] = useState(false);
  const [qrPassenger, setQrPassenger] = useState(null);
  const [sentBanner, setSentBanner] = useState(null);

  const visiblePassengers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return filteredPassengers.filter((p) => {
      const matchesQuery =
        !q ||
        p.id.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.flightNumber.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      const matchesAffected = !onlyAffected || p.disruptionStatus !== 'On Time';
      return matchesQuery && matchesAffected;
    });
  }, [filteredPassengers, search, onlyAffected]);

  const handleNotify = (p) => {
    sendPassengerNotification(p);
    setSentBanner(`Simulated rebooking & disruption notification queued for ${p.name} (${p.flightNumber}).`);
  };

  return (
    <div className="space-y-6">
      <AirportSelector compact />

      <div className="aero-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-cyan-400" />
              Passenger Management & Rebooking Support
            </h2>
            <p className="text-xs text-slate-400">
              Synthetic demo passenger manifest only — no real personal data is stored or displayed.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-xs text-slate-200 bg-[#060d1f] px-3 py-2 rounded-lg border border-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={onlyAffected}
              onChange={(e) => setOnlyAffected(e.target.checked)}
              className="rounded border-slate-600 bg-slate-900 text-cyan-500"
            />
            <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
            Show Affected Passengers Only
          </label>
        </div>

        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search passenger ID, synthetic name, flight #, or category..."
            className="aero-input w-full pl-9"
          />
        </div>

        {sentBanner && (
          <div className="text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 rounded-lg px-3 py-2 flex items-center justify-between">
            <span>{sentBanner}</span>
            <button onClick={() => setSentBanner(null)} className="font-semibold hover:text-white">
              Dismiss
            </button>
          </div>
        )}

        <div className="overflow-x-auto rounded-lg border border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#060d1f] text-slate-400 uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="px-3.5 py-3">Passenger ID</th>
                <th className="px-3.5 py-3">Name (Synthetic)</th>
                <th className="px-3.5 py-3">Flight / Seat</th>
                <th className="px-3.5 py-3">Booking</th>
                <th className="px-3.5 py-3">Connecting Flight</th>
                <th className="px-3.5 py-3">Category</th>
                <th className="px-3.5 py-3">Disruption Status</th>
                <th className="px-3.5 py-3">Recommended Alternative</th>
                <th className="px-3.5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {visiblePassengers.map((p) => (
                <tr key={p.id} className="hover:bg-cyan-500/5">
                  <td className="px-3.5 py-3 font-mono text-cyan-300 whitespace-nowrap">{p.id}</td>
                  <td className="px-3.5 py-3 font-medium text-white whitespace-nowrap">{p.name}</td>
                  <td className="px-3.5 py-3 font-mono text-slate-200 whitespace-nowrap">
                    {p.flightNumber} · {p.seat}
                  </td>
                  <td className="px-3.5 py-3 text-slate-300 whitespace-nowrap">{p.bookingStatus}</td>
                  <td className="px-3.5 py-3 text-slate-300 whitespace-nowrap">{p.connectingFlight}</td>
                  <td className="px-3.5 py-3 whitespace-nowrap">
                    <span className="px-2 py-0.5 rounded bg-slate-800 text-cyan-200 border border-slate-700">
                      {p.category}
                    </span>
                  </td>
                  <td className="px-3.5 py-3 whitespace-nowrap">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                        p.disruptionStatus === 'On Time'
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                          : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                      }`}
                    >
                      {p.disruptionStatus}
                    </span>
                  </td>
                  <td className="px-3.5 py-3 text-emerald-300">{p.recommendedFlight}</td>
                  <td className="px-3.5 py-3 text-right whitespace-nowrap space-x-1.5">
                    <button
                      onClick={() => handleNotify(p)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-800 hover:bg-cyan-500/20 text-cyan-300 border border-slate-700"
                    >
                      <Bell className="w-3 h-3" />
                      Notify
                    </button>
                    <button
                      onClick={() => setQrPassenger(p)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-800 hover:bg-emerald-500/20 text-emerald-300 border border-slate-700"
                    >
                      <QrCode className="w-3 h-3" />
                      QR Pass
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <QrCodeModal passenger={qrPassenger} onClose={() => setQrPassenger(null)} />
    </div>
  );
}
