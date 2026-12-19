// Replay registry shared by every application instance when PostgreSQL is enabled.
// The in-memory implementation is intentionally limited to single-instance development/test use.

export class MemoryStore {
  constructor(now = Date.now, { maxEntries = 100_000 } = {}) {
    this.now = now;
    this.maxEntries = maxEntries;
    this.map = new Map();
    this.ops = 0;
  }

  async markUsed(jti, ttlMs) {
    const t = this.now();
    if (++this.ops % 128 === 0 || this.map.size >= this.maxEntries) {
      for (const [key, expiresAt] of this.map) {
        if (expiresAt <= t) this.map.delete(key);
      }
    }

    const expiresAt = this.map.get(jti);
    if (expiresAt && expiresAt > t) return false;
    if (!expiresAt && this.map.size >= this.maxEntries) {
      const error = new Error("replay store capacity reached");
      error.code = "ORBIT_STORE_CAPACITY";
      throw error;
    }
    this.map.set(jti, t + ttlMs);
    return true;
  }

  async healthCheck() {
    return true;
  }

  async close() {}
}

const SCHEMA_ERROR_MESSAGE = "replay store schema verification failed";

function schemaError() {
  const error = new Error(SCHEMA_ERROR_MESSAGE);
  error.code = "ORBIT_STORE_SCHEMA";
  return error;
}

export async function verifyPgStoreSchema(pool) {
  const columns = await pool.query(
    "SELECT column_name, data_type, is_nullable FROM information_schema.columns " +
      "WHERE table_schema = current_schema() AND table_name = 'orbit_used_tokens'",
  );
  const byName = new Map(columns.rows.map((column) => [column.column_name, column]));
  const jti = byName.get("jti");
  const expiresAt = byName.get("expires_at");
  if (
    !jti ||
    jti.data_type !== "text" ||
    jti.is_nullable !== "NO" ||
    !expiresAt ||
    expiresAt.data_type !== "timestamp with time zone" ||
    expiresAt.is_nullable !== "NO"
  ) {
    throw schemaError();
  }

  const indexes = await pool.query(
    "SELECT indexdef FROM pg_indexes " +
      "WHERE schemaname = current_schema() AND tablename = 'orbit_used_tokens' " +
      "AND indexname = 'orbit_used_tokens_exp'",
  );
  const indexDefinition = indexes.rows[0]?.indexdef ?? "";
  if (!/^CREATE INDEX\s+orbit_used_tokens_exp\s+ON\s+.+(?:USING\s+btree\s+)?\(\s*expires_at\s*\)$/i.test(indexDefinition)) {
    throw schemaError();
  }
  return true;
}

// The table and index are safe to create on every startup; PostgreSQL serializes DDL
// and IF NOT EXISTS makes this an idempotent, backwards-compatible migration.
export class PgStore {
  constructor(pool) {
    this.pool = pool;
    this.ops = 0;
    this.ready = (async () => {
      try {
        await pool.query(
          "CREATE TABLE IF NOT EXISTS orbit_used_tokens (jti text PRIMARY KEY, expires_at timestamptz NOT NULL)",
        );
        await pool.query(
          "CREATE INDEX IF NOT EXISTS orbit_used_tokens_exp ON orbit_used_tokens (expires_at)",
        );
        await verifyPgStoreSchema(pool);
      } catch (error) {
        if (error?.code === "ORBIT_STORE_SCHEMA") throw error;
        const sanitized = new Error("replay store initialization failed");
        sanitized.code = "ORBIT_STORE_INIT";
        throw sanitized;
      }
    })();
    this.cleanupTimer = setInterval(() => {
      this.cleanupExpired().catch(() => {});
    }, 15 * 60_000);
    this.cleanupTimer.unref?.();
  }

  async cleanupExpired(batchSize = 1000) {
    await this.ready;
    await this.pool.query(
      "DELETE FROM orbit_used_tokens WHERE ctid IN (" +
      "SELECT ctid FROM orbit_used_tokens WHERE expires_at < now() ORDER BY expires_at LIMIT $1)",
      [batchSize],
    );
  }

  async markUsed(jti, ttlMs) {
    await this.ready;
    if (typeof jti !== "string" || !jti || !Number.isSafeInteger(ttlMs) || ttlMs <= 0) {
      throw new TypeError("invalid replay-store operation");
    }
    if (++this.ops % 250 === 0) {
      // Cleanup is batched, fire-and-forget, and never blocks token validation.
      this.cleanupExpired().catch(() => {});
    }
    const result = await this.pool.query(
      "INSERT INTO orbit_used_tokens (jti, expires_at) VALUES ($1, now() + ($2 || ' milliseconds')::interval) " +
      "ON CONFLICT (jti) DO UPDATE SET expires_at = EXCLUDED.expires_at " +
      "WHERE orbit_used_tokens.expires_at < now() RETURNING jti",
      [jti, String(ttlMs)],
    );
    return result.rowCount === 1;
  }

  async healthCheck() {
    await this.ready;
    await this.pool.query("SELECT 1");
    return true;
  }

  async close() {
    clearInterval(this.cleanupTimer);
    await this.pool.end();
  }
}
