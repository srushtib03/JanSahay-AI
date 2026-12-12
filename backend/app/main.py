from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.orm import Session
from app.services.evidence_service import retrieve_approved_evidence
from app.core.config import settings
from app.core.database import get_db, init_db
from app.core.i18n import get_localized_text
from app.engine.rule_engine import evaluate_scheme_eligibility
from app.models.scheme import Scheme, SchemeEvidence, SourceDocument
from app.schemas.chat import ChatRequest, ChatResponse, SchemeResult
from app.services.gemini_service import detect_language_and_profile, generate_grounded_explanation
from app.api.v1.schemes import router as schemes_router

app = FastAPI(title="JANSAHAY AI API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in settings.cors_origins.split(",")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(schemes_router)

@app.on_event("startup")
def on_startup():
    init_db()

@app.get("/api/v1/health")
def health_check(db: Session = Depends(get_db)):
    db.execute(text("SELECT 1"))
    return {"status": "ok", "database": "connected"}



@app.post("/api/v1/chat", response_model=ChatResponse)
def chat(req: ChatRequest, db: Session = Depends(get_db)):
    detected_lang, profile = detect_language_and_profile(req.message, req.profile)
    response_language = req.language or detected_lang

    # Filter schemes by category if detected, otherwise return all starter schemes
    query = db.query(Scheme)
    if profile.get("category_interest"):
        query = query.filter(Scheme.category == profile["category_interest"])
    schemes = query.all()

    results = []
    total_approved_evidence = 0

    for scheme in schemes:
        eval_result = evaluate_scheme_eligibility(scheme, profile)

        # Fetch ONLY evidence where BOTH evidence and source_document are approved
        approved_rows = (
            db.query(SchemeEvidence, SourceDocument)
            .join(SourceDocument, SchemeEvidence.source_id == SourceDocument.id)
            .filter(
                SchemeEvidence.scheme_id == scheme.id,
                SchemeEvidence.approval_status == "approved",
                SourceDocument.approval_status == "approved",
            )
            .all()
        )
        evidence_list = retrieve_approved_evidence(
            db=db,
            scheme_id=scheme.id,
            query_text=req.message,
            top_k=5,
        )
        total_approved_evidence += len(evidence_list)
        results.append(SchemeResult(**eval_result, approved_evidence=evidence_list))

    # Decide response mode
    if not results:
        ai_status = "no_schemes_found"
        assistant_message = get_localized_text(response_language, "no_schemes_found")
    elif total_approved_evidence == 0:
        ai_status = "awaiting_approved_evidence"
        assistant_message = get_localized_text(response_language, "awaiting_approved_evidence")
    else:
        ai_status = "grounded_response"
        assistant_message = (
            generate_grounded_explanation(req.message, response_language, [r.model_dump() for r in results])
            or get_localized_text(response_language, "awaiting_approved_evidence")
        )

    return ChatResponse(
        assistant_message=assistant_message,
        ai_status=ai_status,
        response_language=response_language,
        extracted_profile=profile,
        total_approved_evidence=total_approved_evidence,
        results=results,
        notice=get_localized_text(response_language, "notice"),
    )