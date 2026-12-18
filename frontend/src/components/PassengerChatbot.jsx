import React, { useState } from 'react';
import { Bot, MessageCircle, Send, Sparkles, X } from 'lucide-react';
import { useAeroNexus } from '../context/AeroNexusContext';
import { aeroApi } from '../services/api';

const QUICK_PROMPTS = [
  'What is the status of AI 452?',
  'Which gate is 6E 418 departing from?',
  'My flight is delayed — what about my connecting flight?',
  'How do I track or collect delayed baggage?',
  'What support is available at VTZ, BOM, and HYD?',
];

export default function PassengerChatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const { flights, gates, baggage, passengers, airports, backendConnected, selectedAirport } = useAeroNexus();

  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Hello! I am the AeroNexus Passenger Assistant. Ask me any doubt about flight delays, gates, rebooking, connecting flights, baggage tracking, QR check-in, or airport facilities across Vizag (VTZ), Mumbai (BOM), and Hyderabad (HYD). (Simulated Demo Assistant)',
    },
  ]);

  const answerLocally = (query) => {
    const q = query.toLowerCase();

    // Check if user mentioned a specific flight number
    const matchedFlight = flights.find((f) => q.includes(f.flightNumber.toLowerCase()) || q.includes(f.flightNumber.replace(' ', '').toLowerCase()));
    if (matchedFlight) {
      const gateObj = gates.find((g) => g.airportId === matchedFlight.airportId && g.gateNumber === matchedFlight.gate);
      const flightBags = baggage.filter((b) => b.flightNumber === matchedFlight.flightNumber);
      return (
        `Flight ${matchedFlight.flightNumber} (${matchedFlight.airline}) from ${matchedFlight.origin} to ${matchedFlight.destination} is currently "${matchedFlight.status}". ` +
        `Scheduled departure: ${matchedFlight.scheduledDeparture}, Estimated: ${matchedFlight.estimatedDeparture}, Gate: ${matchedFlight.gate} (${matchedFlight.terminal}).` +
        (matchedFlight.delayMinutes > 0 ? ` Current delay: +${matchedFlight.delayMinutes} minutes.` : '') +
        (gateObj?.conflictAlert ? ` Gate advisory: ${gateObj.conflictAlert}.` : '') +
        (flightBags.length ? ` Baggage notice: ${flightBags[0].status} (${flightBags[0].affectedReason}).` : '')
      );
    }

    // Check if user mentioned a passenger ID
    const matchedPax = passengers.find((p) => q.includes(p.id.toLowerCase()));
    if (matchedPax) {
      return `Passenger ${matchedPax.name} (${matchedPax.id}) on ${matchedPax.flightNumber} (Seat ${matchedPax.seat}) has status "${matchedPax.disruptionStatus}". Recommended option: ${matchedPax.recommendedFlight}.`;
    }

    if (q.includes('bag') || q.includes('luggage')) {
      const affected = baggage.filter((b) => b.affectedReason !== 'None').slice(0, 3);
      return (
        `For delayed, cancelled, or diverted flights, our Baggage Management team flags transfer bags for priority tail-to-tail handling or offloading at the Baggage Claim Assistance Desk. ` +
        `Currently tracked priority baggage events: ${affected.map((b) => `${b.id} (${b.flightNumber}: ${b.status})`).join('; ')}.`
      );
    }

    if (q.includes('connect') || q.includes('rebook') || q.includes('cancel') || q.includes('missed')) {
      return (
        `If your inbound flight is delayed or cancelled and threatens an onward connection, AeroNexus automatically flags your PNR for priority re-protection on the next available departure, fast-track transfer escort, and complimentary meal/lounge vouchers where delays exceed 2 hours. You can also generate a Demo QR Check-In Pass from the Passenger Care tab.`
      );
    }

    if (q.includes('gate') || q.includes('terminal')) {
      return (
        `Gate assignments update dynamically to avoid turnaround conflicts. Across ${selectedAirport === 'ALL' ? 'VTZ, BOM, and HYD' : selectedAirport}, ` +
        `there are currently ${gates.filter((g) => g.status === 'Available').length} open standby gates available for reassignment. Ask with your flight number (e.g., "gate for AI 452") for exact gate details.`
      );
    }

    if (q.includes('vizag') || q.includes('vtz') || q.includes('mumbai') || q.includes('bom') || q.includes('hyderabad') || q.includes('hyd')) {
      return airports
        .map((a) => `${a.code} (${a.shortName}): ${a.operationalStatus} · ${a.weather} · Terminals: ${a.terminals.join(', ')}`)
        .join(' | ');
    }

    if (q.includes('qr') || q.includes('check-in') || q.includes('checkin')) {
      return `To view your digital boarding/check-in QR pass, open the Passenger Care page and click "QR Pass" next to any passenger record. Note: AeroNexus generates synthetic demo QR links for operational testing.`;
    }

    return (
      `I can help clear doubts about flight delays, gate changes, rebooking, baggage transfers, QR check-in, and airport status for VTZ (Vizag), BOM (Mumbai), and HYD (Hyderabad). ` +
      `Try asking with a specific flight number like "6E 418", "AI 452", "AI 864", or "AI 542".`
    );
  };

  const handleSend = async (promptText) => {
    const text = (promptText ?? input).trim();
    if (!text || loading) return;

    setMessages((prev) => [...prev, { role: 'user', text }]);
    if (!promptText) setInput('');
    setLoading(true);

    let reply = null;
    if (backendConnected) {
      try {
        const res = await aeroApi.sendPassengerChat({ message: text, airportId: selectedAirport });
        if (res?.reply) reply = res.reply;
      } catch {
        // Fallback to local assistant
      }
    }

    if (!reply) {
      await new Promise((r) => setTimeout(r, 250));
      reply = answerLocally(text);
    }

    setMessages((prev) => [...prev, { role: 'assistant', text: reply }]);
    setLoading(false);
  };

  return (
    <>
      {/* Floating Launcher */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-3 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-xs shadow-xl shadow-cyan-500/30 transition-all"
        aria-label="Open Passenger Help Chatbot"
      >
        <MessageCircle className="w-4 h-4" />
        <span>Passenger Help Bot</span>
      </button>

      {/* Chat Drawer */}
      {open && (
        <div className="fixed bottom-20 right-5 z-50 w-[360px] max-w-[calc(100vw-2rem)] h-[500px] max-h-[75vh] aero-card border-cyan-400/40 flex flex-col overflow-hidden shadow-2xl">
          <div className="px-4 py-3 bg-[#0f203c] border-b border-cyan-500/20 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center">
                <Bot className="w-4 h-4 text-cyan-300" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-white flex items-center gap-1">
                  Passenger Support AI <Sparkles className="w-3 h-3 text-cyan-300" />
                </h3>
                <p className="text-[10px] text-slate-400">Clears doubts on flights, gates, bags & rebooking</p>
              </div>
            </div>
            <button onClick={() => setOpen(false)} className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-3 bg-[#060d1f]/80">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] rounded-xl px-3 py-2 text-xs leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-cyan-500 text-slate-950 font-medium'
                      : 'bg-[#0a1628] border border-slate-700/80 text-slate-200'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="text-[11px] text-cyan-300 animate-pulse">Checking airport ops & manifests...</div>
            )}
          </div>

          {/* Quick Doubt Prompts */}
          <div className="px-3 py-2 border-t border-slate-800 bg-[#0a1628] flex gap-1.5 overflow-x-auto">
            {QUICK_PROMPTS.map((qp) => (
              <button
                key={qp}
                onClick={() => handleSend(qp)}
                className="shrink-0 text-[10px] px-2 py-1 rounded-full bg-slate-800 hover:bg-cyan-500/20 text-cyan-200 border border-slate-700"
              >
                {qp}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-2.5 border-t border-slate-800 bg-[#0a1628] flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about flight, gate, baggage, or rebooking..."
              className="aero-input flex-1 text-xs py-1.5"
            />
            <button type="submit" disabled={loading || !input.trim()} className="aero-btn-primary p-2">
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
