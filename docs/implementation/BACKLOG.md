# Work by phase

[Roadmap](ROADMAP.md) · [Requirement definitions](../product/REQUIREMENTS.md) · [Status and evidence](../../IMPLEMENTATION_STATUS.md)

Each ID appears in one delivery phase. Follow its source link for the individual requirement and example. This is a scope inventory. Use the status file for existing partial features, verification results and remaining work. Update both indexes when adding or rephasing a requirement.

## Phase 0 · Specification and architecture · P0

| Source | ID | Delivery requirement | Acceptance example |
|---|---|---|---|
| [System](../product/REQUIREMENTS.md) | SYS-01 | Trace all 90 decisions to product, feature, architecture and delivery documents. | All decisions present once. All relative links resolve. No application behavior changed. |

## Phase 1 · Backend foundation · P0

| Source | ID | Delivery requirement | Acceptance example |
|---|---|---|---|
| [System](../product/REQUIREMENTS.md) | SYS-02 | Keep PostgreSQL, IndexedDB demo, typed contracts, vault and Telegram compatible during incremental migration. | Legacy fixtures round-trip in isolation. No automatic upload of demo data or secrets. |
| [System](../product/REQUIREMENTS.md) | SYS-03 | Execute atomic versioned commands with idempotency, compensating undo, ordered history and recoverable worker jobs. | A mid-command failure leaves no partial writes. A stale update cannot overwrite and a retry cannot double count. |
| [System](../product/REQUIREMENTS.md) | SYS-04 | Provide encrypted scheduled database and file backups, restore preview, recycle bin, record history and integrity checks. | Recover to an isolated target and restart with external effects disabled. A damaged bundle fails safely. |
| [System](../product/REQUIREMENTS.md) | SYS-05 | Inventory legacy data and preview mapping and conflicts. Require separate approval before actual personal data migration. | An ambiguous source category stays unresolved. Cancelling the preview leaves all source files and records untouched. |
| [Knowledge and Markdown](../features/knowledge.md) | NOTE-01 | Preserve current Markdown editing, Recall, vault paths, YAML, titles, note bodies, manual sync and conflict reports through backend changes. | Edit a body and sync twice. Unchanged YAML and unrelated files retain their original bytes. |
| [Settings and devices](../features/settings.md) | PREF-01 | Preserve profile, workspace zone, 12/24-hour clock, week start, backups, sync and existing permissions. Limit styling to Graphite preferences. | Restore a legacy theme-bearing workspace. Content survives and the retired theme has no visual effect. |

## Phase 2 · Work organization · P0

