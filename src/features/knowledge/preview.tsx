import Markdown from "react-markdown";
import { type Note } from "@/services/model";
import { useData } from "@/services/workspace";
export function Preview({ note }: { note: Note }) {
  const d = useData();
  return (
    <div className="prose">
      <Markdown
        components={{ img: ({ alt }) => <span>{alt} (external image)</span> }}
      >
        {note.body.replace(/\[\[([^\]]+)\]\]/g, (all, t: string) => {
          const n = d.notes.find(
            (n) => n.title.toLowerCase() === t.toLowerCase(),
          );
          return n
            ? "[" + t + "](/knowledge?id=" + encodeURIComponent(n.id) + ")"
            : all;
        })}
      </Markdown>
    </div>
  );
}
