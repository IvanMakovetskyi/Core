# Agent

Route: `/jarvis`. Today: `src/app/jarvis/page.tsx`, `src/features/jarvis/*`.
Open: [reference/agent.html](../reference/agent.html). Exact boxes, sizes and colours: [measures/agent.md](../measures/agent.md).
Code: `reference/pages/agent.js`, `reference/views/agent.js`.
Shared rules: [DESIGN](../DESIGN.md), [COMPONENTS](../COMPONENTS.md), [STATES](../STATES.md).

One sentence at a time. It shows a change before it makes it, and everything it did can be put back.

![Agent](../screenshots/agent-general-1440x900.jpg)

Pictures: [General](../screenshots/agent-general-1440x900.jpg), [Answer](../screenshots/agent-answer-1440x900.jpg), [History](../screenshots/agent-history-1440x900.jpg), [Automations](../screenshots/agent-automations-1440x900.jpg), [Empty](../screenshots/agent-empty-1440x900.jpg), [Error](../screenshots/agent-error-1440x900.jpg).

## General

| ID | Part | Contract |
|---|---|---|
| AG-01 | Field | 9,000 grains on nine rings. Rests slowly, draws in and brightens while it listens, turns faster while it answers. It never plays for show |
| AG-02 | Sentence | 34 px, weight 250, centred, two lines at most. Below it the answers a person can give |
| AG-03 | It can see | Tasks, Calendar, Money, Notes as switches. Off means it says "I cannot see your money right now" |
| AG-04 | Input | 62 high, with a round button to hold and speak. Above it four example questions, until the first one is asked |

| ID | Trigger | Result |
|---|---|---|
| AG-10 | Ask | The field gathers, moves up a little, and words appear one after another, 42 ms each |
| AG-11 | It wants to change something | A well, 520 wide: old value struck through, arrow, new value. Then "Move Read to 17:00" on paper and Not now. Nothing changes before that press |
| AG-12 | Yes | The change is made, the values settle, Undo |
| AG-13 | What it used | One quiet line: "Used: today's tasks, calendar, your usual energy" |
| AG-14 | What it did | Sheet: each act with time and reason, Undo on each, also what it could not do |

## Automations

| ID | Part | Contract |
|---|---|---|
| AG-20 | List | 320 wide: name, start, a strip of its last runs. Resting ones are quiet |
| AG-21 | Steps | Cards 200 by 88: When, Only if, Do, Then. Grain runs between them in the direction of work |
| AG-22 | Press a card | Menu with other choices for that step, or remove it. Step adds one |
| AG-23 | Test | Each step lights for 620 ms in order and says what it would do. Nothing is changed |
| AG-24 | Foot | State, the last 14 runs, and what happened when one failed. Let it rest / Wake it |

## Data

`parse`, `run`, `registry` in `src/features/jarvis/tools.ts`, permissions `settings.read` and `settings.write` (Ask, Allow, Deny), `pending`, `activity`, `messages`, `memory`, `automations`.

- Keep the permission check as it is. The change card is the face of `pending`.
- Automations in the model have one trigger, one condition and one action. Longer chains need a model change. Until then show three cards.
- Undo per act needs stored old values.
- Demo only: answers are written examples, no model is connected, the microphone stays off. The page says so. Keep that sentence until it is no longer true.
