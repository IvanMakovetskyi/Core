import { useState } from "react";
import { change, useData, notify } from "@/services/workspace";
import { byId, put, remove } from "@/services/model";
import { Modal, Delete } from "@/components/ui";
import { Attachment, Recorder, readFile, type FileEntry } from "./media";
import { addCapture, closeEditor } from "../operations";
export function Capture({ id }: { id?: string }) {
  const d = useData(),
    c = byId(d.captures, id || ""),
    [value, set] = useState(c?.title || ""),
    [files, F] = useState<FileEntry[]>([]),
    [busy, B] = useState(false);
  async function attach(list: File[]) {
    B(true);
    try {
      const read = await Promise.all(list.map(readFile));
      F((old) => old.concat(read));
    } catch {
      notify("Unable to read attachment");
    } finally {
      B(false);
    }
  }
  return (
    <Modal close={closeEditor} title={c ? "Edit capture" : "Quick capture"}>
      <textarea
        aria-label="Capture"
        placeholder="Capture a thought or paste a link…"
        value={value}
        onChange={(e) => set(e.target.value)}
        onPaste={(e) => {
          if (e.clipboardData.files.length) attach([...e.clipboardData.files]);
        }}
      />
      <input
        aria-label="Attach files"
        type="file"
        multiple
        onChange={(e) => attach([...(e.target.files || [])])}
      />
      <Recorder enabled={d.settings.mic} onFile={(f) => attach([f])} />
      {files.map((f) => (
        <Attachment key={f.id} file={f} />
      ))}
      <div className="row">
        {c && (
          <Delete
            label="Delete capture"
            onDelete={() => {
              change((d) => remove(d.captures, c.id));
              closeEditor();
            }}
          />
        )}
        <button
          className="primary grow"
          disabled={busy || (!value.trim() && !files.length)}
          onClick={() => {
            const title = value.trim() || files[0].title;
            if (
              change((x) => {
                if (c) {
                  x.files.push(...files);
                  put(x.captures, {
                    ...c,
                    title,
                    files: c.files.concat(files.map((f) => f.id)),
                  });
                } else addCapture(x, title, files);
              }, "Capture saved")
            )
              closeEditor();
          }}
        >
          Save capture
        </button>
      </div>
    </Modal>
  );
}