| Source | ID | Delivery requirement | Acceptance example |
|---|---|---|---|
| [System](../product/REQUIREMENTS.md) | SYS-06 | Introduce six life roots, custom nested subcategories and explicit source mappings. Preserve original names and IDs. | Two legacy board names can share a root without becoming one board. Cyclic parent changes fail. |
| [Tasks and priorities](../features/tasks.md) | TASK-01 | Accept a title alone. Inherit editable project defaults. Show unresolved category separately. | Create “Read” before choosing a project. Save, reopen, add a checklist and a file without losing the title. |
| [Tasks and priorities](../features/tasks.md) | TASK-02 | Support Inbox, Later, Scheduled, Next, Waiting, Completed and Cancelled. Archive independently. Allow direct transitions. | Move Waiting to Doing, then cancel and archive. It appears in history, contributes no completions and can be restored. |
| [Tasks and priorities](../features/tasks.md) | TASK-03 | Persist exact integer Urgency on x and Importance on y, 0–100 inclusive. Allow deadline-based automatic urgency or manual pinning. | Drop at (83,62), reload and move by keyboard. The saved coordinates survive. A deadline edit leaves pinned urgency unchanged. |
| [Tasks and priorities](../features/tasks.md) | TASK-04 | Reject self-dependencies and indirect cycles. Surface blocked work and the blocking tasks. | With B blocked by A, adding the reverse edge fails without changing either task. |
| [Tasks and priorities](../features/tasks.md) | TASK-05 | Generate independent recurring occurrences with exceptions. Edit one, this and future, or all. Preserve outcomes. | Skip Saturday, postpone next Saturday and rename future instances. Regeneration duplicates none and retains both exceptions. |
| [Projects and milestones](../features/projects.md) | PROJ-01 | Support arbitrary-depth nesting, multiple roots and moving entire branches. Reject cycles transactionally. | Move a twelve-level branch. All descendants remain linked. Moving its root below a descendant fails. |
| [Projects and milestones](../features/projects.md) | PROJ-02 | Track milestones, including undated ones, separately from tasks. Link one project to multiple goals. | Complete a milestone without completing its linked tasks. Each affected goal uses its own progress rule. |
| [Projects and milestones](../features/projects.md) | PROJ-03 | Roll up distinct descendant tasks, outcomes, actuals and expenses when available. Show direct versus inherited values. | A shared work session linked from two paths contributes once. A project without eligible work displays no completion ratio. |
| [Projects and milestones](../features/projects.md) | PROJ-04 | Preserve history when archiving. Preview the disposition of children and open work before destructive changes. | Cancel a removal preview. All links, deadlines and membership stay intact. |
| [Goals and progress](../features/goals.md) | GOAL-01 | Support numeric, increasing, decreasing, accumulated, frequency, completion, milestone and explicit manual goals. | For a decreasing goal from 80 to 70, measuring 75 yields 50%. Three of five equal milestones yields 60%. |
| [Goals and progress](../features/goals.md) | GOAL-02 | Allow direct task links, multiple projects and shared contributors. Deduplicate by source ID in each goal. | One completion linked directly and through a project counts once in that goal. |
| [Goals and progress](../features/goals.md) | GOAL-03 | Show current value, target, period, unit, as-of time and measured or manual origin. Preserve past targets. | Change the goal after a weekly snapshot. Opening the original still shows its old target. |
| [Goals and progress](../features/goals.md) | GOAL-04 | Enable each source as its module becomes available. Keep the definition when disconnected. | A goal linked to an unavailable measurement shows unknown until an observation arrives. |

## Phase 3 · Planning and actuals · P0

| Source | ID | Delivery requirement | Acceptance example |
|---|---|---|---|
| [Tasks and priorities](../features/tasks.md) | TASK-06 | At completion offer tracked time, quick duration, custom interval, planned interval, timeline selection or no time. Allow bypass. | Reusing an existing interval adds no duplicate minutes. Completing without time stamps completion only. Reopening retains history. |
| [Tasks and priorities](../features/tasks.md) | TASK-07 | Offer batch evening reconciliation and optional explicit rollover rules. Preserve the original plan and postponement reason. | Leave two tasks unfinished. Move only one to tomorrow. The other remains available without occupying tomorrow. |
| [Calendar and planning](../features/calendar.md) | PLAN-01 | Support multiple blocks per task, free events, overlaps, locks, conflict indicators and independent resizing. Keep deadline separate. | Schedule 2 + 3 + 3 + 4 hours for one 12-hour task. Resize the first across a neighbor. Only that block changes. |
| [Calendar and planning](../features/calendar.md) | PLAN-02 | Switch Planned, Actual and Comparison. Filter tasks, events, routines, habits, reminders, deadlines, focus reservations, availability, modes, sleep and activities as available. | Hide events and show actuals. The underlying plan and deadline remain unchanged. |
| [Calendar and planning](../features/calendar.md) | PLAN-03 | Version reusable day and week templates with fixed commitments and flexible windows. Distinguish availability from work. | Customize Tuesday on a template. Existing days keep their earlier configuration. |
| [Calendar and planning](../features/calendar.md) | PLAN-04 | Make scheduling optional. Generate deterministic proposals considering priorities, deadlines, dependencies, estimates, commitments, breaks, preferred hours, capacity, targets and available history. | A blocked task and locked event are preserved. Unplaced work includes a reason. Disabled scheduling yields no proposal. |
| [Calendar and planning](../features/calendar.md) | PLAN-05 | Always require owner approval before applying generated changes. Revalidate locks and revision. Apply the selected diff atomically with undo. | Reject, expire or stale a proposal. Zero blocks move. Approve a fresh preview, undo and reload to recover the previous plan. |
| [Actual activity and sleep](../features/activities.md) | TIME-01 | Support all four capture methods. Preserve pauses and elapsed time beyond estimates. Resume an active timer after restart. | Work 35 minutes on a 25-minute target with a separate 5-minute pause. Credit 35 minutes across disjoint periods. |
| [Actual activity and sleep](../features/activities.md) | TIME-02 | Attribute primary time once. Keep independent secondary durations for multitasking and expose unresolved overlaps. | Walk for 60 minutes with 45 minutes of secondary learning. Credit 60 minutes to primary effectiveness, with 45 visible separately. |
| [Actual activity and sleep](../features/activities.md) | TIME-03 | Record effective time by category including chosen restorative rest. Record ineffective time explicitly or derive gaps. Capture intent without a media history. | A learning video and doomscrolling can have different classifications. Filling 20 minutes of a gap with logged distraction increases coverage only. |
| [Actual activity and sleep](../features/activities.md) | TIME-04 | Support dated sleep, naps, cross-midnight spans and corrections. Separate missing values from zero. | A 23:00–07:00 sleep contributes one hour and seven hours to adjacent ordinary days. A missing end prevents a final rate. |
| [Actual activity and sleep](../features/activities.md) | TIME-05 | Link completion to existing time or leave time unmeasured. Retain original planned history on edits. | Finish a task twice through a retried request. It has one transition and no fabricated duration. |

