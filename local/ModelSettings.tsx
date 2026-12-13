import { useState, useEffect } from "react";
import { readableError } from "../lib/local-study";
import { Dialog } from "./StudyFields";

type ModelState = {
  connected: boolean;
  ready: boolean;
  model: string;
  models: { name: string; size: number }[];
};
export default function ModelSettings({
  close,
  onReady,
}: {
  close: () => void;
  onReady: (ready: boolean) => void;
}) {
  const [state, setState] = useState<ModelState | null>(null),
    [model, setModel] = useState(""),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  async function refresh() {
    setBusy(true);
    setError("");
    try {
      const r = await fetch("/api/local-model");
      const value = (await r.json()) as ModelState & { error?: string };
      if (!r.ok) throw Error(value.error || "Could not connect to local AI.");
      setState(value);
      setModel(value.model || value.models[0]?.name || "");
      onReady(value.ready);
    } catch (e) {
      setError(readableError(e));
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    void refresh();
  }, []);
  async function choose() {
    setBusy(true);
    try {
      const r = await fetch("/api/local-model", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model }),
      });
      const value = (await r.json()) as ModelState & { error?: string };
      if (!r.ok) throw Error(value.error || "Could not connect to local AI.");
      setState(value);
      onReady(value.ready);
    } catch (e) {
      setError(readableError(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Dialog title="Local AI · optional" close={close}>
      <p>
        Generate study sets using a downloaded model on this computer. No API
        key, account, or paid credits are needed. Manual editing and importing
        always work.
      </p>
      <div className="local-callout">
        <strong>
          {state?.ready
            ? "Connected and ready"
            : state?.connected
              ? "Ollama is running"
              : "Ollama is not connected"}
        </strong>
        <p>
          StudyStep connects only to Ollama on this computer. Cloud models are
          excluded.
        </p>
      </div>
      {error && (
        <p role="alert" className="local-error">
          {error}
        </p>
      )}
      <label className="local-field">
        <span>Downloaded model</span>
        <select value={model} onChange={(e) => setModel(e.target.value)}>
          <option value="">Choose a model</option>
          {state?.models.map((m) => (
            <option key={m.name} value={m.name}>
              {m.name} · {(m.size / 1e9).toFixed(1)} GB
            </option>
          ))}
        </select>
      </label>
      <div className="local-row">
        <button
          className="secondary"
          disabled={busy}
          onClick={() => void refresh()}
        >
          Refresh models
        </button>
        <button
          className="primary"
          disabled={busy || !model}
          onClick={() => void choose()}
        >
          Use this model
        </button>
      </div>
      {state?.ready && (
        <p role="status">
          Ready. Add source material, then choose “Generate study set”.
        </p>
      )}
      <details className="setup-details">
        <summary>Set up or add a model</summary>
        <ol>
          <li>
            Open <strong>Set up local AI.cmd</strong> in the study-app folder.
            It installs Ollama inside this project and downloads Qwen3 4B. The
            initial downloads need internet and several GB of disk space.
          </li>
          <li>
            Restart StudyStep, then refresh this list and select the model.
          </li>
          <li>
            To use an existing Ollama installation instead, start it and
            download a model there. StudyStep will list its installed local
            models.
          </li>
        </ol>
        <p>
          Use short excerpts (up to 12,000 characters) for local generation. It
          can take several minutes. Explanations use source excerpts. Questions
          must pass source checks and a separate model review before an editable
          draft opens. Your current set changes only when you save the draft.
        </p>
        <p>
          Model downloads are free; running them uses your computer’s memory,
          GPU, and electricity. Check model answers against your material.
        </p>
      </details>
    </Dialog>
  );
}
