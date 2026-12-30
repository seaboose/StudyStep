import { totalText, validateSources, type Source, type Workspace, type Citation } from "./study";
export const GENERATION_LIMIT = 12_000;
export function selectPassages(sources: Source[], ids: unknown): Source[] {
  if (
    ids !== undefined &&
    (!Array.isArray(ids) ||
      ids.some((id) => typeof id !== "string") ||
      new Set(ids).size !== ids.length)
  )
    throw Error("Choose each source section only once.");
  const all = new Set(sources.flatMap((s) => s.passages.map((p) => p.id)));
  const selected = new Set<string>(
    ids === undefined ? [...all] : (ids as string[]),
  );
  if ([...selected].some((id) => !all.has(id)))
    throw Error("A selected section changed. Reopen the section selector.");
  const result = sources
    .map((s) => ({
      ...s,
      passages: s.passages.filter((p) => selected.has(p.id)),
    }))
    .filter((s) => s.passages.length);
  validateSources(result);
  if (totalText(result) > GENERATION_LIMIT)
    throw Error(
      "Choose up to 12,000 characters of sections for this set. Your full materials stay saved.",
    );
  if (totalText(result) < 50)
    throw Error("Select at least 50 characters of readable material.");
  return result;
}

// Deleting reading material revokes its links. Learner edits and practice survive.
export function removeSource(data: Workspace, sourceId: string): Workspace {
  const source = data.sources.find((item) => item.id === sourceId);
  if (!source) return data;
  const removed = new Set(source.passages.map((item) => item.id));
  function unlink<T extends { citations: Citation[] }>(item: T) {
    return { ...item, citations: item.citations.filter((c) => !removed.has(c.passageId)) };
  }
  return {
    ...data,
    sources: data.sources.filter((item) => item.id !== sourceId),
    selectedPassageIds: data.selectedPassageIds?.filter((id) => !removed.has(id)),
    guide: data.guide && {
      ...data.guide,
      units: data.guide.units.map(unlink),
      questions: data.guide.questions.map(unlink),
    },
  };
}
