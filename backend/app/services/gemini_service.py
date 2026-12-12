import json
from typing import Any, Dict, List
from google import genai
from app.core.config import settings

def _get_client():
    if not settings.gemini_api_key or settings.gemini_api_key == "your_gemini_api_key_here":
        return None
    return genai.Client(api_key=settings.gemini_api_key)

def detect_language_and_profile(message: str, existing_profile: Dict[str, Any] | None = None) -> tuple[str, Dict[str, Any]]:
    """Extract language and structured citizen profile using Gemini (with safe fallback)."""
    profile = dict(existing_profile or {})
    client = _get_client()

    if client is None:
        # Lightweight keyword fallback if GEMINI_API_KEY is not set yet
        lang = "Marathi" if any(w in message for w in ["मी", "आहे", "शेतकरी", "योजना"]) else (
            "Hindi" if any(w in message for w in ["मैं", "हूँ", "किसान"]) else "English"
        )
        if any(w in message.lower() for w in ["शेतकरी", "किसान", "farmer"]):
            profile["is_farmer"] = True
            profile["category_interest"] = "Agriculture"
        if any(w in message.lower() for w in ["विद्यार्थी", "छात्र", "student"]):
            profile["is_student"] = True
            profile["category_interest"] = "Education"
        if any(w in message.lower() for w in ["महाराष्ट्र", "maharashtra"]):
            profile["state"] = "Maharashtra"
        return lang, profile

    prompt = f"""
Extract the citizen's language and profile from this message.
IMPORTANT: Only set a field if the citizen EXPLICITLY states it. NEVER assume or infer unstated facts (for example, do not assume a farmer owns cultivable land or lives in a rural area unless explicitly mentioned). Return null for anything not explicitly stated.
Return ONLY valid JSON with keys:
- "language": one of "Marathi", "Hindi", "English"
- "state": string or null (e.g., "Maharashtra")
- "is_farmer": boolean or null
- "is_student": boolean or null
- "owns_cultivable_land": boolean or null
- "area_type": "urban" or "rural" or null
- "category_interest": one of "Agriculture", "Education", "Housing", or null

Message: "{message}"
"""
    try:
        resp = client.models.generate_content(
            model=settings.gemini_model,
            contents=prompt,
            config={"response_mime_type": "application/json"},
        )
        data = json.loads(resp.text)
        lang = data.pop("language", "English")
        for k, v in data.items():
            if v is not None:
                profile[k] = v
        return lang, profile
    except Exception:
        return "English", profile

def generate_grounded_explanation(
    message: str,
    language: str,
    results: List[Dict[str, Any]],
) -> str | None:
    """Explain ONLY the rule engine results and approved evidence in the requested language."""
    client = _get_client()
    if client is None:
        return None

    prompt = f"""
You are JANSAHAY AI, a helpful Indian government scheme assistant.
Answer the citizen strictly in {language}.
Rules:
1. NEVER invent eligibility, benefits, documents, or deadlines.
2. Preserve the exact eligibility status from the rule engine (e.g., NEEDS_INFORMATION is NOT confirmed eligibility).
3. Only cite facts present in the approved_evidence provided below.
4. Keep the explanation simple, clear, and citizen-friendly.

Citizen question: {message}
Structured results and approved evidence:
{json.dumps(results, ensure_ascii=False)}
"""
    resp = client.models.generate_content(
        model=settings.gemini_model,
        contents=prompt,
    )
    return resp.text.strip()