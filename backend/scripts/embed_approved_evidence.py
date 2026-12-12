import sys
from pathlib import Path

sys.path.append(str(Path(__file__).resolve().parents[1]))

from app.core.database import SessionLocal
from app.models.scheme import SchemeEvidence
from app.services.evidence_service import generate_embedding

def embed_all():
    db = SessionLocal()
    try:
        rows = (
            db.query(SchemeEvidence)
            .filter(
                SchemeEvidence.approval_status == "approved",
                SchemeEvidence.embedding.is_(None),
            )
            .all()
        )
        for ev in rows:
            ev.embedding = generate_embedding(f"{ev.fact_type}: {ev.quote}")
            print(f"Embedded [{ev.fact_type}]: {ev.quote[:50]}...")
        db.commit()
        print(f"Done. Embedded {len(rows)} evidence records.")
    finally:
        db.close()

if __name__ == "__main__":
    embed_all()