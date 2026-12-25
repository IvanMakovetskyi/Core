# Training and physical progress

[Requirements](../product/REQUIREMENTS.md) · [Roadmap](../implementation/ROADMAP.md) · [Acceptance](../implementation/ACCEPTANCE_CRITERIA.md)

**Decisions** Q13, Q58–62 · **Surface** Health · Training, Exercises, Body and Progress · future design

## User flow

Start an empty session or a program day. Open multiple exercises concurrently, alternate sets, pause the session and resume. Finish once, confirm the Health interval, review records and inspect the body map. No rest timer.

## Records and dependencies

Programs, cycles, templates, planned sessions, actual workout, exercise instances, ordered sets, primary and secondary muscle links, personal record evidence, measurement series and private pose albums.

Depends on [health](health.md), [actual time](activities.md), [storage](../architecture/STORAGE.md) and planning.

## Requirements and acceptance

| ID | Phase | Required behavior | Acceptance example |
|---|---|---|---|
| FIT-01 | 8 · P1 | Support splits, weeks, training cycles, deloads, target sets, reps, weight, optional rest guidance, alternatives and progression suggestions requiring approval. | Edit a future week. Historical exercises and previous set values remain intact. No automatic weight increase occurs. |
| FIT-02 | 8 · P1 | Allow parallel exercises with independent set order, warmups, working sets, supersets, drop sets, substitutions, notes, previous values and optional RPE or RIR. | Log A1, B1, A2, B2, pause, reload and resume. Both exercises retain order, one session supplies active duration and no rest countdown appears. |
| FIT-03 | 8 · P1 | Track weighted, assisted, bodyweight, timed and distance exercises. Report best load, rep records, estimated maximum, volume, frequency, duration, consistency, distribution, progression, relative strength and full history. | Correct a record-setting set. Recompute affected records with their evidence. Unavailable weight prevents a bodyweight ratio. |
| FIT-04 | 8 · P1 | Provide front and back muscle selection with workload, estimated recovery, weekly volume, frequency, balance, self-reported soreness and exercise preview. Show underlying exercises and sets. | Selecting chest shows last session, contributing exercises and reported soreness separately. An unconfigured recovery model shows unavailable. |
| FIT-05 | 8 · P1 | Record height, weight, measured body fat, chest, waist, hips, shoulders, left/right arms, forearms, thighs, calves and custom measures. Support dated custom poses, front, back and side. | Compare two dates side by side, with a slider or alignment overlay. Show measurement differences and a monthly timeline without altering originals. |
| FIT-06 | 8 · P1 | Keep photos private, allow local-only retention or explicit encrypted sync. Exclude photos from AI by default. | A photo outside device scope never appears in its cache, thumbnail search, export or assistant context. |
| FIT-07 | 13 · P2 | Optimize active workouts for one-handed phone entry, rapid exercise switching and offline resume. | Log alternating sets without navigating a full desktop view. Reconnection creates one workout. |

## Exceptions and recovery

Pauses separate active intervals. Parallel set timestamps never multiply elapsed time. Keep estimated recovery distinct from measured workload and personal reports. Formula selection is deferred. Deleting a comparison link must not remove either original photo.
