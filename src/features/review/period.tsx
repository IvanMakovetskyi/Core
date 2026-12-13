import { useState } from "react";
import { shift } from "@/lib/dates";
import { Field } from "@/components/ui";
import { REVIEW_START } from "@/services/model";

export function usePeriod(today: string) {
  const [[start, end], set] = useState([REVIEW_START, today]);
  function update(from: string, to: string) {
    if (!from || !to) return;
    const clamp = (d: string) =>
      d < REVIEW_START ? REVIEW_START : d > today ? today : d;
    set([clamp(from), clamp(to)]);
  }
  return { start, end, update, today };
}
export function Period({
  start,
  end,
  today,
  update,
}: ReturnType<typeof usePeriod>) {
  return (
    <div className="period row">
      <div className="row">
        {[7, 30, 0].map((days) => {
          const raw = days ? shift(today, 1 - days) : REVIEW_START;
          return (
            <button
              key={days}
              aria-pressed={end === today && start === raw}
              onClick={() => update(raw, today)}
            >
              {days ? days + " days" : "All"}
            </button>
          );
        })}
      </div>
      <Field label="From">
        <input
          type="date"
          min={REVIEW_START}
          max={today}
          value={start}
          onChange={(e) =>
            update(e.target.value, e.target.value > end ? e.target.value : end)
          }
        />
      </Field>
      <Field label="Through">
        <input
          type="date"
          min={REVIEW_START}
          max={today}
          value={end}
          onChange={(e) =>
            update(
              e.target.value < start ? e.target.value : start,
              e.target.value,
            )
          }
        />
      </Field>
    </div>
  );
}
