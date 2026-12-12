import sys
from pathlib import Path

sys.path.append(str(Path(__file__).resolve().parents[1]))

from app.core.database import SessionLocal, init_db
from app.models.scheme import Scheme, EligibilityRule

STARTER_SCHEMES = [
    {
        "slug": "pm-kisan",
        "name": "Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)",
        "government_level": "Central",
        "state": None,
        "category": "Agriculture",
        "target_audience": "Landholding farmer families",
        "short_description": "Income support scheme for eligible landholding farmer families across India.",
        "official_portal_url": "https://pmkisan.gov.in/",
        "rules": [
            {"field_path": "is_farmer", "operator": "equals", "expected_value": True, "description": "Applicant must be a farmer"},
            {"field_path": "owns_cultivable_land", "operator": "equals", "expected_value": True, "description": "Family must own cultivable land"},
        ],
    },
    {
        "slug": "mahadbt-maintenance-allowance",
        "name": "Maintenance Allowance for Students Studying in Professional Courses",
        "government_level": "State",
        "state": "Maharashtra",
        "category": "Education",
        "target_audience": "Professional-course students in Maharashtra",
        "short_description": "Maintenance allowance for eligible students enrolled in professional courses in Maharashtra.",
        "official_portal_url": "https://mahadbt.maharashtra.gov.in/",
        "rules": [
            {"field_path": "state", "operator": "equals", "expected_value": "Maharashtra", "description": "Must be a resident of Maharashtra"},
            {"field_path": "is_student", "operator": "equals", "expected_value": True, "description": "Applicant must be a student"},
        ],
    },
    {
        "slug": "pmay-urban-2",
        "name": "Pradhan Mantri Awas Yojana – Urban 2.0",
        "government_level": "Central",
        "state": None,
        "category": "Housing",
        "target_audience": "Urban EWS/LIG/MIG families without a pucca house",
        "short_description": "Financial assistance for eligible urban households to construct or purchase a house.",
        "official_portal_url": "https://pmay-urban.gov.in/",
        "rules": [
            {"field_path": "area_type", "operator": "equals", "expected_value": "urban", "description": "Applicant must reside in an urban area"},
        ],
    },
]

def seed():
    init_db()
    db = SessionLocal()
    try:
        for item in STARTER_SCHEMES:
            existing = db.query(Scheme).filter(Scheme.slug == item["slug"]).first()
            if existing:
                print(f"Skipping existing scheme: {item['slug']}")
                continue

            rules_data = item.pop("rules")
            scheme = Scheme(**item, verification_status="pending_review", manual_review_required=True)
            db.add(scheme)
            db.flush()

            for rule in rules_data:
                db.add(EligibilityRule(scheme_id=scheme.id, **rule))

            print(f"Seeded: {scheme.name}")
        db.commit()
    finally:
        db.close()

if __name__ == "__main__":
    seed()