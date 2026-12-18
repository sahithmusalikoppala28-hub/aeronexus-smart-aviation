from typing import Any, Dict, List, TypedDict


class DisruptionGraphState(TypedDict):
    """Shared state passed sequentially across the six LangGraph AI agents."""

    disruption: Dict[str, Any]
    flight: Dict[str, Any]
    available_gates: List[Dict[str, Any]]
    passengers: List[Dict[str, Any]]
    baggage: List[Dict[str, Any]]
    assigned_crew: Dict[str, Any]
    reserve_crew: List[Dict[str, Any]]
    fdtl_check: Dict[str, Any]
    gate_rule_check: Dict[str, Any]

    # Sequential outputs from the 6 agents
    flight_delay_output: Dict[str, Any]
    passenger_output: Dict[str, Any]
    gate_output: Dict[str, Any]
    baggage_output: Dict[str, Any]
    crew_output: Dict[str, Any]
    resolution_output: Dict[str, Any]
    llm_used: bool
