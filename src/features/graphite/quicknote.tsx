import { useState, useRef } from "react";
import {
  Plus,
  Archive,
  Pencil,
  ArrowLeft,
  Paperclip,
  Link2,
  Check,
} from "lucide-react";
import { change, useData, notify } from "@/services/workspace";
import { type Data, put, matches } from "@/services/model";
import { local, money, dayLabel, duration } from "@/lib/dates";
import { Field, Grain } from "@/components/graphite/grain";
import {
  Paper,
  View,
  carry,
  menu,
  useDesk,
  useKey,
  openSheet,
  closeSheet,
  Title,
  Count,
} from "@/components/graphite/controls";
import { State } from "@/components/graphite/states";
import {
  Attachment,
  Recorder,
  readFile,
  type FileEntry,
} from "../quicknote/media";
import { fileEntry, interpret, kinds, clock } from "./input";
import { marks } from "./capture";
import { reminderSheet } from "./reminder";
import { taskSheet } from "./tasking";
import { categories } from "../finance/ledger";
type Card = Data["captures"][number];
const type = (c: Card) => c.result.split(":")[0];
function restore(c: Card) {
  change(
    (d) => put(d.captures, { ...c, state: "Unprocessed", result: "" }),
    "Back to sort",
  );
  closeSheet();
}
function Detail({ id }: { id: string }) {
  const d = useData(),
    c = d.captures.find((item) => item.id === id);
  if (!c) return null;
  const key = c.result.split(":")[1],
    item = [...d.tasks, ...d.notes, ...d.reminders, ...d.transactions].find(
      (x) => x.id === key,
    );
  return (
    <>
      <span className="a-m">{type(c) || c.source}</span>
      <Title
        value={c.title}
        save={(title) =>
          change((x) => put(x.captures, { ...c, title }), "Renamed capture")
        }
      />
      {item && <p>{item.title}</p>}
      {d.files
        .filter((f) => c.files.includes(f.id))
        .map((f) => (
          <Attachment key={f.id} file={f} />
        ))}
      {item && ["Task", "Reminder"].includes(type(c)) && (
        <button
          className="a-c"
          onClick={() =>
            type(c) === "Task" ? taskSheet(key) : reminderSheet(key)
          }
        >
          Edit {type(c)}
        </button>
      )}
      <button className="a-c" onClick={() => restore(c)}>
        Back to sort
      </button>
    </>
  );
}
export default function Quicknote() {
  const d = useData(),
    { tab, go } = useDesk(),
    [desk, open] = useState(false),
    [text, set] = useState(""),
    [kind, pick] = useState(""),
    [hot, hover] = useState(""),
    [edit, editing] = useState(""),
    [search, filter] = useState(""),
    [files, attach] = useState<FileEntry[]>([]),
    [cat, category] = useState(""),
    input = useRef<HTMLTextAreaElement>(null),
    upload = useRef<HTMLInputElement>(null);
  const active = d.captures.filter((c) => c.state === "Unprocessed"),
    sorted = d.captures.filter((c) => c.state === "Processed"),
    list = d.captures.filter(
      (c) => c.state === ["Unprocessed", "Processed", "Archived"][tab],
    ),
    p = interpret(text, d, kind || undefined);
  if (cat) p.category = cat;
  function start() {
    open(true);
    requestAnimationFrame(() => input.current?.focus());
  }
  useKey((e) => {
    if (tab) return;
    if (e.key.toLowerCase() === "a") {
      e.preventDefault();
      start();
    }
    if (e.key === "Escape") open(false);
  });
  function save() {
    if (
      change(
        (x) => fileEntry(x, p, "new", files, text),
        p.kind + " · " + p.title,
      )
    ) {
      set("");
      pick("");
      category("");
      attach([]);
      input.current?.focus();
    }
  }
  function sort(c: Card, k?: string) {
    const p = interpret(c.title, d, k);
    change((x) => fileEntry(x, p, c.id), p.kind + " · " + p.title);
  }
  const add = async (f: File) => {
    try {
      const v = await readFile(f);
      attach((a) => [...a, v]);
      if (!text) set(f.name);
    } catch {
      notify("Could not read file");
    }
  };
  function card(c: Card, done = false) {
    const guess = interpret(c.title, d).kind,
      Icon = marks[kinds.indexOf(guess)];
    return (
      <div
        key={c.id}
        data-record={c.id}
        className={"c3 a-dr " + (done ? "od" : "")}
        tabIndex={0}
        onPointerEnter={() => !done && hover(guess)}
        onPointerLeave={() => hover("")}
        onFocus={() => !done && hover(guess)}
        onBlur={() => hover("")}
        onClick={() => {
          if (done) openSheet(<Detail id={c.id} />);
        }}
        onKeyDown={(e) => {
          if (e.target !== e.currentTarget) return;
          if (e.key === "Enter") {
            if (done) openSheet(<Detail id={c.id} />);
            else sort(c);
          }
          if (e.shiftKey && e.key.startsWith("Arrow"))
            hover(
              kinds[
                (kinds.indexOf(hot) + (e.key === "ArrowRight" ? 1 : 3)) % 4
              ],
            );
          if (e.key === " " && hot) {
            e.preventDefault();
            sort(c, hot);
          }
        }}
        onContextMenu={(e) =>
          menu(
            e,
            done
              ? [["Back to sort", () => restore(c)]]
              : kinds.map((k) => ["Move to " + k, () => sort(c, k)]),
          )
        }
        onPointerDown={(e) => {
          if (!done && !(e.target as HTMLElement).closest("button,input"))
            carry(e, (k) => sort(c, k));
        }}
      >
        {edit === c.id ? (
          <input
            className="a-w"
            autoFocus
            defaultValue={c.title}
            aria-label="Edit capture"
            onKeyDown={(e) => {
              if (e.key === "Enter") e.currentTarget.blur();
              if (e.key === "Escape") {
                e.currentTarget.value = c.title;
                e.currentTarget.blur();
              }
            }}
            onBlur={(e) => {
              const title = e.target.value.trim();
              if (title && title !== c.title)
                change(
                  (x) => put(x.captures, { ...c, title }),
                  "Edited capture",
                );
              editing("");
            }}
          />
        ) : (
          c.title
        )}
        <small>
          {c.source}, {local(c.created, d.settings.tz, "MMM d, HH:mm")}
        </small>
        {!done && (
          <div className="as3">
            <div>
              <button className="a-c pr" onClick={() => sort(c)}>
                <Icon />
                {guess}
              </button>
              <button
                className="a-c ic"
                aria-label="Edit"
                onClick={() => editing(c.id)}
              >
                <Pencil />
              </button>
              <button
                className="a-c ic"
                aria-label="Archive"
                onClick={() =>
                  change(
                    (x) => put(x.captures, { ...c, state: "Archived" }),
                    "Archived " + c.title,
                  )
                }
              >
                <Archive />
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }
  const found = list.filter((c) => matches(c.title, search));
  return (
    <State empty={!list.length && !desk} action={tab ? () => go(0) : start}>
      <View>
        {tab ? (
          <div className="ls">
            <input
              className="a-w"
              placeholder="Search"
              value={search}
              onChange={(e) => filter(e.target.value)}
            />
            <div className="a-g a-sc">
              {!found.length && "Nothing with those words"}
              {[...new Set(found.map(type))].map((k) => {
                const rows = found.filter((c) => type(c) === k);
                return (
                  <section key={k}>
                    <div className="gp">
                      {k || "Archive"}, {rows.length}
                      <Grain />
                    </div>
                    {rows.map((c) => (
                      <div key={c.id} className="a-r">
                        <button
                          className="a-g cut"
                          onClick={() => openSheet(<Detail id={c.id} />)}
                        >
                          {c.title}
                        </button>
                        <small>{c.source}</small>
                        <button className="a-c" onClick={() => restore(c)}>
                          <ArrowLeft />
                          Back to sort
                        </button>
                      </div>
                    ))}
                  </section>
                );
              })}
            </div>
            <Field />
          </div>
        ) : (
          <div className={"w " + (desk ? "wr" : "")}>
            <section className="un" inert={desk}>
              <header className="hd">
                To sort
                <b>
                  <Count value={active.length} />
                </b>
              </header>
              <div className="cs a-sc">{active.map((c) => card(c))}</div>
              <div className="ft">
                <Paper onClick={start}>
                  <Plus />
                  Quick add
                </Paper>
                <button
                  className="a-c"
                  onClick={() =>
                    change(
                      (x) => {
                        for (const c of active)
                          fileEntry(x, interpret(c.title, d), c.id);
                      },
                      "Sorted " + active.length + " cards",
                    )
                  }
                >
                  Sort all as suggested
                </button>
              </div>
            </section>
            <section className="dk a-sl" inert={!desk}>
              <div className="in">
                <textarea
                  ref={input}
                  placeholder="Write anything"
                  value={text}
                  onChange={(e) => set(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") open(false);
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      save();
                    }
                  }}
                />
                <div className="bt">
                  {text && (
                    <>
                      <em>{p.kind}</em>
                      {p.cost && <em>{money(p.cost)}</em>}
                      {p.kind === "Task" && <em>{duration(p.minutes)}</em>}
                      {p.m != null && ["Task", "Reminder"].includes(p.kind) && (
                        <em>{clock(p.m)}</em>
                      )}
                    </>
                  )}
                  {files.map((f) => (
                    <em key={f.id}>{f.title}</em>
                  ))}
                </div>
                <div className="fs">
                  <button
                    onClick={(e) =>
                      menu(
                        e,
                        kinds.map((k) => [k, () => pick(k)]),
                      )
                    }
                  >
                    <small>Kind</small>
                    <b>{p.kind}</b>
                  </button>
                  <button onClick={() => input.current?.focus()}>
                    <small>What</small>
                    <b>{p.title || "Write a line"}</b>
                  </button>
                  <button
                    onClick={(e) =>
                      p.kind === "Expense"
                        ? menu(
                            e,
                            categories.map((k) => [k, () => category(k)]),
                          )
                        : input.current?.focus()
                    }
                  >
                    <small>{p.cost ? "Category" : "When"}</small>
                    <b>{p.cost ? p.category : dayLabel(p.date)}</b>
                  </button>
                </div>
                <div className="a-f">
                  <button
                    className="a-c ic"
                    aria-label="Attach a link"
                    onClick={() => {
                      set(text + " https://");
                      input.current?.focus();
                    }}
                  >
                    <Link2 />
                  </button>
                  <button
                    className="a-c ic"
                    aria-label="Attach a file"
                    onClick={() => upload.current?.click()}
                  >
                    <Paperclip />
                  </button>
                  <input
                    hidden
                    type="file"
                    ref={upload}
                    onChange={(e) => {
                      if (e.target.files?.[0]) void add(e.target.files[0]);
                    }}
                  />
                  <Recorder enabled={d.settings.mic} onFile={add} />
                  <span className="a-g" />
                  <button className="a-c" onClick={() => open(false)}>
                    Close
                  </button>
                  <Paper disabled={!text.trim()} onClick={save}>
                    <Check />
                    Save
                  </Paper>
                </div>
              </div>
            </section>
            {kinds.map((k, i) => {
              const Icon = marks[i],
                rows = sorted.filter((c) => type(c) === k);
              return (
                <section
                  data-drop={k}
                  key={k}
                  className={"ty a-sk " + (desk && p.kind === k ? "on" : "")}
                  style={!desk && hot === k ? { background: "#18191b" } : {}}
                  onClick={() => {
                    if (desk) {
                      pick(k);
                      input.current?.focus();
                    }
                  }}
                >
                  <Grain
                    className="fl"
                    kind="vess"
                    v={Math.min(1, 0.1 + 0.17 * rows.length)}
                    s={i}
                  />
                  <header className="hd">
                    <Icon />
                    <button onClick={() => desk && pick(k)}>
                      {k === "Expense" ? "Expenses" : k + "s"}
                    </button>
                    <b>
                      <Count value={rows.length} />
                    </b>
                  </header>
                  <div className="cs a-sc">
                    {rows.map((c) => card(c, true))}
                  </div>
                </section>
              );
            })}
            <Field n={6100} style={{ zIndex: 0 }} />
          </div>
        )}
      </View>
    </State>
  );
}
