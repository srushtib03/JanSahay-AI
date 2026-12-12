from typing import Any, Dict, List, Optional
from google import genai
from google.genai import types
from sqlalchemy.orm import Session
from app.core.config import settings
from app.models.scheme import SchemeEvidence, SourceDocument

EMBEDDING_MODEL = "gemini-embedding-001"

def generate_embedding(text: str) -> Optional[List[float]]:
    """Generate a 768-dim vector embedding using Gemini, falling back safely on error."""
    if not settings.gemini_api_key or settings.gemini_api_key == "your_gemini_api_key_here":
        return None
    try:
        client = genai.Client(api_key=settings.gemini_api_key)
        resp = client.models.embed_content(
            model=EMBEDDING_MODEL,
            contents=text,
            config=types.EmbedContentConfig(output_dimensionality=768),
        )
        return resp.embeddings[0].values
    except Exception as e:
        print(f"Embedding fallback triggered: {e}")
        return None

def retrieve_approved_evidence(
    db: Session,
    scheme_id,
    query_text: str,
    top_k: int = 5,
    fact_type: Optional[str] = None,
) -> List[Dict[str, Any]]:
    """
    Retrieve ONLY approved evidence (from approved sources) ranked by pgvector cosine similarity.
    Falls back to standard query if embeddings are not yet populated.
    """
    base_query = (
        db.query(SchemeEvidence, SourceDocument)
        .join(SourceDocument, SchemeEvidence.source_id == SourceDocument.id)
        .filter(
            SchemeEvidence.scheme_id == scheme_id,
            SchemeEvidence.approval_status == "approved",
            SourceDocument.approval_status == "approved",
        )
    )

    if fact_type:
        base_query = base_query.filter(SchemeEvidence.fact_type == fact_type)

    query_embedding = generate_embedding(query_text)
    if query_embedding is not None:
        # Rank by cosine distance (<=>) using pgvector
        rows = (
            base_query.filter(SchemeEvidence.embedding.isnot(None))
            .order_by(SchemeEvidence.embedding.cosine_distance(query_embedding))
            .limit(top_k)
            .all()
        )
        # Fallback if rows exist without embeddings yet
        if not rows:
            rows = base_query.limit(top_k).all()
    else:
        rows = base_query.limit(top_k).all()

    return [
        {
            "fact_type": ev.fact_type,
            "quote": ev.quote,
            "page_number": ev.page_number,
            "source_title": src.title,
            "source_url": src.source_url,
        }
        for ev, src in rows
    ]