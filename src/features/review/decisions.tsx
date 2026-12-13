import { useState } from "react";
import { Add, Card, Modal, Delete, Field, Empty } from "@/components/ui";
import { entity, put, remove, type Data } from "@/services/model";
import { useData, change } from "@/services/workspace";
export function Decisions() {
  const d = useData(),
    [edit, E] = useState<Data["decisions"][number]>(),
    close = () => E(undefined);
  return (
    <>
      <div>
        <Add
          onClick={() =>
            E({ ...entity(""), reason: "", alternatives: "", outcome: "" })
          }
        >
          Record decision
        </Add>
      </div>
      {d.decisions.map((a) => (
        <Card
          key={a.id}
          title={a.title}
          actions={<button onClick={() => E(a)}>Edit</button>}
        >
          <p>{a.reason}</p>
          <h3 className="mt-3">Alternatives</h3>
          <p>{a.alternatives || "None recorded"}</p>
          <h3 className="mt-3">Outcome</h3>
          <p>{a.outcome || "Pending"}</p>
        </Card>
      ))}
      {!d.decisions.length && <Empty />}
      {edit && (
        <Modal title="Decision" close={close}>
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget),
                read = (k: string) => String(f.get(k)).trim();
              if (
                change(
                  (d) =>
                    put(d.decisions, {
                      ...edit,
                      title: read("title"),
                      reason: read("reason"),
                      alternatives: read("alternatives"),
                      outcome: read("outcome"),
                    }),
                  "Decision saved",
                )
              )
                close();
            }}
          >
            <Field label="Decision">
              <input name="title" required defaultValue={edit.title} />
            </Field>
            {(["reason", "alternatives", "outcome"] as const).map((k) => (
              <Field key={k} label={k}>
                <textarea name={k} defaultValue={edit[k]} />
              </Field>
            ))}
            <div className="row">
              {edit.title && (
                <Delete
                  onDelete={() => {
                    change((d) => remove(d.decisions, edit.id));
                    close();
                  }}
                />
              )}
              <button className="primary grow">Save</button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}
