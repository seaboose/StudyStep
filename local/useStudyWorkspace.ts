import { useEffect, useRef, useState } from "react";
import { emptyWorkspace, validateSources, type Guide, type Workspace } from "../lib/study";
import { selectPassages, GENERATION_LIMIT } from "../lib/selection";
import { currentDraft } from "../lib/local-study";

async function api(path: string, options?: RequestInit) {
  const response = await fetch(path, {
    ...options,
    headers: { "Content-Type": "application/json", ...options?.headers },
  });
  const body = (await response.json()) as {
    error?: string;
    data: Workspace;
    revision: number;
    aiReady: boolean;
    status?: string;
    stage?: string;
    draft?: Guide;
    reviewProblems?: string[];
  } | null;
  if (!response.ok) throw new Error(body?.error || "Please try again.");
  return body!;
}

// This hook owns the saved revision and pending workspace writes. Edits to
// individual cards are handled separately by useDraftRecovery.
export function useStudyWorkspace(onSaved: (hasGuide: boolean) => void) {
  const [data, setData] = useState<Workspace>(emptyWorkspace);
  const [loaded, setLoaded] = useState(false),
    [loadFailed, setLoadFailed] = useState(false),
    [aiReady, setAiReady] = useState(false),
    [saving, setSaving] = useState("Loading workspace…");
  const [busy, setBusy] = useState(""),
    [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [generation, setGeneration] = useState(false);
  const [generationStage, setGenerationStage] = useState("Writing draft…");
  const [localDraft, setLocalDraft] = useState<{
    guide: Guide;
    problems: string[];
  } | null>(null);
  const loadNumber = useRef(0);
  const stateRef = useRef(data),
    revision = useRef(0),
    saved = useRef(""),
    savePromise = useRef<Promise<void> | null>(null),
    timer = useRef<ReturnType<typeof setTimeout> | null>(null),
    conflict = useRef(false);
  const activeRef = useRef(true);
  const selection =
    data.selectedPassageIds ??
    data.sources.flatMap((s) => s.passages.map((p) => p.id));
  function setPassageIds(ids: string[] | null) {
    update((d) => ({ ...d, selectedPassageIds: ids }));
  }
  const selectionSize = data.sources
    .flatMap((s) => s.passages)
    .filter((p) => selection.includes(p.id))
    .reduce((n, p) => n + p.text.length, 0);
  const selectionValid =
    selectionSize >= 50 &&
    selectionSize <= GENERATION_LIMIT &&
    data.sources.some(
      (s) =>
        s.role === "material" &&
        s.passages.some((p) => selection.includes(p.id)),
    );
  const locked =
    Boolean(busy) || generation || !loaded || loadFailed || conflict.current;
  function adopt(next: Workspace, version: number) {
    setLocalDraft(null);
    stateRef.current = next;
    revision.current = version;
    saved.current = JSON.stringify(next);
    setData(next);
    setSaving("All changes saved");
  }
  async function saveLocalSet(next: Workspace) {
    setBusy("Saving study set…");
    try {
      if (timer.current) clearTimeout(timer.current);
      await persist();
      const r = await api("/api/workspace", {
        method: "PUT",
        body: JSON.stringify({ data: next, revision: revision.current }),
      });
      adopt(r.data, r.revision);
      onSaved(!!next.guide);
      setError("");
      setNotice("Study set saved on this computer.");
    } finally {
      setBusy("");
    }
  }
  function preserveAgentConflict() {
    if (timer.current) clearTimeout(timer.current);
    conflict.current = true;
    setSaving("Changes not saved");
    setError("The study workspace changed while agent material was arriving. Your current work is still visible. Copy any unsaved text before reloading the updated workspace.");
  }
  async function reload(protectCurrent = false) {
    const request = ++loadNumber.current;
    const captured = protectCurrent ? {
      data: JSON.stringify(stateRef.current),
      saved: saved.current,
      revision: revision.current,
    } : null;
    try {
      setLoadFailed(false);
      const r = await api("/api/workspace");
      if (!activeRef.current || request !== loadNumber.current) return;
      if (captured && (
        savePromise.current || conflict.current ||
        captured.data !== JSON.stringify(stateRef.current) ||
        captured.saved !== saved.current || captured.revision !== revision.current
      )) {
        // A user action (including a save that already finished) can occur
        // while GET waits for model status. Never adopt that stale response.
        preserveAgentConflict();
        return;
      }
      adopt(r.data, r.revision);
      setAiReady(r.aiReady);
      conflict.current = false;
      setLoaded(true);
      const job = await api("/api/generate").catch(() => {
        setError("Your study set is loaded, but draft status could not be checked. You can keep studying. Reopen StudyStep to check for an unfinished draft.");
        return null;
      });
      if (!activeRef.current || request !== loadNumber.current || revision.current !== r.revision) return;
      setGeneration(job?.status === "running");
      if (job?.status === "draft") showDraft(job);
    } catch (e) {
      if (!activeRef.current || request !== loadNumber.current) return;
      setError((e as Error).message);
      setLoadFailed(true);
      setLoaded(true);
      setSaving("Could not load workspace");
    }
  }
  useEffect(() => {
    activeRef.current = true;
    void reload();
    return () => {
      activeRef.current = false;
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);
  useEffect(() => {
    function workspaceChanged() {
      // An agent acceptance is another writer. Keep any local unsaved work
      // visible instead of silently adopting a new workspace over it.
      if (savePromise.current || saved.current !== JSON.stringify(stateRef.current)) {
        preserveAgentConflict();
        return;
      }
      void reload(true);
    }
    window.addEventListener("studystep:workspace-changed", workspaceChanged);
    return () => window.removeEventListener("studystep:workspace-changed", workspaceChanged);
  }, []);
  useEffect(() => {
    if (!loaded || aiReady) return;
    let cancelled = false,
      tries = 0;
    const retry = setInterval(async () => {
      if (++tries >= 10) clearInterval(retry);
      try {
        const response = await fetch("/api/local-model", {
          signal: AbortSignal.timeout(2500),
        });
        const model = (await response.json()) as { ready?: boolean };
        if (response.ok && model.ready && !cancelled) setAiReady(true);
      } catch {
        /* Keep the manual connection control available. */
      }
    }, 3000);
    return () => {
      cancelled = true;
      clearInterval(retry);
    };
  }, [loaded, aiReady]);
  async function persist() {
    if (conflict.current)
      throw new Error("Reload your workspace before making more changes.");
    if (savePromise.current) {
      await savePromise.current;
      if (saved.current === JSON.stringify(stateRef.current)) return;
    }
    const work = async () => {
      while (saved.current !== JSON.stringify(stateRef.current)) {
        const snapshot = stateRef.current,
          encoded = JSON.stringify(snapshot);
        setSaving("Saving…");
        const r = await api("/api/workspace", {
          method: "PUT",
          body: JSON.stringify({ data: snapshot, revision: revision.current }),
        });
        revision.current = r.revision;
        saved.current = encoded;
      }
      setSaving("All changes saved");
      window.dispatchEvent(new Event("studystep:progress-saved"));
    };
    const promise = work();
    savePromise.current = promise;
    try {
      await promise;
    } catch (e) {
      const msg = (e as Error).message;
      if (msg.includes("another tab")) conflict.current = true;
      setSaving("Changes not saved");
      setError(msg);
      throw e;
    } finally {
      if (savePromise.current === promise) savePromise.current = null;
    }
  }
  function update(fn: (current: Workspace) => Workspace) {
    const next = fn(stateRef.current);
    if (next.selectedPassageIds)
      next.selectedPassageIds = next.selectedPassageIds.filter((id) =>
        next.sources.some((s) => s.passages.some((p) => p.id === id)),
      );
    stateRef.current = next;
    setData(next);
    setSaving("Unsaved changes");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      void persist().catch(() => {});
    }, 400);
  }
  useEffect(() => {
    function beforeUnload(e: BeforeUnloadEvent) {
      if (saved.current !== JSON.stringify(stateRef.current))
        e.preventDefault();
    }
    window.addEventListener("beforeunload", beforeUnload);
    return () => window.removeEventListener("beforeunload", beforeUnload);
  }, []);

  function showDraft(job: { revision: number; draft?: Guide; reviewProblems?: string[] }) {
    const draft = currentDraft(job, revision.current, saved.current !== JSON.stringify(stateRef.current) || conflict.current);
    if (draft) setLocalDraft(draft);
    return !!draft;
  }

  // Poll only for progress and recovery. A status response must never replace
  // the active workspace with a snapshot captured before the learner's edit.
  useEffect(() => {
    if (!generation) return;
    let active = true;
    let poll: ReturnType<typeof setTimeout>;
    async function refresh() {
      try {
        const job = await api("/api/generate");
        if (!active) return;
        if (job?.stage) setGenerationStage(job.stage);
        if (job?.status !== "running") {
          if (job?.status === "draft") showDraft(job);
          if (job?.error) setError(job.error);
          setGeneration(false);
          return;
        }
      } catch {
        // A transient connection failure should leave saved work intact.
      }
      if (active) poll = setTimeout(refresh, 2000);
    }
    poll = setTimeout(refresh, 2000);
    return () => {
      active = false;
      clearTimeout(poll);
    };
  }, [generation]);

  async function generate() {
    if (locked) return;
    setError("");
    setNotice("");
    setBusy("Saving your material…");
    try {
      validateSources(stateRef.current.sources);
      selectPassages(stateRef.current.sources, selection);
      await persist();
      setBusy("");
      setGenerationStage("Writing draft…");
      setGeneration(true);
      const r = await api("/api/generate", {
        method: "POST",
        body: JSON.stringify({
          jobId: crypto.randomUUID(),
          revision: revision.current,
          passageIds: selection,
        }),
      });
      if (!activeRef.current) return;
      if (showDraft(r)) {
        setNotice("Your local draft is ready to review. Your saved set has not changed.");
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy("");
      setGeneration(false);
    }
  }

  async function clearWorkspace() {
    setBusy("Clearing workspace…");
    try {
      if (timer.current) clearTimeout(timer.current);
      if (savePromise.current) await savePromise.current;
      const r = await api("/api/workspace", {
        method: "DELETE",
        body: JSON.stringify({ revision: revision.current }),
      });
      adopt(r.data, r.revision);
      onSaved(false);
      setNotice("Your workspace has been cleared.");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy("");
    }
  }

  async function checkModel() {
    try {
      await persist();
      const r = await api("/api/workspace");
      setAiReady(r.aiReady);
      setNotice(
        r.aiReady
          ? "AI is connected. You can generate your guide."
          : "Choose a model in Local AI. You can create and import sets without it.",
      );
    } catch (e) {
      setError((e as Error).message);
    }
  }

  function cancelGeneration() {
    void api("/api/generate", { method: "DELETE", body: "{}" })
      .catch((e: Error) => setError(e.message));
  }

  return {
    data, loaded, loadFailed, saving, locked, busy, setBusy,
    error, setError, notice, setNotice, conflict: conflict.current,
    aiReady, setAiReady, generation, generationStage, localDraft,
    selection, selectionValid, setPassageIds,
    reload, update, persist, saveLocalSet, clearWorkspace, checkModel,
    generate, cancelGeneration,
    dismissDraft() { setLocalDraft(null); cancelGeneration(); },
    currentSources: () => stateRef.current.sources,
  };
}
