from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_health_endpoint():
    resp = client.get("/api/v1/health")
    assert resp.status_code == 200
    assert resp.json()["status"] == "ok"


def test_list_schemes_and_catalog():
    schemes = client.get("/api/v1/schemes")
    assert schemes.status_code == 200
    assert schemes.json()["total"] >= 3

    cats = client.get("/api/v1/catalog/categories")
    assert cats.status_code == 200
    assert "Agriculture" in cats.json()["categories"]


def test_chat_marathi_farmer():
    resp = client.post(
        "/api/v1/chat",
        json={"message": "मी महाराष्ट्रातील शेतकरी आहे. मला कोणत्या सरकारी योजनांचा लाभ मिळू शकतो?"},
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["response_language"] == "Marathi"
    assert data["extracted_profile"].get("is_farmer") is True
    assert len(data["results"]) >= 1


def test_chat_hindi_student():
    resp = client.post(
        "/api/v1/chat",
        json={"message": "मैं महाराष्ट्र का छात्र हूँ, मुझे कौन सी योजना मिल सकती है?"},
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["response_language"] == "Hindi"