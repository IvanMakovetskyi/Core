/* The one place to look at first, on every view. [surface that is lit, words or number that carry the answer].
   A lit surface gets a bright upper edge, a breath of colour and coloured grain. A number takes the accent. A sentence stays white and gets a lit bar beside it. */
(function () {
  const K = {
    "overview_now_columns": [".sl9"], "overview_now_circle": [".sl9"],
    "overview_morning_*": [".full9", ".full9 h1"], "overview_evening_*": [".full9", ".full9 h1"], "overview_after-a-break_*": [".full9", ".full9 h1"],
    "quicknote_to-sort_trays": [".un", ".un .hd b"], "quicknote_to-sort_take-apart": [".rr"], "quicknote_sorted_what-it-became": [null, "h1"],
    "tasking_overview": [".td", ".td h1"], "tasking_tasks_line": [".lane .td"], "tasking_priorities": [".mp"], "tasking_numbers": [null, ".hh"],
    "rings_rings_day-ring": [null, ".hub7 b"], "rings_rings_list": [".ed"], "rings_rings_repeating": [null, "h1"], "rings_routines_run": [null, "h1"], "rings_routines_all": [".ed"], "rings_history_rings": [".gr > section:first-child", ".stat3 > div:nth-child(2) b"], "rings_history_routines": [null, "h1"],
    "calendar_week_days": [".dy2.td"], "calendar_week_layers": [".wk8"], "calendar_month": [".sd3", ".sd3 h1"], "calendar_day_hours": [null, ".hb b"], "calendar_day_dial": [null, ".mid9 .md"],
    "calendar_planning_templates": [".cd8 > .a-sl.on"], "calendar_planning_on-a-week": [".rg8"], "calendar_planning_proposal": [".li", ".li h2.a-t"], "calendar_planning_rules": [null, "h1"], "calendar_planning_earlier": [null, "h1"],
    "projects_projects": [".big9", ".big9 h1"], "projects_goals": [".pgx", ".pgx .t b.md"],
    "notes_folders": [".md8"], "notes_recall": [null, "h1"], "graph_map": [".sd"], "graph_missing-links": [".pr6 > .cd6:first-child"],
    "money_month": [null, ".big"], "money_book_repeating": [".aa", "h1"], "money_book_import": [null, "h1"],
    "review_review_*": [".bd8", ".bd8 h1"], "review_numbers_week": [".aa", ".aa .big"], "review_numbers_categories": [".ls8", ".ls8 h1"], "review_numbers_plans": [".aa", ".aa h1"], "review_journal_earlier": [".dt", ".dt h1, h1"], "review_journal_decisions": [".dt"],
    "agent_desk": [".ds9 > .cd:first-child"], "agent_what-it-did": [".dt"],
    "settings_settings_all": [".in", ".in h1"], "settings_settings_categories": [".md9", ".md9 h1"], "settings_life-modes_modes": [".nw"], "settings_life-modes_history": [".gr > section:first-child"], "settings_connections_telegram": [".sd"], "settings_connections_changed-twice": [null, "h1"], "settings_data_records": [".aa", ".aa h1"], "settings_data_bring-in": [null, ".ft9 .md"], "settings_data_versions": [".aa", ".aa h1"],
  };
  const S = [], N = [], H = [], at = (k) => (k.endsWith("*") ? `main[class*="r-${k.slice(0, -1)}"]` : `main.r-${k}`);
  for (const k in K) { const [s, h] = K[k]; s && S.push(`${at(k)} ${s}`); h && h.split(", ").forEach((q) => (/h1|h2|hh/.test(q) ? H : N).push(`${at(k)} ${q}`)); }
  LOOK.keys = S.join(",");
  const seen = new WeakMap(), t0 = LOOK.tone;
  /* a record gives its grain the colour of its category. Where areas light the room, the first place to look takes the area colour as before */
  LOOK.tone = (e) => { if (LOOK.rule) { const k = e.closest("[data-k]"); if (k && LOOK.rule !== "marks") return 4 + +k.dataset.k; return 0; } let v = seen.get(e); if (v == null) seen.set(e, (v = LOOK.cats && !LOOK.rule ? 0 : t0(e))); return v; };
  X.E("style", "", document.head, `${S.join(",")} { background-image: radial-gradient(640px circle at 12% -10%, rgba(var(--kr), .15), #0000 68%), linear-gradient(160deg, #28292c, #1b1c1f) !important; box-shadow: 0 16px 30px #0007, inset 0 1.5px 0 rgba(var(--kr), .8), inset 0 0 0 1px rgba(var(--kr), .17) !important; }
    ${N.join(",")} { color: var(--key) !important; text-shadow: 0 0 34px rgba(var(--kr), .35); }
    ${H.join(",")} { position: relative; padding-left: 18px !important; } ${H.map((h) => h + "::before").join(",")} { content: ""; position: absolute; left: 0; top: .16em; bottom: .16em; width: 4px; border-radius: 3px; background: var(--key); box-shadow: 0 0 16px rgba(var(--kr), .7); }
    main.r-tasking_priorities .mp .f9 { background: radial-gradient(70% 70% at 100% 0, rgba(var(--kr), .2), #0000 72%), linear-gradient(45deg, #17181a, #2b2c30); } main.r-tasking_priorities .qd:nth-of-type(11) { color: var(--key); }
    main.r-projects_projects .big9 { background-image: radial-gradient(640px circle at 12% -10%, rgba(var(--kr), .13), #0000 68%), linear-gradient(#101113, #101113) !important; }`);
})();
