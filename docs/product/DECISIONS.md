# Discovery decisions

[Start here](../README.md) · [Unresolved details](OPEN_QUESTIONS.md)

The owner accepted the 14 rounds below. Later clarifications are folded into the affected answers. The labels identify product decisions. Delivery evidence belongs in implementation status. Changes should retain the original question reference and record the replacement decision, reason and affected requirements.

## Round 1 · Purpose

| Decision | Agreed outcome | Contract |
|---|---|---|
| Q1 | Single-owner life management, everyday tools and productivity insights are the purpose. | [vision](VISION.md) |
| Q2 | One private owner. No registration, teams or subscriptions for other users. | [vision](VISION.md) |
| Q3 | Aim for continuous operation. The initial PC must be running for server functions. | [system](../architecture/SYSTEM.md) |
| Q4 | Allow useful new domains beyond the existing pages. | [vision](VISION.md) |

## Round 2 · Daily use

| Decision | Agreed outcome | Contract |
|---|---|---|
| Q5 | Bridge current tools gradually. Respect the existing Obsidian, finance and step-tracking workflows. | [QuickNote and capture](../features/quicknote.md) |
| Q6 | Support flexible daily structure and individual days such as Sunday planning. | [Routines and Sunday planning](../features/routines.md) |
| Q7 | Use a unified inbox with Telegram as a fast remote entry point. | [QuickNote and capture](../features/quicknote.md) |
| Q8 | Keep historical changes, actual intervals and measurements distinct. | [events](../architecture/EVENTS.md) |
| Q9 | Create trackers without code. | [Custom trackers](../features/trackers.md) |

## Round 3 · Tool boundaries

| Decision | Agreed outcome | Contract |
|---|---|---|
| Q10 | Use Obsidian to move Markdown for now. Retire it only after independent file sync works. | [Knowledge and Markdown](../features/knowledge.md) |
| Q11 | Make core the primary visual editor with physical Markdown and editable drawings. | [Knowledge and Markdown](../features/knowledge.md) |
| Q12 | Individual categorization is useful first. Bulk recovery after absence follows later. | [Money and financial recovery](../features/finance.md) |
| Q13 | Dedicate a training system to workouts, body, records, muscle maps and photo comparisons. | [Training and physical progress](../features/fitness.md) |
| Q14 | Compose resumable routines from actions, questions and modules. | [Routines and Sunday planning](../features/routines.md) |
| Q15 | Track time by intent. A media viewing catalog is outside scope. | [Actual activity and sleep](../features/activities.md) |
| Q16 | Offer recovery after absence and intentional time entirely away from tracking. | [Life modes and returning after time off](../features/life-modes.md) |

## Round 4 · Organization and time

| Decision | Agreed outcome | Contract |
|---|---|---|
| Q17 | Organize life with six fixed roots and configurable descendants. | [domain model](DOMAIN_MODEL.md) |
| Q18 | Distinguish areas, goals, projects, tasks, habits, routines, events and metrics. | [Goals and progress](../features/goals.md) |
| Q19 | Account for the full day with logged activities, sleep and calculated waking gaps. | [Actual activity and sleep](../features/activities.md) |
| Q20 | Store independent plans and actuals. | [Calendar and planning](../features/calendar.md) |
| Q21 | Offer Normal, Weekend, Vacation, Recovery and custom modes. | [Life modes and returning after time off](../features/life-modes.md) |
| Q22 | Keep personal files portable on authorized devices. | [storage](../architecture/STORAGE.md) |
| Q23 | Full computer experience, fast phone actions and Telegram. No tablet requirement. | [system](../architecture/SYSTEM.md) |

## Round 5 · Effectiveness

| Decision | Agreed outcome | Contract |
|---|---|---|
| Q24 | Money, Mental, Social, Health, Routine and Logic are the six roots. | [domain model](DOMAIN_MODEL.md) |
| Q25 | Keep explicit ineffective activities and derived gaps outside the effective categories. | [Actual activity and sleep](../features/activities.md) |
| Q26 | Genuine restorative rest can be effective at the owner’s discretion. | [Actual activity and sleep](../features/activities.md) |
| Q27 | Calculate effectiveness as effective time divided by eligible waking time. | [metrics](METRICS.md) |
| Q28 | Live, retrospective, confirm-from-plan and gap entry all work. | [Actual activity and sleep](../features/activities.md) |
| Q29 | Primary and secondary activities share elapsed time without multiplying effectiveness. | [Actual activity and sleep](../features/activities.md) |
| Q30 | Dated sleep intervals support naps, corrections and eventual import. | [Actual activity and sleep](../features/activities.md) |
| Q31 | Provide Respect modes, Ignore modes and Custom reports. | [Life modes and returning after time off](../features/life-modes.md) |

