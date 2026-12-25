# Recovery and backup design

[Migration checks](../implementation/MIGRATION.md) · [Access policy](SECURITY.md)

## Recovery options

| Need | Mechanism | Safety boundary |
|---|---|---|
| Reverse the last edit | Compensating command | Detect later dependent edits |
| Recover an older record | Version history and recycle bin | Compare, then create a new current revision |
| Recover after corruption or device loss | Verified database and file bundle | Restore to isolation first |
| Move data outside core | Human-readable export with attachments where allowed | Explicit destination, scope and plaintext warning |

The current manual JSON export is unencrypted and may contain personal records. Existing vault history covers selected pre-edit copies. Neither demonstrates whole-system recovery. The target design below must be implemented and tested separately.

## Proposed schedule

| Cadence | Retain |
|---|---|
| Hourly | 24 hours |
| Daily | 30 days |
| Weekly | 12 weeks |
| Monthly | 12 months |

Make retention and recycle-bin windows configurable. Take an additional verified backup before significant migrations. Keep a protected copy on a separate destination, subject to file policy. Record the most recent successful recovery rehearsal. Show missed intervals when the PC was off. Run the next due backup on return without fabricating missed recovery points.

## Consistent bundle

1. Establish a recoverable database snapshot and its committed application position. Pin matching immutable file versions until the run finishes. Where consistent pinning is unavailable, pause writers for a controlled snapshot.
2. Include schema and application versions, manifest, database state, record versions, settings, pending operation metadata, portable file versions and permitted attachments. Record each excluded local-only asset and the device responsible for its backup without disclosing its contents.
3. Protect bundles in transit and at rest. Keep recovery material separate from the bundle and source tree. Keep connector secrets outside routine exports. Verify integrity, counts and referenced paths before marking complete.
4. Preserve the previous verified copy on failure. Prune only verified eligible generations. A synchronization replica is vulnerable to synchronized deletion, so it cannot count as the independent recovery copy.

## Restore rehearsal

Use synthetic data and an isolated destination. Verify the manifest, required keys, schema compatibility, available space and local file scope first. Disable network effects, pollers, automation, writable sync and pending deliveries. Restore the database and matching files. Validate IDs, relationship integrity, category maps, balances, historical precision, snapshots, file digests and representative metrics. Restart and compare again.

A selective restore previews dependencies and conflicts. A full replacement requires explicit owner approval and a current rollback copy. Establish a fresh sync generation and invalidate stale sessions and replica bases before resuming. Reconcile outstanding deliveries without blindly resending. A failed rehearsal changes nothing live. Record duration, maximum recoverable point and uncovered data. Final recovery time and loss objectives depend on the deployment.
