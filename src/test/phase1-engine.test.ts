// @vitest-environment node
import { readFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { createHunspell, type HunspellChecker } from "@/worker/hunspell";

let checker: HunspellChecker;

beforeAll(async () => {
  checker = await createHunspell(
    new Uint8Array(readFileSync("public/dictionaries/ar.aff")),
    new Uint8Array(readFileSync("public/dictionaries/ar.dic")),
  );
}, 30_000);

afterAll(() => checker?.dispose());

describe("Phase 1 engine proof", () => {
  it("rejects المدرصة and suggests المدرسة using the untouched Ayaspell dictionary", () => {
    expect(checker.spell("المدرصة")).toBe(false);
    expect(checker.suggest("المدرصة")).toContain("المدرسة");
  });

  it("accepts الكتاب", () => {
    expect(checker.spell("الكتاب")).toBe(true);
  });
});
