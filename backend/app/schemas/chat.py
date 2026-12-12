from typing import Any, Dict, List, Optional
from pydantic import BaseModel

class ChatRequest(BaseModel):
    message: str
    language: Optional[str] = None          # "Marathi" | "Hindi" | "English" (auto-detected if omitted)
    profile: Optional[Dict[str, Any]] = None

class SchemeResult(BaseModel):
    scheme_id: str
    scheme_slug: str
    scheme_name: str
    status: str                             # POTENTIAL_MATCH | NEEDS_INFORMATION | NOT_MATCHED
    reason: str
    matched_rules: List[str]
    failed_rules: List[str]
    missing_fields: List[str]
    approved_evidence: List[Dict[str, Any]]

class ChatResponse(BaseModel):
    assistant_message: str
    ai_status: str                          # grounded_response | awaiting_approved_evidence | no_schemes_found
    response_language: str
    extracted_profile: Dict[str, Any]
    total_approved_evidence: int
    results: List[SchemeResult]
    notice: str