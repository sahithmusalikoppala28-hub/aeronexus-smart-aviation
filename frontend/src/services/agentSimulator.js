// Deterministic operational rules + sequential 6-agent pipeline simulator
// Used when the Flask/LangGraph/Groq backend is offline or unreachable,
// and mirrors the exact JSON schema produced by the backend LangGraph agents.

export function evaluateCrewFDTLRule(crewMember, extraDelayMinutes) {
  if (!crewMember) {
    return {
      compliant: true,
      projectedDutyHours: 0,
      ruleNote: 'No assigned crew record found; manual crew roster check required.',
    };
  }
  const projectedDuty = +(crewMember.dutyHoursUsed + extraDelayMinutes / 60).toFixed(2);
  const dutyExceeded = projectedDuty > crewMember.maxDutyHours;
  const restInsufficient = crewMember.restHoursCompleted < crewMember.minRestRequired;
  return {
    compliant: !dutyExceeded && !restInsufficient,
    projectedDutyHours: projectedDuty,
    maxDutyHours: crewMember.maxDutyHours,
    restHoursCompleted: crewMember.restHoursCompleted,
    minRestRequired: crewMember.minRestRequired,
    ruleNote: dutyExceeded
      ? `REGULATORY BLOCK (DGCA FDTL): Projected duty ${projectedDuty}h exceeds ${crewMember.maxDutyHours}h cap. AI cannot override; mandatory standby crew replacement required.`
      : restInsufficient
      ? `REGULATORY BLOCK: Crew rest ${crewMember.restHoursCompleted}h is below ${crewMember.minRestRequired}h minimum.`
      : `FDTL Compliant: Projected duty ${projectedDuty}h within ${crewMember.maxDutyHours}h limit.`,
  };
}

