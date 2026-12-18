from langgraph.graph import END, StateGraph

from agents.llm_client import AgentOutputSchema, ResolutionPlanSchema, call_groq_json
from agents.state import DisruptionGraphState
from rules import evaluate_crew_fdtl, evaluate_gate_buffer


def flight_delay_agent_node(state: DisruptionGraphState) -> dict:
    disruption = state["disruption"]
    flight = state["flight"]
    delay_mins = int(disruption.get("delayMinutes", 0))
    propagation = 180 if disruption.get("type") == "Flight cancellations" else round(delay_mins * 1.25)

    fallback = {
        "summary": f"{disruption['flightNumber']} ({disruption['airportId']}) impacted by {disruption['type']} (+{delay_mins}m). Estimated downstream propagation +{propagation}m.",
        "recommendation": (
            "Cancel downstream rotation and trigger tail swap / passenger protection."
            if disruption.get("type") == "Flight cancellations"
            else f"Expedite turnaround ground servicing to recover up to {min(20, max(5, delay_mins // 4))}m."
        ),
    }

    prompt = (
        f"Disruption: {disruption}\nFlight: {flight}\n"
        'Return JSON with keys: "summary", "recommendation".'
    )
    output, used_llm = call_groq_json(
        "You are Agent 1: Flight Delay Agent for Indian airport operations (VTZ, BOM, HYD).",
        prompt,
        AgentOutputSchema,
        fallback,
    )
    return {"flight_delay_output": output, "llm_used": state.get("llm_used", False) or used_llm}


def passenger_agent_node(state: DisruptionGraphState) -> dict:
    disruption = state["disruption"]
    pax = state["passengers"]
    connecting = [p for p in pax if p.get("connectingFlight") and p.get("connectingFlight") != "None"]

    fallback = {
        "summary": f"{disruption.get('affectedPassengers', 0)} passengers affected; {len(connecting)} priority connecting profiles flagged in manifest.",
        "recommendation": "Prioritise special-assistance and connecting passengers for alternate departures and issue digital meal/lounge support.",
    }
    prompt = (
        f"Disruption: {disruption}\nManifest Sample: {pax[:6]}\nFlight Delay Analysis: {state['flight_delay_output']}\n"
        'Return JSON with keys: "summary", "recommendation".'
    )
    output, used_llm = call_groq_json(
        "You are Agent 2: Passenger Agent handling rebooking and special-assistance prioritisation.",
        prompt,
        AgentOutputSchema,
        fallback,
    )
    return {"passenger_output": output, "llm_used": state.get("llm_used", False) or used_llm}


def gate_agent_node(state: DisruptionGraphState) -> dict:
    disruption = state["disruption"]
    flight = state["flight"]
    open_gates = state["available_gates"]
    gate_rule = evaluate_gate_buffer(75, int(disruption.get("delayMinutes", 0)))
    alt_gate = open_gates[0]["gateNumber"] if open_gates else "Remote Apron Stand"

    fallback = {
        "summary": f"Current gate {flight.get('gate', 'TBD')} conflict check: {gate_rule['ruleNote']}",
        "recommendation": f"Reassign {disruption['flightNumber']} to open stand {alt_gate} to protect adjacent turnarounds.",
    }
    prompt = (
        f"Flight: {flight}\nOpen Gates: {open_gates}\nGate Rule Check: {gate_rule}\n"
        'Return JSON with keys: "summary", "recommendation".'
    )
    output, used_llm = call_groq_json(
        "You are Agent 3: Gate Management Agent.",
        prompt,
        AgentOutputSchema,
        fallback,
    )
    return {
        "gate_rule_check": gate_rule,
        "gate_output": output,
        "llm_used": state.get("llm_used", False) or used_llm,
    }


def baggage_agent_node(state: DisruptionGraphState) -> dict:
    disruption = state["disruption"]
    bags = state["baggage"]
    transfer_bags = [b for b in bags if b.get("transferRequired") and b.get("transferRequired") != "No"]

    fallback = {
        "summary": f"{state['flight'].get('baggageCount', 140)} total bags tracked; {len(transfer_bags)} transfer-critical containers flagged.",
        "recommendation": "Dispatch hot-transfer baggage runners and flag offload/re-tag items at sorting belt.",
    }
    prompt = (
        f"Disruption: {disruption}\nBaggage Records: {bags[:6]}\n"
        'Return JSON with keys: "summary", "recommendation".'
    )
    output, used_llm = call_groq_json(
        "You are Agent 4: Baggage Management Agent.",
        prompt,
        AgentOutputSchema,
        fallback,
    )
    return {"baggage_output": output, "llm_used": state.get("llm_used", False) or used_llm}


