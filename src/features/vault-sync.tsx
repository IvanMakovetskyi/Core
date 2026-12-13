import { useState, useEffect } from "react";
import { z } from "zod";
import { RefreshCw } from "@/components/icons";
import { Card } from "@/components/ui";
import { api } from "@/services/server";
import { flush, refresh, useStore } from "@/services/workspace";
import { local } from "@/lib/dates";

const report = z.object({
  pulled: z.int(),
  pushed: z.int(),
  unchanged: z.int(),
  conflicts: z.array(z.string()),
});
const status = z.object({
  name: z.string(),
  available: z.boolean(),
  runs: z.record(
    z.string(),
    z.object({ lastSync: z.string().optional(), report: report.optional() }),
  ),
});
const commands = {
  tasks: "Sync tasks",
  notes: "Sync notes",
  habits: "Import habits",
};

export function VaultSync() {
  const connected = useStore((s) => s.connected),
    tz = useStore((s) => s.data!.settings.tz);
  const [info, set] = useState<z.infer<typeof status>>(),
    [busy, working] = useState(""),
    [error, fail] = useState("");
  useEffect(() => {
    if (connected)
      void api("/sync", status)
        .then(set)
        .catch(() => fail("Cannot read vault status."));
  }, [connected]);
  async function sync(key: string) {
    working(key);
    fail("");
    try {
      await flush();
      if (useStore.getState().error)
        throw Error("Save workspace changes first.");
      await api("/sync/" + key, report, "POST");
      await refresh();
      set(await api("/sync", status));
    } catch {
      fail("Sync failed. Check FastAPI, the vault path and file permissions.");
    } finally {
      working("");
    }
  }
  return (
    <Card title="Obsidian" className="stack">
      {connected ? (
        <>
          <span className={info?.available ? "mint" : "gold"}>
            {info
              ? info.available
                ? info.name
                : "Vault unavailable"
              : "Checking vault…"}
          </span>
          <p>
            Sync Kanban cards and Markdown in Notes both ways. Missing items
            stay on the other side.
          </p>
          {Object.entries(commands).map(([key, label]) => {
            const run = info?.runs[key],
              r = run?.report;
            return (
              <div key={key} className="stack">
                <button
                  disabled={!!busy || !info?.available}
                  onClick={() => sync(key)}
                >
                  <RefreshCw />
                  {busy === key ? "Syncing…" : label}
                </button>
                {r && run.lastSync && (
                  <small>
                    {local(run.lastSync, tz, "MMM d, HH:mm")} · {r.pulled} in ·{" "}
                    {r.pushed} out · {r.unchanged} unchanged
                  </small>
                )}
                {!!r?.conflicts.length && (
                  <details className="gold">
                    <summary>
                      {r.conflicts.length} skipped · Review both copies
                    </summary>
                    {r.conflicts.map((text, i) => (
                      <p key={i}>{text}</p>
                    ))}
                  </details>
                )}
              </div>
            );
          })}
          {error && <p className="rose">{error}</p>}
        </>
      ) : (
        <p>
          Disconnected · Start the PostgreSQL workspace to synchronize the
          vault.
        </p>
      )}
    </Card>
  );
}
