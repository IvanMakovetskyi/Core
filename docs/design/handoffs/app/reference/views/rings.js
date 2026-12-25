/* Rings: reminders, when they speak, and how hard they insist. */
(function () {
  const { ic, $, $$, clamp, dur, clock, mix, now } = O,
    { esc, c, g } = P,
    STEP = ["Silent, only a light", "Browser", "Browser, then Telegram", "Until you answer"];
  const at = (r) => {
      const m = now + r.in,
        d = Math.floor(m / 1440);
      return `${d === 0 ? "Today" : d === 1 ? "Tomorrow" : d < 7 ? D.days[(1 + d) % 7] : new Date(Date.UTC(2026, 11, 22 + d)).toLocaleString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" })} ${clock(m % 1440)}`;
    },
    inn = (r) => (r.in < 60 ? `${r.in}m` : r.in < 1440 ? dur(r.in) : `${Math.round(r.in / 1440)} ${Math.round(r.in / 1440) === 1 ? "day" : "days"}`);
  const snooze = (r, draw, el) =>
    P.menu(el, [["10 minutes"], ["1 hour"], ["This evening, 19:00"], ["Tomorrow, 09:00"]], (i, n) => {
      const o = r.in;
      r.in += [10, 60, Math.max(20, 280 - r.in), 1440][i];
      draw();
      P.undo(
        `${r.title}: later by ${n.toLowerCase()}`.replace("later by this", "moved to this").replace("later by tomorrow", "moved to tomorrow"),
        () => {
          r.in = o;
          draw();
        },
      );
    });
  P.R = { at, inn, snooze, STEP };
  P.keep("rings", []);
})();
