import { useState } from "react";
import { useData, change } from "@/services/workspace";
import { entity, put, remove, type Data } from "@/services/model";
import { Add, Card, Delete, Field, Modal, Select } from "@/components/ui";
type Settings = Data["settings"];
export function setting<K extends keyof Settings>(key: K, value: Settings[K]) {
  change((d) => (d.settings[key] = value));
}
export function Model() {
  const s = useData().settings;
  return (
    <div className="stack">
      <Field label="Preferred model">
        <Select
          label="Model"
          items={[
            "Local commands",
            "Local model (offline)",
            "Cloud model (offline)",
          ]}
          value={s.model}
          onChange={(v) => setting("model", v)}
        />
      </Field>
      <small>No model connected. Only local commands run.</small>
    </div>
  );
}
export function Permissions() {
  const s = useData().settings;
  return (
    <Card title="Permissions" className="stack">
      <Field label="JARVIS write actions">
        <select
          value={s.write}
          onChange={(e) =>
            setting("write", e.target.value as Settings["write"])
          }
        >
          <option>Ask</option>
          <option>Allow</option>
          <option>Deny</option>
        </select>
      </Field>
      <label className="row">
        <input
          type="checkbox"
          checked={s.read}
          onChange={() => setting("read", !s.read)}
        />
        Allow JARVIS to search notes and read priorities
      </label>
      <label className="row">
        <input
          type="checkbox"
          checked={s.mic}
          onChange={() => setting("mic", !s.mic)}
        />
        Enable local microphone controls
      </label>
      <small>
        Browser permission is requested when recording. Configured automations
        run independently of JARVIS commands.
      </small>
    </Card>
  );
}
type Auto = Data["automations"][number];
type Memory = Data["memory"][number];
export function Rules({ auto }: { auto: boolean }) {
  const d = useData(),
    [edit, E] = useState<Auto | Memory>(),
    close = () => E(undefined);
  return (
    <Card
      title={auto ? "Local automations" : "Memory"}
      actions={
        <Add
          onClick={() =>
            E(
              auto
                ? {
                    ...entity(""),
                    trigger: "New capture",
                    condition: "",
                    action: "Log only",
                    enabled: false,
                  }
                : { ...entity(""), detail: "" },
            )
          }
        >
          {auto ? "Automation" : "Memory"}
        </Add>
      }
    >
      <p>
        {auto
          ? "Rules run once per matching action in this browser. Generated items do not trigger other rules."
          : "Personal context saved locally. No model receives this data."}
      </p>
      {(auto ? d.automations : d.memory).map((a) => (
        <div key={a.id} className="line">
          <button className="flat text-left" onClick={() => E(a)}>
            <span>
              {a.title}
              <small>
                {"trigger" in a ? a.trigger + " → " + a.action : a.detail}
              </small>
            </span>
          </button>
          {"trigger" in a && (
            <button
              aria-pressed={a.enabled}
              onClick={() =>
                change((d) => put(d.automations, { ...a, enabled: !a.enabled }))
              }
            >
              {a.enabled ? "Enabled" : "Disabled"}
            </button>
          )}
        </div>
      ))}
      {edit && (
        <Modal title={auto ? "Automation" : "Memory"} close={close}>
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              if (
                change((d) => {
                  if ("trigger" in edit) put(d.automations, edit);
                  else put(d.memory, edit);
                }, "Saved")
              )
                close();
            }}
          >
            <Field label="Title">
              <input
                required
                value={edit.title}
                onChange={(e) => E({ ...edit, title: e.target.value })}
              />
            </Field>
            {"trigger" in edit ? (
              <>
                <Field label="Trigger">
                  <select
                    value={edit.trigger}
                    onChange={(e) =>
                      E({ ...edit, trigger: e.target.value as Auto["trigger"] })
                    }
                  >
                    {["New capture", "Task completed", "Focus finished"].map(
                      (a) => (
                        <option key={a}>{a}</option>
                      ),
                    )}
                  </select>
                </Field>
                <Field label="Title contains (optional)">
                  <input
                    value={edit.condition}
                    onChange={(e) => E({ ...edit, condition: e.target.value })}
                  />
                </Field>
                <Field label="Action">
                  <select
                    value={edit.action}
                    onChange={(e) =>
                      E({ ...edit, action: e.target.value as Auto["action"] })
                    }
                  >
                    {["Log only", "Create task", "Create reminder"].map((a) => (
                      <option key={a}>{a}</option>
                    ))}
                  </select>
                </Field>
                <small>
                  New items use the rule title and source title. Reminders are
                  due in one hour.
                </small>
                <label className="row">
                  <input
                    type="checkbox"
                    checked={edit.enabled}
                    onChange={(e) => E({ ...edit, enabled: e.target.checked })}
                  />
                  Enable automation
                </label>
              </>
            ) : (
              <Field label="Context">
                <textarea
                  required
                  value={edit.detail}
                  onChange={(e) => E({ ...edit, detail: e.target.value })}
                />
              </Field>
            )}
            <div className="row">
              <Delete
                onDelete={() => {
                  change((d) =>
                    remove(auto ? d.automations : d.memory, edit.id),
                  );
                  close();
                }}
              />
              <button className="primary grow">Save</button>
            </div>
          </form>
        </Modal>
      )}
    </Card>
  );
}
