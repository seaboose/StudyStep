import { useEffect, useState } from "react";
import type { Attempt, Workspace } from "../lib/study";
export function usePractice(
  data: Workspace,
  update: (fn: (current: Workspace) => Workspace) => void,
) {
  const [hinted, setHinted] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const question =
    data.guide?.questions[data.currentQuestion] || data.guide?.questions[0];
  const attempt = question
    ? [...data.attempts].reverse().find((a) => a.questionId === question.id)
    : undefined;
  useEffect(() => {
    setHinted(false);
    setSelected(null);
  }, [
    data.currentQuestion,
    data.currentUnit,
    data.generatedAt,
    data.attempts.length === 0,
  ]);
  function answer(reveal = false) {
    if (!question || attempt || (!reveal && selected === null)) return;
    const a: Attempt = {
      questionId: question.id,
      selected: reveal ? null : selected,
      hinted: hinted || data.hintUsed.includes(question.id),
      revealed: reveal,
      at: new Date().toISOString(),
    };
    update((d) => ({ ...d, attempts: [...d.attempts, a] }));
  }

  function showHint() {
    if (!question) return;
    setHinted(true);
    update((d) => ({
      ...d,
      hintUsed: d.hintUsed.includes(question.id)
        ? d.hintUsed
        : [...d.hintUsed, question.id],
    }));
  }
  return { question, attempt, hinted, selected, setSelected, showHint, answer };
}
