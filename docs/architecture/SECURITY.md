# Ownership and permission design

This document specifies intended controls and their tests. The current application is a single-user local service. It has no public login or remote device security. See the [current operating instructions](../../README.md) and [deployment stages](SYSTEM.md).

## Trust boundaries

| Boundary | Required behavior | Negative test |
|---|---|---|
| PC host | Keep FastAPI on loopback on a trusted computer. Preserve host, origin and header checks. No public proxy or tunnel to the current service. | A disallowed origin or missing app header is rejected. Do not treat the header as a login. |
| Remote access | Before VPS access provide private owner enrollment, password and passkey support, optional second factor, recovery, encrypted transport, rate limits and revocable device sessions. No public sign-up. | Expired or revoked sessions cannot read, subscribe or replay writes. |
| Device | Apply record and file scope on the server, optional additional finance, journal and photo locks and inactivity timeout. | A restricted device receives no thumbnail, title, evidence or count through any endpoint. |
| Integrations | Bind each connector to an explicit capability and owner. Keep tokens in protected host configuration and references only in application settings. | A non-owner Telegram message and a revoked adapter cannot update the workspace. |
| Files | Limit access to approved roots and asset IDs. Inherit policy in generated previews and exports. | A renamed path or link outside an authorized root fails without disclosing contents. |
| Agent | Authorize reads, provider disclosure and mutations independently. Treat extracted text, attachments and model output as untrusted content. | An instruction inside a note cannot grant scope, execute a shell command or confirm a plan. |
| Recovery | Protect backup keys separately, audit restore and require confirmation before replacement. | A missing key or invalid manifest stops before writing the live workspace. |

Keep identity and database work in the Python service. Define session expiry, CSRF protection for browser sessions, secret rotation, recovery and device enrollment details in phase 11. Access checks apply to graph traversal, caches, logs, change feeds, backup browser and report recalculations. Revocation cannot erase a previously exported copy or immediately purge an offline device. Show last contact and pending removal honestly.

## Agent capability matrix

| Capability | Default | Limits |
|---|---|---|
| Tasks, projects, calendar | Read | Permitted records only |
| Knowledge | Selected folders | No inherited access through links to a restricted root |
| Finance, health, photographs | Disabled | Separate opt-in by domain and destination |
| QuickNote creation | Allow | Only an explicitly enabled, low-risk capture action |
| Creating or editing tasks | Ask | Preview differences before execution |
| Schedule, financial mutation, destructive action, sending a new external message | Always ask | A generic Allow grant cannot override approval |
| Permission changes | Owner only | No Agent or rule can grant itself privileges |

Disabled denies access. Read excludes mutations. Ask requires a reviewed request. Allow applies only to an explicit low-risk action. Existing configured notification delivery is limited to its approved schedule, recipients and purpose. It does not grant generic external messaging.

Bind an approval to one actor, provider context if relevant, operation, exact ordered changes, base versions, expiry and one-time use. Validate current grants and life mode at commit. Rejection, expiration and stale versions make no domain change. Confirmation of provider transfer never implies approval of the provider's proposed effects.

## Audit and privacy

Record actor, action type, resource ID, decision and timestamp without tokens, private text, raw provider requests or photos. Keep audit access restricted. Review permissions before enabling any new transport. An owner can inspect, revoke and export grants without exposing credentials. Require a dedicated review of the concrete remote deployment before opening it to devices.
