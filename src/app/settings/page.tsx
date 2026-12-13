"use client";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Card, Field, Page, Select, Tabs, download } from "@/components/ui";
import {
  change,
  current,
  notify,
  replace,
  useData,
  useStore,
} from "@/services/workspace";
import { schema } from "@/services/model";
import { seed } from "@/services/seed";
import { zone } from "@/lib/dates";
import { setting, Model, Permissions } from "@/features/jarvis/preferences";
import { Appearance } from "@/features/appearance";
import { VaultSync } from "@/features/vault-sync";
import { Telegram } from "@/features/telegram";
const connections = [
  ["Telegram", "telegram", "Chat label"],
  ["Obsidian", "vault", "Vault name"],
  ["Google Calendar", "calendar", "Calendar name"],
] as const;
export default function Settings() {
  const connected = useStore((s) => s.connected),
    d = useData(),
    s = d.settings,
    [tab, T] = useState(
      useSearchParams().get("tab") === "integrations"
        ? "Integrations"
        : "Appearance",
    );
  return (
    <Page
      title="Settings"
      meta={
        connected
          ? "Personal workspace · PostgreSQL"
          : "Personal workspace · Stored in this browser"
      }
    >
      <Tabs
        items={[
          "Appearance",
          "Notifications",
          "Integrations",
          "AI models",
          "Privacy",
          "Backup & data",
        ]}
        value={tab}
        onChange={T}
      />
      {tab === "Appearance" ? (
        <div className="cols">
          <Card className="stack" title="Profile">
            <Field label="Display name">
              <input
                defaultValue={s.name}
                onBlur={(e) => {
                  if (e.target.value.trim())
                    setting("name", e.target.value.trim());
                  else e.target.value = s.name;
                }}
              />
            </Field>
            <Field label="Time zone">
              <Select
                label="Time zone"
                value={s.tz}
                items={[
                  ...new Set([
                    zone(),
                    "UTC",
                    s.tz,
                    ...Intl.supportedValuesOf("timeZone"),
                  ]),
                ]}
                onChange={(v) => setting("tz", v)}
              />
            </Field>
            <p>
              Events use your selected time zone. All-day dates stay on their
              original day.
            </p>
          </Card>
          <Card title="Color palette" className="stack">
            <div className="row">
              {["Orbit", "Midnight", "Ember", "Rose"].map((a, i) => (
                <button
                  key={a}
                  aria-pressed={s.theme === a}
                  onClick={() => setting("theme", a)}
                >
                  <span
                    style={{
                      color: ["#b69aff", "#79b5dd", "#dda45c", "#e0788b"][i],
                    }}
                  >
                    ●
                  </span>
                  {a}
                </button>
              ))}
            </div>
            <label className="row">
              <input
                type="checkbox"
                checked={s.motion}
                onChange={() => setting("motion", !s.motion)}
              />
              Interface motion
            </label>
          </Card>
          <Appearance />
        </div>
      ) : tab === "Notifications" ? (
        <Card title="In-app reminders" className="stack">
          <label className="row">
            <input
              type="checkbox"
              checked={s.notify}
              onChange={() => setting("notify", !s.notify)}
            />
            Show reminder and focus alerts
          </label>
          <p>
            Keep ORBIT open for in-app alerts. Muted reminders still appear in
            Rings.{" "}
            {connected &&
              "Telegram delivery is managed separately under Integrations."}
          </p>
        </Card>
      ) : tab === "Integrations" ? (
        <>
          <p>Save labels only. Keep credentials in the server environment.</p>
          <div className="trio">
            {connected && (
              <>
                <VaultSync />
                <Telegram />
              </>
            )}
            {connections
              .filter(([name]) => !connected || name === "Google Calendar")
              .map(([name, key, label]) => (
                <Card key={name} title={name} className="stack">
                  <span className="gold">Disconnected</span>
                  <Field label={label}>
                    <input
                      value={s[key]}
                      onChange={(e) => setting(key, e.target.value)}
                    />
                  </Field>
                </Card>
              ))}
          </div>
          <Card title="Bank accounts">
            <p>Disconnected · Import CSV files from Money Flow.</p>
          </Card>
        </>
      ) : tab === "AI models" ? (
        <Card title="Model preferences">
          <Model />
        </Card>
      ) : tab === "Privacy" ? (
        <Permissions />
      ) : (
        <div className="cols">
          <Card className="stack" title="Backup & restore">
            <p>
              Exports contain your entire workspace, including files and
              recordings. Store the unencrypted JSON privately.
            </p>
            <button
              className="primary"
              onClick={() =>
                download("orbit-backup.json", JSON.stringify(current()))
              }
            >
              Export backup
            </button>
            <Field label="Import or restore backup">
              <input
                type="file"
                accept=".json"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  e.target.value = "";
                  if (!f) return;
                  try {
                    const result = schema.safeParse(JSON.parse(await f.text()));
                    if (!result.success)
                      return notify(
                        "Invalid or unsupported ORBIT backup. Workspace unchanged.",
                      );
                    if (confirm("Replace all current data with this backup?"))
                      replace(result.data);
                  } catch {
                    notify("Could not read this backup. Workspace unchanged.");
                  }
                }}
              />
            </Field>
          </Card>
          {!connected && (
            <Card title="Reset workspace">
              <p className="mb-4">
                Replace local data, files and preferences with fresh
                demonstration records.
              </p>
              <button
                className="rose"
                onClick={() => {
                  if (
                    confirm(
                      "Permanently replace all workspace data with demonstration data?",
                    )
                  )
                    change((d) => Object.assign(d, seed()), "Demo data reset");
                }}
              >
                Reset demonstration data
              </button>
            </Card>
          )}
        </div>
      )}
    </Page>
  );
}
