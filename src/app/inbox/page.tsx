"use client";
import { useState } from "react";
import {
  Archive,
  Inbox,
  Paperclip,
  SquareCheckBig,
  BellRing,
  FilePlus,
  CheckCheck,
} from "@/components/icons";
import { Page, Card, Add, Tabs, Select, Empty } from "@/components/ui";
import {
  newTask,
  newRing,
  newNote,
  put,
  matches,
  type Data,
} from "@/services/model";
import { now, offset, local } from "@/lib/dates";
import { change, useData } from "@/services/workspace";
import { Attachment } from "@/features/quicknote/media";
import { openEditor } from "@/features/operations";
export default function InboxPage() {
  const d = useData(),
    [tab, T] = useState("Unprocessed"),
    [src, S] = useState(""),
    [kind, K] = useState(""),
    [q, Q] = useState(""),
    [selected, A] = useState<string[]>([]);
  const rows = d.captures.filter(
    (c) =>
      c.state === tab &&
      (!src || src === c.source) &&
      (!kind || kind === c.kind) &&
      matches(c.title, q),
  );
  const checked = rows.filter((c) => selected.includes(c.id));
  function process(rows: Data["captures"], action: string) {
    change(
      (x) => {
        rows.forEach((c) => {
          if (action === "Task")
            x.tasks.unshift({
              ...newTask(c.title),
              details: "Quicknote · " + c.source,
            });
          if (action === "Reminder")
            x.reminders.unshift(newRing(c.title, offset(now(), 60)));
          if (action === "Note")
            x.notes.unshift({
              ...newNote(c.title.slice(0, 70)),
              body: c.title,
              files: c.files,
            });
          put(x.captures, {
            ...c,
            result: action,
            state:
              action === "Archive"
                ? "Archived"
                : action === "Restore"
                  ? "Unprocessed"
                  : "Processed",
          });
        });
      },
      action + " · " + rows.length + " updated",
    );
    A([]);
  }
  function buttons(list: Data["captures"]) {
    return (
      <div className="row">
        {tab === "Unprocessed" ? (
          ["Task", "Reminder", "Note", "Mark processed"].map((a) => (
            <button
              key={a}
              title={a === "Reminder" ? "Remind in one hour" : a}
              onClick={() => process(list, a)}
            >
              {a === "Task" ? (
                <SquareCheckBig />
              ) : a === "Reminder" ? (
                <BellRing />
              ) : a === "Note" ? (
                <FilePlus />
              ) : (
                <CheckCheck />
              )}
              {a}
            </button>
          ))
        ) : (
          <button onClick={() => process(list, "Restore")}>Restore</button>
        )}
        {tab !== "Archived" && (
          <button onClick={() => process(list, "Archive")}>
            <Archive />
            Archive
          </button>
        )}
      </div>
    );
  }
  return (
    <Page
      title="Quicknote"
      meta="Universal inbox · Capture and organize quick notes"
      actions={<Add onClick={() => openEditor("capture")}>Capture</Add>}
    >
      <Tabs
        items={["Unprocessed", "Processed", "Archived"]}
        value={tab}
        onChange={T}
      />
      <div className="row">
        <input
          placeholder="Search captures"
          value={q}
          onChange={(e) => Q(e.target.value)}
        />
        <Select
          label="Source"
          items={[...new Set(d.captures.map((c) => c.source))]}
          value={src}
          placeholder="All sources"
          onChange={S}
        />
        <Select
          label="Type"
          items={["Text", "Link", "Voice", "Image", "File"]}
          value={kind}
          placeholder="All types"
          onChange={K}
        />
      </div>
      {!!checked.length && (
        <Card title={checked.length + " selected"} icon={Inbox}>
          {buttons(checked)}
        </Card>
      )}
      {rows.map((c) => (
        <Card key={c.id}>
          <div className="between">
            <label className="row">
              <input
                type="checkbox"
                checked={checked.includes(c)}
                onChange={() =>
                  A(
                    selected.includes(c.id)
                      ? selected.filter((id) => id !== c.id)
                      : [...selected, c.id],
                  )
                }
              />
              <span className="chip blue">{c.kind}</span>
              {c.source}
              <small>
                {local(c.created, d.settings.tz, "MMM d · HH:mm")} {c.result}
              </small>
            </label>
            <button onClick={() => openEditor("capture", c.id)}>Edit</button>
          </div>
          <h2 className="my-4 whitespace-pre-wrap">
            {/^https?:\/\//i.test(c.title) ? (
              <a
                className="violet"
                href={c.title}
                rel="noreferrer"
                target="_blank"
              >
                {c.title}
              </a>
            ) : (
              c.title
            )}
            {!!c.files.length && <Paperclip />}
          </h2>
          {d.files
            .filter((f) => c.files.includes(f.id))
            .map((f) => (
              <Attachment key={f.id} file={f} />
            ))}
          {buttons([c])}
        </Card>
      ))}
      {!rows.length && <Empty>Inbox clear</Empty>}
    </Page>
  );
}
