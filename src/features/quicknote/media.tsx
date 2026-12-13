import { useState, useRef, useEffect } from "react";
import { Mic, Square, Paperclip } from "@/components/icons";
import { entity, type Data } from "@/services/model";
import { notify } from "@/services/workspace";
export type FileEntry = Data["files"][number];
export function readFile(file: File): Promise<FileEntry> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () =>
      resolve({
        ...entity(file.name),
        data: String(r.result),
        type: file.type,
      });
    r.onerror = () => reject(Error("Cannot read file"));
    r.readAsDataURL(file);
  });
}
export function Attachment({ file: f }: { file: FileEntry }) {
  return (
    <div className="stack">
      {f.type.startsWith("image/") && (
        <div
          role="img"
          aria-label={f.title}
          style={{
            height: 160,
            background:
              'center / contain no-repeat url("' +
              f.data.replace(/["\\\n\r]/g, "") +
              '")',
          }}
        />
      )}
      {f.type.startsWith("audio/") && (
        <audio className="max-w-full" controls src={f.data} />
      )}
      <a download={f.title} href={f.data} className="row violet">
        <Paperclip />
        {f.title}
      </a>
    </div>
  );
}
export function Recorder({
  onFile,
  enabled,
}: {
  onFile: (f: File) => void;
  enabled: boolean;
}) {
  const mounted = useRef(true),
    [pending, setPending] = useState(false);
  const recorder = useRef<MediaRecorder | null>(null),
    [active, set] = useState(false);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      const r = recorder.current;
      if (r) {
        r.onstop = null;
        r.stream.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);
  async function start() {
    if (active) {
      recorder.current?.stop();
      set(false);
      return;
    }
    if (!navigator.mediaDevices || !window.MediaRecorder)
      return notify(
        "Recording requires a supported browser on localhost or HTTPS.",
      );
    let stream: MediaStream | undefined;
    setPending(true);
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!mounted.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      const r = (recorder.current = new MediaRecorder(stream)),
        chunks: Blob[] = [];
      r.ondataavailable = (e) => chunks.push(e.data);
      r.onstop = () => {
        r.stream.getTracks().forEach((t) => t.stop());
        if (mounted.current && chunks.length)
          onFile(
            new File(
              chunks,
              "Voice note." + (r.mimeType.includes("mp4") ? "m4a" : "webm"),
              { type: r.mimeType },
            ),
          );
      };
      r.start();
      set(true);
    } catch {
      stream?.getTracks().forEach((t) => t.stop());
      notify("Microphone unavailable. Check browser permissions.");
    } finally {
      if (mounted.current) setPending(false);
    }
  }
  return (
    <button
      type="button"
      className={active ? "rose recording" : ""}
      onClick={start}
      disabled={!enabled || pending}
      title={enabled ? "Record locally" : "Microphone disabled in Settings"}
    >
      {active ? (
        <>
          <Square />
          Stop recording
        </>
      ) : (
        <>
          <Mic />
          Record voice
        </>
      )}
    </button>
  );
}
