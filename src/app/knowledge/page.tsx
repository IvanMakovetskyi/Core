"use client";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { Add, Page, Tabs, Card, Empty, Modal, Field } from "@/components/ui";
import { useData, change, useToday, notify } from "@/services/workspace";
import {
  matches,
  newNote,
  disciplines,
  byId,
  put,
  type Note,
} from "@/services/model";
import { shift } from "@/lib/dates";
import { Editor, Preview } from "@/features/knowledge/editor";
import illustrations from "@/features/knowledge/illustrations.json";
export default function Knowledge() {
  const d = useData(),
    today = useToday(),
    params = useSearchParams();
  const [tab, T] = useState(
      params.get("tab") === "Recall" ? "Recall" : "Notes",
    ),
    [id, I] = useState(params.get("id") || ""),
    [collection, C] = useState(""),
    [q, Q] = useState(""),
    [adding, A] = useState(false),
    [reveal, R] = useState(false);
  const subjects = [
    ...new Set([...disciplines, ...d.notes.map((n) => n.collection)]),
  ];
  const list = d.notes.filter(
      (n) =>
        (!collection || n.collection === collection) &&
        matches([n.title, n.body, n.tags.join(" "), n.source].join(" "), q),
    ),
    selected = byId(list, id) || list[0],
    due = d.notes.filter((n) => n.due && n.due <= today),
    review = due[0];
  function go(n: Note) {
    I(n.id);
    C("");
    Q("");
    T("Notes");
  }
  function add(title: string, body = "") {
    if (
      !title.trim() ||
      d.notes.some((n) => n.title.toLowerCase() === title.trim().toLowerCase())
    )
      return notify("Choose a unique title");
    const n = {
      ...newNote(title),
      body,
      collection: collection || disciplines[0],
    };
    change((d) => d.notes.unshift(n), "Note added");
    go(n);
    A(false);
  }
  return (
    <Page
      title="Zettelkasten"
      meta={
        d.notes.length +
        " notes · " +
        subjects.length +
        " collections · " +
        due.length +
        " due for recall"
      }
      actions={
        <>
          <label className="btn focus-within:outline">
            Import .md
            <input
              type="file"
              className="sr-only"
              accept=".md,.markdown"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (f) {
                  const text = await f.text();
                  add(
                    text.match(/^# (.+)/)?.[1] || f.name.replace(/\.\w+$/, ""),
                    text.replace(/^# .+\s*/, ""),
                  );
                  e.target.value = "";
                }
              }}
            />
          </label>
          <Add onClick={() => A(true)}>New note</Add>
        </>
      }
    >
      <Tabs
        items={["Notes", "Recall", "Vaults & sync"]}
        value={tab}
        onChange={T}
      />
      {tab === "Notes" ? (
        <div className="library">
          <div className="stack">
            <button aria-pressed={!collection} onClick={() => C("")}>
              All collections
            </button>
            {subjects.map((c) => (
              <button
                className="flat justify-start text-left"
                key={c}
                aria-pressed={collection === c}
                onClick={() => C(c)}
              >
                <svg
                  viewBox="0 0 80 80"
                  className="ill"
                  aria-hidden
                  dangerouslySetInnerHTML={{
                    __html: Object.hasOwn(illustrations, c)
                      ? illustrations[c as keyof typeof illustrations]
                      : illustrations.Literature,
                  }}
                />
                {c}
                <small className="ml-auto">
                  {d.notes.filter((n) => n.collection === c).length}
                </small>
              </button>
            ))}
          </div>
          <div className="stack">
            <input
              placeholder="Find notes or tags"
              value={q}
              onChange={(e) => Q(e.target.value)}
            />
            <div className="scroll-list">
              {list.map((n) => (
                <button
                  key={n.id}
                  className="flat text-left w-full justify-start"
                  onClick={() => I(n.id)}
                  aria-pressed={selected?.id === n.id}
                >
                  <span>
                    {n.title}
                    <small>{n.tags.map((t) => "#" + t).join(" ")}</small>
                  </span>
                </button>
              ))}
            </div>
          </div>
          {selected ? (
            <Editor key={selected.id} note={selected} go={go} />
          ) : (
            <Empty>No matching notes</Empty>
          )}
        </div>
      ) : tab === "Recall" ? (
        review ? (
          <Card title={review.title}>
            <div className="stack">
              {reveal ? (
                <>
                  <Preview note={review} />
                  <div className="row">
                    {["Again", "Good", "Easy"].map((text, i) => {
                      const interval =
                        i === 0
                          ? 1
                          : Math.max(
                              i === 1 ? 3 : 7,
                              review.interval * (i === 1 ? 2 : 3),
                            );
                      return (
                        <button
                          key={text}
                          onClick={() => {
                            change((d) =>
                              put(d.notes, {
                                ...review,
                                interval,
                                due: shift(today, interval),
                              }),
                            );
                            R(false);
                          }}
                        >
                          {text} · {interval}d
                        </button>
                      );
                    })}
                  </div>
                </>
              ) : (
                <button onClick={() => R(true)}>Reveal note</button>
              )}
            </div>
          </Card>
        ) : (
          <Empty>Reviews complete for today</Empty>
        )
      ) : (
        <Card title="Obsidian · Disconnected">
          <p>
            Local Markdown import and export are available. Vault
            synchronization requires a connector.
          </p>
          <Link href="/settings" className="violet">
            Integration settings
          </Link>
        </Card>
      )}
      {adding && (
        <Modal title="New note" close={() => A(false)}>
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              add(String(new FormData(e.currentTarget).get("name")));
            }}
          >
            <Field label="Title">
              <input name="name" required />
            </Field>
            <button className="primary">Create note</button>
          </form>
        </Modal>
      )}
    </Page>
  );
}
