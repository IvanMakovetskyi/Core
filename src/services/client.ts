import type { ZodType } from "zod";
export class ApiClient {
  constructor(private base = process.env.NEXT_PUBLIC_API_BASE_URL) {}
  async request<I, O>(
    path: string,
    method: "GET" | "POST" | "PATCH" | "DELETE",
    input: I,
    requestSchema: ZodType<I>,
    responseSchema: ZodType<O>,
    signal?: AbortSignal,
  ): Promise<O> {
    if (!this.base) throw Error("FastAPI is disconnected");
    const payload = requestSchema.parse(input);
    const response = await fetch(new URL(path, this.base), {
      method,
      signal,
      headers: { "Content-Type": "application/json" },
      body: method === "GET" ? undefined : JSON.stringify(payload),
    });
    if (!response.ok) throw Error("Request failed (" + response.status + ")");
    return responseSchema.parse(
      response.status === 204 ? undefined : await response.json(),
    );
  }
}
