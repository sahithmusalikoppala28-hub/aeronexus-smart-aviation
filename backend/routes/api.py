import csv
import io
import uuid
from flask import Blueprint, Response, jsonify, request

from agents.graph import disruption_recovery_graph
from agents.llm_client import call_groq_chat
from config import Config
from rules import evaluate_crew_fdtl
from models import (
    AIAgentResult,
    Airport,
    AuditLog,
    Baggage,
    Crew,
    Disruption,
    Flight,
    Gate,
    Notification,
    Passenger,
    RecoveryPlan,
    db,
)

api_bp = Blueprint("api", __name__, url_prefix="/api")


def _filter_by_airport(model, airport_id: str):
    if airport_id and airport_id.upper() != "ALL":
        return model.query.filter_by(airport_id=airport_id.upper()).all()
    return model.query.all()


@api_bp.route("/health", methods=["GET"])
def health():
    return jsonify(
        {
            "status": "ok",
            "message": "AeroNexus Backend is running",
            "service": "AeroNexus Backend",
            "groqConfigured": bool(Config.GROQ_API_KEY),
            "model": Config.GROQ_MODEL,
            "dataMode": "Simulated Ops Dataset",
        }
    )


@api_bp.route("/baggage", methods=["GET"])
def list_baggage():
    airport_id = request.args.get("airport", "ALL").upper()
    status_filter = request.args.get("status", "ALL").strip()
    query_text = request.args.get("q", "").strip().lower()

    items = [b.to_dict() for b in _filter_by_airport(Baggage, airport_id)]

    if status_filter and status_filter.upper() != "ALL":
        items = [b for b in items if b["status"].lower() == status_filter.lower()]

    if query_text:
        items = [
            b
            for b in items
            if query_text in b["bagTag"].lower()
            or query_text in b["pnr"].lower()
            or query_text in b["flightNumber"].lower()
            or query_text in b["passengerId"].lower()
        ]

    all_airport_bags = [b.to_dict() for b in _filter_by_airport(Baggage, airport_id)]
    summary = {
        "total": len(all_airport_bags),
        "cleared": sum(1 for b in all_airport_bags if b["status"] in ("Cleared", "Rerouted")),
        "rerouting": sum(1 for b in all_airport_bags if b["status"] in ("Rerouting", "In Transit")),
        "exception": sum(1 for b in all_airport_bags if b["status"] in ("Exception", "Delayed")),
    }
    return jsonify({"baggage": items, "summary": summary})


@api_bp.route("/baggage/<bag_id>/status", methods=["POST"])
def update_baggage_status(bag_id: str):
    bag = Baggage.query.get(bag_id)
    if not bag:
        return jsonify({"error": "Baggage record not found"}), 404

    payload = request.get_json(silent=True) or {}
    new_status = payload.get("status")
    allowed = {"Cleared", "Rerouted", "Rerouting", "In Transit", "Delayed", "Exception"}
    if new_status not in allowed:
        return jsonify({"error": f"Invalid status. Allowed: {sorted(allowed)}"}), 400

    bag.status = new_status
    if payload.get("currentStage"):
        bag.current_stage = payload["currentStage"]
    elif new_status == "Cleared":
        bag.current_stage = "Reconciled & Loaded"
    elif new_status == "Rerouted":
        bag.current_stage = "Re-tagged for Recovery Flight"

    db.session.add(
        AuditLog(
            id=f"AUD-{uuid.uuid4().hex[:8].upper()}",
            airport_id=bag.airport_id,
            actor="Baggage Sortation Control",
            action=f"Updated {bag.id} status to {new_status}",
            target=bag.flight_number,
            decision="Logged",
        )
    )
    db.session.commit()
    return jsonify({"baggage": bag.to_dict()})


@api_bp.route("/passengers/<pax_id>/rebook", methods=["POST"])
def rebook_passenger(pax_id: str):
    pax = Passenger.query.get(pax_id) or Passenger.query.filter_by(id=pax_id).first()
    if not pax:
        return jsonify({"error": "Passenger not found"}), 404

    pax.booking_status = "Confirmed Transfer"
    pax.disruption_status = "Confirmed Transfer"
    db.session.add(
        AuditLog(
            id=f"AUD-{uuid.uuid4().hex[:8].upper()}",
            airport_id=pax.airport_id,
            actor="Passenger Care Desk",
            action=f"Rebooked {pax.name} ({pax.id}) onto {pax.recommended_flight}",
            target=pax.flight_number,
            decision="Approved",
        )
    )
    db.session.commit()
    return jsonify({"passenger": pax.to_dict()})


