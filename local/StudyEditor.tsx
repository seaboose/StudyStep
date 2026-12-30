import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useDraftRecovery, type Recovery } from "./useDraftRecovery";
import type { Guide, Workspace } from "../lib/study";
import { downloadJson } from "../lib/download";
import { editGuide, newGuide, newUnit, readableError, validateLocalGuide } from "../lib/local-study";
import { Dialog, Field } from "./StudyFields";

export default function StudyEditor({
  data,
  save,
  close,
  aiDraft,
  recovery,
  onStored,
}: {
  data: Workspace;
  save: (data: Workspace) => Promise<void>;
  close: () => void;
  recovery: Recovery;
  onStored: (r: Recovery) => void;
  aiDraft?: { guide: Guide; problems: string[] } | null;
}) {
  const recover = useDraftRecovery(
    structuredClone(
      recovery.draft?.guide || aiDraft?.guide || data.guide || newGuide(),
    ),
    recovery,
    recovery.draft?.problems || aiDraft?.problems || [],
    onStored,
  );
  const { draft, setDraft } = recover;
  const [index, setIndex] = useState(0),
    [error, setError] = useState(""),
    [saving, setSaving] = useState(false),
    [discard, setDiscard] = useState(false);

  const unit = draft.units[index];
  function patchUnit(patch: Partial<Guide["units"][number]>) {
    setDraft((d) => ({
      ...d,
      units: d.units.map((u, i) =>
        i === index ? { ...u, ...patch, citations: [] } : u,
      ),
    }));
  }
  function patchQuestion(
    id: string,
    patch: Partial<Guide["questions"][number]>,
  ) {
    setDraft((d) => ({
      ...d,
      questions: d.questions.map((q) =>
        q.id === id ? { ...q, ...patch, citations: [] } : q,
      ),
    }));
  }
  function requestClose() {
    if (saving) return;
    setSaving(true);
    void recover
      .flush()
      .then(close)
      .catch((e) => setError(readableError(e)))
      .finally(() => setSaving(false));
  }
  return (
    <Dialog
      title={
        aiDraft
          ? "Review your local AI draft"
          : data.guide
            ? "Edit study set"
            : "Create a study set"
      }
      close={requestClose}
    >
      <p className="draft-status" role="status">
        {recover.status}
      </p>
      {recover.error && (
        <p role="alert" className="local-error">
          {recover.error}{" "}
          <button
            className="secondary"
            onClick={() => void recover.flush().catch(() => {})}
          >
            Retry draft save
          </button>
        </p>
      )}
      <p className="small">
        Write in your own words. Questions are optional. Saving keeps practice
        results for unchanged questions; edited questions start fresh. Editing
        content removes its existing citations. Check the edited text against
        your material.
      </p>
      {aiDraft && (
        <div className="local-callout">
          <strong>Check this draft before saving</strong>
          <p>
            Source quotes were matched to your material. Model review can miss
            mistakes or flag correct content. Saving accepts the draft and
            replaces the current set.
          </p>
          {aiDraft.problems.length > 0 ? (
            <ul>
              {aiDraft.problems.map((p, i) => (
                <li key={i}>{p}</li>
              ))}
            </ul>
          ) : (
            <p>
              The model reported no specific problems. This is not a guarantee
              of accuracy.
            </p>
          )}
          <details>
            <summary>Read original material</summary>
            {data.sources.map((s) => (
              <section key={s.id}>
                <h3>{s.name}</h3>
                {s.passages.map((p) => (
                  <p key={p.id}>{p.text}</p>
                ))}
              </section>
            ))}
          </details>
        </div>
      )}
      {error && (
        <p role="alert" className="local-error">
          {error}
        </p>
      )}
      {discard ? (
        <div className="local-callout">
          <p>Discard your unsaved edits?</p>
          <button className="secondary" onClick={() => setDiscard(false)}>
            Keep editing
          </button>{" "}
          <button
            className="primary"
            disabled={saving}
            onClick={() => {
              setSaving(true);
              void recover
                .discard()
                .then(close)
                .catch((e) => setError(readableError(e)))
                .finally(() => setSaving(false));
            }}
          >
            Discard edits
          </button>
        </div>
      ) : null}
      <fieldset disabled={saving} className="local-editor-fields">
        <Field
          label="Study set title"
          value={draft.title}
          onChange={(title) => setDraft((d) => ({ ...d, title }))}
          max={300}
        />
        <div className="editor-layout">
          <nav className="editor-topics" aria-label="Edit topics">
            {draft.units.map((u, i) => (
              <button
                key={u.id}
                className={i === index ? "selected" : ""}
                onClick={() => setIndex(i)}
              >
                {i + 1}. {u.title || "Untitled topic"}
              </button>
            ))}
            <button
              disabled={draft.units.length >= 60}
              onClick={() => {
                setDraft((d) => ({ ...d, units: [...d.units, newUnit()] }));
                setIndex(draft.units.length);
              }}
            >
              <Plus size={15} />
              Add topic
            </button>
          </nav>
          <div className="editor-content">
            {unit.citations.length > 0 && (
              <details>
                <summary>Source quotes for this topic</summary>
                {unit.citations.map((c, i) => (
                  <blockquote key={i}>{c.quote}</blockquote>
                ))}
              </details>
            )}
            <Field
              label="Topic title"
              value={unit.title}
              onChange={(title) => patchUnit({ title })}
              max={300}
            />
            <Field
              label="Explanation"
              value={unit.explanation}
              onChange={(explanation) => patchUnit({ explanation })}
              large
            />
            <Field
              label="Learning objective (optional)"
              value={unit.objective}
              onChange={(objective) => patchUnit({ objective })}
              max={600}
            />
            <Field
              label="Key points (one per line, optional)"
              value={unit.keyPoints.join("\n")}
              onChange={(s) => patchUnit({ keyPoints: s.split("\n") })}
              large
              max={4000}
            />
            <details>
              <summary>More study details</summary>
              <Field
                label="Additional detail"
                value={unit.detail}
                onChange={(detail) => patchUnit({ detail })}
                large
                max={2400}
              />
              <Field
                label="Recall prompt"
                value={unit.recallPrompt}
                onChange={(recallPrompt) => patchUnit({ recallPrompt })}
                max={500}
              />
              <Field
                label="Reference answer"
                value={unit.recallAnswer}
                onChange={(recallAnswer) => patchUnit({ recallAnswer })}
                large
                max={1200}
              />
            </details>
            <h3 className="editor-section-title">Practice questions</h3>
            {draft.questions
              .filter((q) => q.unitId === unit.id)
              .map((q, qi) => (
                <section className="editor-question" key={q.id}>
                  <div className="local-row">
                    <strong>Question {qi + 1}</strong>
                    <button
                      className="icon-button"
                      aria-label={`Remove question ${qi + 1}`}
                      onClick={() =>
                        setDraft((d) => ({
                          ...d,
                          questions: d.questions.filter((x) => x.id !== q.id),
                        }))
                      }
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <Field
                    label={`Question ${qi + 1} prompt`}
                    value={q.prompt}
                    onChange={(prompt) => patchQuestion(q.id, { prompt })}
                    max={900}
                  />
                  {q.options.map((o, oi) => (
                    <div className="editor-option" key={oi}>
                      <Field
                        label={`Answer ${oi + 1}`}
                        value={o.text}
                        onChange={(text) =>
                          patchQuestion(q.id, {
                            options: q.options.map((v, i) =>
                              i === oi ? { ...v, text } : v,
                            ),
                          })
                        }
                        max={500}
                      />
                      <Field
                        label={`Explanation for answer ${oi + 1} (optional)`}
                        value={o.explanation}
                        onChange={(explanation) =>
                          patchQuestion(q.id, {
                            options: q.options.map((v, i) =>
                              i === oi ? { ...v, explanation } : v,
                            ),
                          })
                        }
                        max={1000}
                      />
                    </div>
                  ))}
                  <div className="local-row">
                    <button
                      className="text-button"
                      disabled={q.options.length >= 4}
                      onClick={() =>
                        patchQuestion(q.id, {
                          options: [
                            ...q.options,
                            { text: "", explanation: "" },
                          ],
                        })
                      }
                    >
                      Add answer choice
                    </button>
                    <button
                      className="text-button"
                      disabled={q.options.length <= 2}
                      onClick={() =>
                        patchQuestion(q.id, {
                          options: q.options.slice(0, -1),
                          correctIndex: Math.min(
                            q.correctIndex,
                            q.options.length - 2,
                          ),
                        })
                      }
                    >
                      Remove last choice
                    </button>
                  </div>
                  <label className="local-field">
                    <span>Correct answer</span>
                    <select
                      value={q.correctIndex}
                      onChange={(e) =>
                        patchQuestion(q.id, {
                          correctIndex: Number(e.target.value),
                        })
                      }
                    >
                      {q.options.map((_, i) => (
                        <option value={i} key={i}>
                          Answer {i + 1}
                        </option>
                      ))}
                    </select>
                  </label>
                  <Field
                    label="Hint (optional)"
                    value={q.hint}
                    onChange={(hint) => patchQuestion(q.id, { hint })}
                    max={500}
                  />
                </section>
              ))}
            <button
              className="secondary"
              disabled={draft.questions.length >= 300}
              onClick={() =>
                setDraft((d) => ({
                  ...d,
                  questions: [
                    ...d.questions,
                    {
                      id: crypto.randomUUID(),
                      unitId: unit.id,
                      prompt: "",
                      options: [
                        { text: "", explanation: "" },
                        { text: "", explanation: "" },
                        { text: "", explanation: "" },
                      ],
                      correctIndex: 0,
                      hint: "",
                      citations: [],
                    },
                  ],
                }))
              }
            >
              <Plus size={16} />
              Add practice question
            </button>
            <button
              className="text-button remove-topic"
              disabled={draft.units.length === 1}
              onClick={() => {
                setDraft((d) => ({
                  ...d,
                  units: d.units.filter((u) => u.id !== unit.id),
                  questions: d.questions.filter((q) => q.unitId !== unit.id),
                }));
                setIndex(Math.max(0, index - 1));
              }}
            >
              Remove this topic and its questions
            </button>
          </div>
        </div>
      </fieldset>
      <div className="editor-footer">
        <button className="secondary" disabled={saving} onClick={requestClose}>
          Keep draft & close
        </button>
        <button
          className="secondary"
          onClick={() =>
            downloadJson(
              { guide: draft, problems: recovery.draft?.problems || [] },
              "studystep-editor-draft.json",
            )
          }
        >
          Export draft
        </button>
        <button
          className="text-button"
          disabled={saving}
          onClick={() => setDiscard(true)}
        >
          Discard draft
        </button>
        <button
          className="primary"
          disabled={saving}
          onClick={() => {
            const cleaned = {
              ...draft,
              units: draft.units.map((u) => ({
                ...u,
                keyPoints: u.keyPoints.map((p) => p.trim()).filter(Boolean),
              })),
            };
            // Normalize blank lines before validation without changing saved content.
            try {
              validateLocalGuide(cleaned, data.sources);
              setSaving(true);
              recover
                .flush()
                .then(() => save(editGuide(data, cleaned)))
                .then(() => recover.discard())
                .then(close)
                .catch((e) => setError(readableError(e)))
                .finally(() => setSaving(false));
            } catch (e) {
              setError(readableError(e));
            }
          }}
        >
          {saving ? "Saving…" : "Save study set"}
        </button>
      </div>
    </Dialog>
  );
}
