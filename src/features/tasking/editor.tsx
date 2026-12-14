import { useState } from "react";
import { useForm, useFieldArray, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  taskSchema,
  taskTimes,
  placeTask,
  states,
  areas,
  remove,
  type Task,
} from "@/services/model";
import { useData, change, useToday } from "@/services/workspace";
import { closeEditor, saveTask } from "../operations";
import { Modal, Field, Delete } from "@/components/ui";
export function TaskEditor({ task: t }: { task: Task }) {
  const [start, end] = taskTimes(t);
  const [from, setFrom] = useState(start || ""),
    [to, setTo] = useState(end || "");
  const today = useToday();
  const data = useData(),
    exists = data.tasks.some((a) => a.id === t.id);
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<Task>({ defaultValues: t, resolver: zodResolver(taskSchema) });
  const {
    fields,
    append,
    remove: drop,
  } = useFieldArray({ control, name: "subtasks" });
  const status = useWatch({ control, name: "status" });
  const submit = handleSubmit((task) => {
    if (!!from !== !!to) {
      setError("root", { message: "Set both start and end, or clear both." });
      return;
    }
    if (from !== (start || "") || to !== (end || ""))
      task.timePrefix = from ? from + " - " + to + " " : "";
    const seen = new Set<string>();
    function cycle(id: string): boolean {
      if (id === t.id) return true;
      if (seen.has(id)) return false;
      seen.add(id);
      return !!data.tasks.find((a) => a.id === id)?.dependencies.some(cycle);
    }
    if (task.dependencies.some(cycle)) {
      setError("root", { message: "Circular dependency" });
      return;
    }
    placeTask(task, data.settings.tz);
    if (task.timePrefix && !task.scheduled && !task.deadline && !task.done)
      task.scheduled = today;
    const changedTime =
      (task.timePrefix || "") !== (t.timePrefix || "") ||
      (task.timePrefix && (task.scheduled !== t.scheduled || !exists));
    if (task.status === "Scheduled" && !task.scheduled) {
      setError("root", { message: "Choose a scheduled date" });
      return;
    }
    if (
      change(
        (d) => {
          saveTask(d, task);
        },
        "Task saved",
        changedTime && task.status !== "Completed" ? task.id : undefined,
      )
    )
      closeEditor();
  });
  return (
    <Modal
      drawer
      close={closeEditor}
      title={exists ? "Task details" : "New task"}
    >
      <form className="stack" onSubmit={submit}>
        <Field label="Title">
          <input {...register("title")} required placeholder="Task title" />
        </Field>
        <div className="cols">
          <Field label="Status">
            <select {...register("status")}>
              {states.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
          </Field>
          <Field label="Area">
            <select {...register("area")}>
              {areas.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
          </Field>
          {t.sourcePath ? (
            <small className="break-all">{t.sourcePath}</small>
          ) : (
            <Field label="Kanban category">
              <select {...register("category")}>
                <option value="">Default · Other</option>
                {[
                  ...new Set(
                    data.tasks.flatMap((t) =>
                      t.category && !t.sourcePath ? [t.category] : [],
                    ),
                  ),
                ]
                  .sort()
                  .map((c) => (
                    <option key={c}>{c}</option>
                  ))}
              </select>
            </Field>
          )}
          <Field label="Project">
            <select {...register("project")}>
              <option value="">No project</option>
              {data.projects.map((a) => (
                <option value={a.id} key={a.id}>
                  {a.title}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Starts at">
            <input
              type="time"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
            />
          </Field>
          <Field label={to && to <= from ? "Ends next day" : "Ends at"}>
            <input
              type="time"
              value={to}
              onChange={(e) => setTo(e.target.value)}
            />
          </Field>
          {!from && (
            <Field label="Estimate (minutes)">
              <input
                type="number"
                min={1}
                max={1440}
                required
                {...register("estimate", { valueAsNumber: true })}
              />
            </Field>
          )}
          <Field label="Scheduled">
            <input type="date" {...register("scheduled")} />
          </Field>
          <Field label="Deadline">
            <input type="date" {...register("deadline")} />
          </Field>
          <Field label="Urgency">
            <select {...register("urgency")}>
              <option>Auto</option>
              <option>Urgent</option>
              <option>Normal</option>
            </select>
          </Field>
          <label className="row">
            <input type="checkbox" {...register("important")} />
            Important
          </label>
        </div>
        {status === "Waiting" && (
          <Field label="Waiting for">
            <input {...register("waiting")} />
          </Field>
        )}
        <Field label="Details">
          <textarea {...register("details")} />
        </Field>
        <div className="between">
          Subtasks
          <button
            type="button"
            onClick={() => append({ title: "", done: false })}
          >
            Add subtask
          </button>
        </div>
        {fields.map((a, i) => (
          <div className="row" key={a.id}>
            <input
              aria-label="Subtask done"
              type="checkbox"
              {...register(`subtasks.${i}.done`)}
            />
            <input
              required
              aria-label="Subtask"
              className="grow"
              {...register(`subtasks.${i}.title`)}
            />
            <Delete label="Remove subtask" onDelete={() => drop(i)} />
          </div>
        ))}
        <details>
          <summary className="cursor-pointer violet">
            Dependencies & linked notes
          </summary>
          <div className="cols mt-3">
            <Field label="Dependencies">
              <select multiple {...register("dependencies")}>
                {data.tasks
                  .filter(
                    (a) =>
                      a.id !== t.id &&
                      (!a.done || t.dependencies.includes(a.id)),
                  )
                  .map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.title}
                    </option>
                  ))}
              </select>
            </Field>
            <Field label="Notes">
              <select multiple {...register("notes")}>
                {data.notes.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.title}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <small>Hold Ctrl or ⌘ to select multiple items.</small>
          {data.notes
            .filter((n) => t.notes.includes(n.id))
            .map((n) => (
              <a
                className="block violet"
                href={"/knowledge?id=" + n.id}
                key={n.id}
              >
                {n.title}
              </a>
            ))}
        </details>
        {Object.keys(errors).length > 0 && (
          <p className="rose">
            {errors.root?.message || "Check the title, estimate and dates."}
          </p>
        )}
        <div className="between">
          {exists && (
            <Delete
              label="Delete task"
              onDelete={() => {
                change((d) => {
                  remove(d.tasks, t.id);
                  d.tasks.forEach(
                    (a) =>
                      (a.dependencies = a.dependencies.filter(
                        (id) => id !== t.id,
                      )),
                  );
                  d.events.forEach((a) => {
                    if (a.task === t.id) a.task = "";
                  });
                  d.reminders.forEach((r) => {
                    if (r.condition === t.id) r.done = true;
                  });
                }, "Task deleted");
                closeEditor();
              }}
            />
          )}
          <button className="primary grow">
            {exists ? "Save task" : "Create task"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
