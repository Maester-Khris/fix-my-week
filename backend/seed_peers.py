"""Replace the seeded peers with seed/peers.json (fictional people). Safe to re-run."""

import json
import os
from pathlib import Path

import psycopg

from embeddings import embed, profile_text


def main() -> None:
    peers = json.loads((Path(__file__).parent / "seed" / "peers.json").read_text())
    vectors = embed([profile_text(p["bio"], p["interests"], p["goal"]) for p in peers])
    # One transaction: a failed insert keeps the old peers.
    with psycopg.connect(os.environ["DATABASE_URL"], prepare_threshold=None) as conn:
        conn.execute("delete from profiles where is_peer")
        for p, vector in zip(peers, vectors, strict=True):
            conn.execute(
                """insert into profiles (name, bio, interests, is_peer, recovery_story, embedding)
                   values (%s, %s, %s, true, %s, %s::vector)""",
                (p["name"], p["bio"], p["interests"], p["recovery_story"], vector),
            )
    print(f"seeded {len(peers)} peers")


if __name__ == "__main__":
    main()
