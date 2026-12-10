"""Contract models (mirror shared/types.ts), ownership check and state loading."""

import os
from datetime import date, datetime
from typing import Literal
from uuid import UUID
from zoneinfo import ZoneInfo

import httpx
from fastapi import Header, HTTPException
from pydantic import BaseModel, ConfigDict, Field

import db

TZ = ZoneInfo("America/Toronto")


class Goal(BaseModel):
    id: str
    title: str
    targetDate: date


class SessionEvent(BaseModel):
    id: str
    title: str
    startsAt: datetime
    status: Literal["planned", "done", "missed"]


class Change(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    event_id: str
    from_: str = Field(alias="from")
    to: str
    title: str


class Proposal(BaseModel):
    id: str
    summary: str
    changes: list[Change]


class Reminder(BaseModel):
    id: str
    message: str
    remindAt: datetime


class State(BaseModel):
    goal: Goal
    events: list[SessionEvent]
    proposal: Proposal | None
    reminders: list[Reminder]


class TryResponse(State):
    guestId: str


class MessageResponse(State):
    message: str


class ChatRequest(BaseModel):
    text: str = Field(min_length=1, max_length=500)


class ChatMessage(BaseModel):
    role: Literal["user", "agent"]
    text: str


class ChatHistory(BaseModel):
    messages: list[ChatMessage]


class Peer(BaseModel):
    name: str
    bio: str
    interests: list[str]
    recoveryStory: str


class Peers(BaseModel):
    peers: list[Peer]


class ProposalAction(BaseModel):
    action: Literal["approve", "reject"]


class Owner(BaseModel):
    profile_id: UUID
    goal_id: UUID


class AuthUser(BaseModel):
    id: UUID
    name: str


def verify_token(authorization: str) -> AuthUser:
    """Ask Supabase Auth who the bearer token belongs to."""
    scheme, _, token = authorization.partition(" ")
    if scheme.lower() != "bearer" or not token.strip():
        raise HTTPException(401, "unknown user")
    url = os.environ.get("SUPABASE_URL", "").rstrip("/")
    key = os.environ.get("SUPABASE_PUBLISHABLE_KEY", "")
    if not url or not key:
        raise HTTPException(503, "sign-in is not configured")
    try:
        response = httpx.get(
            f"{url}/auth/v1/user",
            headers={"apikey": key, "Authorization": f"Bearer {token.strip()}"},
            timeout=10,
        )
    except (httpx.HTTPError, UnicodeError):
        raise HTTPException(502, "Could not check your sign-in. Please try again.") from None
    if response.status_code in (400, 401, 403, 404):
        raise HTTPException(401, "unknown user")
    if response.status_code != 200:
        raise HTTPException(502, "Could not check your sign-in. Please try again.")
    user = response.json()
    name = (user.get("user_metadata") or {}).get("full_name")
    return AuthUser(id=user["id"], name=str(name or "Runner")[:100])


def owner_by_auth_user(auth_user_id: UUID) -> Owner | None:
    with db.pool.connection() as conn:
        row = conn.execute(
            """select p.id as profile_id, g.id as goal_id
                 from profiles p join goals g on g.profile_id = p.id
                where p.auth_user_id = %s and not p.is_peer
                order by g.created_at limit 1""",
            (auth_user_id,),
        ).fetchone()
    return Owner(**row) if row else None


def current_owner(
    x_guest_id: str | None = Header(default=None),
    authorization: str | None = Header(default=None),
) -> Owner:
    """A bearer token wins. A guest id only reaches guest profiles, never signed-in users or peers."""
    if authorization is not None:
        owner = owner_by_auth_user(verify_token(authorization).id)
        if owner is None:
            raise HTTPException(401, "unknown user")
        return owner
    try:
        guest_id = UUID(x_guest_id or "")
    except ValueError:
        raise HTTPException(401, "unknown user") from None
    with db.pool.connection() as conn:
        row = conn.execute(
            """select p.id as profile_id, g.id as goal_id
                 from profiles p join goals g on g.profile_id = p.id
                where p.id = %s and p.auth_user_id is null and not p.is_peer
                order by g.created_at limit 1""",
            (guest_id,),
        ).fetchone()
    if row is None:
        raise HTTPException(401, "unknown user")
    return Owner(**row)


def load_state(goal_id: UUID) -> State:
    with db.pool.connection() as conn:
        goal = conn.execute(
            "select id, title, target_date from goals where id = %s", (goal_id,)
        ).fetchone()
        events = conn.execute(
            """select id, title, starts_at,
                      case when status = 'planned' and starts_at < now() then 'missed'
                           else status end as status
                 from events where goal_id = %s order by starts_at""",
            (goal_id,),
        ).fetchall()
        proposal = conn.execute(
            """select id, summary, changes from proposals
                where goal_id = %s and status = 'pending'
                order by created_at desc limit 1""",
            (goal_id,),
        ).fetchone()
        reminders = conn.execute(
            """select id, message, remind_at from reminders
                where goal_id = %s and dismissed_at is null order by remind_at""",
            (goal_id,),
        ).fetchall()
    return State(
        goal=Goal(id=str(goal["id"]), title=goal["title"], targetDate=goal["target_date"]),
        events=[
            SessionEvent(
                id=str(e["id"]),
                title=e["title"],
                startsAt=e["starts_at"].astimezone(TZ),
                status=e["status"],
            )
            for e in events
        ],
        proposal=proposal
        and Proposal(
            id=str(proposal["id"]), summary=proposal["summary"], changes=proposal["changes"]
        ),
        reminders=[
            Reminder(
                id=str(r["id"]), message=r["message"], remindAt=r["remind_at"].astimezone(TZ)
            )
            for r in reminders
        ],
    )