## Phase 4 · Capture and delivery · P0

| Source | ID | Delivery requirement | Acceptance example |
|---|---|---|---|
| [QuickNote and capture](../features/quicknote.md) | CAP-01 | Default ordinary messages to unprocessed. Allow explicit commands and a chosen quick-add type to bypass triage. Preserve originals. | Deliver a text message twice with one Telegram update ID. One inbox item exists. A deliberate second message with new identity is kept. |
| [QuickNote and capture](../features/quicknote.md) | CAP-02 | Support desktop text, links, clipboard, images, documents and recordings with mixed content. Expose capabilities per source. | A caption and attachment remain together on conversion to a task. A failed upload keeps the draft and offers retry. |
| [QuickNote and capture](../features/quicknote.md) | CAP-03 | Process to tasks, reminders, notes or expenses. Support splitting, merging, existing destinations, bulk sorting, archive and undo. | Split a gym plan and intended purchase. Create two tasks without posting the expected expense. Undo restores the inbox. |
| [QuickNote and capture](../features/quicknote.md) | CAP-04 | Retain result identities on return to sorting. Reconcile previous outputs before creating more. | Reopen a processed item, amend its task, then confirm. Only one task exists. |
| [Reminders and notifications](../features/reminders.md) | REM-01 | Support absolute, relative, event and deadline offsets, unfinished conditions, intervals, selected weekdays, monthly rules, yearly dates and bounded escalation until acknowledged. | Move an event. Its pending offset follows the new time. A completed linked task suppresses the conditional alert. |
| [Reminders and notifications](../features/reminders.md) | REM-02 | Deliver in-app and through configured Telegram. Keep occurrence history and deduplicate attempts per channel. Respect quiet hours and user priorities. | Acknowledge from Telegram while the app is closed. Reopening shows one acknowledgement and the next eligible occurrence. |
| [Reminders and notifications](../features/reminders.md) | REM-03 | Separate acknowledgement from completion. Recheck eligibility at send and after snooze. Handle late jobs after restart. | Acknowledging leaves the task open. Completing it during snooze prevents the conditional resend. |

## Phase 5 · Daily use release · P0

