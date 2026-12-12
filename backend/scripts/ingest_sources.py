import argparse
import io
import re
import sys
from pathlib import Path
from urllib.parse import urlparse

import requests
from pypdf import PdfReader

sys.path.append(str(Path(__file__).resolve().parents[1]))

from app.core.database import SessionLocal
from app.models.scheme import Scheme, SourceDocument, SchemeEvidence

ALLOWED_DOMAINS = (".gov.in", ".nic.in")

FACT_KEYWORDS = [
    ("exclusion", ["excluded", "not eligible", "ineligible", "except", "barring"]),
    ("document", ["document", "aadhaar", "bank account", "certificate", "land record", "domicile"]),
    ("benefit", ["₹", "rs.", "rupees", "installment", "allowance", "financial assistance", "subsidy"]),
    ("step", ["apply", "portal", "registration", "register", "submit", "online"]),
    ("eligibility", ["eligible", "eligibility", "must be", "criteria", "income", "resident", "farmer", "student"]),
]


def classify_sentence(sentence: str) -> str | None:
    lower = sentence.lower()
    for fact_type, keywords in FACT_KEYWORDS:
        if any(k in lower for k in keywords):
            return fact_type
    return None


def extract_candidates_from_pdf(pdf_bytes: bytes) -> list[dict]:
    reader = PdfReader(io.BytesIO(pdf_bytes))
    candidates = []
    seen = set()

    for page_idx, page in enumerate(reader.pages, start=1):
        text = page.extract_text() or ""
        # Split into clean sentences
        sentences = re.split(r"(?<=[.!?])\s+", re.sub(r"\s+", " ", text).strip())
        for s in sentences:
            if len(s) < 40 or len(s) > 500:
                continue
            fact_type = classify_sentence(s)
            if not fact_type:
                continue
            key = s.lower()
            if key in seen:
                continue
            seen.add(key)
            candidates.append({"fact_type": fact_type, "quote": s, "page_number": page_idx})

    return candidates


def ingest_pdf(
    scheme_slug: str,
    url: str,
    title: str,
    effective_date: str | None,
    apply: bool,
    insecure: bool = False,
):
    host = urlparse(url).hostname or ""
    if not host.endswith(ALLOWED_DOMAINS):
        print(f"Blocked: '{host}' is not an allowed government domain ({ALLOWED_DOMAINS}).")
        return

    print(f"Fetching {url}...")
    if insecure:
        import urllib3
        urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)

    resp = requests.get(url, timeout=30, verify=not insecure)
    resp.raise_for_status()

    if not resp.content.startswith(b"%PDF"):
        print("Error: URL did not return a valid PDF file.")
        return

    candidates = extract_candidates_from_pdf(resp.content)
    print(f"Extracted {len(candidates)} candidate evidence records.")

    if not apply:
        print("\n--- PREVIEW MODE (first 5 records; pass --apply to save to DB) ---")
        for c in candidates[:5]:
            print(f"[Page {c['page_number']} | {c['fact_type']}] {c['quote']}\n")
        return

    db = SessionLocal()
    try:
        scheme = db.query(Scheme).filter(Scheme.slug == scheme_slug).first()
        if not scheme:
            print(f"Scheme '{scheme_slug}' not found in DB.")
            return

        source = SourceDocument(
            scheme_id=scheme.id,
            title=title,
            source_url=url,
            document_type="pdf",
            effective_date=effective_date,
            approval_status="pending_review",
        )
        db.add(source)
        db.flush()

        for c in candidates:
            db.add(
                SchemeEvidence(
                    scheme_id=scheme.id,
                    source_id=source.id,
                    fact_type=c["fact_type"],
                    quote=c["quote"],
                    page_number=c["page_number"],
                    approval_status="pending_review",
                )
            )

        db.commit()
        print(f"Saved source and {len(candidates)} pending_review evidence records for '{scheme_slug}'.")
    finally:
        db.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Ingest an official government PDF into pending_review.")
    parser.add_argument("--scheme", required=True, help="Scheme slug (e.g., pm-kisan)")
    parser.add_argument("--url", required=True, help="Official .gov.in or .nic.in PDF URL")
    parser.add_argument("--title", required=True, help="Document title")
    parser.add_argument("--effective-date", default=None, help="Optional effective date (YYYY-MM-DD)")
    parser.add_argument("--apply", action="store_true", help="Write to PostgreSQL (default is preview only)")
    parser.add_argument("--insecure", action="store_true", help="Skip SSL verification for .gov.in sites")
    args = parser.parse_args()

    ingest_pdf(
        args.scheme,
        args.url,
        args.title,
        args.effective_date,
        args.apply,
        args.insecure,
    )
    