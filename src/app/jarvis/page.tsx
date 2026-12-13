"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { AudioLines, Terminal, Send } from "@/components/icons";
import { useData, change, notify } from "@/services/workspace";
import { remove, entity } from "@/services/model";
import { local } from "@/lib/dates";
import { Card, Page, Tabs, Empty } from "@/components/ui";
import { Recorder, readFile } from "@/features/quicknote/media";
import { addCapture } from "@/features/operations";
import { Permissions, Rules, Model } from "@/features/jarvis/preferences";
import { registry, run } from "@/features/jarvis/tools";
export default function Jarvis() {
  const d = useData(),
    [tab, T] = useState("Console"),
    [command, C] = useState(""),
    router = useRouter(),
    go = (url: string) => router.push(url);
  const log =
    tab === "Automations"
      ? d.activity.filter((a) => a.title.startsWith("Automation ·"))
      : d.activity;
  return (
    <Page
      title="JARVIS"
      meta="Local commands · AI, transcription and external tools disconnected"
    >
      <Tabs
        items={["Console", "Activity", "Automations", "Memory & permissions"]}
        value={tab}
        onChange={T}
      />
      {tab === "Console" ? (
        <div className="graph-layout">
          <div className="stack">
            <Card className="stack" title="Command console" icon={Terminal}>
              <div className="voice">
                <AudioLines />
                {Array.from({ length: 57 }, (_, i) => (
                  <i
                    key={i}
                    style={{
                      height:
                        6 +
                        Math.abs(Math.cos(i * 0.4) * Math.sin(i * 0.15)) * 64,
                      animationDelay: -i * 0.06 + "s",
                    }}
                  />
                ))}
              </div>
              <form
                className="row"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (command.trim()) {
                    run(command, go);
                    C("");
                  }
                }}
              >
                <input
                  className="grow"
                  placeholder="Enter a local command"
                  value={command}
                  onChange={(e) => C(e.target.value)}
                />
                <button className="primary">
                  <Send />
                  Run
                </button>
              </form>
              <div className="row">
                {Object.values(registry).map((t) => (
                  <button key={t.example} onClick={() => C(t.example)}>
                    {t.example}
                  </button>
                ))}
              </div>
              <div className="row">
                <Recorder
                  enabled={d.settings.mic}
                  onFile={async (f) => {
                    try {
                      const file = await readFile(f);
                      change(
                        (d) => addCapture(d, "Voice memo", [file]),
                        "Recording saved to Quicknote",
                      );
                    } catch {
                      notify("Recording unavailable");
                    }
                  }}
                />
                <small>Audio is saved to Quicknote.</small>
              </div>
            </Card>
            <Card title="Conversation history">
              {[...d.messages].reverse().map((m) => (
                <div className="py-3" key={m.id}>
                  <h3>{m.title}</h3>
                  <p className="whitespace-pre-wrap">{m.detail}</p>
                  <small>
                    {local(m.created, d.settings.tz, "MMM d, HH:mm")}
                  </small>
                </div>
              ))}
              {!d.messages.length && (
                <Empty>Run a command to start your history.</Empty>
              )}
            </Card>
          </div>
          <div className="stack">
            <Card title="Pending actions">
              {d.pending.map((p) => (
                <div className="stack py-3" key={p.id}>
                  <small>{p.title}</small>
                  {p.detail}
                  <div className="row">
                    <button onClick={() => run(p.detail, go, p.id)}>
                      Approve
                    </button>
                    <button
                      className="rose"
                      onClick={() =>
                        change((d) => {
                          remove(d.pending, p.id);
                          d.activity.unshift({
                            ...entity(p.title),
                            detail: "Declined · " + p.detail,
                          });
                        })
                      }
                    >
                      Decline
                    </button>
                  </div>
                </div>
              ))}
              {!d.pending.length && <Empty>No approvals needed</Empty>}
            </Card>
            <Card title="Model">
              <Model />
            </Card>
          </div>
        </div>
      ) : tab === "Memory & permissions" ? (
        <div className="cols">
          <Rules auto={false} />
          <Permissions />
        </div>
      ) : (
        <>
          {tab === "Automations" && <Rules auto />}
          <Card
            title={
              tab === "Automations" ? "Automation history" : "Tool activity"
            }
          >
            {log.map((a) => (
              <div className="line" key={a.id}>
                <span>
                  {a.title}
                  <small>{a.detail}</small>
                </span>
                <small>
                  {local(a.created, d.settings.tz, "MMM d · HH:mm")}
                </small>
              </div>
            ))}
            {!log.length && <Empty>No runs yet</Empty>}
          </Card>
        </>
      )}
    </Page>
  );
}
