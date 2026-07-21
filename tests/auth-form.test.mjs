import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("Google OAuth bypasses validation for email and password fields", async () => {
  const source = await readFile("components/auth-form.tsx", "utf8");

  assert.match(
    source,
    /formAction=\{signInWithGoogle\}[^>]*formNoValidate/,
    "Google OAuth must submit even when required credential fields are empty",
  );
});
