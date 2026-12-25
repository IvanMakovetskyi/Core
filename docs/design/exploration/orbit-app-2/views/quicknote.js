/* Quicknote: everything caught anywhere lands here and leaves as something useful. */
(function () {
  const { ic, $, $$, clamp } = O, { esc, c, g } = P, E = X.E, K = Object.keys(D.kinds), kn = (k) => D.kinds[k][0], ki = (k) => D.kinds[k][1];
  const src = (q) => `${q.src}, ${q.when}`, list = () => D.caps.map((q) => ({ ...q }));
  const tray = (extra = "") => `<div class="tray0">${K.map((k) => `<div class="tr0" data-k="${k}">${ic(ki(k))}<span>${kn(k)}s</span><b>${{ task: 9, note: 14, reminder: 9, expense: 15 }[k]}</b></div>`).join("")}${extra}</div>`;
  const bump = (el, by = 1) => { const b = $("b", el); b.textContent = +b.textContent + by; };
  const mid = P.seg(["To sort", "Sorted", "Archive"]);
  /* the two other tabs are the same simple list in every version */
  const tabs = (pg, bar) => { const old = E("div", "a-alt", pg); old.style.cssText = "position:absolute;inset:0;z-index:30;padding:20px calc(50% - 380px);background:#17181a;display:none;overflow:auto"; P.sw($(".mid .a-sw", bar), (v) => { old.style.display = v ? "block" : "none"; if (!v) return; const l = v === 1 ? [["Lunch, €18.90", "Expense", "money"], ["Ring needs a night mode", "Note in Design", "notes"], ["Book the IBPA room", "Task for Wednesday", "tasks"], ["Podcast on city noise", "Fleeting note", "notes"]] : [["Old project ideas", "Archived on 14 December", "archive"], ["Screenshot of a lamp", "Archived on 9 December", "image"]]; old.innerHTML = `<p class="a-t" style="margin:20px 0 14px">${v === 1 ? "Sorted this week" : "Kept, but out of the way"}</p>` + l.map((q) => `<div class="a-r">${ic(q[2])}<span>${q[0]}</span><small>${q[1]}</small>${c("Back to sort", "undo")}</div>`).join(""); $$(".a-c", old).forEach((b) => (b.onclick = () => { const r = b.closest(".a-r"); r.remove(); P.undo("Back in the list to sort", null); })); }); };
  P.keep("quicknote", [
  ]);
})();