## Round 6 · Work and goals

| Decision | Agreed outcome | Contract |
|---|---|---|
| Q32 | Title alone suffices. Support detailed metadata and two numeric priority coordinates. | [Tasks and priorities](../features/tasks.md) |
| Q33 | Retain task workflow, cancellation, archival and independent scheduling. | [Tasks and priorities](../features/tasks.md) |
| Q34 | Recurring occurrences are independent and editable with defined scope. | [Tasks and priorities](../features/tasks.md) |
| Q35 | Allow unlimited project nesting and reject cycles. | [Projects and milestones](../features/projects.md) |
| Q36 | Use measured or manual progress, including direction and recurrence targets. | [Goals and progress](../features/goals.md) |
| Q37 | Persist Eisenhower Urgency and Importance from 0 to 100. | [Tasks and priorities](../features/tasks.md) |
| Q38 | Offer completion-time recording or skipping. Never assume estimated minutes. | [Tasks and priorities](../features/tasks.md) |

## Round 7 · Planning and routines

| Decision | Agreed outcome | Contract |
|---|---|---|
| Q39 | One task can occupy multiple scheduled blocks. | [Calendar and planning](../features/calendar.md) |
| Q40 | Filter the unified calendar and compare Planned with Actual. | [Calendar and planning](../features/calendar.md) |
| Q41 | Configure day and week templates, commitments and availability. | [Calendar and planning](../features/calendar.md) |
| Q42 | Optional automatic scheduling always requires explicit approval. | [Calendar and planning](../features/calendar.md) |
| Q43 | Reconcile unfinished work without automatically filling tomorrow. | [Tasks and priorities](../features/tasks.md) |
| Q44 | Use conditional, recurring and relative reminders with channel controls. | [Reminders and notifications](../features/reminders.md) |
| Q45 | Support configurable ordered steps, saved progress and real tool interaction. | [Routines and Sunday planning](../features/routines.md) |

## Round 8 · Capture and knowledge

| Decision | Agreed outcome | Contract |
|---|---|---|
| Q46 | Capture text, voice, images, video, documents, URLs, clipboard, sketches, location and mixtures. | [QuickNote and capture](../features/quicknote.md) |
| Q47 | One capture can produce several linked results. Retain original content. | [QuickNote and capture](../features/quicknote.md) |
| Q48 | Combine physical folders, tags, links, templates and dynamic organization. | [Knowledge and Markdown](../features/knowledge.md) |
| Q49 | Use hybrid option D with Markdown, visual blocks and expandable canvases. | [Knowledge and Markdown](../features/knowledge.md) |
| Q50 | Serve educational illustrations, technical diagrams, math and quick sketches. | [Illustrations and drawing library](../features/drawing.md) |
| Q51 | Start with knowledge, then allow scoped cross-domain graph views. | [Knowledge graph and relationships](../features/graph.md) |

## Round 9 · Money

| Decision | Agreed outcome | Contract |
|---|---|---|
| Q52 | Build toward replacing MoneyFlow, beginning with accounts and a ledger. | [Money and financial recovery](../features/finance.md) |
| Q53 | Support manual entry and imports. Choose bank integrations at implementation. | [Money and financial recovery](../features/finance.md) |
| Q54 | Enable multiple currencies. Defer currency and reporting choices. | [Money and financial recovery](../features/finance.md) |
| Q55 | Support configurable budgets, transfers between limits, rollover and savings. | [Money and financial recovery](../features/finance.md) |
| Q56 | Start with manual assignment and rules before grouped and intelligent suggestions. | [Money and financial recovery](../features/finance.md) |
| Q57 | Optionally connect spending with projects, life areas and observed activity. | [Money and financial recovery](../features/finance.md) |

## Round 10 · Health and tracking