export function buildLocalAgentOutputs({ disruption, flight, gates, passengers, baggage, crew }) {
  const airportGates = gates.filter((g) => g.airportId === disruption.airportId);
  const availableGate = airportGates.find((g) => g.status === 'Available');
  const flightPax = passengers.filter((p) => p.flightNumber === disruption.flightNumber);
  const connectingPax = flightPax.filter((p) => p.connectingFlight && p.connectingFlight !== 'None');
  const priorityPax = flightPax.filter((p) =>
    ['Wheelchair Assist', 'Medical Priority', 'Unaccompanied Minor', 'Connecting Priority', 'VIP / Business'].includes(
      p.category
    )
  );
  const flightBags = baggage.filter((b) => b.flightNumber === disruption.flightNumber);
  const transferBags = flightBags.filter((b) => b.transferRequired && b.transferRequired !== 'No');
  const assignedCrew = crew.find((c) => c.id === flight?.crewId || c.assignedFlight === disruption.flightNumber);
  const reserveCrew = crew.find((c) => c.airportId === disruption.airportId && c.availability === 'Available Reserve');
  const fdtl = evaluateCrewFDTLRule(assignedCrew, disruption.delayMinutes || 60);

  const propagationMinutes =
    disruption.type === 'Flight cancellations'
      ? 180
      : Math.round((disruption.delayMinutes || 45) * 1.25);

  const flightDelayResult = {
    summary: `${disruption.flightNumber} (${disruption.airportId}) impacted by ${disruption.type} (+${disruption.delayMinutes}m).`,
    inboundRotation: flight?.aircraft || 'A320neo fleet rotation',
    downstreamPropagationMinutes: propagationMinutes,
    affectedConnectingCount: connectingPax.length + Math.max(1, Math.round((disruption.affectedPassengers || 120) * 0.14)),
    recommendation:
      disruption.type === 'Flight cancellations'
        ? `Cancel downstream rotation leg and trigger immediate aircraft swap or passenger re-accommodation.`
        : `Absorb ${Math.min(20, Math.round(disruption.delayMinutes * 0.2))}m during turnaround via expedited ground servicing; protect downstream bank.`,
  };

  const passengerResult = {
    summary: `${disruption.affectedPassengers} total passengers affected; ${priorityPax.length} priority/special-assistance profiles identified in manifest.`,
    connectingAtRisk: connectingPax.length,
    priorityPassengers: priorityPax.map((p) => `${p.name} (${p.category})`),
    rebookingOptions:
      disruption.type === 'Flight cancellations'
        ? ['Protect on next same-day carrier departure within 2h', 'Issue digital meal & lounge voucher + QR re-check-in pass']
        : ['Hold tight connections up to 25m where feasible', 'Pre-book alternate evening sector for high-risk transfers'],
    recommendation: `Prioritise ${priorityPax.length || 2} special-assistance & connecting passengers for immediate concierge rebooking and notification dispatch.`,
  };

  const gateResult = {
    summary: flight?.gate
      ? `Current gate ${flight.gate} faces turnaround overlap due to ${disruption.type}.`
      : `Gate allocation review completed for ${disruption.airportId}.`,
    currentGate: flight?.gate || 'Unassigned',
    recommendedGate: availableGate ? availableGate.gateNumber : 'Remote Stand + Bus Boarding',
    conflictDetected: true,
    recommendation: availableGate
      ? `Reassign ${disruption.flightNumber} from ${flight?.gate || 'current stand'} to open gate ${availableGate.gateNumber} (${availableGate.terminal}) to preserve schedule integrity.`
      : `No contact gate open; stage at remote apron bay with dual boarding coaches.`,
  };

  const baggageResult = {
    summary: `${flight?.baggageCount || 140} total bags tracked; ${transferBags.length} critical transfer bags flagged in manifest.`,
    totalBags: flight?.baggageCount || 140,
    transferBagsCount: transferBags.length,
    handlingAction:
      disruption.type === 'Flight cancellations' || disruption.type === 'Flight diversions'
        ? 'Immediate container offload and priority transfer cart dispatch to rebooked flight belts.'
        : 'Flag tail-to-tail hot-transfer tags on arrival belt to meet reduced Minimum Connection Time (MCT).',
    recommendation: `Deploy dedicated hot-transfer baggage team for ${transferBags.length || 4} priority containers.`,
  };

  const crewResult = {
    summary: fdtl.ruleNote,
    assignedCrew: assignedCrew ? `${assignedCrew.name} (${assignedCrew.role})` : 'Pending Roster Match',
    fdtlCompliant: fdtl.compliant,
    projectedDutyHours: fdtl.projectedDutyHours,
    replacementCandidate: reserveCrew ? `${reserveCrew.name} (${reserveCrew.id})` : 'Escalate to Regional Crew Control',
    recommendation: fdtl.compliant
      ? `Crew remains within DGCA FDTL duty limits (${fdtl.projectedDutyHours}h / ${fdtl.maxDutyHours}h). Continue monitoring.`
      : `MANDATORY SWAP: Replace ${assignedCrew?.name || 'current PIC'} with standby ${reserveCrew?.name || 'reserve crew'} before dispatch.`,
  };

  const priorityLevel =
    disruption.severity === 'Critical' || !fdtl.compliant || disruption.type === 'Flight diversions'
      ? 'P1 – Critical'
      : disruption.severity === 'High'
      ? 'P2 – High'
      : 'P3 – Moderate';

  const resolutionPlan = {
    id: `RP-${disruption.airportId}-${Date.now().toString().slice(-4)}`,
    disruptionId: disruption.id,
    airportId: disruption.airportId,
    flightNumber: disruption.flightNumber,
    source: 'Simulated LangGraph Pipeline (Local Deterministic Engine)',
    createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    decisionStatus: 'Pending Approval',
    priorityLevel,
    problemSummary: `${disruption.flightNumber} at ${disruption.airportId} experienced ${disruption.type} (+${disruption.delayMinutes} mins), impacting ${disruption.affectedPassengers} passengers and downstream gate/crew dependencies.`,
    operationalImpact: `Downstream propagation estimated at +${propagationMinutes} mins. Gate ${flight?.gate || 'stand'} conflict active; ${!fdtl.compliant ? 'FDTL duty cap breached requiring legal crew swap.' : 'crew within FDTL limits.'}`,
    affectedPassengersSummary: `${disruption.affectedPassengers} passengers total (${connectingPax.length} connecting profiles, ${priorityPax.length} priority assistance).`,
    recommendedFlightChanges: flightDelayResult.recommendation,
    gateReassignment: gateResult.recommendation,
    baggageHandlingInstructions: baggageResult.recommendation,
    crewReassignmentRecommendations: crewResult.recommendation,
    checklist: [
      { id: 'chk-1', text: `Confirm ${gateResult.recommendedGate} stand readiness with Apron Control`, done: false },
      { id: 'chk-2', text: fdtl.compliant ? 'Log FDTL compliance verification' : `Assign standby crew ${crewResult.replacementCandidate} (Mandatory FDTL Rule)`, done: false },
      { id: 'chk-3', text: 'Dispatch rebooking & gate advisory notifications to affected passengers', done: false },
      { id: 'chk-4', text: 'Assign priority baggage transfer runners to apron bay', done: false },
      { id: 'chk-5', text: 'Operator sign-off required before executing operational changes', done: false },
    ],
    agentOutputs: {
      flight_delay_agent: flightDelayResult,
      passenger_agent: passengerResult,
      gate_agent: gateResult,
      baggage_agent: baggageResult,
      crew_agent: crewResult,
      resolution_agent: {
        summary: `Coordinated ${priorityLevel} recovery plan synthesised across all 5 operational domains.`,
        dependenciesEvaluated: ['Inbound aircraft turnaround', 'Gate separation buffer', 'DGCA FDTL hard constraints', 'Transfer baggage MCT', 'Priority passenger re-protection'],
        recommendation: `Execute human-reviewed checklist (${priorityLevel}) starting with ${!fdtl.compliant ? 'crew replacement and ' : ''}gate reassignment to ${gateResult.recommendedGate}.`,
      },
    },
  };

  return resolutionPlan;
}
