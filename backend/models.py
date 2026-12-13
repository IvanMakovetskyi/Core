"""Validation at the PostgreSQL boundary. Keep wire fields aligned with services/model.ts."""

from datetime import UTC, date, datetime
from typing import Annotated, Literal
from uuid import uuid4
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from pydantic import AfterValidator, BaseModel, ConfigDict, Field, model_validator


def now():
    return datetime.now(UTC).isoformat(timespec="milliseconds").replace("+00:00", "Z")


def check_day(s: str):
    if s and date.fromisoformat(s).isoformat() != s:
        raise ValueError("Expected calendar date")
    return s


def instant(s: str):
    if not s.endswith("Z") or datetime.fromisoformat(s).tzinfo is None:
        raise ValueError("Expected UTC")
    return s


def timezone(s: str):
    try:
        ZoneInfo(s)
    except ZoneInfoNotFoundError as e:
        raise ValueError("Invalid time zone") from e
    return s


Day = Annotated[str, AfterValidator(check_day)]
Stamp = Annotated[str, AfterValidator(instant)]


class Model(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True, hide_input_in_errors=True)


class Entity(Model):
    id: str = Field(default_factory=lambda: uuid4().hex, pattern=r"^[a-zA-Z0-9_-]+$")
    created: Stamp = Field(default_factory=now)
    updated: Stamp = Field(default_factory=now)
    title: str = Field(pattern=r"\S")


class Subtask(Model):
    title: str
    done: bool


class Task(Entity):
    area: Literal["Craft", "Mind", "Body", "Money", "Home", "People"] = "Craft"
    status: Literal["Inbox", "Next", "Scheduled", "Waiting", "Later", "Completed"] = (
        "Inbox"
    )
    project: str = ""
    important: bool = False
    urgency: Literal["Auto", "Urgent", "Normal"] = "Auto"
    estimate: int = Field(30, ge=1, le=1440)
    scheduled: Day = ""
    deadline: Day = ""
    dependencies: list[str] = []
    notes: list[str] = []
    details: str = ""
    waiting: str = ""
    subtasks: list[Subtask] = []
    done: Stamp | Annotated[Day, Field(min_length=10)] | Literal["undated"] | None = (
        None
    )
    category: str = ""
    column: str = ""


class Stroke(Model):
    path: str
    color: str = Field(pattern=r"^#[a-fA-F0-9]{6}$")


class Note(Entity):
    collection: str = "Notes"
    body: str = ""
    tags: list[str] = []
    source: str = ""
    properties: str = ""
    links: list[str] = []
    files: list[str] = []
    drawing: list[Stroke] = []
    interval: float = 0
    due: Day = ""


class Transaction(Entity):
    date: Day = Field(min_length=10)
    amount: int
    category: str
    repeat: Literal["None", "Weekly", "Monthly", "Yearly"]


class Project(Entity):
    goal: str


class Goal(Entity):
    target: Day
    why: str


class Capture(Entity):
    kind: str
    source: str
    state: Literal["Unprocessed", "Processed", "Archived"] = "Unprocessed"
    files: list[str] = []
    result: str = ""


class File(Entity):
    data: str = Field(pattern=r"(?i)^data:[a-z0-9.+/;=_-]*;base64,[a-z0-9+/]*={0,2}$")
    type: str


class Reminder(Entity):
    at: Stamp
    anchor: Stamp
    repeat: Literal["Once", "Daily", "Weekly", "Monthly", "Weekdays"] = "Once"
    condition: str = ""
    done: bool = False
    notified: bool = False


class Log(Entity):
    detail: str


class Event(Entity):
    start: Stamp
    end: Stamp
    block: bool
    task: str

    @model_validator(mode="after")
    def ordered(self):
        if datetime.fromisoformat(self.start) >= datetime.fromisoformat(self.end):
            raise ValueError("Invalid event interval")
        return self


class Session(Entity):
    start: Stamp
    minutes: float
    planned: float
    task: str


class Timer(Model):
    start: Stamp
    run: Stamp | None
    elapsed: float
    minutes: float = Field(gt=0)
    task: str


class Budget(Entity):
    amount: int = Field(gt=0)


class Rule(Entity):
    category: str


class Decision(Entity):
    reason: str
    alternatives: str
    outcome: str


class Review(Entity):
    text: str
    planned: float


class Automation(Entity):
    trigger: Literal["Task completed", "New capture", "Focus finished"]
    condition: str
    action: Literal["Create task", "Create reminder", "Log only"]
    enabled: bool


class Settings(Model):
    name: str = Field("Ivan", min_length=1)
    tz: Annotated[str, AfterValidator(timezone)] = "America/Los_Angeles"
    motion: bool = True
    theme: str = "Orbit"
    notify: bool = True
    mic: bool = False
    model: str = "Local commands"
    vault: str = ""
    calendar: str = ""
    telegram: str = ""
    write: Literal["Ask", "Allow", "Deny"] = "Ask"
    read: bool = True


class Habit(Model):
    id: Day = Field(min_length=10)
    morning: bool | None
    silence: bool | None
    walking: bool | None
    desire: bool | None
    teeth: bool | None
    shower: bool | None
    sleep: float | None
    perception: float | None
    productivity: float | None
    mafia: float | None
    wake: str
    bedtime: str
    word: str
    events: list[str]


class Workspace(Model):
    habits: list[Habit] = []
    version: Literal[1] = 1
    tasks: list[Task] = []
    notes: list[Note] = []
    transactions: list[Transaction] = []
    projects: list[Project] = []
    goals: list[Goal] = []
    captures: list[Capture] = []
    files: list[File] = []
    reminders: list[Reminder] = []
    history: list[Log] = []
    events: list[Event] = []
    sessions: list[Session] = []
    timer: Timer | None = None
    budgets: list[Budget] = []
    rules: list[Rule] = []
    decisions: list[Decision] = []
    reviews: list[Review] = []
    messages: list[Log] = []
    memory: list[Log] = []
    activity: list[Log] = []
    pending: list[Log] = []
    automations: list[Automation] = []
    settings: Settings = Field(default_factory=Settings)

    @model_validator(mode="after")
    def unique(self):
        for key, rows in self:
            if isinstance(rows, list) and len({r.id for r in rows}) != len(rows):
                raise ValueError(f"Duplicate ID in {key}")
        return self