@api_bp.route("/gates/resolve", methods=["POST"])
def resolve_gate_conflict():
    payload = request.get_json(silent=True) or {}
    gate_number = payload.get("gate")
    airport_id = (payload.get("airport") or "").upper()
    conflict_gate = Gate.query.filter_by(gate_number=gate_number, airport_id=airport_id).first()
    if not conflict_gate:
        return jsonify({"error": "Gate not found"}), 404

    free_gate = Gate.query.filter_by(airport_id=airport_id, status="Available").first()
    conflict_gate.status = "Occupied"
    moved_info = conflict_gate.conflict_alert or "Adjacent turnaround"
    conflict_gate.conflict_alert = None

    if free_gate:
        free_gate.status = "Occupied"
        free_gate.occupancy_minutes = 20

    db.session.add(
        AuditLog(
            id=f"AUD-{uuid.uuid4().hex[:8].upper()}",
            airport_id=airport_id,
            actor="Apron Gate Control",
            action=f"Resolved gate {gate_number} conflict ({moved_info})",
            target=gate_number,
            decision="Approved",
        )
    )
    db.session.commit()
    return jsonify({"gate": conflict_gate.to_dict(), "standbyGate": free_gate.to_dict() if free_gate else None})


@api_bp.route("/crew/<crew_id>/deploy", methods=["POST"])
def deploy_crew_member(crew_id: str):
    member = Crew.query.get(crew_id)
    if not member:
        return jsonify({"error": "Crew member not found"}), 404

    fdtl = evaluate_crew_fdtl(member.to_dict(), 0)
    if not fdtl["compliant"]:
        return jsonify({"error": fdtl["ruleNote"], "fdtl": fdtl}), 400

    member.availability = "On Duty"
    member.assigned_flight = "Recovery Sector"
    member.conflict = "None"

    db.session.add(
        AuditLog(
            id=f"AUD-{uuid.uuid4().hex[:8].upper()}",
            airport_id=member.airport_id,
            actor="Crew Scheduling Control",
            action=f"Deployed standby {member.name} ({member.id})",
            target="Recovery Sector",
            decision="Approved",
        )
    )
    db.session.commit()
    return jsonify({"crew": member.to_dict(), "fdtl": fdtl})


@api_bp.route("/dashboard", methods=["GET"])
def dashboard():
    airport_id = request.args.get("airport", "ALL").upper()
    return jsonify(
        {
            "airports": [a.to_dict() for a in Airport.query.all()],
            "flights": [f.to_dict() for f in _filter_by_airport(Flight, airport_id)],
            "gates": [g.to_dict() for g in _filter_by_airport(Gate, airport_id)],
            "passengers": [p.to_dict() for p in _filter_by_airport(Passenger, airport_id)],
            "baggage": [b.to_dict() for b in _filter_by_airport(Baggage, airport_id)],
            "crew": [c.to_dict() for c in _filter_by_airport(Crew, airport_id)],
            "disruptions": [d.to_dict() for d in _filter_by_airport(Disruption, airport_id)],
            "recoveryPlans": [r.to_dict() for r in _filter_by_airport(RecoveryPlan, airport_id)],
            "notifications": [n.to_dict() for n in _filter_by_airport(Notification, airport_id)],
            "auditLogs": [l.to_dict() for l in _filter_by_airport(AuditLog, airport_id)],
        }
    )


