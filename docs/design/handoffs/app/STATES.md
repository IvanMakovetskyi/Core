# Empty, waiting, failed

IDs here start with `ST`. Code: `reference/shared/states.js`. See any of them with `?state=empty`, `?state=loading` or `?state=error`, together with `&tab=2`.

All three share one idea. **The grain takes the outline of what the tab will show.** The page keeps its shape, so nothing jumps when the content arrives: the same grains flow from the outline into the data.

## ST-01 Empty

![Quicknote, empty](screenshots/quicknote-empty-1440x900.jpg)

- 5,200 grains in the outline, brightness .34. Darker behind the words.
- One title (24 px, weight 300), one sentence, one paper button. Nothing else.
- Pointing at the button or focusing it brightens the whole outline to .75: the page shows what it will become.
- The button does the real next step. It does not open a tour.
- The top bar and tabs keep working. The content below is `inert`.
- Empty is about data that does not exist yet. A search without results is a different case, see ST-05.

| Page, tab | Outline | Title | Sentence | Button |
|---|---|---|---|---|
| Overview | `ring` | Your day is open | Type anything to plan it. Or pick a gap on the ring. | Write the first task |
| Quicknote, To sort | `cols` | All sorted | New things from Telegram land here. You can also write one now. | Quick add |
| Quicknote, Sorted | `rows` | Nothing sorted yet | What you sort shows up here, grouped by kind. | Go to sorting |
| Quicknote, Archive | `rows` | The archive is empty | Things you put away wait here, and can always come back. | Go to sorting |
| Tasking, Overview | `rows` | Nothing planned today | Add a task, or take one from the backlog. | Add a task |
| Tasking, Priorities | `cross` | Nothing to weigh yet | Tasks take their place here by how much they matter and how soon. | Add a task |
| Tasking, Week | `cols` | An open week | Tasks without a day wait on the shelf below. Drag them in, or spread them out. | Add a task |
| Tasking, Board | `cols` | No tasks yet | A task walks from Backlog to Done, one column at a time. | Add a task |
| Rings, Today | `ring` | Nothing will ring today | Click a place on the ring to set a reminder there. | Add a reminder |
| Rings, Repeating | `rows` | Nothing repeats yet | A habit gets its own lane, with a mark for every time it comes back. | Add a repeating reminder |
| Calendar, Week | `cols` | An open week | Write what comes next, or let Find a time look for a good hour. | Plan something |
| Calendar, Month | `grid` | An open month | Days get darker or brighter with what you plan in them. | Plan something |
| Calendar, Day | `ring` | An open day | Write what comes next. It takes the next free hour. | Plan something |
| Zettelkasten, Folders | `page` | No notes yet | A note can start as one line. Folders and links can wait. | Write a note |
| Zettelkasten, Trail | `page` | No trail yet | Open a note and follow a link. The way you came stays on screen. | Open a note |
| Knowledge graph, Map | `net` | The map starts with two notes | Link one note to another and the first line appears. | Write a note |
| Knowledge graph, Missing links | `net` | Nothing is missing | When two notes look related but are not linked, they show up here. | Back to the map |
| Drawing, Draw | `page` | An empty sheet | Draw with the pen, or press it for the wheel of tools. | Start drawing |
| Drawing, Library | `grid` | No drawings saved | Every sketch you keep gets a place here. | Start drawing |
| Drawing, In a note | `page` | No drawing in this note | Add one and it stays editable inside the text. | Add a drawing |
| Agent, General | `orb` | Nothing asked yet | Ask about your day, or tell it what to change. It shows every change before it happens. | Ask something |
| Agent, Automations | `net` | Nothing runs by itself | An automation has one start, one condition and a few steps. It can ask you first. | Make one |
| Projects and goals, Overview | `cols` | No projects yet | A project needs a name and one next step. | Start a project |
| Projects and goals, Year | `rows` | An open year | Projects with milestones draw their road here. | Start a project |
| Projects and goals, Goals | `net` | No goals yet | A goal needs a name and a date. You can change both later. | Set the first goal |
| Money, Overview | `line` | No payments this month | Write the first one, for example 12.50 lunch. Or bring in a CSV file. | Add a payment |
| Money, Limits | `cols` | No limits yet | A limit is a line you may move at any time. Start with one category. | Set a limit |
| Money, Book | `rows` | The book is empty | Payments you write or import are listed here by day. | Add a payment |
| Money, In and out | `line` | Nothing has moved yet | The river needs one payment in and one payment out. | Add a payment |
| Money, Statistics | `line` | Too early for statistics | They begin after two weeks of payments. You have none yet. | Add a payment |
| Review, Stats | `cols` | Nothing to compare yet | Finish a task or run the timer. After one full week there is something to compare. | Start the timer |
| Review, Sunday | `rows` | A quiet week | Nothing was finished, spent or written down. You can still plan the next one. | Plan next week |
| Review, Wall | `grid` | An empty wall | Pick the pictures you want to see every week. | Add a picture |

