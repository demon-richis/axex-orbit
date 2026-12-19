import test from "node:test";
import assert from "node:assert/strict";
import { PgStore } from "../src/store.js";

function fakePool({ columns, indexdef, queryError } = {}) {
  const calls = [];
  return {
    calls,
    async query(sql) {
      calls.push(sql);
      if (queryError) throw new Error(queryError);
      if (sql.startsWith("SELECT column_name")) return { rows: columns ?? [
        { column_name: "jti", data_type: "text", is_nullable: "NO" },
        { column_name: "expires_at", data_type: "timestamp with time zone", is_nullable: "NO" },
      ] };
      if (sql.startsWith("SELECT indexdef")) return { rows: indexdef === null ? [] : [{ indexdef: indexdef ?? "CREATE INDEX orbit_used_tokens_exp ON public.orbit_used_tokens USING btree (expires_at)" }] };
      return { rowCount: 0, rows: [] };
    },
    async end() {},
  };
}

test("PgStore verifies required columns and replay index during startup", async () => {
  const pool = fakePool();
  const store = new PgStore(pool);
  await store.ready;
  assert.equal(pool.calls.filter((sql) => sql.startsWith("CREATE ")).length, 2);
  assert.ok(pool.calls.some((sql) => sql.startsWith("SELECT column_name")));
  assert.ok(pool.calls.some((sql) => sql.startsWith("SELECT indexdef")));
  await store.close();
});

test("PgStore rejects an incomplete schema with a sanitized error", async () => {
  const pool = fakePool({ columns: [{ column_name: "jti", data_type: "text", is_nullable: "NO" }] });
  const store = new PgStore(pool);
  await assert.rejects(store.ready, (error) => {
    assert.equal(error.code, "ORBIT_STORE_SCHEMA");
    assert.equal(error.message, "replay store schema verification failed");
    assert.doesNotMatch(error.message, /DATABASE_URL|secret|password/i);
    return true;
  });
  await store.close();
});

test("PgStore rejects a malformed replay index with a sanitized error", async () => {
  const pool = fakePool({ indexdef: "CREATE INDEX orbit_used_tokens_exp ON public.orbit_used_tokens (jti)" });
  const store = new PgStore(pool);
  await assert.rejects(store.ready, { code: "ORBIT_STORE_SCHEMA", message: "replay store schema verification failed" });
  await store.close();
});

test("PgStore sanitizes initialization query failures", async () => {
  const pool = fakePool({ queryError: "postgres connection details" });
  const store = new PgStore(pool);
  await assert.rejects(store.ready, { code: "ORBIT_STORE_INIT", message: "replay store initialization failed" });
  await store.close();
});
