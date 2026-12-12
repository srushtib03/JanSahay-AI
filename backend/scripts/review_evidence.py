import argparse
import sys
from pathlib import Path

sys.path.append(str(Path(__file__).resolve().parents[1]))

from app.core.database import SessionLocal
from app.models.scheme import Scheme, SchemeEvidence, SourceDocument
from app.services.evidence_service import generate_embedding


def review(scheme_slug: str):
    db = SessionLocal()
    try:
        scheme = db.query(Scheme).filter(Scheme.slug == scheme_slug).first()
        if not scheme:
            print(f"Scheme '{scheme_slug}' not found.")
            return

        pending = (
            db.query(SchemeEvidence, SourceDocument)
            .join(SourceDocument, SchemeEvidence.source_id == SourceDocument.id)
            .filter(
                SchemeEvidence.scheme_id == scheme.id,
                SchemeEvidence.approval_status == "pending_review",
            )
            .all()
        )

        if not pending:
            print(f"No pending_review evidence for '{scheme_slug}'.")
            return

        print(f"Found {len(pending)} pending records for {scheme.name}.")
        print("Commands: [a]pprove, [r]eject, [s]kip, [q]uit\n")

        approved_count = 0
        for idx, (ev, src) in enumerate(pending, start=1):
            print(f"--- ({idx}/{len(pending)}) Page {ev.page_number} | {ev.fact_type.upper()} ---")
            print(f"Source: {src.title} ({src.source_url})")
            print(f"Quote : {ev.quote}\n")

            choice = input("Action [a/r/s/q]: ").strip().lower()
            if choice == "q":
                break
            elif choice == "a":
                ev.approval_status = "approved"
                src.approval_status = "approved"
                ev.embedding = generate_embedding(f"{ev.fact_type}: {ev.quote}")
                approved_count += 1
                print("-> Approved & embedded.\n")
            elif choice == "r":
                ev.approval_status = "rejected"
                print("-> Rejected.\n")
            else:
                print("-> Skipped.\n")

        db.commit()
        print(f"Review session saved. Approved {approved_count} new evidence records.")
    finally:
        db.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Review and approve pending scheme evidence.")
    parser.add_argument("--scheme", required=True, help="Scheme slug (e.g., pm-kisan)")
    args = parser.parse_args()
    review(args.scheme)