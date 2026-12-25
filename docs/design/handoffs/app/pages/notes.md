# Zettelkasten

Route: `/knowledge`. Today: `src/app/knowledge/page.tsx`, `src/features/knowledge/*`.
Open: [reference/notes.html](../reference/notes.html). Exact boxes, sizes and colours: [measures/notes.md](../measures/notes.md).
Code: `reference/pages/notes.js`, `reference/views/notes.js`.
Shared rules: [DESIGN](../DESIGN.md), [COMPONENTS](../COMPONENTS.md), [STATES](../STATES.md).

Folders to find, a page to think, and a trail that shows how you got there.

![Zettelkasten](../screenshots/notes-folders-1440x900.jpg)

Pictures: [Folders](../screenshots/notes-folders-1440x900.jpg), [Peek](../screenshots/notes-peek-1440x900.jpg), [Writing](../screenshots/notes-writing-1440x900.jpg), [Trail](../screenshots/notes-trail-1440x900.jpg), [Empty](../screenshots/notes-empty-1440x900.jpg), [Loading](../screenshots/notes-loading-1440x900.jpg).

## Folders

| ID | Part | Contract |
|---|---|---|
| ZK-01 | Tree | 290 wide, 244 at 1240 and below. Search on top, folders, "Collected by itself", subjects, then Note and Folder |
| ZK-02 | Page | Slab. Path, title at 40 px, chips (type, subject, folder, Write, more), text at 17 px in a comfortable measure, "Pointing here" at the foot |
| ZK-03 | Right side | 310 wide: a small map of the neighbours (210 high), notes that point here with the sentence that does it, notes close to this one. Hidden at 1240 and below |

| ID | Trigger | Result |
|---|---|---|
| ZK-10 | Press a folder | Opens in place. Notes are indented by 18 |
| ZK-11 | Right click a folder | New note, New folder inside, Rename, Remove. Removing moves its notes one level up, with Undo |
| ZK-12 | Drag a note to a folder | CP-30. "Attention is a budget is in Library" |
| ZK-13 | Collected by itself | Written lately, Nothing points here, Still rough. They fill themselves |
| ZK-14 | Search | Filters as you type. Enter opens the first, or makes a note with that name |
| ZK-15 | Hover a link for 260 ms | A card, 330 wide, with the start of that note |
| ZK-16 | Write | The text becomes editable in the same place. Nothing jumps |
| ZK-17 | Type `[[` | Up to four notes at the foot. Arrows choose, Enter or Tab puts the link in, "New note: x" makes one |
| ZK-18 | Rename | Every link to it changes too. Undo brings all back |

## Trail

| ID | Trigger | Result |
|---|---|---|
| ZK-20 | Follow a link | The next page opens on the right. Sides are hidden. Two pages are open, three above 1600. Older ones fold to spines of 62 px with the title |
| ZK-21 | The way | A line of grain goes from the link you used to the title it led to. The used link is marked on paper |
| ZK-22 | Press a spine | It opens again |
| ZK-23 | Escape, or the cross | The last page goes back |

## Data

`notes`: `collection`, `body`, `tags`, `links`. `outgoing` in `src/features/knowledge/links.tsx`, `Preview`, `Editor`, `Illustration`. Keep Markdown, recall, attachments and vault sync.

Nested folders: `collection` is one string. Use `/` in it for levels, or add folders to the model. "Close to this" is only allowed from shared links and tags, not from an invented score. The type (Permanent, Fleeting) has no field yet; `properties` could hold it.
