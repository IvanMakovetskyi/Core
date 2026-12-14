"""Validation at the PostgreSQL boundary. Keep wire fields aligned with services/model.ts."""

import re
from datetime import UTC, date, datetime, timedelta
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


CLOCK = r"(?:[01]?\d|2[0-3]):[0-5]\d"
PREFIX = re.compile(rf"^({CLOCK})(?:[ \t]*[-–—][ \t]*({CLOCK}))?[ \t]+")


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
    sourcePath: str = ""
    timePrefix: str = ""
    startsAt: Stamp | None = None
    endsAt: Stamp | None = None

    @model_validator(mode="after")
    def separate_time(self):
        if m := PREFIX.match(self.title):
            if self.title[m.end() :].strip():
                self.timePrefix = m[0]
                self.title = self.title[m.end() :].strip()
        if self.timePrefix and not PREFIX.fullmatch(self.timePrefix):
            raise ValueError("Invalid task interval")
        return self

    def place(self, zone):
        self.startsAt = self.endsAt = None
        if not (m := PREFIX.fullmatch(self.timePrefix)):
            return
        anchor = (
            self.scheduled
            or (self.done if self.done != "undated" else None)
            or self.deadline
        )
        if anchor and anchor.endswith("Z"):
            anchor = datetime.fromisoformat(anchor).astimezone(zone).date().isoformat()

        def on_day(value):
            return datetime.strptime(
                (anchor or "2000-01-01") + " " + value, "%Y-%m-%d %H:%M"
            ).replace(tzinfo=zone)

        start = on_day(m[1])
        end = on_day(m[2]) if m[2] else start + timedelta(minutes=self.estimate)
        if end <= start:
            end += timedelta(days=1)
        self.estimate = int((end - start).total_seconds() / 60)
        if anchor:
            self.startsAt, self.endsAt = (
                v.astimezone(UTC)
                .isoformat(timespec="milliseconds")
                .replace("+00:00", "Z")
                for v in (start, end)
            )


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
    font: Literal["Outfit", "Space Grotesk", "Manrope"] = "Outfit"
    icons: Literal["Lucide", "Phosphor"] = "Phosphor"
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

    def place_tasks(self):
        zone = ZoneInfo(self.settings.tz)
        for task in self.tasks:
            task.place(zone)

    @model_validator(mode="after")
    def unique(self):
        self.place_tasks()
        for key, rows in self:
            if isinstance(rows, list) and len({r.id for r in rows}) != len(rows):
                raise ValueError(f"Duplicate ID in {key}")
        return self
