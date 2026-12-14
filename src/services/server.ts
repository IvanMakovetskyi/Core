import { z } from "zod";
import type { WorkspaceService } from "./local";
import { schema, type Data } from "./model";

export async function api<T>(
  path: string,
  result: z.ZodType<T>,
  method = "GET",
  body?: unknown,
): Promise<T> {
  const response = await fetch("http://127.0.0.1:8741" + path, {
    method,
    cache: "no-store",
    headers: { "X-Orbit": "1", "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(30000),
  }).catch(() => {
    throw Error(
      "Cannot reach FastAPI on port 8741. Check the backend and retry.",
    );
  });
  if (response.status === 409)
    throw Error(
      "Newer changes are in PostgreSQL. Export your unsaved work in Settings before reloading.",
    );
  if (!response.ok)
    throw Error("FastAPI request failed (" + response.status + ")");
  return result.parse(
    response.status === 204 ? undefined : await response.json(),
  );
}

const version = z.object({ revision: z.int() });
const snapshot = version.extend({ data: schema });

export class ServerWorkspace implements WorkspaceService {
  private revision = 0;
  async load() {
    const value = await api("/workspace", snapshot);
    this.revision = value.revision;
    return value.data;
  }
  async save(data: Data, syncTask?: string) {
    const result = await api(
      "/workspace",
      version.extend({ sync: z.enum(["synced", "pending"]).optional() }),
      "PUT",
      {
        syncTask,
        revision: this.revision,
        data,
      },
    );
    this.revision = result.revision;
    return result.sync;
  }
  async refresh(accept: () => boolean) {
    const from = this.revision;
    const result = await api("/workspace?after=" + from, snapshot.optional());
    if (result && from === this.revision && accept()) {
      this.revision = result.revision;
      return result.data;
    }
  }
}

export const telegramStatus = () =>
  api(
    "/telegram",
    z.object({
      configured: z.boolean(),
      delivery: z.boolean(),
      lastPoll: z.string().nullable(),
    }),
  );
export const delivery = (enabled: boolean) =>
  api("/telegram", z.object({ enabled: z.boolean() }), "PUT", { enabled });
