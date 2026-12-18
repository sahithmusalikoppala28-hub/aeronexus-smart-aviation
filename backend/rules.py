"""Deterministic aviation operational rules that AI recommendations may NEVER override."""

MIN_TURNAROUND_BUFFER_MINUTES = 25
MIN_BAGGAGE_TRANSFER_MCT_MINUTES = 40


def evaluate_crew_fdtl(crew_member: dict | None, extra_delay_minutes: int) -> dict:
    """Enforce DGCA-aligned Flight Duty Time Limitation (FDTL) hard constraints."""
    if not crew_member:
        return {
            "compliant": True,
            "projectedDutyHours": 0.0,
            "maxDutyHours": 10.0,
            "restHoursCompleted": 12.0,
            "minRestRequired": 10.0,
            "ruleNote": "No assigned crew record found; manual crew control verification required.",
        }

    duty_used = float(crew_member.get("dutyHoursUsed", 0.0))
    max_duty = float(crew_member.get("maxDutyHours", 10.0))
    rest_done = float(crew_member.get("restHoursCompleted", 12.0))
    min_rest = float(crew_member.get("minRestRequired", 10.0))

    projected_duty = round(duty_used + (max(0, extra_delay_minutes) / 60.0), 2)
    duty_exceeded = projected_duty > max_duty
    rest_insufficient = rest_done < min_rest

    if duty_exceeded:
        note = (
            f"REGULATORY BLOCK (FDTL): Projected duty {projected_duty}h exceeds {max_duty}h limit. "
            "AI cannot override aviation duty-time regulations; mandatory reserve swap required."
        )
    elif rest_insufficient:
        note = (
            f"REGULATORY BLOCK (FDTL): Completed rest {rest_done}h is below {min_rest}h minimum. "
            "Crew ineligible for dispatch."
        )
    else:
        note = f"FDTL Compliant: Projected duty {projected_duty}h within {max_duty}h regulatory cap."

    return {
        "compliant": not duty_exceeded and not rest_insufficient,
        "projectedDutyHours": projected_duty,
        "maxDutyHours": max_duty,
        "restHoursCompleted": rest_done,
        "minRestRequired": min_rest,
        "ruleNote": note,
    }


def evaluate_gate_buffer(occupancy_minutes: int, delay_minutes: int) -> dict:
    """Deterministic turnaround separation check for gate assignments."""
    conflict = delay_minutes >= MIN_TURNAROUND_BUFFER_MINUTES or occupancy_minutes > 60
    return {
        "conflictDetected": conflict,
        "minTurnaroundBufferMinutes": MIN_TURNAROUND_BUFFER_MINUTES,
        "ruleNote": (
            f"Gate buffer below {MIN_TURNAROUND_BUFFER_MINUTES}m threshold; alternative stand recommended."
            if conflict
            else "Gate turnaround buffer nominal."
        ),
    }
