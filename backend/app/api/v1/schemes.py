from typing import Any, Dict, List, Optional
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.engine.rule_engine import evaluate_scheme_eligibility
from app.models.scheme import Scheme, SchemeEvidence, SourceDocument

router = APIRouter(prefix="/api/v1", tags=["Schemes & Catalog"])


class EvaluateRequest(BaseModel):
    scheme_id: Optional[UUID] = None
    profile: Dict[str, Any]


@router.get("/schemes")
def list_schemes(
    state: Optional[str] = Query(None, description="Filter by state (also includes Central schemes)"),
    category: Optional[str] = Query(None, description="Filter by category, e.g. Agriculture, Education"),
    search: Optional[str] = Query(None, description="Search by scheme name or description"),
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db),
):
    query = db.query(Scheme)
    if state:
        query = query.filter((Scheme.state.ilike(state)) | (Scheme.government_level == "Central"))
    if category:
        query = query.filter(Scheme.category.ilike(category))
    if search:
        pattern = f"%{search}%"
        query = query.filter((Scheme.name.ilike(pattern)) | (Scheme.short_description.ilike(pattern)))

    total = query.count()
    schemes = query.offset(offset).limit(limit).all()

    return {
        "total": total,
        "limit": limit,
        "offset": offset,
        "items": [
            {
                "id": str(s.id),
                "slug": s.slug,
                "name": s.name,
                "government_level": s.government_level,
                "state": s.state,
                "category": s.category,
                "target_audience": s.target_audience,
                "short_description": s.short_description,
                "official_portal_url": s.official_portal_url,
                "verification_status": s.verification_status,
                "manual_review_required": s.manual_review_required,
            }
            for s in schemes
        ],
    }


@router.get("/schemes/{scheme_id}")
def get_scheme(scheme_id: UUID, db: Session = Depends(get_db)):
    scheme = db.query(Scheme).filter(Scheme.id == scheme_id).first()
    if not scheme:
        raise HTTPException(status_code=404, detail="Scheme not found")

    return {
        "id": str(scheme.id),
        "slug": scheme.slug,
        "name": scheme.name,
        "government_level": scheme.government_level,
        "state": scheme.state,
        "category": scheme.category,
        "target_audience": scheme.target_audience,
        "short_description": scheme.short_description,
        "official_portal_url": scheme.official_portal_url,
        "verification_status": scheme.verification_status,
        "manual_review_required": scheme.manual_review_required,
        "rules": [
            {
                "field_path": r.field_path,
                "operator": r.operator,
                "expected_value": r.expected_value,
                "is_exclusion": r.is_exclusion,
                "description": r.description,
            }
            for r in scheme.rules
        ],
    }


@router.get("/schemes/{scheme_id}/evidence")
def get_scheme_evidence(
    scheme_id: UUID,
    fact_type: Optional[str] = Query(None, description="benefit | eligibility | exclusion | document | step"),
    db: Session = Depends(get_db),
):
    scheme = db.query(Scheme).filter(Scheme.id == scheme_id).first()
    if not scheme:
        raise HTTPException(status_code=404, detail="Scheme not found")

    query = (
        db.query(SchemeEvidence, SourceDocument)
        .join(SourceDocument, SchemeEvidence.source_id == SourceDocument.id)
        .filter(
            SchemeEvidence.scheme_id == scheme_id,
            SchemeEvidence.approval_status == "approved",
            SourceDocument.approval_status == "approved",
        )
    )
    if fact_type:
        query = query.filter(SchemeEvidence.fact_type == fact_type)

    rows = query.all()
    return {
        "scheme_id": str(scheme.id),
        "scheme_name": scheme.name,
        "total_approved_evidence": len(rows),
        "evidence": [
            {
                "id": str(ev.id),
                "fact_type": ev.fact_type,
                "quote": ev.quote,
                "page_number": ev.page_number,
                "source_title": src.title,
                "source_url": src.source_url,
                "effective_date": src.effective_date,
            }
            for ev, src in rows
        ],
    }


@router.get("/catalog/categories")
def list_categories(db: Session = Depends(get_db)):
    rows = db.query(Scheme.category).distinct().all()
    return {"categories": sorted([r[0] for r in rows if r[0]])}


@router.get("/catalog/states")
def list_states(db: Session = Depends(get_db)):
    rows = db.query(Scheme.state).distinct().all()
    return {"states": sorted([r[0] for r in rows if r[0]])}


@router.post("/schemes/evaluate")
def evaluate_schemes(req: EvaluateRequest, db: Session = Depends(get_db)):
    if req.scheme_id:
        schemes = db.query(Scheme).filter(Scheme.id == req.scheme_id).all()
        if not schemes:
            raise HTTPException(status_code=404, detail="Scheme not found")
    else:
        schemes = db.query(Scheme).all()

    return {
        "profile": req.profile,
        "results": [evaluate_scheme_eligibility(s, req.profile) for s in schemes],
    }