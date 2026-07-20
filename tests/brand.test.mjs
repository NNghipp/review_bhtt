import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("production metadata uses the new brand", async () => {
  const layout = await readFile(new URL("../app/layout.tsx", import.meta.url), "utf8");
  assert.match(layout, /Ánh Trăng Sáng Của Tôi/);
  assert.doesNotMatch(layout, /Bách Hợp Các/);
});

test("database migration enables RLS", async () => {
  const sql = await readFile(new URL("../supabase/migrations/202607210001_initial_schema.sql", import.meta.url), "utf8");
  assert.match(sql, /enable row level security/);
  assert.match(sql, /user_featured_stories/);
});