def crew_agent_node(state: DisruptionGraphState) -> dict:
    disruption = state["disruption"]
    assigned = state.get("assigned_crew")
    reserves = state.get("reserve_crew", [])
    fdtl = evaluate_crew_fdtl(assigned, int(disruption.get("delayMinutes", 0)))

    reserve_label = reserves[0]["name"] if reserves else "Regional Standby Crew Control"
    fallback = {
        "summary": fdtl["ruleNote"],
        "recommendation": (
            f"MANDATORY SWAP: Replace assigned crew with {reserve_label} (Deterministic FDTL rule)."
            if not fdtl["compliant"]
            else f"Crew compliant ({fdtl['projectedDutyHours']}h / {fdtl['maxDutyHours']}h). Monitor turnaround."
        ),
    }
    prompt = (
        f"Assigned Crew: {assigned}\nDeterministic FDTL Check (CANNOT BE OVERRIDDEN): {fdtl}\nReserve Crew: {reserves}\n"
        'Return JSON with keys: "summary", "recommendation".'
    )
    output, used_llm = call_groq_json(
        "You are Agent 5: Crew Management Agent. Never override deterministic FDTL duty-time rules.",
        prompt,
        AgentOutputSchema,
        fallback,
    )

    # Hard regulatory safeguard: never permit LLM output to claim FDTL compliance if deterministic check failed
    if not fdtl["compliant"]:
        output["summary"] = fdtl["ruleNote"]
        if "swap" not in output["recommendation"].lower() and "replace" not in output["recommendation"].lower():
            output["recommendation"] = fallback["recommendation"]

    return {
        "fdtl_check": fdtl,
        "crew_output": output,
        "llm_used": state.get("llm_used", False) or used_llm,
    }


def resolution_agent_node(state: DisruptionGraphState) -> dict:
    disruption = state["disruption"]
    fdtl = state["fdtl_check"]
    priority = (
        "P1 – Critical"
        if disruption.get("severity") == "Critical" or not fdtl.get("compliant", True)
        else "P2 – High"
        if disruption.get("severity") == "High"
        else "P3 – Moderate"
    )

    fallback = {
        "summary": f"Coordinated {priority} recovery plan synthesised across all 5 operational agents.",
        "recommendation": f"Present {priority} recovery checklist for Airport Operations Controller sign-off (decision support only).",
        "priorityLevel": priority,
        "problemSummary": f"{disruption['flightNumber']} at {disruption['airportId']} hit by {disruption['type']} (+{disruption.get('delayMinutes', 0)}m).",
        "operationalImpact": state["flight_delay_output"]["summary"],
        "affectedPassengersSummary": state["passenger_output"]["summary"],
        "recommendedFlightChanges": state["flight_delay_output"]["recommendation"],
        "gateReassignment": state["gate_output"]["recommendation"],
        "baggageHandlingInstructions": state["baggage_output"]["recommendation"],
        "crewReassignmentRecommendations": state["crew_output"]["recommendation"],
    }

    prompt = (
        f"Disruption: {disruption}\n"
        f"1. Flight Delay: {state['flight_delay_output']}\n"
        f"2. Passenger: {state['passenger_output']}\n"
        f"3. Gate: {state['gate_output']}\n"
        f"4. Baggage: {state['baggage_output']}\n"
        f"5. Crew (FDTL Enforced): {state['crew_output']}\n"
        'Return JSON with keys: "summary", "recommendation", "priorityLevel", "problemSummary", '
        '"operationalImpact", "affectedPassengersSummary", "recommendedFlightChanges", '
        '"gateReassignment", "baggageHandlingInstructions", "crewReassignmentRecommendations".'
    )

    output, used_llm = call_groq_json(
        "You are Agent 6: Resolution Agent. Synthesise all 5 agent findings into a structured human-approved recovery plan.",
        prompt,
        ResolutionPlanSchema,
        fallback,
    )

    # Enforce deterministic crew recommendation in final plan if FDTL failed
    if not fdtl.get("compliant", True):
        output["crewReassignmentRecommendations"] = state["crew_output"]["recommendation"]
        output["priorityLevel"] = "P1 – Critical"

    return {
        "resolution_output": output,
        "llm_used": state.get("llm_used", False) or used_llm,
    }


def build_disruption_graph():
    """Compile sequential 6-agent LangGraph StateGraph."""
    graph = StateGraph(DisruptionGraphState)
    graph.add_node("flight_delay_agent", flight_delay_agent_node)
    graph.add_node("passenger_agent", passenger_agent_node)
    graph.add_node("gate_agent", gate_agent_node)
    graph.add_node("baggage_agent", baggage_agent_node)
    graph.add_node("crew_agent", crew_agent_node)
    graph.add_node("resolution_agent", resolution_agent_node)

    graph.set_entry_point("flight_delay_agent")
    graph.add_edge("flight_delay_agent", "passenger_agent")
    graph.add_edge("passenger_agent", "gate_agent")
    graph.add_edge("gate_agent", "baggage_agent")
    graph.add_edge("baggage_agent", "crew_agent")
    graph.add_edge("crew_agent", "resolution_agent")
    graph.add_edge("resolution_agent", END)

    return graph.compile()


disruption_recovery_graph = build_disruption_graph()
