import React from 'react';
import { ArrowLeft, Bot, Briefcase, Clock, DoorOpen, Plane, UserCheck, Users } from 'lucide-react';
import { FlightStatusBadge, SeverityBadge } from '../components/StatusBadge';
import { useAeroNexus } from '../context/AeroNexusContext';

export default function FlightDetailsPage() {
  const {
    flights,
    selectedFlightId,
    setActivePage,
    passengers,
    baggage,
    crew,
    gates,
    disruptions,
    simulateDisruption,
    analyseDisruptionWithAI,
  } = useAeroNexus();

  const flight = flights.find((f) => f.id === selectedFlightId) || flights[0];
  if (!flight) {
    return (
      <div className="aero-card p-6 text-center">
        <p className="text-slate-300">No flight selected.</p>
        <button onClick={() => setActivePage('flights')} className="aero-btn-primary mt-4">
          Back to Flights
        </button>
      </div>
    );
  }

  const flightPax = passengers.filter((p) => p.flightNumber === flight.flightNumber);
  const flightBags = baggage.filter((b) => b.flightNumber === flight.flightNumber);
  const flightCrew = crew.filter((c) => c.assignedFlight === flight.flightNumber || c.id === flight.crewId);
  const flightGate = gates.find((g) => g.airportId === flight.airportId && g.gateNumber === flight.gate);
  const flightDisruptions = disruptions.filter((d) => d.flightNumber === flight.flightNumber);

  const handleQuickSimulate = async () => {
    const created = await simulateDisruption({
      flightId: flight.id,
      type: 'Flight delays',
      delayMinutes: 65,
      severity: 'High',
      impact: `Simulated operational hold on ${flight.flightNumber} triggered from Flight Details console.`,
    });
    if (created) {
      await analyseDisruptionWithAI(created);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button onClick={() => setActivePage('flights')} className="aero-btn-secondary text-xs">
          <ArrowLeft className="w-4 h-4" />
          Back to Flight Schedule
        </button>
        <div className="flex items-center gap-2">
          {flightDisruptions[0] ? (
            <button onClick={() => analyseDisruptionWithAI(flightDisruptions[0])} className="aero-btn-primary text-xs">
              <Bot className="w-4 h-4" />
              Analyse Active Disruption with AI
            </button>
          ) : (
            <button onClick={handleQuickSimulate} className="aero-btn-primary text-xs">
              <Bot className="w-4 h-4" />
              Simulate Delay & Analyse with AI
            </button>
          )}
        </div>
      </div>

      {/* Header Summary Card */}
      <div className="aero-card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <span className="font-mono text-2xl font-bold text-cyan-300">{flight.flightNumber}</span>
              <FlightStatusBadge status={flight.status} />
              <span className="px-2.5 py-0.5 rounded bg-slate-800 text-xs font-mono text-slate-300">
                Airport Hub: {flight.airportId}
              </span>
            </div>
            <p className="text-sm text-slate-300 mt-1">
              {flight.airline} · {flight.aircraft}
            </p>
          </div>
          <div className="text-right font-mono">
            <div className="text-xl font-bold text-white">
              {flight.origin} <span className="text-cyan-400">→</span> {flight.destination}
            </div>
            <p className="text-xs text-slate-400">
              Gate {flight.gate} · Terminal {flight.terminal}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-5 border-t border-slate-800">
          <div>
            <p className="text-xs text-slate-400 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-cyan-400" /> Scheduled Departure
            </p>
            <p className="text-lg font-mono font-semibold text-white mt-1">{flight.scheduledDeparture}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400 flex items-center gap-1.5">
              <Plane className="w-3.5 h-3.5 text-amber-400" /> Estimated Departure
            </p>
            <p className="text-lg font-mono font-semibold text-amber-300 mt-1">{flight.estimatedDeparture}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-emerald-400" /> Scheduled Arrival
            </p>
            <p className="text-lg font-mono font-semibold text-white mt-1">{flight.scheduledArrival}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Delay Duration</p>
            <p className="text-lg font-mono font-semibold text-white mt-1">
              {flight.delayMinutes > 0 ? `+${flight.delayMinutes} mins` : '0 mins'}
            </p>
          </div>
        </div>
      </div>

      {/* Linked Resources */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Gate & Crew */}
        <div className="aero-card p-5 space-y-4">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <DoorOpen className="w-4 h-4 text-cyan-400" />
            Gate & Stand Status
          </h3>
          {flightGate ? (
            <div className="p-3 rounded-lg bg-[#060d1f] border border-slate-800 text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-400">Gate</span>
                <span className="font-mono font-semibold text-white">
                  {flightGate.gateNumber} ({flightGate.terminal})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Status</span>
                <span className="text-cyan-300 font-semibold">{flightGate.status}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Next Scheduled</span>
                <span className="text-slate-200">{flightGate.nextFlight}</span>
              </div>
              {flightGate.conflictAlert && (
                <p className="text-amber-300 pt-1 border-t border-slate-800">{flightGate.conflictAlert}</p>
              )}
            </div>
          ) : (
            <p className="text-xs text-slate-400">Gate {flight.gate} telemetry nominal.</p>
          )}

          <h3 className="text-sm font-semibold text-white flex items-center gap-2 pt-2">
            <UserCheck className="w-4 h-4 text-cyan-400" />
            Assigned Crew
          </h3>
          {flightCrew.length > 0 ? (
            flightCrew.map((c) => (
              <div key={c.id} className="p-3 rounded-lg bg-[#060d1f] border border-slate-800 text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="font-semibold text-white">{c.name}</span>
                  <span className="text-cyan-300">{c.role}</span>
                </div>
                <p className="text-slate-400">
                  Duty: {c.dutyHoursUsed}h / {c.maxDutyHours}h · Rest: {c.restHoursCompleted}h
                </p>
                {c.conflict !== 'None' && <p className="text-rose-300">{c.conflict}</p>}
              </div>
            ))
          ) : (
            <p className="text-xs text-slate-400">Crew roster nominal ({flight.crewId}).</p>
          )}
        </div>

        {/* Manifest & Baggage */}
        <div className="aero-card p-5 space-y-4">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <Users className="w-4 h-4 text-cyan-400" />
            Passengers ({flight.passengerCount} booked · {flightPax.length} highlighted)
          </h3>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {flightPax.length > 0 ? (
              flightPax.map((p) => (
                <div key={p.id} className="p-2.5 rounded-lg bg-[#060d1f] border border-slate-800 text-xs">
                  <div className="flex justify-between font-medium text-white">
                    <span>{p.name}</span>
                    <span className="font-mono text-cyan-300">Seat {p.seat}</span>
                  </div>
                  <p className="text-slate-400 mt-0.5">
                    {p.category} · {p.disruptionStatus}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400">No priority disruption profiles flagged on this flight.</p>
            )}
          </div>

          <h3 className="text-sm font-semibold text-white flex items-center gap-2 pt-2">
            <Briefcase className="w-4 h-4 text-cyan-400" />
            Baggage ({flight.baggageCount} total)
          </h3>
          <div className="space-y-2">
            {flightBags.length > 0 ? (
              flightBags.map((b) => (
                <div key={b.id} className="p-2.5 rounded-lg bg-[#060d1f] border border-slate-800 text-xs flex justify-between">
                  <div>
                    <span className="font-mono text-cyan-300">{b.id}</span>
                    <p className="text-slate-400">{b.transferRequired}</p>
                  </div>
                  <span className="text-amber-300 font-semibold">{b.status}</span>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400">Standard baggage loading profile.</p>
            )}
          </div>
        </div>

        {/* Disruption History */}
        <div className="aero-card p-5 space-y-3">
          <h3 className="text-sm font-semibold text-white">Associated Disruptions</h3>
          {flightDisruptions.length > 0 ? (
            flightDisruptions.map((d) => (
              <div key={d.id} className="p-3 rounded-lg bg-[#060d1f] border border-slate-800 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white">{d.type}</span>
                  <SeverityBadge severity={d.severity} />
                </div>
                <p className="text-slate-300">{d.impact}</p>
                <button
                  onClick={() => analyseDisruptionWithAI(d)}
                  className="aero-btn-primary w-full text-xs py-1.5"
                >
                  <Bot className="w-3.5 h-3.5" />
                  Analyse Disruption with AI
                </button>
              </div>
            ))
          ) : (
            <p className="text-xs text-slate-400">
              No active disruptions logged for {flight.flightNumber}. Use the simulation button above to model an operational event.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