| Source | ID | Delivery requirement | Acceptance example |
|---|---|---|---|
| [System](../product/REQUIREMENTS.md) | SYS-07 | Preserve the Graphite shell, approved surfaces, accessibility, saved data and connected end-to-end flow across P0. | The connected acceptance journey and the separate demo regressions both pass with recorded evidence. |
| [Reminders and notifications](../features/reminders.md) | REM-04 | Apply mode restrictions before dispatch, including already queued escalations. | Enter Vacation just before delivery. No routine prompt leaks through or floods the inbox on return. |
| [Routines and Sunday planning](../features/routines.md) | ROUT-01 | Allow required, optional and conditional steps, instructions, time estimates, questions, recurrence and module actions. Provide skip and postpone controls. | Skip an optional step. A missing required answer is highlighted before finalization. A false condition creates no debt. |
| [Routines and Sunday planning](../features/routines.md) | ROUT-02 | Save progress after each step. Resume the same run after reload and keep past answers when templates change. | Leave Sunday halfway, revise its template and restart. Resume the original version without repeating a completed action. |
| [Routines and Sunday planning](../features/routines.md) | ROUT-03 | Open real modules and return to the correct step. Support manual substitutes for unavailable integrations. | A disconnected bank leaves manual review available. An unavailable training module can be omitted. |
| [Routines and Sunday planning](../features/routines.md) | ROUT-04 | Keep draft planning separate from committed changes. Require final approval of any generated plan. | Cancel the last step. No proposed blocks are applied. Previously confirmed inbox edits remain visible. |
| [Life modes and returning after time off](../features/life-modes.md) | MODE-01 | Configure tracking, routines, planning prompts, habit expectations, reviews, streak treatment and allowed reminders independently. | A repeating Weekend allows gym logging and suppresses a work routine. Voluntary use remains possible. |
| [Life modes and returning after time off](../features/life-modes.md) | MODE-02 | Vacation defaults to no tracking, obligations, automatic prompts or streak penalties. Pause eligible recurring work without creating a backlog. | After a week away there are no fabricated failures, ineffective hours or seven accumulated morning prompts. |
| [Life modes and returning after time off](../features/life-modes.md) | MODE-03 | Offer Respect modes, Ignore modes and Custom selection for reports. Retain original records when policies change. | Compare a week both ways. An untracked day stays unknown even when included. |
| [Life modes and returning after time off](../features/life-modes.md) | MODE-04 | Offer recovery after absence with grouped tasks, captures, uncategorized spending, projects and routines. Allow batch decisions or skipping recovery. | Return after 21 days, postpone three selected tasks and open today without clearing anything else. |
| [Overview and widgets](../features/overview.md) | HOME-01 | Show today’s plan, running activity, effective duration, coverage, category distribution, commitments, task and weekly progress. Keep existing Money, Week, Goals, Energy and Notes accessible. | With no planned blocks, recorded hours remain visible. Without an energy observation the panel says unmeasured. |
| [Overview and widgets](../features/overview.md) | HOME-02 | Offer return-from-absence and current routine actions without blocking today. Use the same editors and undo as the source modules. | Move a block here, inspect Calendar, undo there and reload. Both planners agree. |
| [Reviews and snapshots](../features/review.md) | REV-01 | Provide daily and weekly reviews of planned versus achieved work, effectiveness, categories, goals and open commitments. Include available money and training summaries. | A day with no sleep observation shows uncertainty. Late tasks appear for triage without automatic rescheduling. |
| [Reviews and snapshots](../features/review.md) | REV-02 | Store immutable finalized results, written reflections and decisions. Retain original and offer labeled recalculation. | Correct an activity after finalization. The original result stays unchanged and the recalculation cites the revised source. |
| [Reviews and snapshots](../features/review.md) | REV-03 | Preserve Sunday, Habits, Radar, Decisions, Stats, Wall and focus history. Resume saved Sunday progress. | Reload after selecting next week’s tasks. IDs and draft placements survive without committing them. |
| [Statistics and analysis](../features/analytics.md) | STAT-01 | Compute shared daily and weekly measures with precise interval splitting, coverage and all three mode filters. Provide record drill-down. | An hour crossing midnight appears in both days in proportion. Overview and Review agree at identical scope. |
| [Settings and devices](../features/settings.md) | PREF-02 | Group basic, advanced and system controls with module entry points, optional feature visibility and reset previews. | Change a threshold in its module. Settings shows the same value. Undo restores the previous one without erasing observations. |

## Phase 6 · Knowledge and illustrations · P1

