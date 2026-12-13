import { useState } from "react";
import Markdown from "react-markdown";
import { Card, Delete, download, Field, Tabs } from "@/components/ui";
import { put, remove, type Note, disciplines } from "@/services/model";
import { useData, useToday, change, notify } from "@/services/workspace";
import { readFile, Attachment } from "../quicknote/media";
import { Links } from "./links";
import { Illustration } from "./drawing";
export function Preview({ note }: { note: Note }) {
  const d = useData();
  return (
    <div className="prose">
      <Markdown
        components={{ img: ({ alt }) => <span>{alt} (external image)</span> }}
      >
        {note.body.replace(/\[\[([^\]]+)\]\]/g, (all, t: string) => {
          const n = d.notes.find(
            (n) => n.title.toLowerCase() === t.toLowerCase(),
          );
          return n
            ? "[" + t + "](/knowledge?id=" + encodeURIComponent(n.id) + ")"
            : all;
        })}
      </Markdown>
    </div>
  );
}
export function Editor({ note: n, go }: { note: Note; go: (n: Note) => void }) {
  const d = useData(),
    [mode, M] = useState("Split"),
    today = useToday();
  function save(p: Partial<Note>) {
    change((x) => put(x.notes, { ...n, ...p }));
  }
  function rename(title: string) {
    title = title.trim();
    if (
      !title ||
      d.notes.some(
        (a) => a.id !== n.id && a.title.toLowerCase() === title.toLowerCase(),
      )
    ) {
      notify("Use a unique, non-empty title");
      return false;
    }
    change((x) => {
      for (const a of x.notes) {
        const body = a.body.replace(/\[\[([^\]]+)\]\]/g, (all, t: string) =>
          t.toLowerCase() === n.title.toLowerCase() ? "[[" + title + "]]" : all,
        );
        if (body !== a.body || a.id === n.id)
          put(x.notes, { ...a, body, title: a.id === n.id ? title : a.title });
      }
    });
    return true;
  }
  return (
    <Card className="stack">
      <div className="between">
        <Tabs items={["Edit", "Split", "Read"]} value={mode} onChange={M} />
        <div className="row">
          <button
            onClick={() =>
              download(
                n.title + ".md",
                "# " +
                  n.title +
                  "\n\n" +
                  n.body +
                  "\n\n" +
                  n.tags.map((t) => "#" + t).join(" ") +
                  "\n" +
                  n.source +
                  "\n" +
                  n.properties +
                  "\n" +
                  d.notes
                    .filter((a) => n.links.includes(a.id))
                    .map((a) => "[[" + a.title + "]]")
                    .join(" "),
                "text/markdown",
              )
            }
          >
            Export .md
          </button>
          <Delete
            label="Delete note"
            onDelete={() =>
              change((x) => {
                remove(x.notes, n.id);
                x.notes.forEach(
                  (a) => (a.links = a.links.filter((id) => id !== n.id)),
                );
                x.tasks.forEach(
                  (t) => (t.notes = t.notes.filter((id) => id !== n.id)),
                );
              }, "Note deleted")
            }
          />
        </div>
      </div>
      <input
        aria-label="Note title"
        className="note-title"
        defaultValue={n.title}
        onBlur={(e) => {
          if (e.target.value !== n.title && !rename(e.target.value))
            e.target.value = n.title;
        }}
      />
      <div className="cols">
        <Field label="Collection">
          <input
            list="collections"
            defaultValue={n.collection}
            onBlur={(e) => {
              const value = e.target.value.trim() || n.collection;
              e.target.value = value;
              if (value !== n.collection) save({ collection: value });
            }}
          />
        </Field>
        <datalist id="collections">
          {[
            ...new Set([...disciplines, ...d.notes.map((n) => n.collection)]),
          ].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </datalist>
        <Field label="Tags, comma separated">
          <input
            defaultValue={n.tags.join(", ")}
            onBlur={(e) => {
              const tags = e.target.value
                .split(",")
                .map((t) => t.trim())
                .filter(Boolean);
              if (tags.join() !== n.tags.join()) save({ tags });
            }}
          />
        </Field>
      </div>
      <div className={mode === "Split" ? "cols" : ""}>
        {mode !== "Read" && (
          <textarea
            className="w-full min-h-52"
            aria-label="Markdown"
            placeholder="Write Markdown. Use [[Note title]] for internal links."
            value={n.body}
            onChange={(e) => save({ body: e.target.value })}
          />
        )}
        {mode !== "Edit" && <Preview note={n} />}
      </div>
      <details>
        <summary className="cursor-pointer violet">
          Properties, references & attachments
        </summary>
        <div className="stack mt-3">
          <Field label="Source">
            <input
              value={n.source}
              onChange={(e) => save({ source: e.target.value })}
            />
          </Field>
          <Field label="Properties">
            <textarea
              value={n.properties}
              onChange={(e) => save({ properties: e.target.value })}
            />
          </Field>
          <input
            type="file"
            accept="image/*,.svg"
            aria-label="Attach image or SVG"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (f)
                try {
                  const file = await readFile(f);
                  change((x) => {
                    x.files.push(file);
                    const note = x.notes.find((a) => a.id === n.id);
                    if (note)
                      put(x.notes, {
                        ...note,
                        files: [...note.files, file.id],
                      });
                  });
                } catch {
                  notify("File unavailable");
                }
            }}
          />
        </div>
      </details>
      {d.files
        .filter((f) => n.files.includes(f.id))
        .map((f) => (
          <Attachment key={f.id} file={f} />
        ))}
      <div className="between">
        <small>
          {n.due ? "Review due " + n.due : "Not scheduled for review"}
        </small>
        <button onClick={() => save({ due: n.due ? "" : today, interval: 0 })}>
          {n.due ? "Remove from recall" : "Add to recall"}
        </button>
      </div>
      <Illustration note={n} />
      <Links note={n} go={go} />
    </Card>
  );
}