Settings is never empty.

On Overview only the day is covered. The stat keys stay and say "No payments", "No sessions", "No goals", "Not measured" and "Nothing new". They never show a zero that could be read as a result.

## ST-02 Waiting

![Calendar, waiting](screenshots/calendar-loading-1440x900.jpg)

- The same outline at brightness .16. A soft band of light passes from left to right, about every 3 s.
- One line of text with `role="status"`, and `aria-busy` on the area.
- Show it only after 300 ms. Faster answers go straight to the content.
- With reduced motion there is no band. The outline stands still and the text says what happens.

## ST-03 Failed

![Rings, failed](screenshots/rings-error-1440x900.jpg)

- A line of 2,600 grains, torn in the middle, 36% from the top.
- Title says what failed, the sentence says what is still safe. Then "Try again" on paper and one way to go on without it. `role="alert"`.
- While it tries again the button works as in X01. When it succeeds the line closes, the title says "Connected again", and after 1.2 s the content is back.
- If only one part failed, show the state in that part and leave the rest.

| Page | Waiting | Failed: title | Failed: sentence | Buttons |
|---|---|---|---|---|
| Overview | Opening your day | Your day could not be opened | Nothing is lost. The last saved copy is still here. | Try again, Open the saved copy |
| Quicknote | Reading Telegram | Telegram did not answer | What you already have is safe. New things arrive when it is back. | Try again, Sort what is here |
| Tasking | Opening your tasks | The tasks could not be opened | Nothing was changed. The last saved copy is still here. | Try again, Open the saved copy |
| Rings | Opening your reminders | The reminder service stopped | Reminders ring only while this page is open, until it is back. | Try again, Keep this page open |
| Calendar | Reading the calendar | The calendar did not answer | Your own blocks are here. Events from outside may be missing. | Try again, Work without it |
| Zettelkasten | Reading the vault | The vault could not be reached | You can write. Notes are sent when it is back. | Try again, Write anyway |
| Knowledge graph | Laying out 214 notes | The map could not be drawn | Your notes are fine. Only the picture is missing. | Try again, Open the notes |
| Drawing | Opening the sketch | The sketch could not be opened | The file is still there. An older version may open. | Try again, Open an older version |
| Agent | Waking the agent | The agent did not answer | Nothing was changed. What you wrote is kept in the line. | Try again, Do it by hand |
| Projects and goals | Opening your projects | The projects could not be opened | Nothing was changed. The last saved copy is still here. | Try again, Open the saved copy |
| Money | Reading 312 payments | The payments could not be read | Nothing was changed. The last saved copy is still here. | Try again, Open the saved copy |
| Review | Counting the week | The week could not be counted | One part did not answer, so no number is shown instead of a wrong one. | Try again, Show the parts that work |
| Settings | Opening your settings | The settings could not be saved | The old value is back in place. | Try again, Leave it as it was |

"Laying out 214 notes" and "Reading 312 payments" are examples. Use the real count, or leave it out.

## ST-04 Outlines

| Name | Shape |
|---|---|
| `ring` | Circle, radius 36% of the smaller side, centre at 44% height |
| `cols` | Five columns with a little sand on the floor |
| `rows` | Seven lines of different length, 940 wide at most |
| `grid` | Seven by five small circles |
| `cross` | Two axes |
| `line` | One slow wave at 62% height |
| `net` | Nine round clouds |
| `page` | A heading and eight lines of text, 720 wide at most |
| `orb` | A turning cloud |

## ST-05 Nothing in one place

Small and quiet: muted text in the place itself, no button unless it helps.

| Where | Text |
|---|---|
| Quicknote, all cards sorted | All sorted |
| Any search in a list | Nothing with those words |
| Overview, no more tasks today | Nothing more today |
| Placing a task without a long enough gap | No gap that long |
| Tasking week, empty shelf | Everything has a day. |
| Zettelkasten search | Nothing found. Enter makes a new note. |
| Money book, filter without rows | Nothing like that this month. |
| Graph, no missing links | Nothing is missing right now. |
| Calendar month, a free day | Nothing planned. A good day to leave alone. |

## ST-06 Not connected

Not an error. The feature is visible, says that it is not connected and keeps its manual way. Today that is the agent model, bank, outside calendar and microphone. See "Demo only" on each page.