| Source | ID | Delivery requirement | Acceptance example |
|---|---|---|---|
| [QuickNote and capture](../features/quicknote.md) | CAP-05 | Support quick sketches and reusable illustration references. | A sketch can be linked into a note while remaining editable. |
| [Knowledge and Markdown](../features/knowledge.md) | NOTE-02 | Use one hybrid editor with Markdown, movable blocks and expandable canvases. Support code, tables, math, images, embeds and annotations. | Move a paragraph above a drawing, save and reopen externally. Text order, references and a portable preview survive. |
| [Knowledge and Markdown](../features/knowledge.md) | NOTE-03 | Support nested folders and tags, properties, templates, daily journals, favorites, pins, saved searches and dynamic collections. | One note appears in two collections with one physical source. Renaming it retains its identity. |
| [Knowledge and Markdown](../features/knowledge.md) | NOTE-04 | Resolve wiki links, heading and paragraph references, backlinks and embeds. Keep revision history and external edits. | Rename a target with duplicate titles elsewhere. Resolve by stable identity or offer disambiguation. |
| [Illustrations and drawing library](../features/drawing.md) | DRAW-01 | Prioritize quick pen, pencil, marker, highlighter and eraser, geometry, arrows, labels, image crop, tracing and annotation. | Reconnect an arrow, edit a label and reload. Text is still editable, anchors follow geometry and line widths survive. |
| [Illustrations and drawing library](../features/drawing.md) | DRAW-02 | Support polished educational and technical diagrams with layers, groups, locks, alignment, snapping, guides, measuring, styling and infinite pan and zoom. | Move a group without disturbing a locked layer. Undo restores all original coordinates. |
| [Illustrations and drawing library](../features/drawing.md) | DRAW-03 | Support equations, coordinate planes, functions and plots with editable inputs. | Reopen a saved plot and change its expression. Invalid input keeps the last valid drawing and explains the problem. |
| [Illustrations and drawing library](../features/drawing.md) | DRAW-04 | Keep editable source and portable SVG on disk. Export PNG and support clipboard. Reuse components, templates and shape links to notes or tasks. | Edit a shared object. A linked instance can update while a detached copy remains independent. A Markdown reader displays the exported preview. |
| [Knowledge graph and relationships](../features/graph.md) | GRAPH-01 | Offer Knowledge, Local, Projects, Personal and Everything views with filters and clustering. Limit all traversals to permitted entities. | A restricted journal note contributes no label, edge, count or suggestion to an unauthorized graph. |
| [Knowledge graph and relationships](../features/graph.md) | GRAPH-02 | Support typed links, unlinked mentions, isolated notes, missing references and approved suggestions. | Dismiss a shared-tag suggestion. Reopening shows no new permanent edge. Approving a different one creates a traceable relation. |
| [Knowledge graph and relationships](../features/graph.md) | GRAPH-03 | Synchronize portable links where representable and preserve internal references during renames. | Opening a renamed note from a task follows the correct target. Removing it leaves a recoverable missing reference. |

## Phase 7 · Trackers and analytics · P1

| Source | ID | Delivery requirement | Acceptance example |
|---|---|---|---|
| [Overview and widgets](../features/overview.md) | HOME-03 | Configure widget order, visibility, comparisons, selected records, custom charts and layouts by mode. Preserve Graphite expanding panels. | Pin a chart to Weekend. Normal keeps its layout and the same filter returns the same result in Review. |
| [Overview and widgets](../features/overview.md) | HOME-04 | Offer category, time, task, goal, project, habit, routine, QuickNote, sleep, money, health and body widgets as sources become available. | An unavailable source retains its configuration with a clear empty or disconnected state. |
| [Reviews and snapshots](../features/review.md) | REV-04 | Support monthly and yearly reviews, custom questions, extended comparisons and saved inquiries. | A year view includes January when opened in June. A question edited in June leaves prior answers readable. |
| [Custom trackers](../features/trackers.md) | TRACK-01 | Support yes/no, integer, decimal, rating, duration, clock time, single or multiple choice, text, photo, counter and calculated value across all six categories. | A zero counter and false answer are recorded values. An unanswered field stays unknown. |
| [Custom trackers](../features/trackers.md) | TRACK-02 | Configure daily or multiple observations, sum, average, latest, counts and targets where meaningful. Assign source, mode, reminder and chart. | Record two cups and one cup. Daily sum is three, a disabled day creates no miss and no automatic zero. |
| [Custom trackers](../features/trackers.md) | TRACK-03 | Version definitions and keep corrected history. Detect circular formulas and incompatible units. | Change a unit without a conversion. Historical values are labeled separately. A formula referencing itself cannot be saved. |
| [Custom trackers](../features/trackers.md) | TRACK-04 | Connect observations to goals, routines, statistics and alerts. Deduplicate imported observations by source. | Reimport a measurement twice. One observation contributes to its goal. |
| [Statistics and analysis](../features/analytics.md) | STAT-02 | Support day, yesterday, week, month, quarter, year, rolling 7/30/90/365, all history, life periods and custom ranges. Compare previous, prior year, weekday, before/after, target, baseline and planned/actual. | Compare the same month last year and drill into a changed week. Returned contributors reproduce the total. |
| [Statistics and analysis](../features/analytics.md) | STAT-03 | Build saved charts from allowed sources, filters, groups and aggregations. Offer area, line, bar, stacked, donut, heatmap, radar, scatter, distribution, ring, timeline, table, indicator and Graphite grain views. | Pin a chart, change a filter on a copy and reload. The original definition is intact. |
| [Statistics and analysis](../features/analytics.md) | STAT-04 | Offer domain reports on task accuracy, calendar adherence, project investment, money, training, knowledge, goals and routines as sources become available. | A disabled source shows unavailable. It never generates a flat zero trend. |

