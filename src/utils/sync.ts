import { Database } from "@/types/database.types";
import { supabase } from "./supabase";

// Sync queue — collects pending writes
type Tables = Database["public"]["Tables"];

type TableInsert<T extends keyof Tables> = Tables[T]["Insert"];
type TableUpdate<T extends keyof Tables> = Tables[T]["Update"];

type OperationType = "insert" | "update" | "upsert" | "delete";

export interface SyncItem<T extends keyof Tables, O extends OperationType> {
  table: T;
  operation: O;
  data: O extends "insert"
    ? TableInsert<T> | TableInsert<T>[]
    : O extends "update"
      ? TableUpdate<T>
      : O extends "upsert"
        ? TableInsert<T>
        : undefined;
  id: O extends "insert" ? undefined : string;
}

let syncQueue: SyncItem<keyof Tables, OperationType>[] = [];
let isSyncing = false;

async function processSyncQueue() {
  if (isSyncing || syncQueue.length === 0) return;
  isSyncing = true;

  while (syncQueue.length > 0) {
    const batch = syncQueue.splice(0, 20); // process 20 at a time

    for (const item of batch) {
      try {
        if (item.operation === "insert") {
          await supabase
            .from(item.table as any)
            .insert(item.data)
            .throwOnError();
        } else if (item.operation === "upsert") {
          await supabase
            .from(item.table)
            .upsert(item.data as any, { onConflict: "id" })
            .throwOnError();
        } else if (item.operation === "update") {
          await supabase
            .from(item.table)
            .update(item.data as any)
            .eq("id", item.id as any)
            .throwOnError();
        } else if (item.operation === "delete") {
          await supabase
            .from(item.table as any)
            .delete()
            .eq("id", item.id)
            .throwOnError();
        }
      } catch (error: any) {
        console.error("Sync Failed", error);
        // Put failed items back in queue, retry later
        syncQueue.push(item);
        break;
      }
    }
  }

  isSyncing = false;
}

// Run sync every 5 seconds while workout is active
let syncInterval: number | null = null;

export function startSync() {
  if (syncInterval) return;
  syncInterval = setInterval(processSyncQueue, 5000);
}

export async function stopSync() {
  if (syncInterval) {
    clearInterval(syncInterval);
    syncInterval = null;
  }
  // Final flush
  await processSyncQueue();
}

export function pushToQueue<T extends keyof Tables, O extends OperationType>(
  item: SyncItem<T, O>,
) {
  syncQueue.push(item);
}
