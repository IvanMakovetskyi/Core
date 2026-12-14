import { get, getMany, setMany, delMany, keys } from "idb-keyval";
import { schema, type Data } from "./model";
import { seed } from "./seed";

// One snapshot is a transaction boundary for commands that touch multiple modules.
export interface WorkspaceService {
  load(): Promise<Data>;
  save(snapshot: Data, syncTask?: string): Promise<void | "synced" | "pending">;
}
const key = "orbit.workspace.v1";
const filePrefix = key + ".attachment.";
type Stored = Omit<Data, "files"> & {
  files: Data["files"];
  attachmentIds?: string[];
};
export const localWorkspace: WorkspaceService = {
  async load() {
    const saved = await get<Stored>(key);
    if (!saved) {
      const initial = schema.parse(seed());
      await this.save(initial);
      return initial;
    }
    if (saved.attachmentIds?.length)
      return schema.parse({
        ...saved,
        files: await getMany(saved.attachmentIds.map((id) => filePrefix + id)),
      });
    return schema.parse(saved);
  },
  async save(data) {
    const { files, ...rest } = data;
    const records: [string, unknown][] = [
      [key, { ...rest, files: [], attachmentIds: files.map((f) => f.id) }],
    ];
    for (const file of files) records.push([filePrefix + file.id, file]);
    await setMany(records);
    const retained = new Set(records.map(([k]) => k));
    const orphaned = (await keys()).filter(
      (k) =>
        typeof k === "string" && k.startsWith(filePrefix) && !retained.has(k),
    );
    if (orphaned.length) await delMany(orphaned);
  },
};