## Phase 8 · Fitness and health · P1

| Source | ID | Delivery requirement | Acceptance example |
|---|---|---|---|
| [Health and personal measurements](../features/health.md) | HLTH-01 | Support steps, distance, active time, sleep intervals and subjective quality, body measures, workouts, mood, stress, motivation, energy, hydration, resting and other heart rates and lifestyle measures. | A diary walking flag never becomes a step count. Missing energy stays unmeasured. Unused groups can be hidden. |
| [Health and personal measurements](../features/health.md) | HLTH-02 | Keep manual and device provenance. Reconcile overlapping sources before combining them. Use one shared sleep history. | An imported sleep interval matching a manual record is flagged for reconciliation. It is never subtracted twice. |
| [Health and personal measurements](../features/health.md) | HLTH-03 | Default sensitive metrics to restricted access. Support selective local retention and per-device visibility. | A disallowed device sees no private measurement in reports, search or previews. |
| [Training and physical progress](../features/fitness.md) | FIT-01 | Support splits, weeks, training cycles, deloads, target sets, reps, weight, optional rest guidance, alternatives and progression suggestions requiring approval. | Edit a future week. Historical exercises and previous set values remain intact. No automatic weight increase occurs. |
| [Training and physical progress](../features/fitness.md) | FIT-02 | Allow parallel exercises with independent set order, warmups, working sets, supersets, drop sets, substitutions, notes, previous values and optional RPE or RIR. | Log A1, B1, A2, B2, pause, reload and resume. Both exercises retain order, one session supplies active duration and no rest countdown appears. |
| [Training and physical progress](../features/fitness.md) | FIT-03 | Track weighted, assisted, bodyweight, timed and distance exercises. Report best load, rep records, estimated maximum, volume, frequency, duration, consistency, distribution, progression, relative strength and full history. | Correct a record-setting set. Recompute affected records with their evidence. Unavailable weight prevents a bodyweight ratio. |
| [Training and physical progress](../features/fitness.md) | FIT-04 | Provide front and back muscle selection with workload, estimated recovery, weekly volume, frequency, balance, self-reported soreness and exercise preview. Show underlying exercises and sets. | Selecting chest shows last session, contributing exercises and reported soreness separately. An unconfigured recovery model shows unavailable. |
| [Training and physical progress](../features/fitness.md) | FIT-05 | Record height, weight, measured body fat, chest, waist, hips, shoulders, left/right arms, forearms, thighs, calves and custom measures. Support dated custom poses, front, back and side. | Compare two dates side by side, with a slider or alignment overlay. Show measurement differences and a monthly timeline without altering originals. |
| [Training and physical progress](../features/fitness.md) | FIT-06 | Keep photos private, allow local-only retention or explicit encrypted sync. Exclude photos from AI by default. | A photo outside device scope never appears in its cache, thumbnail search, export or assistant context. |

## Phase 9 · Finance · P1

