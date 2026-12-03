// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmExports = {};
const fs = __hmDef(require("fs"));
const path = __hmDef(require("path"));
const Database = __hmDef(require("better-sqlite3"));

/**
 * SQLiteStore: storage database berbasis better-sqlite3.
 *
 * - Data Fixed held ke taur par object JS mein Memory (`store.data`), toh tamam
 * plugin jo seedha mutasi `db.data.users[jid].koin += 1` Fixed Road.
 * - Persist ke SQLite per-Row: object top-level -> 1 Row per key,
 * array -> 1 Row tunggal. Sirf Row jo changed jo likha gaya.
 *
 * Skema: kv(store TEXT, key TEXT, value TEXT, PRIMARY KEY(store, key))
 * Table sengaja use karein rowid normal: load mein-ORDER BY rowid taake order key
 * (order insert) sama exact ke sath file JSON purana.
 */

const ARRAY_KEY = "__array__";

class SQLiteStore {
  constructor(filePath) {
    this.filePath = filePath;
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    this.sql = new Database(filePath);
    this.sql.pragma("journal_mode = WAL");
    this.sql.pragma("synchronous = NORMAL");
    // Hemat RSS: mat map file DB ke Memory, aur batasi page cache (~2 MB).
    this.sql.pragma("mmap_size = 0");
    this.sql.pragma("cache_size = -2000");
    this.sql.pragma("journal_size_limit = 4194304");
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS kv (
        store TEXT NOT NULL,
        key   TEXT NOT NULL,
        value TEXT NOT NULL,
        PRIMARY KEY (store, key)
      );
      CREATE TABLE IF NOT EXISTS meta (
        key TEXT PRIMARY KEY,
        value TEXT
      );
    `);

    this._selectAll = this.sql.prepare("SELECT key, value FROM kv WHERE store = ? ORDER BY rowid");
    this._upsert = this.sql.prepare(
      "INSERT INTO kv (store, key, value) VALUES (?, ?, ?) " +
        "ON CONFLICT(store, key) DO UPDATE SET value = excluded.value",
    );
    this._delete = this.sql.prepare("DELETE FROM kv WHERE store = ? AND key = ?");
    this._count = this.sql.prepare("SELECT COUNT(*) AS n FROM kv WHERE store = ?");
    this._clear = this.sql.prepare("DELETE FROM kv WHERE store = ?");

    // snapshot per store: Map<key, serializedValue> ke liye deteksi Change
    this._snap = new Map();
  }

  hasStore(name) {
    return this._count.get(name).n > 0;
  }

  getMeta(key) {
    return this.sql.prepare("SELECT value FROM meta WHERE key = ?").get(key)?.value ?? null;
  }

  setMeta(key, value) {
    this.sql
      .prepare("INSERT INTO meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value")
      .run(key, String(value));
  }

  /** Load karein store se SQLite. Return object/array, ya `defaults` agar empty. */
  load(name, defaults) {
    const rows = this._selectAll.all(name);
    const snap = new Map();
    let data;

    if (rows.length === 0) {
      data = structuredClone(defaults);
    } else if (rows.length === 1 && rows[0].key === ARRAY_KEY) {
      data = JSON.parse(rows[0].value);
      snap.set(ARRAY_KEY, rows[0].value);
    } else {
      data = {};
      for (const r of rows) {
        data[r.key] = JSON.parse(r.value);
        snap.set(r.key, r.value);
      }
    }
    this._snap.set(name, snap);
    return data;
  }

  /** Likhein sirf Row jo changed (insert/update/delete) mein 1 Transaction. */
  save(name, data) {
    const snap = this._snap.get(name) || new Map();
    const next = new Map();

    if (Array.isArray(data)) {
      next.set(ARRAY_KEY, JSON.stringify(data));
    } else {
      for (const k of Object.keys(data)) {
        const v = data[k];
        if (v === undefined) continue;
        next.set(k, JSON.stringify(v));
      }
    }

    const upserts = [];
    for (const [k, v] of next) if (snap.get(k) !== v) upserts.push([k, v]);
    const deletes = [];
    for (const k of snap.keys()) if (!next.has(k)) deletes.push(k);

    if (upserts.length || deletes.length) {
      this.sql.transaction(() => {
        for (const [k, v] of upserts) this._upsert.run(name, k, v);
        for (const k of deletes) this._delete.run(name, k);
      })();
    }
    this._snap.set(name, next);
    return { upserts: upserts.length, deletes: deletes.length };
  }

  clear(name) {
    this._clear.run(name);
    this._snap.set(name, new Map());
  }

  checkpoint() {
    try {
      this.sql.pragma("wal_checkpoint(TRUNCATE)");
    } catch {}
  }

  close() {
    try {
      this.checkpoint();
      this.sql.close();
    } catch {}
  }
}

const _opened = new Map();

/** Open karein (ya use karein repeat) store ke liye ek file .db. Ek Connection per file per Process. */
function openStore(filePath) {
  const key = path.resolve(filePath);
  let st = _opened.get(key);
  if (!st) {
    st = new SQLiteStore(key);
    _opened.set(key, st);
  }
  return st;
}

/**
 * Import bohot Road se file JSON purana ke store SQLite (agar store abhi bhi empty hai).
 * File JSON purana mein-rename toh *.migrated.bak, nahi deleted.
 * Return data Result import, ya null agar maujood nahi hai jo diimpor.
 */
function importJsonOnce(store, name, jsonPath) {
  try {
    if (store.hasStore(name) || !fs.existsSync(jsonPath)) return null;
    const raw = fs.readFileSync(jsonPath, "utf-8").trim();
    if (!raw) return null;
    const data = JSON.parse(raw);
    store.load(name, Array.isArray(data) ? [] : {});
    store.save(name, data);
    fs.renameSync(jsonPath, `${jsonPath}.migrated.bak`);
    return data;
  } catch {
    return null;
  }
}

Object.defineProperty(__hmExports, "SQLiteStore", { enumerable: true, get: () => SQLiteStore });
Object.defineProperty(__hmExports, "openStore", { enumerable: true, get: () => openStore });
Object.defineProperty(__hmExports, "importJsonOnce", { enumerable: true, get: () => importJsonOnce });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
