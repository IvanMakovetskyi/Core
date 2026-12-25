import { useState, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { Ellipsis, Download, Upload, Undo2 } from "lucide-react";
import Papa from "papaparse";
import { useData, useToday, change, notify } from "@/services/workspace";
import {
  put,
  remove,
  type Tx,
  type Data,
  entity,
  matches,
} from "@/services/model";
import { dayLabel, money, shift, range } from "@/lib/dates";
import { totals, categories, cents } from "../finance/ledger";
import { Importer } from "../finance/import";
import { download } from "@/lib/download";
import {
  View,
  Count,
  Switch,
  Title,
  openSheet,
  closeSheet,
  menu,
  carry,
  drag,
  useDesk,
  write,
} from "@/components/graphite/controls";
import { State } from "@/components/graphite/states";
import { Field, Grain, clamp } from "@/components/graphite/grain";
import { interpret, fileEntry } from "./input";
const sum = (list: Data["budgets"]) => list.reduce((n, t) => n + t.amount, 0);
function newLimit() {
  openSheet(
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget),
          title = String(data.get("category")),
          amount = cents(String(data.get("amount")));
        if (!amount || amount < 0) return notify("Enter a positive amount");
        if (
          change((d) => {
            const b = d.budgets.find((b) => b.title === title);
            put(d.budgets, { ...(b || entity(title)), amount });
          }, "Limit saved")
        )
          closeSheet();
      }}
    >
      <h2 className="a-t">Set a limit</h2>
      <select className="a-w" name="category">
        {categories.map((c) => (
          <option key={c}>{c}</option>
        ))}
      </select>
      <input className="a-w" required name="amount" placeholder="250.00" />
      <button className="a-c pr">Save limit</button>
    </form>,
  );
}
function Payment({ date }: { date: string }) {
  const d = useData();
  return (
    <input
      className="a-w a-g ad3"
      aria-label="Add a payment"
      placeholder="12.50 lunch"
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          const p = interpret(
            e.currentTarget.value,
            d,
            "Expense",
            undefined,
            undefined,
            date,
          );
          if (change((x) => fileEntry(x, p), "Added " + p.title))
            e.currentTarget.value = "";
        }
      }}
    />
  );
}
export default function Money() {
  const { tab, go } = useDesk(),
    today = useToday(),
    d = useData(),
    params = useSearchParams(),
    month = params.get("month") || "",
    base = /^\d{4}-(0[1-9]|1[0-2])$/.test(month) ? month : today.slice(0, 7),
    first = base + "-01",
    last = shift(shift(first, 1, true), -1),
    length = +last.slice(-2),
    elapsed = clamp(
      today < first ? 0 : today > last ? length : +today.slice(-2),
      0,
      length,
    );
  const [cat, filter] = useState(""),
    [hot, set] = useState(-1),
    [kind, pick] = useState(0),
    [query, search] = useState(""),
    [sort, order] = useState<keyof Tx>("date"),
    [direction, flip] = useState(-1),
    [future, next] = useState(0),
    [preview, show] = useState<{ id: string; amount: number }>(),
    [original] = useState(d.budgets),
    [share, relative] = useState(false),
    [mode, period] = useState(2),
    [lo, left] = useState(0),
    [hi, right] = useState(11),
    [flow, see] = useState(0);
  const list = d.transactions.filter((t) => t.date.startsWith(base)),
    payments = list.filter((t) => !cat || t.category === cat),
    budget = d.budgets.map((b) =>
      b.id === preview?.id ? { ...b, amount: preview.amount } : b,
    ),
    limit = sum(budget.filter((b) => !cat || cat === b.title)),
    spent = totals(payments).expenses,
    remaining = limit - spent,
    byDay = range(first, length).map((dt) =>
      payments.filter((t) => t.date === dt),
    ),
    days = useRef<(HTMLElement | null)[]>([]);
  const avg =
      totals(payments.filter((t) => t.repeat === "None" && t.date <= today))
        .expenses / Math.max(1, elapsed),
    forecast = spent + Math.round(avg * (length - elapsed)),
    scale = Math.max(1, forecast, limit) * 1.12;
  const curve = byDay.map(
    (_, i) =>
      totals(payments.filter((t) => +t.date.slice(-2) <= i + 1)).expenses +
      avg * Math.max(0, i + 1 - elapsed),
  );
  const paymentDate = base === today.slice(0, 7) ? today : first;
  const selectDay = (i: number) => {
    set(i);
    days.current[i]?.scrollIntoView({ block: "nearest" });
  };
  function patch(t: Tx, value: Partial<Tx>) {
    change(
      (x) => put(x.transactions, { ...t, ...value }),
      "Updated " + t.title,
    );
  }
  function erase(t: Tx) {
    if (confirm("Remove " + t.title + "?"))
      change((x) => remove(x.transactions, t.id), "Removed " + t.title);
  }
  const book = list
    .filter(
      (t) =>
        [true, t.amount < 0, t.amount > 0, t.repeat !== "None"][kind] &&
        matches(t.title + " " + t.category, query),
    )
    .sort(
      (a, b) =>
        direction *
        (sort === "amount"
          ? a.amount - b.amount
          : String(a[sort]).localeCompare(String(b[sort]))),
    );
  const scaleMax = Math.max(50000, ...d.budgets.map((b) => b.amount)) / 0.82,
    stats = totals(list),
    saving = stats.income - sum(budget);
  function update(id: string, amount: number) {
    change((x) => {
      x.budgets.find((b) => b.id === id)!.amount = Math.max(500, amount);
    }, "Limit changed");
  }
  function lend(id: string, to: string) {
    if (id === to) return;
    change(
      (x) => {
        const a = x.budgets.find((b) => b.id === id)!,
          b = x.budgets.find((b) => b.id === to)!;
        if (a.amount <= 2000) throw Error("Not enough to lend");
        a.amount -= 2000;
        b.amount += 2000;
      },
      "Lent " + money(2000),
    );
  }
  const names = [
      ...new Set(list.filter((t) => t.amount < 0).map((t) => t.category)),
    ],
    ends = names
      .map((name) => ({
        name,
        value: totals(list.filter((t) => t.category === name)).expenses,
      }))
      .sort((a, b) => b.value - a.value);
  if (stats.net > 0) ends.push({ name: "Stays with you", value: stats.net });
  const income = list.filter((t) => t.amount > 0),
    end = ends[flow] || ends[0];
  const months = Array.from({ length: 12 }, (_, i) =>
      shift(first, i - 11, true).slice(0, 7),
    ),
    a = mode === 2 ? 0 : mode === 0 ? 11 : lo,
    b = mode === 1 ? hi : 11,
    shown = months.slice(a, b + 1);
  const all = d.transactions.filter(
      (t) => shown.includes(t.date.slice(0, 7)) && t.amount < 0,
    ),
    groups = [...new Set(all.map((t) => t.category))]
      .map((name) => ({
        name,
        values: shown.map(
          (v) =>
            totals(
              all.filter((t) => t.category === name && t.date.startsWith(v)),
            ).expenses,
        ),
        value: totals(all.filter((t) => t.category === name)).expenses,
      }))
      .sort((a, b) => b.value - a.value),
    streams = groups.filter((g) => !cat || g.name === cat),
    total = shown.map((v, i) => streams.reduce((n, g) => n + g.values[i], 0)),
    max = Math.max(...total, 1);
  const empty = [
    !list.length,
    !budget.length,
    !list.length,
    !stats.income || !stats.expenses,
    !all.length,
  ][tab];
  return (
    <State
      empty={empty}
      action={() => (tab === 1 ? newLimit() : write("", "Expense"))}
    >
      {tab === 0 ? (
        <View>
          <div className="l7">
            <h1>
              <Count value={remaining} format={money} />
            </h1>
            <p>
              left of {money(limit)}.
              {payments.length && elapsed
                ? " At this pace it ends " +
                  money(Math.abs(limit - forecast)) +
                  (forecast > limit ? " over." : " under.")
                : ""}
            </p>
          </div>
          <div
            className="f7"
            role="slider"
            aria-label="Daily spending"
            tabIndex={0}
            aria-valuenow={hot + 1}
            aria-valuemax={length}
            onPointerMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              selectDay(
                clamp(
                  Math.round(((e.clientX - r.left) / r.width) * (length - 1)),
                  0,
                  length - 1,
                ),
              );
            }}
            onPointerLeave={() => set(-1)}
            onKeyDown={(e) =>
              selectDay(
                clamp(hot + (e.key === "ArrowLeft" ? -1 : 1), 0, length - 1),
              )
            }
          >
            <Field
              n={8200}
              origin
              part={26}
              fixed
              generate={(i, u, v, c, w, h, t, o) => {
                const j = u * (length - 1),
                  k = Math.floor(j),
                  value = curve[k] + (curve[k + 1] - curve[k]) * (j - k),
                  future = Math.max(0, j + 1 - elapsed) / length;
                o.x = u * w;
                o.y =
                  (h - 24) *
                    (1 - (value / scale) * (future || i % 5 < 2 ? 1 : v)) +
                  (v - 0.5) * (future * h * 0.52 + 2);
                o.b = future ? 0.22 + c * 0.38 : i % 5 < 2 ? 0.95 : c * 0.32;
                o.e = Number(Math.abs(j + 1 - elapsed) < 0.12);
                if (i % 12 === 0) {
                  o.y = (h - 24) * (1 - limit / scale);
                  o.b = 0.45;
                }
              }}
            />
            <i
              className="hr7"
              style={{
                left: (100 * hot) / (length - 1) + "%",
                opacity: hot >= 0 ? 1 : 0,
              }}
            />
            <span style={{ bottom: 0 }}>1 {dayLabel(first, "MMM")}</span>
            <span style={{ right: 0, bottom: 0 }}>
              {hot >= 0
                ? dayLabel(shift(first, hot)) +
                  " · " +
                  money(totals(byDay[hot]).expenses)
                : dayLabel(last)}
            </span>
          </div>
          <div className="cs7 a-sc" style={{ maxHeight: 112 }}>
            {budget.map((b) => {
              const used = totals(
                list.filter((t) => t.category === b.title),
              ).expenses;
              return (
                <button
                  key={b.id}
                  aria-pressed={cat === b.title}
                  onClick={() => filter(cat === b.title ? "" : b.title)}
                >
                  {b.title}
                  <b>{money(b.amount - used)}</b>left
                  <Grain v={clamp(used / b.amount)} />
                </button>
              );
            })}
            <Field n={2200} />
          </div>
          <aside className="bk7 a-sl">
            <Payment date={paymentDate} />
            <div className="a-sc">
              {byDay
                .map((items, i) =>
                  items.length ? (
                    <section
                      key={i}
                      ref={(el) => {
                        days.current[i] = el;
                      }}
                    >
                      <h3>
                        <span>
                          {shift(first, i) === today
                            ? "Today"
                            : dayLabel(shift(first, i), "d MMMM")}
                        </span>
                        <span>{money(totals(items).expenses)}</span>
                      </h3>
                      {items.map((t) => (
                        <button
                          className={"a-r " + (hot === i ? "hi" : "")}
                          key={t.id}
                          onPointerEnter={() => set(i)}
                          onPointerLeave={() => set(-1)}
                          onClick={(e) =>
                            menu(e, [
                              [
                                "Open in the book",
                                () => {
                                  search(t.title);
                                  go(2);
                                },
                              ],
                              ["Remove", () => erase(t)],
                              ...categories.map(
                                (c) =>
                                  [c, () => patch(t, { category: c })] as [
                                    string,
                                    () => void,
                                  ],
                              ),
                            ])
                          }
                        >
                          <span>{t.title}</span>
                          <small>{t.category}</small>
                          <small className="am">
                            {money(Math.abs(t.amount))}
                          </small>
                        </button>
                      ))}
                    </section>
                  ) : null,
                )
                .reverse()}
            </div>
          </aside>
        </View>
      ) : tab === 1 ? (
        <View
          mid={
            <Switch
              items={[
                dayLabel(first, "MMMM"),
                dayLabel(shift(first, 1, true), "MMMM"),
              ]}
              index={future}
              onChange={next}
            />
          }
          right={
            <button className="a-c" onClick={newLimit}>
              Set a limit
            </button>
          }
        >
          <div
            className={"w5 a-sc " + (preview ? "dr5" : "")}
            style={{
              gridTemplateColumns:
                "repeat(" +
                budget.length +
                ", minmax(204px,1fr)) minmax(190px,1.25fr)",
            }}
          >
            {budget.map((b) => {
              const used = totals(
                d.transactions.filter(
                  (t) =>
                    t.date.startsWith(shift(first, future, true).slice(0, 7)) &&
                    t.category === b.title,
                ),
              ).expenses;
              return (
                <section
                  className={"v5 " + (used > b.amount ? "ov5" : "")}
                  key={b.id}
                  data-drop={b.id}
                >
                  <Grain kind="vess" v={clamp(used / scaleMax)} />
                  <header>
                    <button
                      className="nm5"
                      onPointerDown={(e) => carry(e, (id) => lend(b.id, id))}
                      onClick={(e) =>
                        menu(
                          e,
                          budget
                            .filter((x) => x !== b)
                            .map((x) => [
                              "Lend " + money(2000) + " to " + x.title,
                              () => lend(b.id, x.id),
                            ]),
                        )
                      }
                    >
                      {b.title}
                    </button>
                    <p>{money(b.amount - used)} left</p>
                  </header>
                  <div
                    className="li5"
                    role="slider"
                    tabIndex={0}
                    aria-label={b.title}
                    aria-valuenow={b.amount / 100}
                    aria-valuemax={scaleMax / 100}
                    style={{
                      bottom: 15 + 65 * clamp(b.amount / scaleMax) + "%",
                    }}
                    onKeyDown={(e) => {
                      if (/Arrow|Page/.test(e.key)) {
                        e.preventDefault();
                        update(
                          b.id,
                          b.amount +
                            (/Up|Right/.test(e.key) ? 1 : -1) *
                              (e.key.startsWith("Page") ? 5000 : 500),
                        );
                      }
                    }}
                    onPointerDown={(e) => {
                      const r =
                          e.currentTarget.parentElement!.getBoundingClientRect(),
                        amount = (p: PointerEvent) =>
                          500 *
                          Math.round(
                            (clamp(
                              ((r.bottom - p.clientY) / r.height - 0.15) / 0.65,
                              0.01,
                              1,
                            ) *
                              scaleMax) /
                              500,
                          );
                      drag(
                        e,
                        (p) => show({ id: b.id, amount: amount(p) }),
                        (p) => {
                          show(undefined);
                          update(b.id, amount(p));
                        },
                      );
                    }}
                  >
                    <b>{money(b.amount)}</b>
                  </div>
                  <span className="bg5b">{money(used)}</span>
                  <Field n={1400} />
                </section>
              );
            })}
            <section className="v5 sv5">
              <header>
                <p>Savings</p>
              </header>
              <span className="bg5b">{money(saving)}</span>
            </section>
          </div>
          <section className="ft5b a-sm">
            <div>
              <h1 className="a-t">{money(saving)} can be saved</h1>
              <p className="a-m">
                Limits {money(sum(budget))}, income {money(stats.income)}.
                Limits apply across months.
              </p>
            </div>
            <Grain v={clamp(sum(budget) / Math.max(1, stats.income))} />
            <Field n={2200} />
            <button
              className="a-c"
              onClick={() =>
                change((x) => {
                  for (const v of original) put(x.budgets, v);
                }, "Limits restored")
              }
            >
              <Undo2 />
              Back to before
            </button>
          </section>
        </View>
      ) : tab === 2 ? (
        <View
          mid={
            <Switch
              items={["All", "Out", "In", "Repeats"]}
              index={kind}
              onChange={pick}
            />
          }
          right={<span>{money(totals(book).net)}</span>}
        >
          <div className="tp3">
            <Payment date={paymentDate} />
            <input
              className="a-w sr3"
              style={{ width: 270 }}
              placeholder="Search"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
            <button
              className="a-c"
              onClick={() => openSheet(<Importer />, true)}
            >
              <Upload />
              Import CSV
            </button>
            <button
              className="a-c"
              onClick={() =>
                download(
                  dayLabel(first, "MMMM").toLowerCase() + ".csv",
                  Papa.unparse(
                    [
                      ["Date", "Name", "Amount", "Category"],
                      ...book.map((t) => [
                        t.date,
                        t.title,
                        (t.amount / 100).toFixed(2),
                        t.category,
                      ]),
                    ],
                    { escapeFormulae: /^[=+@\t\r]/ },
                  ),
                  "text/csv",
                )
              }
            >
              <Download />
              Export
            </button>
          </div>
          <section className="tb3 a-sl a-sc">
            <div className="r3 h3b">
              {(["date", "title", "category", "repeat", "amount"] as const).map(
                (k, i) => (
                  <button
                    key={k}
                    onClick={() => {
                      order(k);
                      flip(sort === k ? -direction : 1);
                    }}
                  >
                    {["Day", "What", "Category", "Repeat", "Amount"][i]}
                  </button>
                ),
              )}
            </div>
            {!book.length && (
              <p className="quiet">Nothing like that this month.</p>
            )}
            {book.map((t) => (
              <div className="r3" key={t.id}>
                <span>{dayLabel(t.date, "d MMM")}</span>
                <Title
                  className="a-l"
                  value={t.title}
                  save={(title) => patch(t, { title })}
                />
                <button
                  className="a-c"
                  onClick={(e) =>
                    menu(
                      e,
                      categories.map((c) => [
                        c,
                        () => patch(t, { category: c }),
                      ]),
                    )
                  }
                >
                  {t.category}
                </button>
                <span className="a-m">{t.repeat}</span>
                <Title
                  label="Amount"
                  className="am3"
                  value={money(t.amount)}
                  save={(v) => {
                    const amount = cents(v);
                    if (amount) patch(t, { amount });
                    else notify("Enter a valid amount");
                  }}
                />
                <button
                  className="a-c ic"
                  title="More"
                  onClick={(e) => menu(e, [["Remove", () => erase(t)]])}
                >
                  <Ellipsis />
                </button>
              </div>
            ))}
          </section>
        </View>
      ) : tab === 3 ? (
        <View num={5} mid={<span className="a-m">No bank connected</span>}>
          <div className="f2b">
            <Field
              n={12500}
              origin
              part={26}
              fixed
              generate={(i, u, v, c, w, h, t, o) => {
                if (!ends.length || !income.length) return;
                const j = i % ends.length,
                  k = Math.floor(i / ends.length) % income.length,
                  q = u * u * (3 - 2 * u);
                o.x = w * u;
                o.y =
                  h *
                  (((1 - q) * (k + 0.5)) / income.length +
                    (q * (j + 0.5)) / ends.length +
                    (v - 0.5) *
                      0.6 *
                      (((1 - q) * income[k].amount) / stats.income +
                        (q * ends[j].value) /
                          Math.max(stats.income, stats.expenses)));
                o.b = j === flow ? 0.84 : 0.27;
              }}
            />
          </div>
          {income.map((t, i) => (
            <span
              key={t.id}
              className="sr2"
              style={{
                right: "calc(100% - 200px)",
                top: (100 * (i + 0.5)) / income.length + "%",
              }}
            >
              {t.title}
              <b>{money(t.amount)}</b>
            </span>
          ))}
          {ends.map((t, i) => (
            <button
              key={t.name}
              className="ot2"
              style={{ right: 300, top: (100 * (i + 0.5)) / ends.length + "%" }}
              onPointerEnter={() => see(i)}
              onFocus={() => see(i)}
              onClick={() => see(i)}
            >
              {t.name}
              <b>{money(t.value)}</b>
            </button>
          ))}
          <aside className="sd2 a-sl">
            <h1 className="a-t">{end?.name}</h1>
            <p>
              {money(end?.value || 0)} so far,{" "}
              {Math.round(
                ((end?.value || 0) / Math.max(1, stats.income)) * 100,
              )}
              % of what came in.
            </p>
          </aside>
        </View>
      ) : (
        <View
          num={6}
          left={<h1 className="a-t">{money(totals(all).expenses)}</h1>}
          mid={
            <Switch
              items={["This month", "Picked time", "In general"]}
              index={mode}
              onChange={(v) => {
                filter("");
                period(v);
              }}
            />
          }
          right={
            <button
              className="a-c"
              aria-pressed={share}
              onClick={() => relative(!share)}
            >
              As shares
            </button>
          }
        >
          <div
            className="sf7"
            onPointerMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              set(Math.floor(((e.clientX - r.left) / r.width) * shown.length));
            }}
            onPointerLeave={() => set(-1)}
          >
            <Field
              n={11000}
              origin
              k={7}
              fixed
              generate={(i, u, v, c, w, h, t, o) => {
                if (!streams.length) return;
                const j = i % streams.length,
                  x = u * (shown.length - 1),
                  k = Math.floor(x),
                  read = (k: number) => {
                    const div = share ? Math.max(1, total[k]) : max;
                    let y = (i % 5 === 0 ? 1 : v) * streams[j].values[k];
                    for (let n = 0; n < j; n++) y += streams[n].values[k];
                    return y / div;
                  };
                o.x = w * u;
                o.y =
                  h *
                  (1 -
                    (read(k) * (1 - (x - k) ** 2 * (3 - 2 * (x - k))) +
                      read(Math.min(k + 1, shown.length - 1)) *
                        (x - k) ** 2 *
                        (3 - 2 * (x - k))) *
                      0.94);
                o.b = (i % 5 === 0 ? 0.92 : 0.36) - (j % 4) * 0.07;
              }}
            />
            {hot >= 0 && (
              <u
                style={{
                  opacity: 1,
                  left: (100 * (hot + 0.5)) / shown.length + "%",
                }}
              />
            )}
          </div>
          <div className="lg7 a-sc">
            {groups.map((g, i) => (
              <button
                key={g.name}
                style={{ top: Math.max(74, 560 / groups.length) * (i + 0.5) }}
                aria-pressed={cat === g.name}
                onClick={() => filter(cat === g.name ? "" : g.name)}
              >
                <b>{money(g.values[hot] ?? g.value)}</b>
                <span>{g.name}</span>
              </button>
            ))}
          </div>
          <div className="ax7">
            {shown.map((m, i) => (
              <span
                key={m}
                style={{ left: (100 * (i + 0.5)) / shown.length + "%" }}
              >
                {dayLabel(m + "-01", "MMM")}
              </span>
            ))}
          </div>
          <div className="mb7">
            <Grain
              kind="bars"
              p={months.map((m) =>
                clamp(
                  totals(d.transactions.filter((t) => t.date.startsWith(m)))
                    .expenses / max,
                ),
              )}
              style={{ height: "100%" }}
            />
            <Field n={2300} />
            <div
              className="bx7"
              style={{
                left: (a * 100) / 12 + "%",
                width: ((b - a + 1) * 100) / 12 + "%",
              }}
              onPointerDown={(e) => {
                const r =
                    e.currentTarget.parentElement!.getBoundingClientRect(),
                  side = (e.target as HTMLElement).dataset.edge;
                const move = (p: PointerEvent) => {
                  const delta = Math.round(
                    ((p.clientX - e.clientX) / r.width) * 12,
                  );
                  period(1);
                  const first = clamp(a + delta, 0, 11 - (b - a));
                  left(
                    side === "end" ? a : side ? clamp(a + delta, 0, b) : first,
                  );
                  right(
                    side === "start"
                      ? b
                      : side
                        ? clamp(b + delta, a, 11)
                        : first + b - a,
                  );
                };
                drag(e, move, move);
              }}
            >
              <b data-edge="start" />
              <b data-edge="end" />
            </div>
          </div>
        </View>
      )}
    </State>
  );
}
