import { useState, useRef, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import Link from "@/components/graphite/navigation";
import {
  Search,
  Folder,
  File,
  ChevronRight,
  Plus,
  PenLine,
  X,
  Paperclip,
} from "lucide-react";
import { change, useData, notify } from "@/services/workspace";
import { byId, newNote, put, matches, type Note } from "@/services/model";
import { useMedia } from "@/components/graphite/shell";
import { State } from "@/components/graphite/states";
import {
  carry,
  menu,
  Title,
  useDesk,
  useKey,
} from "@/components/graphite/controls";
import { Field, clamp } from "@/components/graphite/grain";
import { linkedTitles } from "../knowledge/links";
import { Preview } from "../knowledge/preview";
import { Attachment, readFile } from "../quicknote/media";
export function network(notes: Note[]) {
  // Resolve explicit links and wiki titles in note order, including duplicate titles.
  const byTitle = new Map<string, number[]>(),
    ids = new Map<string, number>();
  const out = new Map<string, Note[]>(),
    back = new Map<Note, Note[]>();
  notes.forEach((n, i) => {
    const title = n.title.toLowerCase();
    const hits = byTitle.get(title) ?? [];
    hits.push(i);
    byTitle.set(title, hits);
    ids.set(n.id, i);
    back.set(n, []);
  });
  for (const n of notes) {
    const targets = new Set<number>();
    for (const id of n.links) {
      const i = ids.get(id);
      if (i !== undefined) targets.add(i);
    }
    for (const title of linkedTitles(n))
      for (const i of byTitle.get(title) ?? []) targets.add(i);
    targets.delete(ids.get(n.id)!);
    const links = Array.from(targets)
      .sort((a, b) => a - b)
      .map((i) => notes[i]);
    out.set(n.id, links);
    for (const target of links) back.get(target)!.push(n);
  }
  const incoming = (n: Note) => back.get(n) ?? [];
  const adjacent = (n: Note) => [
    ...new Set([...(out.get(n.id) || []), ...incoming(n)]),
  ];
  return { out, incoming, adjacent };
}
export function NoteBody({
  note,
  follow,
}: {
  note: Note;
  follow: (n: Note) => void;
}) {
  const d = useData(),
    [peek, show] = useState<{ n: Note; x: number; y: number }>(),
    timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const target = (el: HTMLElement) => {
    const a = el.closest("a");
    return a?.getAttribute("href")?.startsWith("/knowledge?id=")
      ? byId(d.notes, new URL(a.href).searchParams.get("id") || "")
      : undefined;
  };
  return (
    <div
      className="reading"
      onClick={(e) => {
        const n = target(e.target as HTMLElement);
        if (n) {
          e.preventDefault();
          follow(n);
        }
      }}
      onMouseOver={(e) => {
        const n = target(e.target as HTMLElement);
        if (n) {
          const r = (e.target as HTMLElement).getBoundingClientRect();
          timer.current = setTimeout(
            () =>
              show({
                n,
                x: clamp(r.x, 10, innerWidth - 340),
                y: clamp(r.bottom + 8, 12, innerHeight - 210),
              }),
            260,
          );
        }
      }}
      onMouseOut={() => {
        clearTimeout(timer.current);
        show(undefined);
      }}
    >
      <Preview note={note} />
      {peek && (
        <div className="pk7" style={{ left: peek.x, top: peek.y }}>
          <b>{peek.n.title}</b>
          <p>{peek.n.body.slice(0, 150)}</p>
        </div>
      )}
    </div>
  );
}
function Page({
  n,
  follow,
  back,
  folders,
}: {
  n: Note;
  follow: (n: Note) => void;
  back?: () => void;
  folders: string[];
}) {
  const d = useData(),
    [edit, write] = useState(false),
    [text, set] = useState(n.body),
    [ix, pick] = useState(0),
    [caret, at] = useState(0),
    ref = useRef<HTMLTextAreaElement>(null);
  const match = text.slice(0, caret).match(/\[\[([^\]]*)$/),
    choices = match
      ? d.notes
          .filter((a) => a.id !== n.id && matches(a.title, match[1]))
          .slice(0, 4)
      : [];
  function save(patch: Partial<Note>) {
    change((x) => put(x.notes, { ...n, ...patch }), "Note updated");
  }
  function insert(i: number) {
    if (!match) return;
    const target = choices[i] || newNote(match[1]);
    if (!target.title) return;
    if (!choices[i]) change((x) => x.notes.unshift(target), "Note created");
    const prefix =
      text.slice(0, caret - match[0].length) + "[[" + target.title + "]]";
    set(prefix + text.slice(caret));
    at(prefix.length);
    requestAnimationFrame(() => {
      ref.current?.focus();
      ref.current?.setSelectionRange(prefix.length, prefix.length);
    });
  }
  const incoming = useMemo(() => network(d.notes), [d.notes]).incoming(n);
  return (
    <article className="p7">
      <div className="cr7">{n.collection}</div>
      {back && (
        <button className="a-c ic x7" title="Back" onClick={back}>
          <X />
        </button>
      )}
      <h1 className="a-h">
        <Title
          className="title"
          value={n.title}
          save={(title) =>
            change((x) => {
              if (
                x.notes.some(
                  (a) =>
                    a.title.toLowerCase() === title.toLowerCase() &&
                    a.id !== n.id,
                )
              )
                throw Error("Use a unique title");
              for (const note of x.notes) {
                const body = note.body.replace(
                  /\[\[([^\]]+)\]\]/g,
                  (s, v: string) =>
                    v.toLowerCase() === n.title.toLowerCase()
                      ? "[[" + title + "]]"
                      : s,
                );
                if (note.id === n.id || body !== note.body)
                  put(x.notes, {
                    ...note,
                    body,
                    title: note.id === n.id ? title : note.title,
                  });
              }
            }, "Note renamed")
          }
        />
      </h1>
      <div className="pr7">
        <button
          className="a-c"
          onClick={(e) =>
            menu(
              e,
              folders.map((f) => [f, () => save({ collection: f })]),
            )
          }
        >
          <Folder />
          {n.collection || "Inbox"}
        </button>
        {n.tags.slice(0, 2).map((tag) => (
          <span className="a-c" key={tag}>
            {tag}
          </span>
        ))}
        <button
          className="a-c"
          onClick={() => {
            if (!edit) set(n.body);
            write(!edit);
          }}
        >
          <PenLine />
          {edit ? "Read" : "Write"}
        </button>
        <label className="a-c ic" title="Attach file">
          <Paperclip />
          <input
            className="sr-only"
            aria-label="Attach file"
            type="file"
            onChange={async (e) => {
              const f = e.currentTarget.files?.[0];
              e.currentTarget.value = "";
              if (!f) return;
              try {
                const file = await readFile(f);
                change((x) => {
                  const note = byId(x.notes, n.id);
                  if (!note) throw Error("Note unavailable");
                  x.files.push(file);
                  note.files.push(file.id);
                }, "Attached " + file.title);
              } catch {
                notify("Unable to read file");
              }
            }}
          />
        </label>
        <Link className="a-c" href={"/drawing?tab=3&id=" + n.id}>
          Draw
        </Link>
      </div>
      <div className="a-sc a-tx tx7">
        {edit ? (
          <textarea
            autoFocus
            ref={ref}
            aria-label="Note body"
            value={text}
            onChange={(e) => {
              set(e.target.value);
              at(e.target.selectionStart);
              pick(0);
            }}
            onBlur={() => {
              if (text !== n.body) save({ body: text });
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") write(false);
              if (!match) return;
              if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                pick(
                  clamp(
                    ix + (e.key === "ArrowDown" ? 1 : -1),
                    0,
                    choices.length,
                  ),
                );
              }
              if (e.key === "Enter" || e.key === "Tab") {
                e.preventDefault();
                insert(ix);
              }
            }}
          />
        ) : (
          <>
            <NoteBody note={n} follow={follow} />
            {d.files
              .filter((f) => n.files.includes(f.id))
              .map((f) => (
                <Attachment key={f.id} file={f} />
              ))}
            {n.drawing.length > 0 && (
              <svg viewBox="0 0 480 230" style={{ width: "100%" }}>
                {n.drawing.map((s, i) => (
                  <path key={i} d={s.path} fill="none" stroke={s.color} />
                ))}
              </svg>
            )}
          </>
        )}
      </div>
      {edit && match ? (
        <div>
          {[...choices.map((a) => a.title), "New note: " + match[1]].map(
            (name, i) => (
              <button
                className="a-r"
                key={i}
                aria-pressed={ix === i}
                onMouseDown={(e) => {
                  e.preventDefault();
                  insert(i);
                }}
              >
                {name}
              </button>
            ),
          )}
        </div>
      ) : (
        <div className="ft7">
          <span className="a-m">Pointing here</span>
          {incoming.slice(0, 3).map((a) => (
            <button className="a-c cut" key={a.id} onClick={() => follow(a)}>
              {a.title}
            </button>
          ))}
        </div>
      )}
    </article>
  );
}
export default function Notes() {
  const { notes } = useData(),
    params = useSearchParams(),
    { tab, go } = useDesk(),
    wide = useMedia("(min-width:1601px)"),
    [trail, path] = useState<string[]>([
      params.get("id") || notes[0]?.id || "",
    ]),
    [search, query] = useState(""),
    [expanded, expand] = useState<string[]>([]),
    [added, add] = useState<string[]>([]),
    [smart, collect] = useState("");
  const active = byId(notes, trail.at(-1)!) || notes[0],
    net = useMemo(() => network(notes), [notes]),
    incoming = active ? net.incoming(active) : [],
    neighbours = active ? net.adjacent(active) : [];
  const folders = [...new Set([...notes.map((n) => n.collection), ...added])],
    subjects = [...new Set(notes.flatMap((n) => n.tags))],
    found = notes.filter((n) => matches(n.title + " " + n.body, search));
  function select(n: Note) {
    path([n.id]);
    go(0);
  }
  function follow(n: Note) {
    path([...(tab ? trail : [active.id]), n.id].slice(-10));
    go(1);
  }
  function back() {
    if (trail.length <= 2) go(0);
    path(trail.slice(0, -1).length ? trail.slice(0, -1) : [active.id]);
  }
  useKey((e) => {
    if (e.key === "Escape" && tab) back();
  });
  function create(
    title = "Untitled",
    collection = active?.collection || "Inbox",
  ) {
    const n = { ...newNote(title), collection };
    change((x) => x.notes.unshift(n), "Note created");
    select(n);
  }
  function folder(parent = "") {
    const v = prompt("Folder name")?.trim();
    if (v) add([...added, parent + v]);
  }
  function move(n: Note, collection: string) {
    change(
      (x) => put(x.notes, { ...n, collection }),
      n.title + " is in " + collection,
    );
  }
  function row(n: Note) {
    return (
      <button
        key={n.id}
        className="f6 n6 a-dr"
        aria-pressed={n === active}
        onClick={() => select(n)}
        onPointerDown={(e) => carry(e, (v) => move(n, v))}
        onKeyDown={(e) => {
          if (e.shiftKey && e.key.startsWith("Arrow"))
            move(
              n,
              folders[
                clamp(
                  folders.indexOf(n.collection) +
                    (e.key === "ArrowRight" ? 1 : -1),
                  0,
                  folders.length - 1,
                )
              ],
            );
        }}
        onContextMenu={(e) =>
          menu(
            e,
            folders.map((f) => ["Move to " + f, () => move(n, f)]),
          )
        }
      >
        <File />
        <span>{n.title}</span>
      </button>
    );
  }
  const route =
    tab && trail.length === 1 && neighbours.length
      ? [trail[0], neighbours[0].id]
      : trail;
  const stack = (tab ? route : [active?.id])
    .map((id) => byId(notes, id))
    .filter((n): n is Note => !!n);
  return (
    <State empty={!notes.length} action={() => create()}>
      {active && (
        <div className={"w6 " + (tab ? "trl" : "")}>
          <aside className="t6">
            <label className="a-w">
              <Search />
              <input
                placeholder="Find a note"
                value={search}
                onChange={(e) => query(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    if (found.length) select(found[0]);
                    else create(search);
                  }
                }}
              />
            </label>
            <div className="a-g a-sc tb6">
              {search
                ? found.length
                  ? found.map(row)
                  : "Nothing found. Enter makes a new note."
                : folders.map((f) => {
                    const open = expanded.includes(f),
                      list = notes.filter((n) => n.collection === f);
                    function rename(remove = false) {
                      const name = remove
                        ? f.split("/").slice(0, -1).join("/") || "Inbox"
                        : prompt("Rename", f)?.trim();
                      if (!name) return;
                      if (
                        remove &&
                        !confirm("Move notes up and remove this folder?")
                      )
                        return;
                      change((x) => {
                        for (const n of x.notes)
                          if (
                            n.collection === f ||
                            n.collection.startsWith(f + "/")
                          )
                            put(x.notes, {
                              ...n,
                              collection: name + n.collection.slice(f.length),
                            });
                      }, "Folder changed");
                      add(added.filter((v) => v !== f));
                    }
                    return (
                      <section key={f}>
                        <button
                          className="f6"
                          data-drop={f}
                          aria-expanded={open}
                          onClick={() =>
                            expand(
                              open
                                ? expanded.filter((v) => v !== f)
                                : [...expanded, f],
                            )
                          }
                          onContextMenu={(e) =>
                            menu(e, [
                              ["New note", () => create("Untitled", f)],
                              ["New folder inside", () => folder(f + "/")],
                              ["Rename", () => rename()],
                              ["Remove", () => rename(true)],
                            ])
                          }
                        >
                          <u className="ch">
                            <ChevronRight />
                          </u>
                          <Folder />
                          <span>{f || "Inbox"}</span>
                          <small>{list.length}</small>
                        </button>
                        {open && (
                          <div style={{ paddingLeft: 18 }}>{list.map(row)}</div>
                        )}
                      </section>
                    );
                  })}
              <h4>Collected by itself</h4>
              {["Written lately", "Nothing points here", "Still rough"].map(
                (v, i) => (
                  <section key={v}>
                    <button
                      className="f6"
                      onClick={() => collect(smart === v ? "" : v)}
                    >
                      {v}
                    </button>
                    {smart === v &&
                      (i === 0
                        ? notes
                            .toSorted((a, b) =>
                              b.updated.localeCompare(a.updated),
                            )
                            .slice(0, 6)
                        : notes.filter((n) =>
                            i === 1
                              ? !net.incoming(n).length
                              : n.body.length < 140,
                          )
                      ).map(row)}
                  </section>
                ),
              )}
              <h4>Subjects</h4>
              <div className="a-f w">
                {subjects.map((t) => (
                  <button key={t} className="a-c" onClick={() => collect(t)}>
                    {t}
                  </button>
                ))}
              </div>
              {subjects.includes(smart) &&
                notes.filter((n) => n.tags.includes(smart)).map(row)}
            </div>
            <div className="a-f">
              <button className="a-c" onClick={() => create()}>
                <Plus />
                Note
              </button>
              <button className="a-c" onClick={() => folder()}>
                <Plus />
                Folder
              </button>
            </div>
          </aside>
          <div className="tk6" style={{ position: "relative" }}>
            {stack.map((n, i) => {
              const spine = i < stack.length - (wide ? 3 : 2);
              return (
                <section key={n.id + i} className={"s6 " + (spine ? "" : "op")}>
                  {spine ? (
                    <button
                      className="sp6"
                      onClick={() => path(trail.slice(0, i + 1))}
                    >
                      <span>{n.title}</span>
                    </button>
                  ) : (
                    <div className="pp6">
                      <Page
                        n={n}
                        follow={follow}
                        folders={folders}
                        back={tab && i === stack.length - 1 ? back : undefined}
                      />
                    </div>
                  )}
                </section>
              );
            })}
            {tab > 0 && stack.length > 1 && (
              <Field
                n={650}
                fixed
                generate={(i, a, b, c, w, h, t, o) => {
                  o.x = w * (0.27 + 0.27 * a);
                  o.y =
                    72 +
                    (1 - a * a * (3 - 2 * a)) * Math.min(h * 0.48, 316) +
                    (b - 0.5) * 5;
                  o.b = 0.68;
                }}
              />
            )}
          </div>
          <aside className="r6">
            <Link className="mp6" href={"/graph?note=" + active.id}>
              <Field
                n={2600}
                fixed
                generate={(i, a, b, c, w, h, t, o) => {
                  const j = Math.floor(a * neighbours.length),
                    q = j * 2.39996 + 0.64,
                    center = i % 4 === 0 || !neighbours.length,
                    line = !center && i % 5 === 0,
                    dist = center ? 0 : Math.min(w, h) * 0.36 * (line ? b : 1),
                    spread = line ? 1.5 : Math.sqrt(b) * (center ? 30 : 15);
                  o.x =
                    w / 2 + Math.cos(q) * dist + Math.cos(c * 6.283) * spread;
                  o.y =
                    h / 2 + Math.sin(q) * dist + Math.sin(c * 6.283) * spread;
                  o.b = line ? 0.28 : 0.65;
                }}
              />
            </Link>
            <div className="a-g a-sc rl6">
              <h2>{incoming.length} notes point here</h2>
              {incoming.map((n) => (
                <button key={n.id} className="a-r" onClick={() => follow(n)}>
                  <span>
                    <b>{n.title}</b>
                    <small>
                      {n.body
                        .split("\n")
                        .find((s) => s.includes(active.title)) || "Linked note"}
                    </small>
                  </span>
                </button>
              ))}
              <h2>Close to this</h2>
              {notes
                .filter(
                  (n) =>
                    n !== active && n.tags.some((t) => active.tags.includes(t)),
                )
                .slice(0, 8)
                .map((n) => (
                  <button className="a-r" key={n.id} onClick={() => follow(n)}>
                    {n.title}
                  </button>
                ))}
            </div>
          </aside>
        </div>
      )}
    </State>
  );
}
