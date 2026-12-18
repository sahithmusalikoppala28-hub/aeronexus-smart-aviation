from models import (
    Airline,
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


def seed_database():
    """Populate initial simulated operational data for VTZ, BOM, and HYD if database is empty."""
    if Airport.query.first() is not None:
        return

    airports = [
        Airport(
            id="VTZ",
            code="VTZ",
            name="Visakhapatnam International Airport",
            short_name="Vizag",
            city="Visakhapatnam",
            state="Andhra Pradesh",
            total_gates=10,
            operational_status="Normal",
            weather="29°C · Coastal Breeze 14 kt · Visibility 9 km",
        ),
        Airport(
            id="BOM",
            code="BOM",
            name="Chhatrapati Shivaji Maharaj International Airport",
            short_name="Mumbai",
            city="Mumbai",
            state="Maharashtra",
            total_gates=32,
            operational_status="Congested",
            weather="31°C · Gusty Crosswinds 22 kt · Heavy Rain Cell NW",
        ),
        Airport(
            id="HYD",
            code="HYD",
            name="Rajiv Gandhi International Airport",
            short_name="Hyderabad",
            city="Hyderabad",
            state="Telangana",
            total_gates=24,
            operational_status="Advisory",
            weather="27°C · Scattered Thunderstorms · Visibility 6 km",
        ),
    ]
    db.session.add_all(airports)

    airlines = [
        Airline(id="6E", name="IndiGo", airport_id="VTZ"),
        Airline(id="AI", name="Air India", airport_id="BOM"),
        Airline(id="QP", name="Akasa Air", airport_id="BOM"),
        Airline(id="IX", name="Air India Express", airport_id="HYD"),
        Airline(id="SG", name="SpiceJet", airport_id="VTZ"),
    ]
    db.session.add_all(airlines)

    flights = [
        Flight(id="FL-VTZ-101", airport_id="VTZ", flight_number="6E 418", airline="IndiGo", airline_code="6E", origin="VTZ", destination="HYD", scheduled_departure="08:15", estimated_departure="08:15", scheduled_arrival="09:30", status="On Time", gate="G3", terminal="T1", delay_minutes=0, aircraft="Airbus A320neo (VT-IVD)", passenger_count=168, baggage_count=142, crew_id="CRW-VTZ-01"),
        Flight(id="FL-VTZ-102", airport_id="VTZ", flight_number="AI 452", airline="Air India", airline_code="AI", origin="VTZ", destination="DEL", scheduled_departure="09:40", estimated_departure="10:55", scheduled_arrival="12:15", status="Delayed", gate="G5", terminal="T1", delay_minutes=75, aircraft="Airbus A321neo (VT-RTB)", passenger_count=184, baggage_count=196, crew_id="CRW-VTZ-02"),
        Flight(id="FL-VTZ-103", airport_id="VTZ", flight_number="QP 1341", airline="Akasa Air", airline_code="QP", origin="VTZ", destination="BLR", scheduled_departure="11:20", estimated_departure="11:20", scheduled_arrival="12:50", status="On Time", gate="G2", terminal="T1", delay_minutes=0, aircraft="Boeing 737 MAX 8 (VT-YAH)", passenger_count=152, baggage_count=120, crew_id="CRW-VTZ-03"),
        Flight(id="FL-VTZ-104", airport_id="VTZ", flight_number="IX 1974", airline="Air India Express", airline_code="IX", origin="VTZ", destination="BOM", scheduled_departure="13:05", estimated_departure="13:05", scheduled_arrival="15:10", status="On Time", gate="G7", terminal="T1", delay_minutes=0, aircraft="Boeing 737-800 (VT-AXN)", passenger_count=160, baggage_count=154, crew_id="CRW-VTZ-04"),
        Flight(id="FL-VTZ-105", airport_id="VTZ", flight_number="SG 3102", airline="SpiceJet", airline_code="SG", origin="VTZ", destination="MAA", scheduled_departure="14:30", estimated_departure="Cancelled", scheduled_arrival="16:00", status="Cancelled", gate="G8", terminal="T1", delay_minutes=0, aircraft="De Havilland Q400 (VT-SUD)", passenger_count=74, baggage_count=61, crew_id="CRW-VTZ-05"),

        Flight(id="FL-BOM-201", airport_id="BOM", flight_number="AI 864", airline="Air India", airline_code="AI", origin="BOM", destination="DEL", scheduled_departure="08:45", estimated_departure="10:30", scheduled_arrival="10:55", status="Delayed", gate="T2-G44", terminal="T2", delay_minutes=105, aircraft="Boeing 787-8 Dreamliner (VT-ANP)", passenger_count=242, baggage_count=280, crew_id="CRW-BOM-01"),
        Flight(id="FL-BOM-202", airport_id="BOM", flight_number="6E 5312", airline="IndiGo", airline_code="6E", origin="BOM", destination="HYD", scheduled_departure="09:20", estimated_departure="09:20", scheduled_arrival="10:50", status="On Time", gate="T1-G14", terminal="T1", delay_minutes=0, aircraft="Airbus A320neo (VT-IZK)", passenger_count=176, baggage_count=149, crew_id="CRW-BOM-02"),
        Flight(id="FL-BOM-203", airport_id="BOM", flight_number="QP 1120", airline="Akasa Air", airline_code="QP", origin="BOM", destination="BLR", scheduled_departure="10:15", estimated_departure="11:05", scheduled_arrival="11:55", status="Delayed", gate="T1-G18", terminal="T1", delay_minutes=50, aircraft="Boeing 737 MAX 8 (VT-YAC)", passenger_count=181, baggage_count=165, crew_id="CRW-BOM-03"),
        Flight(id="FL-BOM-204", airport_id="BOM", flight_number="AI 131", airline="Air India", airline_code="AI", origin="BOM", destination="LHR", scheduled_departure="12:10", estimated_departure="12:10", scheduled_arrival="17:20", status="On Time", gate="T2-G62", terminal="T2", delay_minutes=0, aircraft="Airbus A350-900 (VT-JRA)", passenger_count=298, baggage_count=342, crew_id="CRW-BOM-04"),
        Flight(id="FL-BOM-205", airport_id="BOM", flight_number="SG 162", airline="SpiceJet", airline_code="SG", origin="BOM", destination="GOI", scheduled_departure="13:30", estimated_departure="Cancelled", scheduled_arrival="14:45", status="Cancelled", gate="T1-G09", terminal="T1", delay_minutes=0, aircraft="Boeing 737-800 (VT-SLD)", passenger_count=164, baggage_count=138, crew_id="CRW-BOM-05"),
        Flight(id="FL-BOM-206", airport_id="BOM", flight_number="6E 619", airline="IndiGo", airline_code="6E", origin="DEL", destination="BOM", scheduled_departure="14:00", estimated_departure="Diverted → PNQ", scheduled_arrival="16:15", status="Diverted", gate="T2-G51", terminal="T2", delay_minutes=90, aircraft="Airbus A321neo (VT-IMN)", passenger_count=214, baggage_count=229, crew_id="CRW-BOM-06"),

        Flight(id="FL-HYD-301", airport_id="HYD", flight_number="6E 741", airline="IndiGo", airline_code="6E", origin="HYD", destination="VTZ", scheduled_departure="08:50", estimated_departure="08:50", scheduled_arrival="10:05", status="On Time", gate="G12", terminal="Main", delay_minutes=0, aircraft="Airbus A320neo (VT-ITQ)", passenger_count=172, baggage_count=134, crew_id="CRW-HYD-01"),
        Flight(id="FL-HYD-302", airport_id="HYD", flight_number="AI 542", airline="Air India", airline_code="AI", origin="HYD", destination="DEL", scheduled_departure="10:05", estimated_departure="11:25", scheduled_arrival="12:25", status="Delayed", gate="G19", terminal="Main", delay_minutes=80, aircraft="Airbus A320neo (VT-EXN)", passenger_count=169, baggage_count=178, crew_id="CRW-HYD-02"),
        Flight(id="FL-HYD-303", airport_id="HYD", flight_number="IX 2742", airline="Air India Express", airline_code="IX", origin="HYD", destination="DXB", scheduled_departure="11:45", estimated_departure="11:45", scheduled_arrival="14:30", status="On Time", gate="G28", terminal="Main", delay_minutes=0, aircraft="Boeing 737 MAX 8 (VT-BXA)", passenger_count=179, baggage_count=245, crew_id="CRW-HYD-03"),
        Flight(id="FL-HYD-304", airport_id="HYD", flight_number="QP 1518", airline="Akasa Air", airline_code="QP", origin="HYD", destination="BOM", scheduled_departure="13:15", estimated_departure="14:00", scheduled_arrival="14:50", status="Delayed", gate="G08", terminal="Main", delay_minutes=45, aircraft="Boeing 737 MAX 8 (VT-YAT)", passenger_count=158, baggage_count=141, crew_id="CRW-HYD-04"),
        Flight(id="FL-HYD-305", airport_id="HYD", flight_number="6E 908", airline="IndiGo", airline_code="6E", origin="BLR", destination="HYD", scheduled_departure="14:40", estimated_departure="Diverted → VGA", scheduled_arrival="15:55", status="Diverted", gate="G15", terminal="Main", delay_minutes=65, aircraft="Airbus A320neo (VT-IJK)", passenger_count=164, baggage_count=150, crew_id="CRW-HYD-05"),
    ]
    db.session.add_all(flights)

    gates = [
        Gate(id="GT-VTZ-1", airport_id="VTZ", gate_number="G2", terminal="T1", current_flight="QP 1341", next_flight="6E 884 (12:45)", status="Occupied", occupancy_minutes=42),
        Gate(id="GT-VTZ-2", airport_id="VTZ", gate_number="G3", terminal="T1", current_flight="6E 418", next_flight="IX 2110 (10:30)", status="Occupied", occupancy_minutes=35),
        Gate(id="GT-VTZ-3", airport_id="VTZ", gate_number="G5", terminal="T1", current_flight="AI 452", next_flight="6E 509 (11:10)", status="Conflict", occupancy_minutes=115, conflict_alert="AI 452 +75m delay overlaps with 6E 509 turnaround"),
        Gate(id="GT-VTZ-4", airport_id="VTZ", gate_number="G6", terminal="T1", current_flight=None, next_flight="AI 982 (13:45)", status="Available", occupancy_minutes=0),
        Gate(id="GT-BOM-1", airport_id="BOM", gate_number="T2-G44", terminal="T2", current_flight="AI 864", next_flight="AI 615 (10:45)", status="Conflict", occupancy_minutes=140, conflict_alert="Widebody stand blocked due to +105m inbound delay"),
        Gate(id="GT-BOM-2", airport_id="BOM", gate_number="T2-G48", terminal="T2", current_flight=None, next_flight="6E 1402 (12:30)", status="Available", occupancy_minutes=0),
        Gate(id="GT-BOM-6", airport_id="BOM", gate_number="T1-G18", terminal="T1", current_flight="QP 1120", next_flight="6E 401 (11:20)", status="Conflict", occupancy_minutes=85, conflict_alert="50m delay reduces turnaround buffer below 20m minimum"),
        Gate(id="GT-HYD-1", airport_id="HYD", gate_number="G08", terminal="Main", current_flight="QP 1518", next_flight="IX 1802 (14:20)", status="Conflict", occupancy_minutes=75, conflict_alert="Delay encroaches on IX 1802 boarding window"),
        Gate(id="GT-HYD-3", airport_id="HYD", gate_number="G14", terminal="Main", current_flight=None, next_flight="AI 840 (13:50)", status="Available", occupancy_minutes=0),
        Gate(id="GT-HYD-4", airport_id="HYD", gate_number="G19", terminal="Main", current_flight="AI 542", next_flight="6E 611 (11:50)", status="Conflict", occupancy_minutes=110, conflict_alert="Thunderstorm ground stop extending stand occupancy"),
    ]
    db.session.add_all(gates)

    passengers = [
        Passenger(id="PAX-DEMO-1001", airport_id="VTZ", name="Aarav Rao (Demo)", flight_number="AI 452", seat="14A", booking_status="Confirmed", connecting_flight="AI 101 (DEL → JFK)", category="Connecting Priority", disruption_status="At Risk (+75m)", recommended_flight="6E 418 → DEL alt"),
        Passenger(id="PAX-DEMO-1002", airport_id="VTZ", name="Meera Nair (Demo)", flight_number="AI 452", seat="03C", booking_status="Confirmed", connecting_flight="None", category="Wheelchair Assist", disruption_status="Delayed (+75m)", recommended_flight="Maintain AI 452 + Lounge"),
        Passenger(id="PAX-DEMO-1003", airport_id="VTZ", name="Rohan Sharma (Demo)", flight_number="SG 3102", seat="08F", booking_status="Rebooking Required", connecting_flight="SG 412 (MAA → CMB)", category="Standard", disruption_status="Flight Cancelled", recommended_flight="6E 418 via HYD"),
        Passenger(id="PAX-DEMO-2001", airport_id="BOM", name="Vikram Patel (Demo)", flight_number="AI 864", seat="02A", booking_status="Confirmed", connecting_flight="AI 115 (DEL → ORD)", category="VIP / Business", disruption_status="Missed Connection Risk", recommended_flight="AI 665 + Express Transfer"),
        Passenger(id="PAX-DEMO-2003", airport_id="BOM", name="Kabir Mehta (Demo)", flight_number="SG 162", seat="16E", booking_status="Rebooking Required", connecting_flight="None", category="Standard", disruption_status="Flight Cancelled", recommended_flight="6E 5312 / QP 1120"),
        Passenger(id="PAX-DEMO-3001", airport_id="HYD", name="Siddharth Reddy (Demo)", flight_number="AI 542", seat="05A", booking_status="Confirmed", connecting_flight="LH 761 (DEL → FRA)", category="Connecting Priority", disruption_status="At Risk (+80m)", recommended_flight="6E 741 + Re-protect DEL"),
    ]
    db.session.add_all(passengers)

    baggage = [
        Baggage(id="BAG-VTZ-8812", airport_id="VTZ", flight_number="AI 452", passenger_id="PAX-DEMO-1001", pnr="AX9K21", status="Rerouting", transfer_required="Yes → AI 101 (DEL)", priority="High (Tight MCT)", affected_reason="Flight Delay (+75m)", sortation_belt="VTZ-BHS-01", current_stage="Transfer Sortation", weight_kg=21.4),
        Baggage(id="BAG-VTZ-8845", airport_id="VTZ", flight_number="SG 3102", passenger_id="PAX-DEMO-1003", pnr="SG7M04", status="Exception", transfer_required="Reroute via HYD", priority="Critical", affected_reason="Flight Cancelled", sortation_belt="VTZ-BHS-03", current_stage="Offload Hold", weight_kg=16.8),
        Baggage(id="BAG-VTZ-8890", airport_id="VTZ", flight_number="6E 418", passenger_id="PAX-DEMO-1002", pnr="IN4P88", status="Cleared", transfer_required="No", priority="Normal", affected_reason="None", sortation_belt="VTZ-BHS-02", current_stage="Aircraft Loaded", weight_kg=14.2),
        Baggage(id="BAG-BOM-4401", airport_id="BOM", flight_number="AI 864", passenger_id="PAX-DEMO-2001", pnr="BM2Q55", status="Delayed", transfer_required="Yes → AI 115 (DEL)", priority="Critical", affected_reason="Flight Delay (+105m)", sortation_belt="BOM-T2-B08", current_stage="MCT Hold Bay", weight_kg=23.0),
        Baggage(id="BAG-BOM-4429", airport_id="BOM", flight_number="SG 162", passenger_id="PAX-DEMO-2003", pnr="BM8L19", status="Rerouted", transfer_required="Rebooked 6E 5312", priority="High", affected_reason="Flight Cancelled", sortation_belt="BOM-T1-B04", current_stage="Re-tagged & Synced", weight_kg=19.5),
        Baggage(id="BAG-HYD-6610", airport_id="HYD", flight_number="AI 542", passenger_id="PAX-DEMO-3001", pnr="HY6T40", status="In Transit", transfer_required="Yes → LH 761 (DEL)", priority="Critical", affected_reason="Flight Delay (+80m)", sortation_belt="HYD-BHS-05", current_stage="Priority Transfer Belt", weight_kg=20.1),
    ]
    db.session.add_all(baggage)

    crew = [
        Crew(id="CRW-VTZ-01", airport_id="VTZ", name="Capt. R. Deshmukh", assigned_flight="6E 418", role="Captain", availability="On Duty", duty_hours_used=5.5, max_duty_hours=10.0, rest_hours_completed=12.5, min_rest_required=10.0, conflict="None"),
        Crew(id="CRW-VTZ-02", airport_id="VTZ", name="Capt. S. Nair", assigned_flight="AI 452", role="Captain", availability="FDTL Warning", duty_hours_used=9.2, max_duty_hours=10.0, rest_hours_completed=10.5, min_rest_required=10.0, conflict="+75m delay pushes duty to 10.45h (Exceeds 10h DGCA FDTL)"),
        Crew(id="CRW-BOM-01", airport_id="BOM", name="Capt. A. Sengupta", assigned_flight="AI 864", role="Captain (787)", availability="FDTL Breach Risk", duty_hours_used=9.8, max_duty_hours=10.0, rest_hours_completed=11.0, min_rest_required=10.0, conflict="+105m delay breaches max duty window; mandatory standby swap required"),
        Crew(id="CRW-BOM-07", airport_id="BOM", name="Capt. K. Malhotra", assigned_flight="Standby Reserve", role="Captain (787)", availability="Available Reserve", duty_hours_used=1.5, max_duty_hours=10.0, rest_hours_completed=16.0, min_rest_required=10.0, conflict="None"),
        Crew(id="CRW-HYD-02", airport_id="HYD", name="Capt. P. Venkatesh", assigned_flight="AI 542", role="Captain", availability="FDTL Warning", duty_hours_used=8.9, max_duty_hours=10.0, rest_hours_completed=10.2, min_rest_required=10.0, conflict="+80m delay approaches 10h duty limit"),
        Crew(id="CRW-HYD-06", airport_id="HYD", name="Capt. T. Bose", assigned_flight="Standby Reserve", role="Captain (A320)", availability="Available Reserve", duty_hours_used=0.0, max_duty_hours=10.0, rest_hours_completed=18.0, min_rest_required=10.0, conflict="None"),
    ]
    db.session.add_all(crew)

    disruptions = [
        Disruption(id="DSP-101", airport_id="BOM", type="Flight delays", flight_id="FL-BOM-201", flight_number="AI 864", delay_minutes=105, affected_passengers=242, severity="Critical", impact="Widebody gate T2-G44 blocked, 48 international connections at risk, Captain FDTL limit breached.", status="Pending Review", created_at="2026-12-15 08:50"),
        Disruption(id="DSP-102", airport_id="VTZ", type="Gate conflicts", flight_id="FL-VTZ-102", flight_number="AI 452", delay_minutes=75, affected_passengers=184, severity="High", impact="Gate G5 overlap with inbound 6E 509; 19 Delhi connecting passengers require fast-track.", status="Pending Review", created_at="2026-12-15 09:15"),
        Disruption(id="DSP-103", airport_id="HYD", type="Severe weather", flight_id="FL-HYD-302", flight_number="AI 542", delay_minutes=80, affected_passengers=169, severity="High", impact="Thunderstorm cell holding departure; LH 761 transfer baggage MCT compromised.", status="Pending Review", created_at="2026-12-15 09:42"),
        Disruption(id="DSP-104", airport_id="BOM", type="Flight diversions", flight_id="FL-BOM-206", flight_number="6E 619", delay_minutes=90, affected_passengers=214, severity="Critical", impact="Inbound DEL→BOM diverted to Pune (PNQ) due to crosswinds; 34 DXB onward passengers affected.", status="Pending Review", created_at="2026-12-15 10:05"),
    ]
    db.session.add_all(disruptions)

    notifications = [
        Notification(id="NTF-01", airport_id="BOM", category="Flight Delay", flight_number="AI 864", title="AI 864 Delayed +105 mins", message="Revised ETD 10:30 IST due to late inbound aircraft and crosswind sequencing. Standby crew alerted.", timestamp="08:52"),
        Notification(id="NTF-02", airport_id="VTZ", category="Gate Change", flight_number="AI 452", title="Gate Reassignment Proposal: G5 → G6", message="Proposed gate shift for AI 452 to prevent turnaround collision with 6E 509.", status="Pending Approval", timestamp="09:18"),
        Notification(id="NTF-03", airport_id="HYD", category="Rebooking Info", flight_number="AI 542", title="Transfer Baggage & Connection Alert", message="14 DEL-bound connecting passengers flagged for priority transfer desk at HYD Terminal.", timestamp="09:45"),
    ]
    db.session.add_all(notifications)

    audit_logs = [
        AuditLog(id="AUD-01", airport_id="BOM", actor="System Seed", action="Initialised Simulated Airport Telemetry", target="VTZ/BOM/HYD", decision="Logged", timestamp="2026-12-15 08:30:00"),
        AuditLog(id="AUD-02", airport_id="BOM", actor="FDTL Rule Engine", action="Flagged Captain Duty Cap Risk", target="CRW-BOM-01", decision="Pending", timestamp="2026-12-15 08:55:19"),
    ]
    db.session.add_all(audit_logs)

    initial_plan = RecoveryPlan(
        id="RP-VTZ-01",
        airport_id="VTZ",
        disruption_id="DSP-102",
        flight_number="AI 452",
        source="LangGraph + Deterministic Operational Rules (Initial Seed)",
        priority_level="P1 – Critical",
        decision_status="Pending Approval",
        created_at="09:17",
        plan_json={
            "problemSummary": "AI 452 at VTZ experienced Gate conflicts (+75 mins), impacting 184 passengers and downstream gate/crew dependencies.",
            "operationalImpact": "Downstream propagation estimated at +94 mins. Gate G5 conflict active; FDTL duty cap breached requiring legal crew swap.",
            "affectedPassengersSummary": "184 passengers total (1 connecting profile, 2 priority assistance).",
            "recommendedFlightChanges": "Absorb 15m during turnaround via expedited ground servicing; protect downstream bank.",
            "gateReassignment": "Reassign AI 452 from G5 to open gate G6 (T1) to preserve schedule integrity.",
            "baggageHandlingInstructions": "Deploy dedicated hot-transfer baggage team for 1 priority transfer container.",
            "crewReassignmentRecommendations": "MANDATORY SWAP: Replace Capt. S. Nair before dispatch if delay extends duty beyond 10h DGCA FDTL.",
            "checklist": [
                {"id": "chk-1", "text": "Confirm G6 stand readiness with Apron Control", "done": False},
                {"id": "chk-2", "text": "Verify standby crew swap for Capt. S. Nair (Mandatory FDTL Rule)", "done": False},
                {"id": "chk-3", "text": "Dispatch rebooking & gate advisory notifications to affected passengers", "done": False},
                {"id": "chk-4", "text": "Assign priority baggage transfer runners to apron bay", "done": False},
                {"id": "chk-5", "text": "Operator sign-off required before executing operational changes", "done": False},
            ],
            "agentOutputs": {
                "flight_delay_agent": {"summary": "AI 452 (VTZ) impacted by Gate conflicts (+75m).", "recommendation": "Expedite turnaround to recover up to 15m."},
                "passenger_agent": {"summary": "184 total passengers affected; 2 priority/special-assistance profiles flagged.", "recommendation": "Prioritise connecting & wheelchair passengers."},
                "gate_agent": {"summary": "Current gate G5 faces turnaround overlap with 6E 509.", "recommendation": "Reassign AI 452 to open gate G6 (T1)."},
                "baggage_agent": {"summary": "196 total bags tracked; BAG-VTZ-8812 flagged for tight MCT.", "recommendation": "Deploy hot-transfer baggage runner team."},
                "crew_agent": {"summary": "REGULATORY BLOCK (FDTL): Projected duty 10.45h exceeds 10.0h cap.", "recommendation": "Mandatory standby crew swap required."},
                "resolution_agent": {"summary": "Coordinated P1 – Critical recovery plan synthesised across all 5 operational domains.", "recommendation": "Approve gate G6 reassignment and FDTL crew swap."},
            },
        },
    )
    db.session.add(initial_plan)

    db.session.commit()
