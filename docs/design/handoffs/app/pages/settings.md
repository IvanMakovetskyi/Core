# Settings

Route: `/settings`. Today: `src/app/settings/page.tsx`, `src/features/appearance.tsx`, `src/features/jarvis/preferences.tsx`.
Open: [reference/settings.html](../reference/settings.html). Exact boxes, sizes and colours: [measures/settings.md](../measures/settings.md).
Code: `reference/pages/settings.js`, `reference/views/settings.js`.
Shared rules: [DESIGN](../DESIGN.md), [COMPONENTS](../COMPONENTS.md), [STATES](../STATES.md).

Change something on the left and see what it does on the right, at once.

![Settings](../screenshots/settings-look-1440x900.jpg)

Pictures: [Look](../screenshots/settings-look-1440x900.jpg), [Words](../screenshots/settings-words-1440x900.jpg), [Time](../screenshots/settings-time-1440x900.jpg), [Notices](../screenshots/settings-notices-1440x900.jpg), [Agent](../screenshots/settings-agent-1440x900.jpg), [Data](../screenshots/settings-data-1440x900.jpg), [Keys](../screenshots/settings-keys-1440x900.jpg), [Loading](../screenshots/settings-loading-1440x900.jpg), [Error](../screenshots/settings-error-1440x900.jpg).

| ID | Part | Contract |
|---|---|---|
| SE-01 | Groups | Six, 52 high, in one line under the bar: Look, Time, Notices, Agent, Data, Keys |
| SE-02 | Editor | Slab on 46%. Title, switch Controls / Words, rows 72 high: name, what it does, control |
| SE-03 | Preview | The rest, 24 beside it, radius 18, 8,600 grains. Each group has its scene. One title and one sentence say what is set |
| SE-04 | Words | The same settings as one sentence: "Show **plenty of** grain on **dark graphite**, with **full** motion and **normal** text." Underlined words open menus. Both views change the same values |
| SE-05 | Every change | Applies at once, the scene answers, Undo: "Changed" |

| Group | Rows | Scene |
|---|---|---|
| Look | Grain, Shade, Motion (Full, Calm, Off), Text size, Colour of now (Ember, Steel, Moss) | A ring that gets fuller, darker, calmer |
| Time | Week starts on, Clock, Best hours | A day with its protected hours, a week that starts on the right day |
| Notices | In the browser, In Telegram, Quiet time, Sound | Seven notices fall on the day. Those in quiet time wait |
| Agent | May suggest, Remember what I say, Model | You and the agent with what passes between |
| Data | Copy every night, Take everything out, Bring data in, Notes vault | Seven copies, one per night |
| Keys | Write, Find, Clear, Undo | A keyboard. The used keys are bright, the pointed one lights |

| ID | Trigger | Result |
|---|---|---|
| SE-10 | Pull Grain or Shade | The scene follows live. In production the whole app follows too. The reference changes only the scene |
| SE-11 | Press a key cap, then a key | The new key is set. One that is taken is refused, and it says by what |
| SE-12 | Bring data in | Shows what will change and asks before it replaces anything. It keeps the production flow |
| SE-13 | A setting cannot be saved | The control goes back, M31 explains |

The Space key clears the view on Overview in this reference. In production it should work on every page while nothing is focused. `Ctrl Z` should do the same as the Undo bar. Only Drawing has it here.

## Data

`settings`: `motion`, `theme`, `font`, `icons`, `notify`, `mic`, `model`, `vault`, `calendar`, `telegram`, `read`, `write`, `tz`, `name`. Everything that exists today must stay reachable: name, time zone, theme, font, icons, permissions, vault, calendar, Telegram, memory, backup.

New: grain, shade, text size, colour of now, week start, clock, best hours, quiet time, keys. No token or password is ever kept in browser settings.

Demo only: export, choose a file, nightly copy.
