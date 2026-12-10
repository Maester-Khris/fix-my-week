"""Profile embeddings for peer matching."""

from openai import OpenAI

MODEL = "text-embedding-3-small"  # 1536 dims, matches profiles.embedding


def profile_text(bio: str, interests: list[str], goal: str) -> str:
    return f"{bio}\nInterests: {', '.join(interests)}\nGoal: {goal}"


def embed(texts: list[str], timeout: float = 30) -> list[str]:
    """One batched call. Returns pgvector literals, in input order."""
    response = OpenAI(timeout=timeout, max_retries=1).embeddings.create(model=MODEL, input=texts)
    return [str(d.embedding) for d in response.data]
