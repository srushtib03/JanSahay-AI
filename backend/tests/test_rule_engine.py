import uuid
from types import SimpleNamespace
from app.engine.rule_engine import evaluate_scheme_eligibility


def _mock_scheme(verified=True, manual_review=False, rules=None):
    return SimpleNamespace(
        id=uuid.uuid4(),
        slug="test-scheme",
        name="Test Scheme",
        verification_status="verified_current" if verified else "pending_review",
        manual_review_required=manual_review,
        rules=rules or [],
    )


def _mock_rule(field_path, operator, expected_value, is_exclusion=False, description=None):
    return SimpleNamespace(
        field_path=field_path,
        operator=operator,
        expected_value=expected_value,
        is_exclusion=is_exclusion,
        description=description,
    )


def test_unverified_scheme_never_returns_potential_match():
    scheme = _mock_scheme(
        verified=False,
        manual_review=True,
        rules=[_mock_rule("is_farmer", "equals", True)],
    )
    result = evaluate_scheme_eligibility(scheme, {"is_farmer": True})
    assert result["status"] == "NEEDS_INFORMATION"
    assert result["reason"] == "scheme_pending_verification"


def test_verified_scheme_missing_field_returns_needs_information():
    scheme = _mock_scheme(
        rules=[
            _mock_rule("is_farmer", "equals", True),
            _mock_rule("owns_cultivable_land", "equals", True),
        ]
    )
    result = evaluate_scheme_eligibility(scheme, {"is_farmer": True})
    assert result["status"] == "NEEDS_INFORMATION"
    assert result["missing_fields"] == ["owns_cultivable_land"]


def test_verified_scheme_all_rules_match():
    scheme = _mock_scheme(
        rules=[
            _mock_rule("is_farmer", "equals", True),
            _mock_rule("owns_cultivable_land", "equals", True),
        ]
    )
    result = evaluate_scheme_eligibility(scheme, {"is_farmer": True, "owns_cultivable_land": True})
    assert result["status"] == "POTENTIAL_MATCH"


def test_exclusion_rule_blocks_eligibility():
    scheme = _mock_scheme(
        rules=[
            _mock_rule("is_farmer", "equals", True),
            _mock_rule("is_income_tax_payer", "equals", True, is_exclusion=True, description="Income tax payers excluded"),
        ]
    )
    result = evaluate_scheme_eligibility(scheme, {"is_farmer": True, "is_income_tax_payer": True})
    assert result["status"] == "NOT_MATCHED"
    assert "Income tax payers excluded" in result["failed_rules"]