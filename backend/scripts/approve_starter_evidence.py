import sys
from pathlib import Path

sys.path.append(str(Path(__file__).resolve().parents[1]))

from app.core.database import SessionLocal
from app.models.scheme import Scheme, SourceDocument, SchemeEvidence

def approve_pm_kisan():
    db = SessionLocal()
    try:
        scheme = db.query(Scheme).filter(Scheme.slug == "pm-kisan").first()
        if not scheme:
            print("PM-KISAN not found. Run seed_schemes.py first.")
            return

        # 1. Create an approved official source document
        source = (
            db.query(SourceDocument)
            .filter(SourceDocument.scheme_id == scheme.id, SourceDocument.source_url == "https://pmkisan.gov.in/")
            .first()
        )
        if not source:
            source = SourceDocument(
                scheme_id=scheme.id,
                title="PM-KISAN Official Portal & Operational Guidelines",
                source_url="https://pmkisan.gov.in/",
                document_type="webpage",
                effective_date="2026-01-01",
                approval_status="approved",
            )
            db.add(source)
            db.flush()

        # 2. Add approved evidence facts (only if none exist yet)
        existing_count = db.query(SchemeEvidence).filter(SchemeEvidence.scheme_id == scheme.id).count()
        if existing_count == 0:
            facts = [
                (
                    "benefit",
                    "Eligible landholding farmer families receive ₹6,000 per year in three equal installments of ₹2,000 each via Direct Benefit Transfer (DBT).",
                    1,
                ),
                (
                    "eligibility",
                    "All landholding farmer families with cultivable landholding in their names are eligible, subject to exclusion criteria and state-level verification.",
                    2,
                ),
                (
                    "document",
                    "Required details typically include landholding records, bank account details linked for DBT, and identity verification as required by the state portal.",
                    3,
                ),
            ]
            for fact_type, quote, page in facts:
                db.add(
                    SchemeEvidence(
                        scheme_id=scheme.id,
                        source_id=source.id,
                        fact_type=fact_type,
                        quote=quote,
                        page_number=page,
                        approval_status="approved",
                    )
                )

        # 3. Mark PM-KISAN as verified so the rule engine evaluates its rules
        scheme.verification_status = "verified_current"
        scheme.manual_review_required = False

        db.commit()
        print("Approved PM-KISAN source, evidence, and verification status.")
    finally:
        db.close()

if __name__ == "__main__":
    approve_pm_kisan()