from datetime import datetime
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()


class Airport(db.Model):
    __tablename__ = "airports"
    id = db.Column(db.String(10), primary_key=True)  # VTZ, BOM, HYD
    code = db.Column(db.String(10), nullable=False, unique=True)
    name = db.Column(db.String(160), nullable=False)
    short_name = db.Column(db.String(60), nullable=False)
    city = db.Column(db.String(80), nullable=False)
    state = db.Column(db.String(80), nullable=False)
    total_gates = db.Column(db.Integer, default=10)
    operational_status = db.Column(db.String(40), default="Normal")
    weather = db.Column(db.String(200), default="")

    def to_dict(self):
        return {
            "id": self.id,
            "code": self.code,
            "name": self.name,
            "shortName": self.short_name,
            "city": self.city,
            "state": self.state,
            "totalGates": self.total_gates,
            "operationalStatus": self.operational_status,
            "weather": self.weather,
        }


class Airline(db.Model):
    __tablename__ = "airlines"
    id = db.Column(db.String(10), primary_key=True)  # 6E, AI, QP, IX, SG
    name = db.Column(db.String(100), nullable=False)
    airport_id = db.Column(db.String(10), db.ForeignKey("airports.id"), nullable=False)

    def to_dict(self):
        return {"id": self.id, "name": self.name, "airportId": self.airport_id}


class Flight(db.Model):
    __tablename__ = "flights"
    id = db.Column(db.String(30), primary_key=True)
    airport_id = db.Column(db.String(10), db.ForeignKey("airports.id"), nullable=False)
    airline_code = db.Column(db.String(10), db.ForeignKey("airlines.id"), nullable=False)
    airline = db.Column(db.String(80), nullable=False)
    flight_number = db.Column(db.String(20), nullable=False)
    origin = db.Column(db.String(10), nullable=False)
    destination = db.Column(db.String(10), nullable=False)
    scheduled_departure = db.Column(db.String(20), nullable=False)
    estimated_departure = db.Column(db.String(40), nullable=False)
    scheduled_arrival = db.Column(db.String(20), nullable=False)
    status = db.Column(db.String(30), nullable=False, default="On Time")
    gate = db.Column(db.String(20), nullable=False)
    terminal = db.Column(db.String(20), nullable=False, default="T1")
    delay_minutes = db.Column(db.Integer, default=0)
    aircraft = db.Column(db.String(100), nullable=False)
    passenger_count = db.Column(db.Integer, default=0)
    baggage_count = db.Column(db.Integer, default=0)
    crew_id = db.Column(db.String(30), nullable=True)

    def to_dict(self):
        return {
            "id": self.id,
            "airportId": self.airport_id,
            "airlineCode": self.airline_code,
            "airline": self.airline,
            "flightNumber": self.flight_number,
            "origin": self.origin,
            "destination": self.destination,
            "scheduledDeparture": self.scheduled_departure,
            "estimatedDeparture": self.estimated_departure,
            "scheduledArrival": self.scheduled_arrival,
            "status": self.status,
            "gate": self.gate,
            "terminal": self.terminal,
            "delayMinutes": self.delay_minutes,
            "aircraft": self.aircraft,
            "passengerCount": self.passenger_count,
            "baggageCount": self.baggage_count,
            "crewId": self.crew_id,
        }


class Passenger(db.Model):
    __tablename__ = "passengers"
    id = db.Column(db.String(30), primary_key=True)
    airport_id = db.Column(db.String(10), db.ForeignKey("airports.id"), nullable=False)
    name = db.Column(db.String(100), nullable=False)
    flight_number = db.Column(db.String(20), nullable=False)
    seat = db.Column(db.String(10), nullable=False)
    booking_status = db.Column(db.String(40), nullable=False)
    connecting_flight = db.Column(db.String(60), default="None")
    category = db.Column(db.String(50), default="Standard")
    disruption_status = db.Column(db.String(60), default="On Time")
    recommended_flight = db.Column(db.String(100), default="No change needed")

    def to_dict(self):
        return {
            "id": self.id,
            "airportId": self.airport_id,
            "name": self.name,
            "flightNumber": self.flight_number,
            "seat": self.seat,
            "bookingStatus": self.booking_status,
            "connectingFlight": self.connecting_flight,
            "category": self.category,
            "disruptionStatus": self.disruption_status,
            "recommendedFlight": self.recommended_flight,
        }