@api_bp.route("/disruptions", methods=["POST"])
def create_disruption():
    payload = request.get_json(silent=True) or {}
    flight = Flight.query.get(payload.get("flightId"))
    if not flight:
        return jsonify({"error": "Flight not found"}), 404

    disruption_id = f"DSP-{uuid.uuid4().hex[:6].upper()}"
    delay_mins = int(payload.get("delayMinutes", 0))
    dtype = payload.get("type", "Flight delays")

    disruption = Disruption(
        id=disruption_id,
        airport_id=flight.airport_id,
        type=dtype,
        flight_id=flight.id,
        flight_number=flight.flight_number,
        delay_minutes=delay_mins,
        affected_passengers=flight.passenger_count,
        severity=payload.get("severity", "High"),
        impact=payload.get("impact") or f"Simulated {dtype} on {flight.flight_number}.",
        status="Pending Review",
    )
    db.session.add(disruption)

    if dtype == "Flight cancellations":
        flight.status = "Cancelled"
        flight.estimated_departure = "Cancelled"
    elif dtype == "Flight diversions":
        flight.status = "Diverted"
        flight.estimated_departure = "Diverted"
    elif delay_mins > 0:
        flight.status = "Delayed"
        flight.delay_minutes = delay_mins
        flight.estimated_departure = f"+{delay_mins}m Est."

    db.session.add(
        AuditLog(
            id=f"AUD-{uuid.uuid4().hex[:8].upper()}",
            airport_id=flight.airport_id,
            actor="Airport Operator",
            action=f"Simulated {dtype} (+{delay_mins}m)",
            target=flight.flight_number,
            decision="Logged",
        )
    )
    db.session.commit()
    return jsonify({"disruption": disruption.to_dict()}), 201


@api_bp.route("/flights/simulate-tick", methods=["POST"])
def simulate_flight_tick():
    payload = request.get_json(silent=True) or {}
    airport_id = (payload.get("airport") or "ALL").upper()
    flights = [
        f
        for f in _filter_by_airport(Flight, airport_id)
        if f.status in {"On Time", "Boarding", "Delayed"}
    ]
    if not flights:
        return jsonify({"message": "No eligible flights to advance"}), 200

    # Pick deterministically/round-robin by preferring Delayed then On Time/Boarding
    pick = next((f for f in flights if f.status == "Delayed"), None) or flights[0]
    message = ""
    if pick.status == "On Time":
        pick.status = "Boarding"
        pick.estimated_departure = f"Boarding Gate {pick.gate}"
        message = f"{pick.flight_number} transitioned to Boarding at Gate {pick.gate}."
    elif pick.status == "Boarding":
        pick.status = "In Air"
        pick.estimated_departure = "Departed · En Route"
        message = f"{pick.flight_number} departed {pick.origin} for {pick.destination}."
    elif pick.status == "Delayed":
        pick.delay_minutes = max(0, (pick.delay_minutes or 0) - 15)
        if pick.delay_minutes == 0:
            pick.status = "On Time"
            pick.estimated_departure = pick.scheduled_departure
            message = f"{pick.flight_number} recovered schedule and is now On Time."
        else:
            pick.estimated_departure = f"+{pick.delay_minutes}m Est."
            message = f"{pick.flight_number} delay improved to +{pick.delay_minutes}m."

    db.session.add(
        AuditLog(
            id=f"AUD-{uuid.uuid4().hex[:8].upper()}",
            airport_id=pick.airport_id,
            actor="Ops Simulation Tick",
            action=message,
            target=pick.flight_number,
            decision="Logged",
        )
    )
    db.session.commit()
    return jsonify({"flight": pick.to_dict(), "message": message})


@api_bp.route("/disruptions/acknowledge-all", methods=["POST"])
def acknowledge_all_disruptions():
    payload = request.get_json(silent=True) or {}
    airport_id = (payload.get("airport") or "ALL").upper()
    items = _filter_by_airport(Disruption, airport_id)
    updated = 0
    touched_airports = set()
    for d in items:
        if d.status not in {"Recovered", "Rejected"}:
            d.status = "Recovered"
            updated += 1
            touched_airports.add(d.airport_id)
    for ap_id in sorted(touched_airports):
        db.session.add(
            AuditLog(
                id=f"AUD-{uuid.uuid4().hex[:8].upper()}",
                airport_id=ap_id,
                actor="Airport Operations Controller",
                action=f"Acknowledged active disruption alert(s) ({ap_id})",
                target=ap_id,
                decision="Approved",
            )
        )
    db.session.commit()
    return jsonify({"acknowledged": updated})


