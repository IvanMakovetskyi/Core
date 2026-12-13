import type { Note } from "./model";

// Future adapters use server-managed connection IDs. Browser preferences are labels only.
export type IntegrationName =
  "Telegram" | "Obsidian" | "Google Calendar" | "Bank" | "AI model";
export interface ConnectionService {
  status(
    name: IntegrationName,
  ): Promise<"disconnected" | "connected" | "expired">;
  authorize(name: IntegrationName): Promise<{ redirectUrl: string }>;
  disconnect(name: IntegrationName): Promise<void>;
}
export interface VaultService {
  compare(
    vaultId: string,
    notes: Pick<Note, "id" | "title" | "updated">[],
  ): Promise<{
    revision: string;
    changes: { noteId: string; kind: "pull" | "push" | "conflict" }[];
  }>;
  synchronize(
    vaultId: string,
    revision: string,
    changes: { noteId: string; direction: "pull" | "push" }[],
  ): Promise<Note[]>;
}