class Gate(db.Model):
    __tablename__ = "gates"
    id = db.Column(db.String(30), primary_key=True)
    airport_id = db.Column(db.String(10), db.ForeignKey("airports.id"), nullable=False)
    gate_number = db.Column(db.String(20), nullable=False)
    terminal = db.Column(db.String(20), nullable=False)
    current_flight = db.Column(db.String(20), nullable=True)
    next_flight = db.Column(db.String(40), nullable=True)
    status = db.Column(db.String(30), default="Available")
    occupancy_minutes = db.Column(db.Integer, default=0)
    conflict_alert = db.Column(db.String(255), nullable=True)

    def to_dict(self):
        return {
            "id": self.id,
            "airportId": self.airport_id,
            "gateNumber": self.gate_number,
            "terminal": self.terminal,
            "currentFlight": self.current_flight,
            "nextFlight": self.next_flight,
            "status": self.status,
            "occupancyMinutes": self.occupancy_minutes,
            "conflictAlert": self.conflict_alert,
        }


class Baggage(db.Model):
    __tablename__ = "baggage"
    id = db.Column(db.String(30), primary_key=True)
    airport_id = db.Column(db.String(10), db.ForeignKey("airports.id"), nullable=False)
    flight_number = db.Column(db.String(20), nullable=False)
    passenger_id = db.Column(db.String(30), db.ForeignKey("passengers.id"), nullable=False)
    status = db.Column(db.String(50), nullable=False)
    transfer_required = db.Column(db.String(80), default="No")
    priority = db.Column(db.String(40), default="Normal")
    affected_reason = db.Column(db.String(120), default="None")
    pnr = db.Column(db.String(20), nullable=True)
    sortation_belt = db.Column(db.String(40), nullable=True)
    current_stage = db.Column(db.String(80), nullable=True)
    weight_kg = db.Column(db.Float, nullable=True)

    def to_dict(self):
        return {
            "id": self.id,
            "bagTag": self.id,
            "airportId": self.airport_id,
            "flightNumber": self.flight_number,
            "passengerId": self.passenger_id,
            "pnr": self.pnr or f"PNR-{self.passenger_id.split('-')[-1]}",
            "status": self.status,
            "transferRequired": self.transfer_required,
            "priority": self.priority,
            "affectedReason": self.affected_reason,
            "sortationBelt": self.sortation_belt or f"{self.airport_id}-BHS-02",
            "currentStage": self.current_stage or (self.transfer_required if self.transfer_required != "No" else "Loaded / Synced"),
            "weight": f"{self.weight_kg:.1f} kg" if self.weight_kg is not None else "18.5 kg",
        }


class Crew(db.Model):
    __tablename__ = "crew"
    id = db.Column(db.String(30), primary_key=True)
    airport_id = db.Column(db.String(10), db.ForeignKey("airports.id"), nullable=False)
    name = db.Column(db.String(100), nullable=False)
    assigned_flight = db.Column(db.String(40), nullable=False)
    role = db.Column(db.String(50), nullable=False)
    availability = db.Column(db.String(50), nullable=False)
    duty_hours_used = db.Column(db.Float, default=0.0)
    max_duty_hours = db.Column(db.Float, default=10.0)
    rest_hours_completed = db.Column(db.Float, default=12.0)
    min_rest_required = db.Column(db.Float, default=10.0)
    conflict = db.Column(db.String(255), default="None")

    def to_dict(self):
        return {
            "id": self.id,
            "airportId": self.airport_id,
            "name": self.name,
            "assignedFlight": self.assigned_flight,
            "role": self.role,
            "availability": self.availability,
            "dutyHoursUsed": self.duty_hours_used,
            "maxDutyHours": self.max_duty_hours,
            "restHoursCompleted": self.rest_hours_completed,
            "minRestRequired": self.min_rest_required,
            "conflict": self.conflict,
        }


