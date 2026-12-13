import { useState } from "react";
import { put, byId, type Note } from "@/services/model";
import { useData, change } from "@/services/workspace";
import { Select, Delete } from "@/components/ui";
import { openEditor } from "../operations";
export function outgoing(note: Note, notes: Note[]) {
  const titles = new Set(
    [...note.body.matchAll(/\[\[([^\]]+)\]\]/g)].map((m) => m[1].toLowerCase()),
  );
  return notes.filter(
    (n) =>
      n.id !== note.id &&
      (note.links.includes(n.id) || titles.has(n.title.toLowerCase())),
  );
}
export function Links({ note, go }: { note: Note; go: (n: Note) => void }) {
  const d = useData(),
    [target, T] = useState("");
  const links = outgoing(note, d.notes),
    incoming = d.notes.filter((n) => outgoing(n, d.notes).includes(note)),
    tasks = d.tasks.filter((t) => t.notes.includes(note.id));
  return (
    <div className="stack">
      <h3>Connections · {links.length}</h3>
      <div className="row">
        <Select
          label="Link to note"
          value={target}
          placeholder="Choose a note"
          items={d.notes.filter((n) => n.id !== note.id && !links.includes(n))}
          onChange={T}
        />
        <button
          disabled={!target}
          onClick={() => {
            change(
              (d) => put(d.notes, { ...note, links: [...note.links, target] }),
              "Linked notes",
            );
            T("");
          }}
        >
          Link note
        </button>
      </div>
      {links.map((n) => (
        <div key={n.id} className="between">
          <button className="flat violet" onClick={() => go(n)}>
            {n.title}
          </button>
          <Delete
            label="Unlink note"
            onDelete={() =>
              change((d) =>
                put(d.notes, {
                  ...note,
                  links: note.links.filter((a) => a !== n.id),
                  body: note.body.replace(
                    /\[\[([^\]]+)\]\]/g,
                    (all, title: string) =>
                      title.toLowerCase() === n.title.toLowerCase()
                        ? title
                        : all,
                  ),
                }),
              )
            }
          />
        </div>
      ))}
      <h3>Backlinks · {incoming.length}</h3>
      {incoming.map((n) => (
        <button key={n.id} onClick={() => go(n)}>
          {n.title}
        </button>
      ))}
      {tasks.map((t) => (
        <button key={t.id} onClick={() => openEditor("task", t.id)}>
          Task · {t.title} · {byId(d.projects, t.project)?.title}
        </button>
      ))}
    </div>
  );
}
