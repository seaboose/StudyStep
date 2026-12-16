import { useRef } from "react";
import { splitPassages, validateSources, type Source } from "../lib/study";
import { extractFile } from "../lib/extract";
import type { useStudyWorkspace } from "./useStudyWorkspace";
type Options = Pick<
  ReturnType<typeof useStudyWorkspace>,
  | "data"
  | "locked"
  | "currentSources"
  | "update"
  | "setBusy"
  | "setError"
  | "setNotice"
> & { onNotesAdded: () => void };
export function useDocumentImport({
  data,
  locked,
  currentSources,
  update,
  setBusy,
  setError,
  setNotice,
  onNotesAdded,
}: Options) {
  const fileRef = useRef<HTMLInputElement>(null);
  async function importFiles(files: FileList | File[]) {
    if (locked) return;
    setError("");
    setNotice("");
    setBusy("Reading your material…");
    const accepted: Source[] = [],
      errors: string[] = [];
    try {
      for (const file of Array.from(files)) {
        if (currentSources().length + accepted.length >= 10) {
          errors.push("You can add up to 10 sources.");
          break;
        }
        try {
          const s = await extractFile(file, setBusy);
          if (
            [...currentSources(), ...accepted].some(
              (x) => x.fingerprint === s.fingerprint,
            )
          ) {
            errors.push(`${file.name} is already in your materials.`);
            continue;
          }
          validateSources(
            [...currentSources(), ...accepted, s].map((x) => ({
              ...x,
              role: "material",
            })),
          );
          accepted.push(s);
        } catch (e) {
          errors.push(`${file.name}: ${(e as Error).message}`);
        }
      }
      if (accepted.length) {
        update((d) => ({
          ...d,
          sources: [...d.sources, ...accepted],
        }));
        setNotice(
          `${accepted.length} source${accepted.length === 1 ? "" : "s"} added. Check the extracted text before generating.`,
        );
      }
      if (errors.length) setError(errors.join(" "));
    } finally {
      setBusy("");
      if (fileRef.current) fileRef.current.value = "";
    }
  }
  function addText(text: string, name: string) {
    try {
      const id = crypto.randomUUID();
      if (text.trim().length < 50)
        throw new Error("Add at least 50 characters of notes.");
      const s: Source = {
        id,
        name: name.trim() || "Pasted notes",
        type: "notes",
        role: "material",
        passages: splitPassages(text, id, "Notes"),
        pageCount: 0,
        warnings: [],
        addedAt: new Date().toISOString(),
        fingerprint: id,
      };
      validateSources(
        [...data.sources, s].map((x) => ({ ...x, role: "material" })),
      );
      if (s.passages.length > 300) throw new Error("Use a shorter excerpt.");
      update((d) => ({
        ...d,
        sources: [...d.sources, s],
      }));
      onNotesAdded();
      setError("");
      setNotice("Notes added. Open the source to check the text.");
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return { fileRef, importFiles, addText };
}