class Disruption(db.Model):
    __tablename__ = "disruptions"
    id = db.Column(db.String(30), primary_key=True)
    airport_id = db.Column(db.String(10), db.ForeignKey("airports.id"), nullable=False)
    type = db.Column(db.String(60), nullable=False)
    flight_id = db.Column(db.String(30), db.ForeignKey("flights.id"), nullable=False)
    flight_number = db.Column(db.String(20), nullable=False)
    delay_minutes = db.Column(db.Integer, default=0)
    affected_passengers = db.Column(db.Integer, default=0)
    severity = db.Column(db.String(30), default="Moderate")
    impact = db.Column(db.Text, nullable=False)
    status = db.Column(db.String(30), default="Pending Review")
    created_at = db.Column(db.String(30), default=lambda: datetime.utcnow().strftime("%Y-%m-%d %H:%M"))

    def to_dict(self):
        return {
            "id": self.id,
            "airportId": self.airport_id,
            "type": self.type,
            "flightId": self.flight_id,
            "flightNumber": self.flight_number,
            "delayMinutes": self.delay_minutes,
            "affectedPassengers": self.affected_passengers,
            "severity": self.severity,
            "impact": self.impact,
            "status": self.status,
            "createdAt": self.created_at,
        }


class AIAgentResult(db.Model):
    __tablename__ = "ai_agent_results"
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    airport_id = db.Column(db.String(10), db.ForeignKey("airports.id"), nullable=False)
    disruption_id = db.Column(db.String(30), db.ForeignKey("disruptions.id"), nullable=False)
    agent_key = db.Column(db.String(50), nullable=False)
    agent_name = db.Column(db.String(80), nullable=False)
    output_json = db.Column(db.JSON, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)


class RecoveryPlan(db.Model):
    __tablename__ = "recovery_plans"
    id = db.Column(db.String(30), primary_key=True)
    airport_id = db.Column(db.String(10), db.ForeignKey("airports.id"), nullable=False)
    disruption_id = db.Column(db.String(30), db.ForeignKey("disruptions.id"), nullable=False)
    flight_number = db.Column(db.String(20), nullable=False)
    source = db.Column(db.String(120), nullable=False)
    priority_level = db.Column(db.String(40), nullable=False)
    decision_status = db.Column(db.String(30), default="Pending Approval")
    plan_json = db.Column(db.JSON, nullable=False)
    created_at = db.Column(db.String(30), default=lambda: datetime.utcnow().strftime("%H:%M"))

    def to_dict(self):
        data = dict(self.plan_json or {})
        data.update(
            {
                "id": self.id,
                "airportId": self.airport_id,
                "disruptionId": self.disruption_id,
                "flightNumber": self.flight_number,
                "source": self.source,
                "priorityLevel": self.priority_level,
                "decisionStatus": self.decision_status,
                "createdAt": self.created_at,
            }
        )
        return data


class Notification(db.Model):
    __tablename__ = "notifications"
    id = db.Column(db.String(30), primary_key=True)
    airport_id = db.Column(db.String(10), db.ForeignKey("airports.id"), nullable=False)
    category = db.Column(db.String(50), nullable=False)
    flight_number = db.Column(db.String(20), nullable=False)
    title = db.Column(db.String(160), nullable=False)
    message = db.Column(db.Text, nullable=False)
    channel = db.Column(db.String(80), default="Simulated Ops/Passenger Feed")
    status = db.Column(db.String(50), default="Sent (Simulated)")
    timestamp = db.Column(db.String(20), default=lambda: datetime.utcnow().strftime("%H:%M"))

    def to_dict(self):
        return {
            "id": self.id,
            "airportId": self.airport_id,
            "category": self.category,
            "flightNumber": self.flight_number,
            "title": self.title,
            "message": self.message,
            "channel": self.channel,
            "status": self.status,
            "timestamp": self.timestamp,
        }


class AuditLog(db.Model):
    __tablename__ = "audit_logs"
    id = db.Column(db.String(30), primary_key=True)
    airport_id = db.Column(db.String(10), db.ForeignKey("airports.id"), nullable=False)
    actor = db.Column(db.String(80), nullable=False)
    action = db.Column(db.String(200), nullable=False)
    target = db.Column(db.String(60), nullable=False)
    decision = db.Column(db.String(40), nullable=False)
    timestamp = db.Column(db.String(30), default=lambda: datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S"))

    def to_dict(self):
        return {
            "id": self.id,
            "airportId": self.airport_id,
            "actor": self.actor,
            "action": self.action,
            "target": self.target,
            "decision": self.decision,
            "timestamp": self.timestamp,
        }
