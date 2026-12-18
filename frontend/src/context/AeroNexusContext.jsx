import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  AGENT_DEFINITIONS,
  AIRPORTS,
  INITIAL_AUDIT_LOGS,
  INITIAL_BAGGAGE,
  INITIAL_CREW,
  INITIAL_DISRUPTIONS,
  INITIAL_FLIGHTS,
  INITIAL_GATES,
  INITIAL_NOTIFICATIONS,
  INITIAL_PASSENGERS,
} from '../data/mockData';
import { buildLocalAgentOutputs } from '../services/agentSimulator';
import { aeroApi } from '../services/api';

const AeroNexusContext = createContext(null);

export function AeroNexusProvider({ children }) {
  const [selectedAirport, setSelectedAirport] = useState('ALL');
  const [activePage, setActivePage] = useState('dashboard');
  const [selectedFlightId, setSelectedFlightId] = useState(null);

  // Backend connectivity & data source transparency
  const [backendConnected, setBackendConnected] = useState(false);
  const [aiEngineMode, setAiEngineMode] = useState('Simulated Local Engine');
  const [apiNotice, setApiNotice] = useState(null);

  // Operational state
  const [flights, setFlights] = useState(INITIAL_FLIGHTS);
  const [gates, setGates] = useState(INITIAL_GATES);
  const [passengers, setPassengers] = useState(INITIAL_PASSENGERS);
  const [baggage, setBaggage] = useState(INITIAL_BAGGAGE);
  const [crew, setCrew] = useState(INITIAL_CREW);
  const [disruptions, setDisruptions] = useState(INITIAL_DISRUPTIONS);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [auditLogs, setAuditLogs] = useState(INITIAL_AUDIT_LOGS);
  const [recoveryPlans, setRecoveryPlans] = useState(() => {
    const initialPlan = buildLocalAgentOutputs({
      disruption: INITIAL_DISRUPTIONS[1],
      flight: INITIAL_FLIGHTS.find((f) => f.flightNumber === INITIAL_DISRUPTIONS[1].flightNumber),
      gates: INITIAL_GATES,
      passengers: INITIAL_PASSENGERS,
      baggage: INITIAL_BAGGAGE,
      crew: INITIAL_CREW,
    });
    initialPlan.id = 'RP-VTZ-01';
    return [initialPlan];
  });
  const [activePlanId, setActivePlanId] = useState('RP-VTZ-01');

  // Agent execution visual state
  const [agentStates, setAgentStates] = useState(() =>
    AGENT_DEFINITIONS.map((a) => ({
      ...a,
      status: 'Ready',
      progress: 0,
      resultSummary: 'Awaiting disruption analysis trigger.',
      details: null,
    }))
  );
  const [isAnalysing, setIsAnalysing] = useState(false);
  const [analysingDisruptionId, setAnalysingDisruptionId] = useState(null);

  // Try connecting to Flask backend on mount (gracefully falls back to simulated data)
  useEffect(() => {
    let mounted = true;
    aeroApi
      .checkHealth()
      .then(async (health) => {
        if (!mounted) return;
        setBackendConnected(true);
        setAiEngineMode(health.groqConfigured ? 'Backend LangGraph + Groq Llama 3.3' : 'Backend LangGraph (Deterministic Fallback)');
        try {
          const data = await aeroApi.getState('ALL');
          if (!mounted) return;
          if (data.flights?.length) setFlights(data.flights);
          if (data.gates?.length) setGates(data.gates);
          if (data.passengers?.length) setPassengers(data.passengers);
          if (data.baggage?.length) setBaggage(data.baggage);
          if (data.crew?.length) setCrew(data.crew);
          if (data.disruptions?.length) setDisruptions(data.disruptions);
          if (data.notifications?.length) setNotifications(data.notifications);
          if (data.auditLogs?.length) setAuditLogs(data.auditLogs);
          if (data.recoveryPlans?.length) {
            setRecoveryPlans(data.recoveryPlans);
            setActivePlanId(data.recoveryPlans[0].id);
          }
        } catch {
          // Keep local simulated dataset if dashboard hydration fails
        }
      })
      .catch(() => {
        if (!mounted) return;
        setBackendConnected(false);
        setAiEngineMode('Simulated Local Engine (Demo Data)');
      });
    return () => {
      mounted = false;
    };
  }, []);

  const airportFilter = (list) =>
    selectedAirport === 'ALL' ? list : list.filter((item) => item.airportId === selectedAirport);

  const filteredFlights = useMemo(() => airportFilter(flights), [flights, selectedAirport]);
  const filteredGates = useMemo(() => airportFilter(gates), [gates, selectedAirport]);
  const filteredPassengers = useMemo(() => airportFilter(passengers), [passengers, selectedAirport]);
  const filteredBaggage = useMemo(() => airportFilter(baggage), [baggage, selectedAirport]);
  const filteredCrew = useMemo(() => airportFilter(crew), [crew, selectedAirport]);
  const filteredDisruptions = useMemo(() => airportFilter(disruptions), [disruptions, selectedAirport]);
  const filteredNotifications = useMemo(() => airportFilter(notifications), [notifications, selectedAirport]);
  const filteredAuditLogs = useMemo(() => airportFilter(auditLogs), [auditLogs, selectedAirport]);
  const filteredRecoveryPlans = useMemo(() => airportFilter(recoveryPlans), [recoveryPlans, selectedAirport]);

  const airportStatsMap = useMemo(() => {
    const map = {};
    for (const ap of AIRPORTS) {
      const apFlights = flights.filter((f) => f.airportId === ap.id);
      const apGates = gates.filter((g) => g.airportId === ap.id);
      const apDisruptions = disruptions.filter((d) => d.airportId === ap.id);
      const delayed = apFlights.filter((f) => f.status === 'Delayed').length;
      const cancelled = apFlights.filter((f) => f.status === 'Cancelled').length;
      const diverted = apFlights.filter((f) => f.status === 'Diverted').length;
      const onTime = apFlights.filter((f) => f.status === 'On Time').length;
      const availableGates = apGates.filter((g) => g.status === 'Available').length;
      const affectedPax = apDisruptions.reduce((acc, d) => acc + (d.affectedPassengers || 0), 0);

      map[ap.id] = {
        ...ap,
        totalFlights: apFlights.length,
        onTimeFlights: onTime,
        delayedFlights: delayed,
        cancelledFlights: cancelled,
        divertedFlights: diverted,
        activeDisruptions: apDisruptions.length,
        availableGates,
        affectedPassengers: affectedPax,
      };
    }
    return map;
  }, [flights, gates, disruptions]);

  const overviewStats = useMemo(() => {
    const scope = filteredFlights;
    const gateScope = filteredGates;
    const disScope = filteredDisruptions;
    return {
      totalFlights: scope.length,
      onTimeFlights: scope.filter((f) => f.status === 'On Time').length,
      delayedFlights: scope.filter((f) => f.status === 'Delayed').length,
      cancelledFlights: scope.filter((f) => f.status === 'Cancelled').length,
      divertedFlights: scope.filter((f) => f.status === 'Diverted').length,
      activeDisruptions: disScope.length,
      availableGates: gateScope.filter((g) => g.status === 'Available').length,
      affectedPassengers: disScope.reduce((acc, d) => acc + (d.affectedPassengers || 0), 0),
    };
  }, [filteredFlights, filteredGates, filteredDisruptions]);

  const addNotification = (item) => {
    setNotifications((prev) => [
      {
        id: `NTF-${Date.now().toString().slice(-5)}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        channel: 'Simulated Ops/Passenger Feed',
        status: 'Sent (Simulated)',
        ...item,
      },
      ...prev,
    ]);
  };

  const addAuditLog = (entry) => {
    setAuditLogs((prev) => [
      {
        id: `AUD-${Date.now().toString().slice(-5)}`,
        timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
        ...entry,
      },
      ...prev,
    ]);
  };

  const simulateDisruption = async ({ flightId, type, delayMinutes, severity, impact }) => {
    const flight = flights.find((f) => f.id === flightId);
    if (!flight) return null;

    const newStatus =
      type === 'Flight cancellations'
        ? 'Cancelled'
        : type === 'Flight diversions'
        ? 'Diverted'
        : delayMinutes > 0 || type === 'Flight delays' || type === 'Severe weather'
        ? 'Delayed'
        : flight.status;

    const newDisruption = {
      id: `DSP-${Date.now().toString().slice(-4)}`,
      airportId: flight.airportId,
      type,
      flightId: flight.id,
      flightNumber: flight.flightNumber,
      delayMinutes: Number(delayMinutes) || 0,
      affectedPassengers: flight.passengerCount,
      severity,
      impact:
        impact?.trim() ||
        `Simulated ${type.toLowerCase()} on ${flight.flightNumber} (${flight.origin}→${flight.destination}) affecting ${flight.passengerCount} passengers.`,
      status: 'Pending Review',
      createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
    };

    if (backendConnected) {
      try {
        const saved = await aeroApi.createDisruption(newDisruption);
        if (saved?.disruption) {
          newDisruption.id = saved.disruption.id;
        }
      } catch {
        setApiNotice('Backend unreachable for save; recorded in local simulation state.');
      }
    }

    setDisruptions((prev) => [newDisruption, ...prev]);
    setFlights((prev) =>
      prev.map((f) =>
        f.id === flight.id
          ? {
              ...f,
              status: newStatus,
              delayMinutes: newStatus === 'Cancelled' ? 0 : Number(delayMinutes) || f.delayMinutes,
              estimatedDeparture:
                newStatus === 'Cancelled'
                  ? 'Cancelled'
                  : newStatus === 'Diverted'
                  ? 'Diverted'
                  : `+${delayMinutes}m Est.`,
            }
          : f
      )
    );

    addNotification({
      airportId: flight.airportId,
      category: newStatus === 'Cancelled' ? 'Cancellation Alert' : 'Flight Delay',
      flightNumber: flight.flightNumber,
      title: `${flight.flightNumber} – ${type}`,
      message: newDisruption.impact,
    });

    addAuditLog({
      airportId: flight.airportId,
      actor: 'Airport Operator',
      action: `Simulated ${type} (+${delayMinutes}m)`,
      target: flight.flightNumber,
      decision: 'Logged',
    });

    return newDisruption;
  };

  const analyseDisruptionWithAI = async (disruption) => {
    if (!disruption || isAnalysing) return;
    setIsAnalysing(true);
    setAnalysingDisruptionId(disruption.id);
    setActivePage('agents');

    setAgentStates(
      AGENT_DEFINITIONS.map((a) => ({
        ...a,
        status: 'Queued',
        progress: 0,
        resultSummary: 'Waiting in sequential LangGraph pipeline...',
        details: null,
      }))
    );

    let plan = null;
    if (backendConnected) {
      try {
        // Animate first agent while waiting for backend LangGraph + Groq response
        setAgentStates((prev) =>
          prev.map((a, idx) =>
            idx === 0 ? { ...a, status: 'Running', progress: 45, resultSummary: 'Querying LangGraph + Groq Llama 3.3...' } : a
          )
        );
        const res = await aeroApi.analyseDisruption(disruption.id);
        if (res?.recoveryPlan) {
          plan = res.recoveryPlan;
        }
      } catch {
        setApiNotice('Backend AI endpoint unavailable; running local deterministic LangGraph simulation.');
      }
    }

    if (!plan) {
      const flight = flights.find((f) => f.flightNumber === disruption.flightNumber || f.id === disruption.flightId);
      plan = buildLocalAgentOutputs({ disruption, flight, gates, passengers, baggage, crew });
    }

    const keys = [
      'flight_delay_agent',
      'passenger_agent',
      'gate_agent',
      'baggage_agent',
      'crew_agent',
      'resolution_agent',
    ];

    // Sequential step-by-step progression through all 6 agents
    for (let i = 0; i < keys.length; i++) {
      const key = keys[i];
      setAgentStates((prev) =>
        prev.map((a, idx) =>
          idx === i
            ? { ...a, status: 'Running', progress: 55, resultSummary: 'Evaluating operational constraints...' }
            : a
        )
      );
      await new Promise((r) => setTimeout(r, 320));
      const output = plan.agentOutputs?.[key];
      setAgentStates((prev) =>
        prev.map((a, idx) =>
          idx === i
            ? {
                ...a,
                status: 'Completed',
                progress: 100,
                resultSummary: output?.summary || 'Analysis complete.',
                details: output || null,
              }
            : a
        )
      );
    }

    setRecoveryPlans((prev) => [plan, ...prev.filter((p) => p.id !== plan.id)]);
    setActivePlanId(plan.id);
    setDisruptions((prev) =>
      prev.map((d) => (d.id === disruption.id ? { ...d, status: 'Analysed' } : d))
    );

    addNotification({
      airportId: disruption.airportId,
      category: 'Recovery Status',
      flightNumber: disruption.flightNumber,
      title: `AI Recovery Plan ${plan.id} Ready`,
      message: `${plan.priorityLevel}: ${plan.problemSummary}`,
      status: 'Awaiting Decision',
    });

    addAuditLog({
      airportId: disruption.airportId,
      actor: 'LangGraph 6-Agent Pipeline',
      action: `Generated Recovery Plan ${plan.id}`,
      target: disruption.flightNumber,
      decision: 'Pending',
    });

    setIsAnalysing(false);
    setAnalysingDisruptionId(null);
  };

  const decideRecoveryPlan = async (planId, decision) => {
    const plan = recoveryPlans.find((p) => p.id === planId);
    if (!plan) return;

    if (backendConnected) {
      try {
        await aeroApi.decideRecoveryPlan(planId, decision);
      } catch {
        // Continue locally
      }
    }

    setRecoveryPlans((prev) =>
      prev.map((p) => (p.id === planId ? { ...p, decisionStatus: decision } : p))
    );
    setDisruptions((prev) =>
      prev.map((d) =>
        d.id === plan.disruptionId ? { ...d, status: decision === 'Approved' ? 'Recovered' : 'Rejected' } : d
      )
    );

    addNotification({
      airportId: plan.airportId,
      category: 'Recovery Status',
      flightNumber: plan.flightNumber,
      title: `Plan ${plan.id} ${decision}`,
      message: `Operator ${decision.toLowerCase()} AI recommendation for ${plan.flightNumber}. Decision-support logged; manual execution controls apply.`,
    });

    addAuditLog({
      airportId: plan.airportId,
      actor: 'Airport Operations Controller',
      action: `${decision} AI Recovery Plan ${plan.id}`,
      target: plan.flightNumber,
      decision,
    });
  };

  const toggleChecklistItem = (planId, itemId) => {
    setRecoveryPlans((prev) =>
      prev.map((p) =>
        p.id === planId
          ? {
              ...p,
              checklist: p.checklist.map((c) => (c.id === itemId ? { ...c, done: !c.done } : c)),
            }
          : p
      )
    );
  };

  const sendPassengerNotification = (passenger, customMessage) => {
    addNotification({
      airportId: passenger.airportId,
      category: 'Rebooking Info',
      flightNumber: passenger.flightNumber,
      title: `Passenger Advisory: ${passenger.name}`,
      message:
        customMessage ||
        `Dear ${passenger.name}, regarding ${passenger.flightNumber} (${passenger.disruptionStatus}): recommended option is ${passenger.recommendedFlight}.`,
    });
    addAuditLog({
      airportId: passenger.airportId,
      actor: 'Passenger Care Desk',
      action: `Sent simulated advisory to ${passenger.id}`,
      target: passenger.flightNumber,
      decision: 'Logged',
    });
  };

  const updateBaggageStatus = async (bagId, newStatus) => {
    const existing = baggage.find((b) => b.id === bagId);
    if (!existing) return;

    if (backendConnected) {
      try {
        const res = await aeroApi.updateBaggageStatus(bagId, newStatus);
        if (res?.baggage) {
          setBaggage((prev) => prev.map((b) => (b.id === bagId ? res.baggage : b)));
          return;
        }
      } catch {
        setApiNotice('Backend unreachable for baggage update; updated local simulated state.');
      }
    }

    setBaggage((prev) =>
      prev.map((b) =>
        b.id === bagId
          ? {
              ...b,
              status: newStatus,
              currentStage:
                newStatus === 'Cleared' ? 'Reconciled & Loaded' : 'Re-tagged for Recovery Flight',
            }
          : b
      )
    );
    addAuditLog({
      airportId: existing.airportId,
      actor: 'Baggage Sortation Control',
      action: `Updated ${bagId} status to ${newStatus}`,
      target: existing.flightNumber,
      decision: 'Logged',
    });
  };

  const openFlightDetails = (flightId) => {
    setSelectedFlightId(flightId);
    setActivePage('flight-details');
  };

  const value = {
    airports: AIRPORTS,
    selectedAirport,
    setSelectedAirport,
    activePage,
    setActivePage,
    selectedFlightId,
    openFlightDetails,
    backendConnected,
    aiEngineMode,
    apiNotice,
    setApiNotice,
    flights,
    filteredFlights,
    gates,
    filteredGates,
    passengers,
    filteredPassengers,
    baggage,
    filteredBaggage,
    crew,
    filteredCrew,
    disruptions,
    filteredDisruptions,
    notifications: filteredNotifications,
    allNotifications: notifications,
    auditLogs: filteredAuditLogs,
    allAuditLogs: auditLogs,
    recoveryPlans: filteredRecoveryPlans,
    allRecoveryPlans: recoveryPlans,
    activePlanId,
    setActivePlanId,
    airportStatsMap,
    overviewStats,
    agentStates,
    isAnalysing,
    analysingDisruptionId,
    simulateDisruption,
    analyseDisruptionWithAI,
    decideRecoveryPlan,
    toggleChecklistItem,
    sendPassengerNotification,
    updateBaggageStatus,
  };

  return <AeroNexusContext.Provider value={value}>{children}</AeroNexusContext.Provider>;
}

export function useAeroNexus() {
  const ctx = useContext(AeroNexusContext);
  if (!ctx) throw new Error('useAeroNexus must be used within AeroNexusProvider');
  return ctx;
}