| Source | ID | Delivery requirement | Acceptance example |
|---|---|---|---|
| [Money and financial recovery](../features/finance.md) | FIN-01 | Support accounts, opening balances, signed income, expenses, refunds, cash, credit, transfers, debts owed either way, savings and later asset types. | Move funds between two accounts. Both reconcile and aggregate income and spending remain unchanged. |
| [Money and financial recovery](../features/finance.md) | FIN-02 | Support manual, QuickNote, Telegram, CSV and spreadsheet entry. Preserve amount, sign, original currency, reporting rate and date. Preview ambiguous rows and duplicate candidates. | Two genuine identical purchases can both be approved. Replaying the same import is idempotent. Missing rates leave conversion incomplete. |
| [Money and financial recovery](../features/finance.md) | FIN-03 | Include uncategorized posted payments immediately. Support individual edits and reusable merchant rules before bulk suggestions. | Return after three months. Total spending includes unresolved purchases before any sorting. Reclassifying one changes category totals only. |
| [Money and financial recovery](../features/finance.md) | FIN-04 | Provide weekly and monthly limits, percentage allocations, per-category rollover, lending between limits, pacing, goals, recurring templates and forecasts. | Shift 20 between limits. Total allocation and posted balance are unchanged. A warning does not block a real overspend. |
| [Money and financial recovery](../features/finance.md) | FIN-05 | Connect transactions optionally to life areas, events and projects. Report income per work hour, project results, hobby costs, subscription use, health spending, runway, savings and patterns when supported. | A missing usage denominator yields unknown. A restaurant expense can also belong to Social without doubling spend. |
| [Money and financial recovery](../features/finance.md) | FIN-06 | Support bulk grouping and reviewed suggestions after manual flows. Keep confirmed rules distinct from uncertain guesses. | Preview 37 matches, exclude one and apply. Undo restores 36 classifications without changing the ledger. |

## Phase 10 · Agent and automation · P1

| Source | ID | Delivery requirement | Acceptance example |
|---|---|---|---|
| [Agent and provider choices](../features/agent.md) | ASSIST-01 | Provide assistant, analyst, planner and knowledge roles. Use only permitted page context. Keep local commands and manual workflows available without models. | With providers disabled, open a task and search notes locally. A model question reports its actual availability. |
| [Agent and provider choices](../features/agent.md) | ASSIST-02 | Offer Codex CLI, API, local and compatible provider adapters with capability checks, per-feature routing, model settings, usage and cost limits. | Switch CLI → API → CLI. The thread remains in core. Denying context transfer sends no prior content. No silent fallback or invented cost. |
| [Agent and provider choices](../features/agent.md) | ASSIST-03 | Support searchable threads, confirmed preferences, retrieved evidence and separately labeled inferred patterns. Allow inspect, edit, forget and disable. | Deleting an inferred preference prevents its reuse. An inference never becomes an instruction by itself. |
| [Agent and provider choices](../features/agent.md) | ASSIST-04 | Enforce Disabled, Read, Ask and Allow per capability, with separate provider disclosure. Preview affected objects and revalidate approval at commit. | An Allow rule cannot reschedule a block without approval. An approval for an earlier revision cannot apply to a changed plan. |
| [Agent and provider choices](../features/agent.md) | ASSIST-05 | Offer opt-in briefings, alerts, review and recovery prompts, importance thresholds, channels, digests, frequency caps and quiet hours. | Vacation suppresses pending suggestions. Dismissing a proposal leaves every record unchanged. |
| [Automation builder](../features/automations.md) | AUTO-01 | Support time, events, completions and thresholds, AND/OR branches, conditions, create/update, calculations, proposals, notifications, optional AI, delays, retries and cooldowns. | A disabled rule produces no work. A test explains selected branches and produces zero real external or record changes. |
| [Automation builder](../features/automations.md) | AUTO-02 | Run on the host independent of the browser. Persist step state and resume waits safely across restarts. | Restart during approval. The same pending step resumes with no duplicate task or delivery. |
| [Automation builder](../features/automations.md) | AUTO-03 | Authorize each step and its context, recheck current mode and prevent cycles, runaway fan-out and stale approvals. | A rule creating its own trigger stops with a visible reason. An approved plan changed meanwhile must be reviewed again. |
| [Automation builder](../features/automations.md) | AUTO-04 | Keep execution history and support pause, cancel, scoped retry and failure diagnosis. | A failed send can be retried without rerunning successful classification. Cancellation removes pending work but preserves receipts. |
| [Settings and devices](../features/settings.md) | PREF-03 | Expose connector state, permitted actions and model spending preferences without storing credentials in browser settings. | An export contains no provider secret. A disabled model shows its disconnected state and offers a manual path. |