@api_bp.route("/disruptions/<disruption_id>/analyse", methods=["POST"])
def analyse_disruption(disruption_id: str):
    disruption = Disruption.query.get(disruption_id)
    if not disruption:
        return jsonify({"error": "Disruption not found"}), 404

    flight = Flight.query.get(disruption.flight_id) or Flight.query.filter_by(flight_number=disruption.flight_number).first()
    open_gates = [g.to_dict() for g in Gate.query.filter_by(airport_id=disruption.airport_id, status="Available").all()]
    pax = [p.to_dict() for p in Passenger.query.filter_by(flight_number=disruption.flight_number).all()]
    bags = [b.to_dict() for b in Baggage.query.filter_by(flight_number=disruption.flight_number).all()]
    assigned_crew = Crew.query.filter_by(assigned_flight=disruption.flight_number).first()
    reserves = [c.to_dict() for c in Crew.query.filter_by(airport_id=disruption.airport_id, availability="Available Reserve").all()]

    initial_state = {
        "disruption": disruption.to_dict(),
        "flight": flight.to_dict() if flight else {"flightNumber": disruption.flight_number, "gate": "TBD"},
        "available_gates": open_gates,
        "passengers": pax,
        "baggage": bags,
        "assigned_crew": assigned_crew.to_dict() if assigned_crew else None,
        "reserve_crew": reserves,
        "fdtl_check": {},
        "gate_rule_check": {},
        "flight_delay_output": {},
        "passenger_output": {},
        "gate_output": {},
        "baggage_output": {},
        "crew_output": {},
        "resolution_output": {},
        "llm_used": False,
    }

    final_state = disruption_recovery_graph.invoke(initial_state)

    agent_outputs = {
        "flight_delay_agent": final_state["flight_delay_output"],
        "passenger_agent": final_state["passenger_output"],
        "gate_agent": final_state["gate_output"],
        "baggage_agent": final_state["baggage_output"],
        "crew_agent": final_state["crew_output"],
        "resolution_agent": final_state["resolution_output"],
    }

    for key, out in agent_outputs.items():
        db.session.add(
            AIAgentResult(
                airport_id=disruption.airport_id,
                disruption_id=disruption.id,
                agent_key=key,
                agent_name=key.replace("_", " ").title(),
                output_json=out,
            )
        )

    res_out = final_state["resolution_output"]
    plan_id = f"RP-{disruption.airport_id}-{uuid.uuid4().hex[:5].upper()}"
    source_label = (
        f"LangGraph + Groq {Config.GROQ_MODEL}"
        if final_state.get("llm_used")
        else "LangGraph + Deterministic Operational Rules"
    )

    plan_payload = {
        "problemSummary": res_out["problemSummary"],
        "operationalImpact": res_out["operationalImpact"],
        "affectedPassengersSummary": res_out["affectedPassengersSummary"],
        "recommendedFlightChanges": res_out["recommendedFlightChanges"],
        "gateReassignment": res_out["gateReassignment"],
        "baggageHandlingInstructions": res_out["baggageHandlingInstructions"],
        "crewReassignmentRecommendations": res_out["crewReassignmentRecommendations"],
        "checklist": [
            {"id": "chk-1", "text": f"Verify stand & gate reassignment: {res_out['gateReassignment']}", "done": False},
            {"id": "chk-2", "text": f"Confirm FDTL crew compliance: {res_out['crewReassignmentRecommendations']}", "done": False},
            {"id": "chk-3", "text": "Dispatch passenger rebooking & gate advisories", "done": False},
            {"id": "chk-4", "text": f"Coordinate apron baggage handling: {res_out['baggageHandlingInstructions']}", "done": False},
            {"id": "chk-5", "text": "Human Operations Controller sign-off required", "done": False},
        ],
        "agentOutputs": agent_outputs,
    }

    recovery_plan = RecoveryPlan(
        id=plan_id,
        airport_id=disruption.airport_id,
        disruption_id=disruption.id,
        flight_number=disruption.flight_number,
        source=source_label,
        priority_level=res_out["priorityLevel"],
        decision_status="Pending Approval",
        plan_json=plan_payload,
    )
    disruption.status = "Analysed"
    db.session.add(recovery_plan)
    db.session.add(
        AuditLog(
            id=f"AUD-{uuid.uuid4().hex[:8].upper()}",
            airport_id=disruption.airport_id,
            actor="LangGraph 6-Agent Pipeline",
            action=f"Generated Recovery Plan {plan_id}",
            target=disruption.flight_number,
            decision="Pending",
        )
    )
    db.session.commit()

    return jsonify({"recoveryPlan": recovery_plan.to_dict()})


