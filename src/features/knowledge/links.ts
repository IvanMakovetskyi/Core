import type { Note } from "@/services/model";
export function linkedTitles(note: Note) {
  return new Set(
    [...note.body.matchAll(/\[\[([^\]]+)\]\]/g)].map((m) => m[1].toLowerCase()),
  );
}
export function outgoing(note: Note, notes: Note[]) {
  const titles = linkedTitles(note);
  return notes.filter(
    (n) =>
      n.id !== note.id &&
      (note.links.includes(n.id) || titles.has(n.title.toLowerCase())),
  );
}