| Decision | Agreed outcome | Contract |
|---|---|---|
| Q58 | Log concurrent exercises in any set order. Exclude rest timers. | [Training and physical progress](../features/fitness.md) |
| Q59 | Use versioned programs, spontaneous sessions and approved progression changes. | [Training and physical progress](../features/fitness.md) |
| Q60 | Show seven muscle-map views. Distinguish estimates and subjective soreness. | [Training and physical progress](../features/fitness.md) |
| Q61 | Protect dated measurements, poses and visual comparisons. | [Training and physical progress](../features/fitness.md) |
| Q62 | Maintain exercise-specific records and historical training statistics. | [Training and physical progress](../features/fitness.md) |
| Q63 | Centralize optional health measurements. Food logging is deferred. | [Health and personal measurements](../features/health.md) |
| Q64 | Provide configurable typed trackers across all areas. | [Custom trackers](../features/trackers.md) |

## Round 11 · Analytics

| Decision | Agreed outcome | Contract |
|---|---|---|
| Q65 | Use one set of definitions across Overview, modules and Review. | [Statistics and analysis](../features/analytics.md) |
| Q66 | Configure the Graphite widget rail, panels, comparisons and mode layouts. | [Overview and widgets](../features/overview.md) |
| Q67 | Build, save, pin and reuse charts with presets. | [Statistics and analysis](../features/analytics.md) |
| Q68 | Compare flexible periods and inspect contributing records. | [Statistics and analysis](../features/analytics.md) |
| Q69 | Show explainable patterns with evidence and limitations. | [Statistics and analysis](../features/analytics.md) |
| Q70 | Keep finalized daily, weekly, monthly and annual reviews with explicit recalculation. | [Reviews and snapshots](../features/review.md) |

## Round 12 · Agent

| Decision | Agreed outcome | Contract |
|---|---|---|
| Q71 | Assistant, analyst, planner and knowledge roles are optional. | [Agent and provider choices](../features/agent.md) |
| Q72 | Default general questions to Codex CLI with bidirectional API switching. | [Agent and provider choices](../features/agent.md) |
| Q73 | Enforce scoped permissions and non-bypassable approval boundaries. | [security](../architecture/SECURITY.md) |
| Q74 | Keep conversation, preference, retrieval and inference layers separate. | [Agent and provider choices](../features/agent.md) |
| Q75 | Build visual rules with previews, conditional steps, approvals and execution logs. | [Automation builder](../features/automations.md) |
| Q76 | Make proactive help optional, quiet and mode-aware. | [Agent and provider choices](../features/agent.md) |

## Round 13 · Infrastructure

| Decision | Agreed outcome | Contract |
|---|---|---|
| Q77 | Main PC first. Move central services to a VPS later while retaining local capabilities. | [system](../architecture/SYSTEM.md) |
| Q78 | Web first. Native desktop integration comes later. | [system](../architecture/SYSTEM.md) |
| Q79 | Target durable offline personal workflows and visible reconciliation. | [synchronization](../architecture/SYNCHRONIZATION.md) |
| Q80 | Merge compatible changes and surface conflicts without silent loss. | [synchronization](../architecture/SYNCHRONIZATION.md) |
| Q81 | Keep PostgreSQL records separate from portable files and local replicas. | [database](../architecture/DATABASE.md) |
| Q82 | Plan private account access, trusted devices, revocation, sensitive-data controls and locks. | [security](../architecture/SECURITY.md) |
| Q83 | Provide undo, record versions and scheduled recoverable backups. | [backups](../architecture/BACKUPS.md) |

## Round 14 · Delivery

| Decision | Agreed outcome | Contract |
|---|---|---|
| Q84 | Preserve Graphite and evolve the backend incrementally. | [requirements](REQUIREMENTS.md) |
| Q85 | Deliver the usable daily workflow in P0. Preserve existing later-phase surfaces. | [backlog](../implementation/BACKLOG.md) |
| Q86 | Keep phases 0 through 14 in the approved order. | [roadmap](../implementation/ROADMAP.md) |
| Q87 | Preserve legacy records. Migrate personal data only after separate approval. | [migration](../implementation/MIGRATION.md) |
| Q88 | Organize useful defaults into basic, advanced and system controls. | [Settings and devices](../features/settings.md) |
| Q89 | Require end-to-end evidence including connected persistence before claiming completion. | [acceptance criteria](../implementation/ACCEPTANCE_CRITERIA.md) |
| Q90 | Maintain repository documentation and agent guidance. This pass is documentation only. | [Index](../README.md) |
