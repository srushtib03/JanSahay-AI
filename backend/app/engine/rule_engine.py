from typing import Any, Dict, List
from app.models.scheme import Scheme

def _get_nested_value(data: Dict[str, Any], field_path: str) -> Any:
    """Safely read nested keys like 'family.annual_income' from a citizen profile."""
    current = data
    for key in field_path.split("."):
        if not isinstance(current, dict) or key not in current:
            return None
        current = current[key]
    return current

def _evaluate_operator(actual: Any, operator: str, expected: Any) -> bool:
    if operator == "exists":
        return (actual is not None) is bool(expected)
    if operator == "equals":
        if isinstance(actual, str) and isinstance(expected, str):
            return actual.strip().lower() == expected.strip().lower()
        return actual == expected
    if operator == "not_equals":
        if isinstance(actual, str) and isinstance(expected, str):
            return actual.strip().lower() != expected.strip().lower()
        return actual != expected
    if operator == "less_than":
        return actual < expected
    if operator == "greater_than":
        return actual > expected
    if operator == "less_than_or_equal":
        return actual <= expected
    if operator == "greater_than_or_equal":
        return actual >= expected
    if operator == "in":
        return actual in expected
    if operator == "contains":
        return expected in actual
    raise ValueError(f"Unsupported operator: {operator}")

def evaluate_scheme_eligibility(scheme: Scheme, profile: Dict[str, Any]) -> Dict[str, Any]:
    """
    Deterministically evaluate a citizen's profile against a scheme's rules.
    Returns: POTENTIAL_MATCH | NEEDS_INFORMATION | NOT_MATCHED
    """
    # Non-negotiable safety check: never confirm eligibility on unverified rules
    if scheme.verification_status != "verified_current" or scheme.manual_review_required:
        return {
            "scheme_id": str(scheme.id),
            "scheme_slug": scheme.slug,
            "scheme_name": scheme.name,
            "status": "NEEDS_INFORMATION",
            "reason": "scheme_pending_verification",
            "matched_rules": [],
            "failed_rules": [],
            "missing_fields": [r.field_path for r in scheme.rules],
        }

    matched_rules: List[str] = []
    failed_rules: List[str] = []
    missing_fields: List[str] = []

    for rule in scheme.rules:
        actual = _get_nested_value(profile, rule.field_path)

        if actual is None and rule.operator != "exists":
            missing_fields.append(rule.field_path)
            continue

        passed = _evaluate_operator(actual, rule.operator, rule.expected_value)

        # If it's an exclusion rule, matching it means the citizen is NOT eligible
        if rule.is_exclusion:
            if passed:
                failed_rules.append(rule.description or f"Excluded by {rule.field_path}")
            else:
                matched_rules.append(rule.description or f"Not excluded by {rule.field_path}")
        else:
            if passed:
                matched_rules.append(rule.description or f"Matched {rule.field_path}")
            else:
                failed_rules.append(rule.description or f"Failed {rule.field_path}")

    if failed_rules:
        status = "NOT_MATCHED"
    elif missing_fields:
        status = "NEEDS_INFORMATION"
    else:
        status = "POTENTIAL_MATCH"

    return {
        "scheme_id": str(scheme.id),
        "scheme_slug": scheme.slug,
        "scheme_name": scheme.name,
        "status": status,
        "reason": "evaluated_verified_rules",
        "matched_rules": matched_rules,
        "failed_rules": failed_rules,
        "missing_fields": missing_fields,
    }