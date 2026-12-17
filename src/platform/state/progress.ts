// progress: IndexedDB save/load per game id (via idb). Persists game progress
// so a kid can quit and resume offline.
import { openDB, type IDBPDatabase } from 'idb';
import type { SaveData } from '@/games/shared/types';

const DB_NAME = 'learning-games';
const STORE = 'saves';
const VERSION = 1;

let dbPromise: Promise<IDBPDatabase> | null = null;

function getDB(): Promise<IDBPDatabase> {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE)) {
          db.createObjectStore(STORE, { keyPath: 'gameId' });
        }
      },
    });
  }
  return dbPromise;
}

interface SaveRecord {
  gameId: string;
  data: SaveData;
  updatedAt: number;
}

export async function loadSave(gameId: string): Promise<SaveData | null> {
  const db = await getDB();
  const rec = (await db.get(STORE, gameId)) as SaveRecord | undefined;
  return rec ? rec.data : null;
}

export async function save(gameId: string, data: SaveData): Promise<void> {
  const db = await getDB();
  await db.put(STORE, { gameId, data, updatedAt: Date.now() } satisfies SaveRecord);
}

export async function recordWin(gameId: string, level: number): Promise<void> {
  const db = await getDB();
  const rec = (await db.get(STORE, gameId)) as SaveRecord | undefined;
  const data: SaveData = {
    level: level + 1,
    bestScore: Math.max(rec?.data?.bestScore ?? 0, 0),
    won: true,
  };
  await db.put(STORE, { gameId, data, updatedAt: Date.now() } satisfies SaveRecord);
}
