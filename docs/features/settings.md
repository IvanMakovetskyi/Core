# Settings and devices

[Requirements](../product/REQUIREMENTS.md) · [Roadmap](../implementation/ROADMAP.md) · [Acceptance](../implementation/ACCEPTANCE_CRITERIA.md)

**Decisions** Q21–23, Q72–83, Q88 · **Surface** Settings `/settings` · SE and contextual settings

## User flow

Start with defaults. Change common settings locally or from the affected module. Inspect advanced calculation, scheduling or notification choices. Use System for storage, connections, exports, diagnostics and recovery.

## Records and dependencies

Versioned workspace defaults, per-module preferences, device-local Graphite settings, connector status, grants, backup policy, local file scope and device registrations.

Depends on [security](../architecture/SECURITY.md), [backups](../architecture/BACKUPS.md) and validation.

## Requirements and acceptance

| ID | Phase | Required behavior | Acceptance example |
|---|---|---|---|
| PREF-01 | 1 · P0 | Preserve profile, workspace zone, 12/24-hour clock, week start, backups, sync and existing permissions. Limit styling to Graphite preferences. | Restore a legacy theme-bearing workspace. Content survives and the retired theme has no visual effect. |
| PREF-02 | 5 · P0 | Group basic, advanced and system controls with module entry points, optional feature visibility and reset previews. | Change a threshold in its module. Settings shows the same value. Undo restores the previous one without erasing observations. |
| PREF-03 | 10 · P1 | Expose connector state, permitted actions and model spending preferences without storing credentials in browser settings. | An export contains no provider secret. A disabled model shows its disconnected state and offers a manual path. |
| PREF-04 | 11 · P1 | Manage trusted devices, revocation, optional extra locks, inactivity, sessions and per-device data scope. | Revoke laptop access. Subsequent requests fail and permitted storage is reconciled at next contact. |
| PREF-05 | 12 · P2 | Expose native startup, global capture, local file permissions, offline state and conflict resolution on supported devices. | A browser without native features explains their absence and retains manual entry. |

## Exceptions and recovery

Global and device preferences have distinct ownership. System reduced motion and still mode override visual animation choices. Disabling a module never silently deletes its data. Keep integration credentials, worker state and user-facing settings separate.