@api_bp.route("/recovery-plans/<plan_id>/decision", methods=["POST"])
def decide_recovery_plan(plan_id: str):
    plan = RecoveryPlan.query.get(plan_id)
    if not plan:
        return jsonify({"error": "Recovery plan not found"}), 404

    payload = request.get_json(silent=True) or {}
    decision = payload.get("decision", "Approved")
    if decision not in {"Approved", "Rejected"}:
        return jsonify({"error": "Decision must be Approved or Rejected"}), 400

    plan.decision_status = decision
    disruption = Disruption.query.get(plan.disruption_id)
    if disruption:
        disruption.status = "Recovered" if decision == "Approved" else "Rejected"

    db.session.add(
        AuditLog(
            id=f"AUD-{uuid.uuid4().hex[:8].upper()}",
            airport_id=plan.airport_id,
            actor="Airport Operations Controller",
            action=f"{decision} Recovery Plan {plan.id}",
            target=plan.flight_number,
            decision=decision,
        )
    )
    db.session.commit()
    return jsonify({"recoveryPlan": plan.to_dict()})


@api_bp.route("/chatbot", methods=["POST"])
def passenger_chatbot():
    payload = request.get_json(silent=True) or {}
    message = (payload.get("message") or "").strip()
    airport_id = (payload.get("airportId") or "ALL").upper()
    if not message:
        return jsonify({"error": "Message is required"}), 400

    flights = [f.to_dict() for f in _filter_by_airport(Flight, airport_id)]
    gates = [g.to_dict() for g in _filter_by_airport(Gate, airport_id)]
    bags = [b.to_dict() for b in _filter_by_airport(Baggage, airport_id)]

    q = message.lower()
    matched = next((f for f in flights if f["flightNumber"].lower() in q), None)
    if matched:
        fallback = (
            f"Flight {matched['flightNumber']} ({matched['airline']}) {matched['origin']}→{matched['destination']} "
            f"is {matched['status']}. STD {matched['scheduledDeparture']}, ETD {matched['estimatedDeparture']}, "
            f"Gate {matched['gate']} ({matched['terminal']})."
        )
    else:
        fallback = (
            "AeroNexus Passenger Assistant (Simulated Demo): I can help with flight status, gate numbers, "
            "connecting flight rebooking, baggage transfers, and QR check-in across VTZ, BOM, and HYD. "
            "Include your flight number (e.g., AI 452 or 6E 418) for specific details."
        )

    system_prompt = (
        "You are AeroNexus Passenger Support AI for Visakhapatnam (VTZ), Mumbai (BOM), and Hyderabad (HYD) airports. "
        "Clear passenger doubts concisely, politely, and accurately using ONLY the provided simulated airport state. "
        "Never invent live ATC claims.\n"
        f"Flights: {flights[:12]}\nGates: {gates[:10]}\nBaggage: {bags[:6]}"
    )
    reply = call_groq_chat(system_prompt, message, fallback)
    return jsonify({"reply": reply})


@api_bp.route("/reports/export", methods=["GET"])
def export_csv():
    kind = request.args.get("type", "audit")
    airport_id = request.args.get("airport", "ALL").upper()

    buf = io.StringIO()
    writer = csv.writer(buf)

    if kind == "flights":
        writer.writerow(["ID", "Airport", "Flight", "Airline", "Origin", "Destination", "STD", "ETD", "Status", "Gate", "DelayMins"])
        for f in _filter_by_airport(Flight, airport_id):
            writer.writerow([f.id, f.airport_id, f.flight_number, f.airline, f.origin, f.destination, f.scheduled_departure, f.estimated_departure, f.status, f.gate, f.delay_minutes])
    else:
        writer.writerow(["ID", "Airport", "Actor", "Action", "Target", "Decision", "Timestamp"])
        for l in _filter_by_airport(AuditLog, airport_id):
            writer.writerow([l.id, l.airport_id, l.actor, l.action, l.target, l.decision, l.timestamp])

    return Response(
        buf.getvalue(),
        mimetype="text/csv",
        headers={"Content-Disposition": f"attachment; filename=aeronexus-{kind}-{airport_id}.csv"},
    )