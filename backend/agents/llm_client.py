import json
import re
from typing import Any, Dict, Type

from groq import Groq
from pydantic import BaseModel, ValidationError

from config import Config


class AgentOutputSchema(BaseModel):
    summary: str
    recommendation: str


class ResolutionPlanSchema(BaseModel):
    summary: str
    recommendation: str
    priorityLevel: str
    problemSummary: str
    operationalImpact: str
    affectedPassengersSummary: str
    recommendedFlightChanges: str
    gateReassignment: str
    baggageHandlingInstructions: str
    crewReassignmentRecommendations: str


def _extract_json_block(raw: str) -> Dict[str, Any]:
    text = raw.strip()
    fence_match = re.search(r"```(?:json)?\s*(\{.*?\})\s*```", text, re.DOTALL)
    if fence_match:
        text = fence_match.group(1)
    return json.loads(text)


def call_groq_json(
    system_prompt: str,
    user_prompt: str,
    schema_cls: Type[BaseModel],
    fallback_payload: Dict[str, Any],
) -> tuple[Dict[str, Any], bool]:
    """Call Groq Llama 3.3, validate JSON against Pydantic schema, or return deterministic fallback."""
    if not Config.GROQ_API_KEY:
        return fallback_payload, False

    try:
        client = Groq(api_key=Config.GROQ_API_KEY)
        completion = client.chat.completions.create(
            model=Config.GROQ_MODEL,
            messages=[
                {
                    "role": "system",
                    "content": (
                        f"{system_prompt}\n"
                        "Respond strictly with valid JSON only. No markdown prose outside JSON."
                    ),
                },
                {"role": "user", "content": user_prompt},
            ],
            temperature=0.2,
            max_tokens=700,
        )
        raw_content = completion.choices[0].message.content or ""
        parsed = _extract_json_block(raw_content)
        validated = schema_cls(**parsed)
        merged = dict(fallback_payload)
        merged.update(validated.model_dump())
        return merged, True
    except (ValidationError, json.JSONDecodeError, Exception):
        return fallback_payload, False


def call_groq_chat(system_prompt: str, user_message: str, fallback_reply: str) -> str:
    """Conversational Groq Llama 3.3 helper for the Passenger Assistance Chatbot."""
    if not Config.GROQ_API_KEY:
        return fallback_reply

    try:
        client = Groq(api_key=Config.GROQ_API_KEY)
        completion = client.chat.completions.create(
            model=Config.GROQ_MODEL,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_message},
            ],
            temperature=0.3,
            max_tokens=320,
        )
        text = (completion.choices[0].message.content or "").strip()
        return text or fallback_reply
    except Exception:
        return fallback_reply
