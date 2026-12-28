/**
 * QĐ-47: cache đoạn tin cũ trên IndexedDB — chỉ khi khách cho phép; nhân viên không dùng.
 * C1: mỗi người một database `soldcars-chat-{userId}`; đăng xuất xoá hết; đăng nhập người khác thì xoá database của người cũ.
 * C2/T4/C5: chỉ đọc bản cache có khoá (đoạn + checksum) nằm trong danh sách đoạn server vừa trả.
 */
import { isCacheEntryFresh } from "./chatHistory";

const DB_PREFIX = "soldcars-chat-";
const STORE = "segments";
const CONSENT_PREFIX = "soldcars-chat-cache:";

export type ChatCacheConsent = "on" | "off" | null;

export function readChatCacheConsent(userId: string | number): ChatCacheConsent {
  try {
    const v = globalThis.localStorage?.getItem(`${CONSENT_PREFIX}${userId}`);
    return v === "on" || v === "off" ? v : null;
  } catch {
    return null;
  }
}

export function writeChatCacheConsent(userId: string | number, consent: "on" | "off"): void {
  try {
    globalThis.localStorage?.setItem(`${CONSENT_PREFIX}${userId}`, consent);
  } catch {
    // trình duyệt chặn localStorage: coi như không cho phép
  }
  if (consent === "off") void deleteChatCache(userId);
}

function idb(): IDBFactory | null {
  return typeof indexedDB === "undefined" ? null : indexedDB;
}

function open(userId: string | number): Promise<IDBDatabase | null> {
  const factory = idb();
  if (!factory) return Promise.resolve(null);
  return new Promise((resolve) => {
    const req = factory.open(`${DB_PREFIX}${userId}`, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE, { keyPath: "key" });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => resolve(null);
  });
}

interface CachedSegment<T> {
  key: string;
  messages: T[];
  savedAt: number;
}

export async function readCachedSegment<T>(userId: string | number, key: string): Promise<T[] | null> {
  const db = await open(userId);
  if (!db) return null;
  return new Promise((resolve) => {
    const req = db.transaction(STORE, "readonly").objectStore(STORE).get(key);
    req.onsuccess = () => {
      const row = req.result as CachedSegment<T> | undefined;
      resolve(row && isCacheEntryFresh(row.savedAt, Date.now()) ? row.messages : null);
    };
    req.onerror = () => resolve(null);
  });
}

/** C4: ghi bằng put theo khoá → hai tab cùng ghi không sinh bản trùng. */
export async function writeCachedSegment<T>(userId: string | number, key: string, messages: T[]): Promise<void> {
  const db = await open(userId);
  if (!db) return;
  await new Promise<void>((resolve) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).put({ key, messages, savedAt: Date.now() } satisfies CachedSegment<T>);
    tx.oncomplete = () => resolve();
    tx.onerror = () => resolve();
  });
}

export function deleteChatCache(userId: string | number): Promise<void> {
  const factory = idb();
  if (!factory) return Promise.resolve();
  return new Promise((resolve) => {
    const req = factory.deleteDatabase(`${DB_PREFIX}${userId}`);
    req.onsuccess = req.onerror = req.onblocked = () => resolve();
  });
}

/** Xoá cache chat của mọi người trên máy, trừ <paramref name="keepUserId"/> (đăng xuất: không giữ ai). */
export async function deleteOtherChatCaches(keepUserId?: string | number): Promise<void> {
  const factory = idb() as (IDBFactory & { databases?: () => Promise<{ name?: string }[]> }) | null;
  if (!factory?.databases) return;
  const dbs = await factory.databases().catch(() => []);
  await Promise.all(
    dbs
      .map((d) => d.name ?? "")
      .filter((name) => name.startsWith(DB_PREFIX) && name !== `${DB_PREFIX}${keepUserId ?? ""}`)
      .map((name) => deleteChatCache(name.slice(DB_PREFIX.length)))
  );
}
