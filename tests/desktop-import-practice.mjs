import assert from "node:assert/strict";
import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { _electron } from "playwright";

const executable = process.env.STUDYSTEP_TEST_EXE;
assert.ok(executable, "Set STUDYSTEP_TEST_EXE to the isolated consumer package");
const profile = await mkdtemp(path.join(tmpdir(), "studystep-import-practice-"));
const text = "A sample cartridge locks its route when its seal breaks. An upright cartridge selects the upper outlet. Later turns leave the locked route unchanged.";
const file = { name: "import-check.txt", mimeType: "text/plain", buffer: Buffer.from(text) };
let app;
try {
  app = await _electron.launch({ executablePath: executable, args: [`--study-data=${profile}`, `--ollama-root=${profile}/no-runtime`], env: { ...process.env, STUDYSTEP_TEST_HIDDEN: "1" } });
  const page = await app.firstWindow();
  await page.getByText("All changes saved", { exact: true }).waitFor();
  const upload = page.locator('input[type="file"][multiple]');
  const sources = async (count) => {
    for (let i = 0; i < 50; i++) {
      try { const saved = JSON.parse(await readFile(path.join(profile, "workspace.json"))); if (saved.data.sources.length === count) return saved.data.sources; } catch {}
      await page.waitForTimeout(100);
    }
    throw Error(`Expected ${count} persisted sources`);
  };
  await upload.setInputFiles(file);
  await page.getByRole("button", { name: file.name, exact: true }).waitFor();
  assert.equal((await sources(1))[0].passages[0].text, text);
  assert.equal(await upload.inputValue(), "");
  await upload.setInputFiles(file);
  await page.getByRole("alert").filter({ hasText: "already in your materials" }).waitFor();
  assert.equal((await sources(1)).length, 1);
  await page.getByRole("button", { name: "Paste notes instead", exact: true }).click();
  await page.getByLabel("Source title", { exact: true }).fill("Synthetic notes");
  await page.getByLabel("Study material", { exact: true }).fill("These are independent study notes for checking that the import form closes and clears only after a successful addition.");
  await page.getByRole("button", { name: "Add notes", exact: true }).click();
  await page.getByRole("dialog").waitFor({ state: "hidden" });
  assert.equal((await sources(2))[1].name, "Synthetic notes");
  await page.getByRole("button", { name: "Paste notes instead", exact: true }).click();
  assert.equal(await page.getByLabel("Source title", { exact: true }).inputValue(), "");
  assert.equal(await page.getByLabel("Study material", { exact: true }).inputValue(), "");
  await page.keyboard.press("Escape");
  const feature = await page.evaluate(async () => ({ agents: (await (await fetch("/api/features")).json()).agents, status: (await fetch("/api/agents")).status }));
  assert.deepEqual(feature, { agents: false, status: 404 });
  console.log("Imported text persisted; repeated-file detection and input reset passed; notes cleared on success; consumer agents unavailable.");
} finally {
  await app?.close();
}
