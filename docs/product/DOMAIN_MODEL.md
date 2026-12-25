# Domain model

[Requirements](REQUIREMENTS.md) · [Relational design](../architecture/DATABASE.md)

## Life classification

Use six stable root identities. Allow nested subcategories, tags and other independent dimensions. Capture can precede classification. Finance categories, Obsidian board names and tags have separate meanings and require explicit mappings.

| Root | Purpose | Example |
|---|---|---|
| Money | Income and financial growth | Client work |
| Mental | Psychological and intellectual wellbeing | Reflection or reading |
| Social | Relationships and community | Dinner with friends |
| Health | Physical wellbeing and recovery | Walking or training |
| Routine | Everyday maintenance | Cooking |
| Logic | Skills developed without direct financial gain | Chess or mathematics |

Classify by the owner's purpose. A programming session can be Money or Logic. Rest can be effective when chosen as restorative. Explicit ineffective activity, inferred gaps, sleep and untracked time sit outside these six roots. Routine as a category differs from a routine as a workflow. A morning routine may contain steps in several categories.

## Relations

```mermaid
erDiagram
    PROJECT o|--o{ PROJECT : contains
    PROJECT o|--o{ TASK : organizes
    PROJECT ||--o{ MILESTONE : defines
    PROJECT }o--o{ GOAL : advances
    TASK }o--o{ GOAL : contributes
    TASK }o--o{ TASK : requires
    TASK ||--o{ TASK_BLOCK : reserves
    TASK o|--o{ ACTIVITY : attributes
    TASK_BLOCK o|--o{ ACTIVITY : compares
    CAPTURE }o--o{ RESULT : yields
    NOTE }o--o{ DRAWING : embeds
    TRACKER ||--o{ OBSERVATION : collects
    ROUTINE_VERSION ||--o{ ROUTINE_RUN : instantiates
    ROUTINE_RUN ||--o{ STEP_RUN : records
    WORKOUT ||--o{ EXERCISE_INSTANCE : contains
    EXERCISE_INSTANCE ||--o{ EXERCISE_SET : logs
```

A task may stand alone. A parent project is optional and unique. A goal can receive work from several projects without owning them. Multiple expense, note and activity links provide context. Deduplicate a contributor before aggregating. A subtask is a checklist item until explicitly promoted to an independent task.

## What each record answers

| Concept | Question | Boundary |
|---|---|---|
| Goal | What outcome matters? | A target and a calculation, possibly manual. |
| Project | What finite undertaking supports it? | Includes nested projects, resources, milestones and tasks. |
| Task | What action is owed? | Completion is an outcome. An occurrence can be skipped without ending its series. |
| Event or task block | What did I intend to do and when? | Events stand alone. Multiple task blocks may carry the same task. |
| Activity | What actually happened? | An interval with purpose, participation role and attribution. |
| Change event | What changed in core? | A timestamped change to a record, never a duration. |
| Observation | What was measured? | Time, value, unit, provenance and definition version. |
| Habit | What behavior do I want to repeat? | Observations against eligible opportunities. Pauses are explicit. |
| Routine | What sequence should I follow? | A definition, a run and saved steps. A step can link to a habit. |
| Reminder | When should I be notified? | A schedule and delivery lifecycle independent of its subject. |
| Life mode | Which expectations apply? | A time-bounded policy applied to eligible periods. |
| Snapshot | What did I see and decide then? | Immutable report inputs, outputs and reflections with later revisions distinguished. |

## Ownership over time

Keep stable IDs through moves, imports, edits and synchronization. Retain origin IDs, date precision and effective classification history. Imported checkbox dates remain calendar dates. A task completed without exact time has no invented midnight event. Distinguish when a fact happened from when core learned it. Future analytics must be able to explain a correction without rewriting what an earlier review displayed.
