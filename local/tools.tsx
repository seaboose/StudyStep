import { useEffect, useRef, useState } from "react";
import { Download, Upload, Pencil, Monitor } from "lucide-react";
import { downloadJson } from "../lib/download";
import { draftRequest, type Recovery } from "./useDraftRecovery";
import { exportBackup, exportChatSet, parseStudyImport, readableError } from "../lib/local-study";
import type { Guide, Workspace } from "../lib/study";
import CardReview from "./CardReview";
import StudyEditor from "./StudyEditor";
import ModelSettings from "./ModelSettings";
import { Dialog, Field } from "./StudyFields";

export default function LocalTools({
  data,
  locked,
  save,
  onReady,
  aiDraft,
  dismissDraft,
  compact = false,
}: {
  compact?: boolean;
  data: Workspace;
  locked: boolean;
  save: (data: Workspace) => Promise<void>;
  onReady: (ready: boolean) => void;
  aiDraft: { guide: Guide; problems: string[] } | null;
  dismissDraft: () => void;
}) {
  const [panel, setPanel] = useState<
      "review" | "edit" | "import" | "model" | null
    >(null),
    [raw, setRaw] = useState(""),
    [error, setError] = useState(""),
    [preview, setPreview] = useState<ReturnType<
      typeof parseStudyImport
    > | null>(null),
    [busy, setBusy] = useState(false);
  const [recovery, setRecovery] = useState<Recovery | null>(null),
    [recoveryError, setRecoveryError] = useState("");
  useEffect(() => {
    if (locked || panel) return;
    let active = true;
    setRecovery(null);
    void draftRequest()
      .then((r) => {
        if (active) {
          setRecovery(r);
          setRecoveryError("");
          if (aiDraft && r.draft && r.draft.baseKey === r.baseKey)
            setPanel("review");
        }
      })
      .catch((e) => {
        if (active) setRecoveryError(readableError(e));
      });
    return () => {
      active = false;
    };
  }, [locked, data.guide, data.sources, aiDraft]);
  const stale =
    !!recovery?.draft && recovery.draft.baseKey !== recovery.baseKey;
  const file = useRef<HTMLInputElement>(null);
  function parse() {
    try {
      setPreview(parseStudyImport(raw));
      setError("");
    } catch (e) {
      setPreview(null);
      setError(readableError(e));
    }
  }
  return (
    <>
      {recoveryError && (
        <p className="local-error" role="alert">
          {recoveryError}{" "}
          <button
            onClick={() =>
              void draftRequest()
                .then(setRecovery)
                .then(() => setRecoveryError(""))
                .catch((e) => setRecoveryError(readableError(e)))
            }
          >
            Reload draft
          </button>
        </p>
      )}
      {recovery?.draft && panel !== "edit" && panel !== "review" && (
        <div className="local-callout" role="status">
          <strong>
            {stale
              ? "A draft from earlier material is saved"
              : "You have a saved draft"}
          </strong>
          <p>
            {stale
              ? "The accepted set or its sources changed. Export this draft before discarding it; it cannot replace the current set directly."
              : "Continue editing where you left off. Your accepted study set is unchanged."}
          </p>
          <div className="local-row">
            {!stale && (
              <button
                className="primary"
                disabled={locked}
                onClick={() =>
                  setPanel(recovery?.draft || data.guide ? "review" : "edit")
                }
              >
                Resume draft
              </button>
            )}
            <button
              className="secondary"
              onClick={() =>
                downloadJson(recovery.draft, "studystep-editor-draft.json")
              }
            >
              Export draft
            </button>
            {stale && (
              <button
                className="secondary"
                disabled={locked}
                onClick={() => {
                  if (
                    window.confirm(
                      "Discard this earlier draft? Export it first if you want to keep it.",
                    )
                  )
                    void draftRequest("DELETE", { version: recovery.version })
                      .then(setRecovery)
                      .catch((e) => setRecoveryError(readableError(e)));
                }}
              >
                Discard earlier draft
              </button>
            )}
          </div>
        </div>
      )}
      <details className="study-utilities" open={compact ? undefined : true}>
        <summary>Study-set tools · local AI, editing & backups</summary>
        <div className="local-toolbar" aria-label="Study set tools">
          <div>
            <span className="eyebrow">ON YOUR COMPUTER</span>
            <p>Manage your saved set and local model.</p>
          </div>
          <div className="local-actions">
            <button
              className="primary"
              disabled={locked || !recovery || stale}
              onClick={() =>
                setPanel(recovery?.draft || data.guide ? "review" : "edit")
              }
            >
              <Pencil size={16} />
              {data.guide ? "Edit study set" : "Create study set"}
            </button>
            <button
              className="secondary"
              disabled={locked}
              onClick={() => {
                setPanel("import");
                setError("");
                setPreview(null);
              }}
            >
              <Upload size={16} />
              Import set
            </button>
            <button
              className="secondary"
              disabled={locked}
              onClick={() =>
                downloadJson(exportBackup(data), "studystep-backup.json")
              }
            >
              <Download size={16} />
              Back up
            </button>
            <button
              className="secondary"
              disabled={locked}
              onClick={() => setPanel("model")}
            >
              <Monitor size={16} />
              Local AI
            </button>
          </div>
        </div>
        {data.guide && (
          <div className="local-export">
            <button
              className="text-button"
              onClick={() =>
                downloadJson(exportChatSet(data.guide!), "studystep-set.json")
              }
            >
              Export shareable study set
            </button>
            <span>
              Backup includes sources and progress. Shareable sets include study
              content only.
            </span>
          </div>
        )}
      </details>
      {panel === "review" && recovery && !stale && (
        <CardReview
          data={data}
          save={save}
          recovery={recovery}
          onStored={setRecovery}
          advanced={() => setPanel("edit")}
          close={() => {
            setPanel(null);
            dismissDraft();
          }}
        />
      )}
      {panel === "edit" && recovery && !stale && (
        <StudyEditor
          data={data}
          save={save}
          recovery={recovery}
          onStored={setRecovery}
          aiDraft={
            recovery.draft?.problems.length
              ? {
                  guide: recovery.draft.guide,
                  problems: recovery.draft.problems,
                }
              : aiDraft
          }
          close={() => {
            setPanel(null);
            dismissDraft();
          }}
        />
      )}
      {panel === "model" && (
        <ModelSettings close={() => setPanel(null)} onReady={onReady} />
      )}
      {panel === "import" && (
        <Dialog title="Import a study set" close={() => setPanel(null)}>
          <p>
            Choose a StudyStep JSON file, paste a study set, or restore a full
            backup. Preview it before replacing your current workspace.
          </p>
          <div className="local-row">
            <button className="secondary" onClick={() => file.current?.click()}>
              <Upload size={16} />
              Choose JSON file
            </button>
          </div>
          <input
            ref={file}
            hidden
            type="file"
            accept=".json,application/json"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              try {
                if (f.size > 2_000_000)
                  throw Error("Use a file smaller than 2 MB.");
                const text = await f.text();
                setRaw(text);
                setPreview(parseStudyImport(text));
                setError("");
              } catch (err) {
                setError(readableError(err));
                setPreview(null);
              }
              e.target.value = "";
            }}
          />
          <Field
            label="Study set JSON"
            value={raw}
            onChange={(v) => {
              setRaw(v);
              setPreview(null);
            }}
            large
            max={2_000_000}
          />
          {error && (
            <p className="local-error" role="alert">
              {error}
            </p>
          )}
          <button className="secondary" disabled={!raw.trim()} onClick={parse}>
            Preview import
          </button>
          {preview && (
            <div className="import-preview">
              <span className="eyebrow">
                {preview.kind === "backup" ? "FULL BACKUP" : "STUDY SET"}
              </span>
              <h3>{preview.data.guide?.title || preview.data.title}</h3>
              <p>
                {preview.data.guide?.units.length || 0} topics ·{" "}
                {preview.data.guide?.questions.length || 0} questions ·{" "}
                {preview.data.attempts.length} saved attempts
              </p>
              <p>
                This replaces the current set, materials, and progress. Download
                a backup first if you want to keep them.
              </p>
              <div className="local-row">
                <button
                  className="secondary"
                  onClick={() =>
                    downloadJson(
                      exportBackup(data),
                      "studystep-before-import.json",
                    )
                  }
                >
                  Back up current workspace
                </button>
                <button
                  className="primary"
                  disabled={busy}
                  onClick={async () => {
                    setBusy(true);
                    try {
                      await save(preview.data);
                      setPanel(null);
                    } catch (e) {
                      setError(readableError(e));
                    } finally {
                      setBusy(false);
                    }
                  }}
                >
                  {busy ? "Importing…" : "Replace workspace with this import"}
                </button>
              </div>
            </div>
          )}
          <details className="setup-details">
            <summary>Study-set format</summary>
            <p>
              Use examples/studystep-example.json as the format reference.
              Include explanations, questions, and numbered correct answers.
            </p>
            <p>
              Answers start at 1. Imported content is not automatically checked
              by AI; review it before practicing.
            </p>
          </details>
        </Dialog>
      )}
    </>
  );
}