## Phase 11 · Authenticated VPS and device sync · P1

| Source | ID | Delivery requirement | Acceptance example |
|---|---|---|---|
| [System](../product/REQUIREMENTS.md) | SYS-08 | Move to an authenticated single-owner host only after hardening, staged recovery and cutover rehearsal. | Deny anonymous access. Confirm a revoked client cannot replay. Demonstrate rollback without concurrent writers. |
| [System](../product/REQUIREMENTS.md) | SYS-09 | Synchronize authorized changes and files with explicit conflict resolution, history and independent device scopes. | Compatible fields merge. Conflicting money edits and files preserve both versions. Private assets stay off excluded devices. |
| [Knowledge and Markdown](../features/knowledge.md) | NOTE-05 | Synchronize permitted files across devices independently of Obsidian after verified round trips. | Disable the bridge after cutover. Editing on a second authorized device preserves readable Markdown and assets. |
| [Settings and devices](../features/settings.md) | PREF-04 | Manage trusted devices, revocation, optional extra locks, inactivity, sessions and per-device data scope. | Revoke laptop access. Subsequent requests fail and permitted storage is reconciled at next contact. |

## Phase 12 · Offline and desktop · P2

| Source | ID | Delivery requirement | Acceptance example |
|---|---|---|---|
| [System](../product/REQUIREMENTS.md) | SYS-10 | Add full offline personal workflows with a durable queue and native desktop integration while retaining web. | Restart offline, recover pending edits, reconnect and replay once. Unsupported local tools show unavailable. |
| [Reminders and notifications](../features/reminders.md) | REM-05 | Add native desktop delivery when supported and permitted. | Revoking permission disables that channel without losing the occurrence. |
| [Settings and devices](../features/settings.md) | PREF-05 | Expose native startup, global capture, local file permissions, offline state and conflict resolution on supported devices. | A browser without native features explains their absence and retains manual entry. |

## Phase 13 · Advanced phone · P2

| Source | ID | Delivery requirement | Acceptance example |
|---|---|---|---|
| [System](../product/REQUIREMENTS.md) | SYS-11 | Prioritize phone capture, timing, notifications, workouts and fast financial entry. | A quick action survives interruption and replay without duplicating an underlying record. |
| [QuickNote and capture](../features/quicknote.md) | CAP-06 | Optimize phone capture and extend supported channels to voice, video, location and mixed files with explicit permissions. | Decline location or microphone access. Text capture remains usable and no synthetic attachment appears. |
| [Reminders and notifications](../features/reminders.md) | REM-06 | Add phone notifications and quick actions with the same occurrence identity. | Two devices acting on one alert produce one terminal outcome. |
| [Training and physical progress](../features/fitness.md) | FIT-07 | Optimize active workouts for one-handed phone entry, rapid exercise switching and offline resume. | Log alternating sets without navigating a full desktop view. Reconnection creates one workout. |

## Phase 14 · Insights and extensions · P2

| Source | ID | Delivery requirement | Acceptance example |
|---|---|---|---|
| [System](../product/REQUIREMENTS.md) | SYS-12 | Add further connectors only with explicit authorization, context limits, unit mapping and a manual fallback. | A missing provider causes no invented observation or unintended transfer. |
| [Statistics and analysis](../features/analytics.md) | STAT-05 | Detect patterns, correlations, anomalies and forecasts. Include observation counts, scope, supporting evidence, uncertainty and optional explanations. | Insufficient observations suppress a claim. A proposed work-hour change remains uncommitted until approved. |
| [Health and personal measurements](../features/health.md) | HLTH-04 | Defer dedicated food logging and nutrient features. Decide device connectors separately. | The initial Health release has no nutrition prompts, defaults or tracking obligations. |
| [Money and financial recovery](../features/finance.md) | FIN-07 | Consider bank feeds, statements and receipt recognition after provider selection. Reconcile actuals against forecast templates. | A matched payment replaces the forecast contribution without creating a second posted expense. |
