import { useState, type ReactNode, type CSSProperties } from "react";
import { Palette, Clock, Bell, Bot, Database, Keyboard } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { VaultSync } from "../vault-sync";
import { Telegram } from "../telegram";
import {
  useData,
  useStore,
  change,
  notify,
  current,
  replace,
} from "@/services/workspace";
import { schema } from "@/services/model";
import { local } from "@/lib/dates";
import { useDisplay, display, type Display } from "@/services/display";
import { download } from "@/lib/download";
import {
  openSheet,
  Title,
  View,
  Switch,
  Slider,
  Toggle,
  menu,
} from "@/components/graphite/controls";
import { Field } from "@/components/graphite/grain";
import { useMinute, angle } from "./planner";
import { State } from "@/components/graphite/states";
const groups = ["Look", "Time", "Notices", "Agent", "Data", "Keys"],
  icons = [Palette, Clock, Bell, Bot, Database, Keyboard],
  actions = ["Write something", "Find anything", "Clear the view", "Undo"];
export default function Settings() {
  const moment = angle(useMinute()) + Math.PI * 2;
  const section = useSearchParams().get("section");
  const [group, select] = useState(section === "data" ? 4 : 0),
    connected = useStore((s) => s.connected),
    [view, toggle] = useState(0),
    [listen, key] = useState(-1),
    p = useDisplay((s) => s.prefs),
    s = useData().settings,
    clock = useStore((x) =>
      local(x.clock, s.tz, "EEEE, " + (p.clock12 ? "h:mm a" : "HH:mm")),
    );
  function set(patch: Partial<Display>) {
    const apply = display(patch);
    useStore.setState({
      toast: "",
      undo: {
        message: "Changed",
        apply: () => {
          useStore.setState({ undo: undefined });
          apply();
        },
      },
    });
  }
  function row(title: string, detail: string, control: ReactNode) {
    return (
      <div className="st0" key={title}>
        <span>
          {title}
          <small>{detail}</small>
        </span>
        {control}
      </div>
    );
  }
  function options(items: string[], value: string, save: (s: string) => void) {
    return (
      <span className="op0">
        {items.map((v) => (
          <button
            key={v}
            className="a-c"
            aria-pressed={v === value}
            onClick={() => save(v)}
          >
            {v}
          </button>
        ))}
      </span>
    );
  }
  function word(value: string, items: string[], save: (s: string) => void) {
    return (
      <button
        onClick={(e) =>
          menu(
            e,
            items.map((v) => [v, () => save(v)]),
          )
        }
      >
        {value}
      </button>
    );
  }
  const motions = ["Full", "Calm", "Off"],
    sizes = ["Small", "Normal", "Large"],
    motion = !s.motion ? "Off" : p.calm ? "Calm" : "Full";
  function motionChange(v: string) {
    if ((v === "Off") === s.motion)
      change((x) => {
        x.settings.motion = v !== "Off";
      }, "Motion changed");
    if (v !== "Off" && p.calm !== (v === "Calm")) set({ calm: v === "Calm" });
  }
  const sizeChange = (v: string) => set({ size: v as Display["size"] });
  const panels = [
    <>
      {row(
        "Grain",
        "How much of it moves on the screen",
        <div className="sl0b">
          <Slider
            label="Grain"
            value={p.amount}
            onChange={(amount) => set({ amount })}
          />
        </div>,
      )}
      {row(
        "Shade",
        "From graphite to almost black",
        <div className="sl0b">
          <Slider
            label="Shade"
            value={p.shade}
            onChange={(shade) => set({ shade })}
          />
        </div>,
      )}
      {row(
        "Motion",
        "Calm keeps only what helps",
        options(motions, motion, motionChange),
      )}
      {row(
        "Text size",
        "Everywhere in the app",
        options(sizes, p.size, sizeChange),
      )}
      {row(
        "Colour of now",
        "Used only for this moment",
        options(["Ember", "Steel", "Moss"], p.color, (v) =>
          set({ color: v as Display["color"] }),
        ),
      )}
    </>,
    <>
      {row(
        "Time zone",
        "Used for scheduled work",
        <select
          aria-label="Time zone"
          className="a-c"
          value={s.tz}
          onChange={(e) => {
            const tz = e.target.value;
            change((x) => {
              x.settings.tz = tz;
            }, "Time zone changed");
          }}
        >
          {[
            ...new Set(["UTC", s.tz, ...Intl.supportedValuesOf("timeZone")]),
          ].map((tz) => (
            <option key={tz}>{tz}</option>
          ))}
        </select>,
      )}
      {row(
        "Week starts on",
        "",
        options(["Monday", "Sunday"], p.sunday ? "Sunday" : "Monday", (v) =>
          set({ sunday: v === "Sunday" }),
        ),
      )}
      {row(
        "Clock",
        "",
        options(
          ["24 hours", "12 hours"],
          p.clock12 ? "12 hours" : "24 hours",
          (v) => set({ clock12: v === "12 hours" }),
        ),
      )}
      {row(
        "Best hours",
        "Protected when you plan",
        options(
          ["9 to 11", "10 to 12", "16 to 18"],
          p.best + " to " + (p.best + 2),
          (v) => set({ best: parseInt(v) }),
        ),
      )}
    </>,
    <>
      {row(
        "In the browser",
        "Reminders while the app is open",
        <Toggle
          value={s.notify}
          onChange={(v) =>
            change((x) => {
              x.settings.notify = v;
            }, "Reminders changed")
          }
        >
          <span className="sr-only">In the browser</span>
        </Toggle>,
      )}
      {row(
        "In Telegram",
        "Reminder delivery",
        connected ? (
          <button className="a-c" onClick={() => openSheet(<Telegram />)}>
            Manage
          </button>
        ) : (
          "Disconnected"
        ),
      )}
      {row("Quiet time", "Shown on the ring", p.quiet)}
      {row("Sound", "", "Not connected")}
    </>,
    <>
      {row(
        "May suggest",
        "Write permission",
        options(["Ask", "Allow", "Deny"], s.write, (v) =>
          change((x) => {
            x.settings.write = v as typeof s.write;
          }, "Permission changed"),
        ),
      )}
      {row("Model", "Local commands only", "Not connected")}
      {row(
        "Read records",
        "Search notes and review priorities",
        <Toggle
          value={s.read}
          onChange={(v) =>
            change((x) => {
              x.settings.read = v;
            }, "Read permission updated")
          }
        >
          <span className="sr-only">Read records</span>
        </Toggle>,
      )}
      {row(
        "Microphone",
        "Record voice notes in Quicknote",
        <Toggle
          value={s.mic}
          onChange={(v) =>
            change((x) => {
              x.settings.mic = v;
            }, "Recording permission updated")
          }
        >
          <span className="sr-only">Microphone</span>
        </Toggle>,
      )}
    </>,
    <>
      {row(
        "Profile",
        "Display name",
        <Title
          className="a-w"
          label="Display name"
          value={s.name}
          save={(name) =>
            change((x) => {
              x.settings.name = name;
            }, "Name changed")
          }
        />,
      )}
      {row("Copy every night", "Not connected", "Manual export")}
      {row(
        "Take everything out",
        "One file with all your records",
        <button
          className="a-c"
          onClick={() =>
            download("core-backup.json", JSON.stringify(current()))
          }
        >
          Export
        </button>,
      )}
      {row(
        "Bring data in",
        "Shows what changes first",
        <label className="a-c">
          Choose a file
          <input
            className="sr-only"
            aria-label="Import or restore backup"
            type="file"
            accept=".json"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (!f) return;
              try {
                const result = schema.parse(JSON.parse(await f.text()));
                if (
                  confirm(
                    "Replace all records, files and settings with this backup containing " +
                      result.tasks.length +
                      " tasks, " +
                      result.notes.length +
                      " notes and " +
                      result.files.length +
                      " files?",
                  )
                )
                  replace(result);
              } catch {
                notify("Invalid backup. Workspace unchanged.");
              }
            }}
          />
        </label>,
      )}
      {row(
        "Notes vault",
        "Obsidian",
        connected ? (
          <button className="a-c" onClick={() => openSheet(<VaultSync />)}>
            Manage
          </button>
        ) : (
          "Disconnected"
        ),
      )}
    </>,
    <>
      {actions.map((action, i) =>
        row(
          action,
          "",
          <button
            className={"ky0 " + (listen === i ? "ls" : "")}
            onClick={() => key(i)}
            onBlur={() => key(-1)}
            onKeyDown={(e) => {
              if (listen !== i) return;
              e.preventDefault();
              e.stopPropagation();
              if (e.key === "Escape") {
                key(-1);
                return;
              }
              if (["Control", "Shift", "Meta", "Alt"].includes(e.key)) return;
              const value =
                  (e.ctrlKey || e.metaKey ? "Ctrl " : "") +
                  (e.key === " "
                    ? "Space"
                    : e.key.length === 1
                      ? e.key.toUpperCase()
                      : e.key),
                other = p.keys.indexOf(value);
              if (other >= 0 && other !== i)
                return notify("Already used by " + actions[other]);
              set({ keys: p.keys.map((v, j) => (i === j ? value : v)) });
              key(-1);
            }}
          >
            {listen === i ? "Press a key" : p.keys[i]}
          </button>,
        ),
      )}
    </>,
  ];
  const words = (
    <div className="tx7">
      Show{" "}
      {word(
        p.amount > 60 ? "plenty of" : p.amount > 30 ? "some" : "a little",
        ["plenty of", "some", "a little"],
        (v) => set({ amount: v === "some" ? 50 : v === "a little" ? 20 : 80 }),
      )}{" "}
      grain on{" "}
      {word(
        p.shade > 60 ? "almost black" : "dark graphite",
        ["dark graphite", "almost black"],
        (v) => set({ shade: v === "almost black" ? 90 : 30 }),
      )}
      , with {word(motion.toLowerCase(), motions, motionChange)} motion and{" "}
      {word(p.size.toLowerCase(), sizes, sizeChange)} text.
    </div>
  );
  return (
    <State>
      <View>
        <nav className="nv7">
          {groups.map((name, i) => {
            const Icon = icons[i];
            return (
              <button
                key={name}
                className="a-r"
                aria-pressed={group === i}
                onClick={() => {
                  select(i);
                  toggle(0);
                }}
              >
                <Icon />
                {name}
              </button>
            );
          })}
        </nav>
        <section className="ed7 a-sl">
          <header>
            <h1 className="a-h a-g">{groups[group]}</h1>
            {group === 0 && (
              <Switch
                items={["Controls", "Words"]}
                index={view}
                onChange={toggle}
              />
            )}
          </header>
          <div className="a-sc bd7">{view ? words : panels[group]}</div>
        </section>
        <section
          className="pv7"
          style={{ "--a": "#292a2e", "--b": "#101113" } as CSSProperties}
        >
          <div className="f7">
            <Field
              n={8600}
              origin
              generate={(i, a, b, c, w, h, t, o) => {
                const th = a * Math.PI * 2 + t * 0.046,
                  r =
                    Math.min(w, h) *
                    (0.404 +
                      (b - 0.5) * (0.07 + 0.045 * Math.cos(th - 0.6)) +
                      0.024 * Math.sin(th * 3 + t * 0.11));
                o.x = w / 2 + Math.cos(th) * r;
                o.y = h / 2 + Math.sin(th) * r;
                o.b = 0.13 + 0.51 * c;
                o.e = Number(group === 0 && Math.cos(th - moment) > 0.9997);
                if (group === 1) {
                  o.x = w * a;
                  o.y =
                    h * 0.5 +
                    Math.sin(a * 6.28) * h * 0.12 +
                    (b - 0.5) * c * 70;
                  o.e = Number(a * 24 >= p.best && a * 24 < p.best + 2);
                }
                if (group === 2 || group === 4) {
                  o.x = (w * ((i % 7) + 0.15 + 0.7 * a)) / 7;
                  o.y =
                    h *
                    (0.8 -
                      b *
                        (group === 4
                          ? 0.58
                          : 0.45 * Math.sin((i % 7) + 1) ** 2));
                  o.b = s.notify ? 0.66 : 0.25;
                }
                if (group === 3) {
                  o.x = w * (i % 2 ? 0.72 : 0.28) + Math.cos(th) * r * 0.4;
                  o.y = h * 0.5 + Math.sin(th) * r * 0.4;
                }
                if (group === 5) {
                  const j = i % 40;
                  o.x = (w * ((j % 10) + 0.1 + 0.8 * a)) / 10;
                  o.y = h * (0.25 + (Math.floor(j / 10) + 0.8 * b) / 8);
                  o.b = j % 9 ? 0.18 : 0.8;
                }
              }}
            />
          </div>
          <p className="cap7">
            <b>{clock}</b>
            {
              [
                p.amount + "% grain, " + motion.toLowerCase() + " motion",
                "Best hours " + p.best + " to " + (p.best + 2),
                s.notify ? "In-app reminders on" : "Muted",
                "No model connected",
                "Manual backups",
                p.keys.join(" · "),
              ][group]
            }
          </p>
        </section>
      </View>
    </State>
  );
}
