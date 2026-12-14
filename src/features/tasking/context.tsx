import { useState } from "react";
import { Add, Card, Delete, Field, Meter, Modal, Empty } from "@/components/ui";
import { entity, put, remove, byId, type Data } from "@/services/model";
import { useData, change } from "@/services/workspace";
import { TaskRow } from "./row";
type Goal = Data["goals"][number];
type Project = Data["projects"][number];
export function Context() {
  const d = useData(),
    [edit, E] = useState<Goal | Project>(),
    close = () => E(undefined);
  return (
    <div className="stack">
      <div className="row">
        <Add onClick={() => E({ ...entity(""), why: "", target: "" })}>
          New goal
        </Add>
        <Add onClick={() => E({ ...entity(""), goal: "" })}>New project</Add>
      </div>
      <div className="trio">
        {d.goals.map((g) => {
          const tasks = d.tasks.filter((t) =>
              d.projects.some((p) => p.goal === g.id && p.id === t.project),
            ),
            n = tasks.filter((t) => t.done).length;
          return (
            <Card
              title={g.title}
              key={g.id}
              actions={<button onClick={() => E(g)}>Edit</button>}
            >
              <p>{g.why}</p>
              <Meter value={n / (tasks.length || 1)} />
              <small>
                {n} of {tasks.length} tasks completed ·{" "}
                {g.target || "No target date"}
              </small>
            </Card>
          );
        })}
      </div>
      <div className="cols">
        {d.projects.map((p) => {
          const tasks = d.tasks.filter((t) => !t.done && t.project === p.id);
          return (
            <Card
              title={p.title}
              key={p.id}
              actions={<button onClick={() => E(p)}>Edit</button>}
            >
              <p>{byId(d.goals, p.goal)?.title || "Independent project"}</p>
              {tasks.map((t) => (
                <TaskRow task={t} key={t.id} compact />
              ))}
              {!tasks.length && <Empty>Assign a task from its details.</Empty>}
            </Card>
          );
        })}
      </div>
      {edit && (
        <Modal title={"goal" in edit ? "Project" : "Goal"} close={close}>
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget),
                read = (k: string) => String(f.get(k)).trim(),
                title = read("title");
              if (
                change((d) => {
                  if ("goal" in edit)
                    put(d.projects, { ...edit, title, goal: read("goal") });
                  else
                    put(d.goals, {
                      ...edit,
                      title,
                      target: read("target"),
                      why: read("why"),
                    });
                }, "Saved")
              )
                close();
            }}
          >
            <Field label="Title">
              <input required name="title" defaultValue={edit.title} />
            </Field>
            {"goal" in edit ? (
              <Field label="Goal">
                <select name="goal" defaultValue={edit.goal}>
                  <option value="">None</option>
                  {d.goals.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.title}
                    </option>
                  ))}
                </select>
              </Field>
            ) : (
              <>
                <Field label="Target date">
                  <input type="date" name="target" defaultValue={edit.target} />
                </Field>
                <Field label="Motivation">
                  <textarea name="why" defaultValue={edit.why} />
                </Field>
              </>
            )}
            <div className="row">
              {edit.title && (
                <Delete
                  onDelete={() => {
                    change((d) => {
                      if ("goal" in edit) {
                        remove(d.projects, edit.id);
                        d.tasks.forEach((t) => {
                          if (t.project === edit.id) t.project = "";
                        });
                      } else {
                        remove(d.goals, edit.id);
                        d.projects.forEach((p) => {
                          if (p.goal === edit.id) p.goal = "";
                        });
                      }
                    });
                    close();
                  }}
                />
              )}
              <button className="primary grow">Save</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
