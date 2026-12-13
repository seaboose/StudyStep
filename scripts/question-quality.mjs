const normalize = (value) =>
  value
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
export function promptHistory(
  previousQuestions,
  previousItems,
  maxBytes = 2400,
) {
  const result = { previousItems: [], previousQuestions: [] };
  const fits = (value) => Buffer.byteLength(JSON.stringify(value)) <= maxBytes;
  for (const item of [...previousItems].reverse()) {
    const next = { ...result, previousItems: [item, ...result.previousItems] };
    if (fits(next)) result.previousItems = next.previousItems;
  }
  for (const question of [...previousQuestions].reverse()) {
    if (
      result.previousItems.some(
        (item) => normalize(item.question) === normalize(question),
      )
    )
      continue;
    const next = {
      ...result,
      previousQuestions: [question, ...result.previousQuestions],
    };
    if (fits(next)) result.previousQuestions = next.previousQuestions;
  }
  return result;
}
export const normalizedAnswer = (answer) =>
  normalize(answer)
    .replace(/\b(?:a|an|the)\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
export const answerFactKey = (question) =>
  normalizedAnswer(question.options[question.correctIndex].text);
export const repeatsAnswer = (answer, previousItems) =>
  previousItems.some(
    (item) => normalizedAnswer(item.answer) === normalizedAnswer(answer),
  );
export const repeatsNamingAnswer = (answer, previousItems) => {
  const key = normalize(answer)
    .replace(/\b(?:a|an|the)\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return (
    key.split(" ").length <= 5 &&
    previousItems.some(
      (item) =>
        normalize(item.answer)
          .replace(/\b(?:a|an|the)\b/g, " ")
          .replace(/\s+/g, " ")
          .trim() === key,
    )
  );
};
const contentWords = (text) =>
  new Set(
    normalize(text)
      .split(" ")
      .filter(
        (word) =>
          word.length > 2 &&
          !/^(?:the|and|but|for|from|with|into|through|that|this|which|their|may|can|will|was|were|are|has|have|not|only|does)$/.test(
            word,
          ),
      ),
  );
export const repeatsExplanation = (answer, previousItems) => {
  const key = contentWords(answer);
  const known = contentWords(
    previousItems.map((item) => item.answer).join(" "),
  );
  return (
    key.size >= 4 &&
    [...key].filter((word) => known.has(word)).length / key.size >= 0.85
  );
};
export function hasReasoningRelationship(answer, quote) {
  const explicit =
    /\b(?:because|due to|therefore|so that|unless|if)\b/i.test(answer) ||
    normalize(quote).includes(`then ${normalize(answer)}`);
  if (explicit) return true;
  if (
    /\b(?:criterion|defined|refers? to)\b/i.test(answer) ||
    /\b(?:is|are)\s+(?:(?:an?|the)\s+)?(?:type|form|process|stimulus|stimuli|consequence|environmental stimuli|addition|removal|change)\b/i.test(
      answer,
    )
  )
    return false;
  return (
    /\b(?:because|due to|therefore|so that|unless|whereas|unlike|if|causes?|prevents?|blocks?|reduces?|increases?|decreases?|stops?|slows?|interrupts?|depends?|allows?|requires?|supplies?|provides?|produces?)\b/i.test(
      answer,
    ) || normalize(quote).includes(`then ${normalize(answer)}`)
  );
}

// These are conservative shortcut checks, not a semantic difficulty classifier.
// A model's approval cannot override a repeated naming key or conspicuous length cue.
export function questionQualityProblems(question, level, previousItems = []) {
  if (level === "foundation") return [];
  const problems = [];
  const answer = question.options[question.correctIndex].text;
  if (
    level === "explain" &&
    /\b(?:slows?|reduces?|decreases?)\b/i.test(answer) &&
    /\b(?:halts?|ceases?|stops?|no longer occurs?)\b/i.test(question.prompt)
  )
    problems.push(
      "The observation turns a reduced rate into complete cessation. Preserve the source's degree of change; slowing does not establish halting.",
    );
  const causalLink = /\b(?:because|due to|therefore|so that)\b/i;
  if (
    level === "explain" &&
    causalLink.test(answer) &&
    question.options.some(
      (option, i) =>
        i !== question.correctIndex && !causalLink.test(option.text),
    )
  )
    problems.push(
      "A grammatical cue reveals the only explanation. Each distractor must offer a plausible wrong mechanism using an explicit causal link such as because or due to, rather than just restating or denying the observation.",
    );
  if (
    /^(?:Which source excerpt|Why is it that)|(?:A learner claims|Claim):/.test(
      question.prompt,
    ) &&
    repeatsNamingAnswer(
      question.options[question.correctIndex].text,
      previousItems,
    )
  )
    problems.push(
      "This short answer was already tested. Use a new source-supported causal relationship or conditional rule instead of disguising the same definition as harder practice.",
    );
  if (
    level === "explain" &&
    repeatsExplanation(
      question.options[question.correctIndex].text,
      previousItems,
    )
  )
    problems.push(
      "This explanation only recombines previously tested answer content. Use evidence for a new mechanism or a contrast that explains different outcomes.",
    );
  const lengths = question.options.map(
    (option) => normalize(option.text).split(" ").length,
  );
  const correct = lengths[question.correctIndex];
  if (correct >= 7 && lengths.some((length) => length < correct / 2.5))
    problems.push(
      "An option-length cue reveals the key. Write plausible distractors with comparable detail and grammatical structure.",
    );
  return problems;
}
export function repeatsQuestion(prompt, previousQuestions) {
  const current = contentWords(prompt);
  return (
    current.size >= 5 &&
    previousQuestions.some((previous) => {
      const prior = contentWords(previous);
      const union = new Set([...current, ...prior]);
      return (
        [...current].filter((word) => prior.has(word)).length / union.size >=
        0.9
      );
    })
  );
}

export function reasoningProblems(assessment, question, level) {
  if (level === "foundation") return [];
  const problems = [];
  const rule = assessment.ruleQuote?.trim();
  if (
    !rule ||
    rule.length < 12 ||
    !question.citations.some((c) => c.quote.includes(rule))
  )
    problems.push(
      "ruleQuote must be an exact supporting relationship from the cited evidence, not a paraphrase.",
    );
  if (
    !assessment.reasoningSteps?.length ||
    assessment.reasoningSteps.some((s) => !s.trim())
  )
    problems.push(
      "Identify the source-grounded reasoning steps; an operation label alone cannot establish challenge.",
    );
  if (level === "apply") {
    if (
      assessment.scenarioRemovedOperation === "recall" &&
      normalize(assessment.scenarioRemovedAnswer || "") ===
        normalize(question.options[question.correctIndex].text)
    )
      problems.push(
        "Removing the scenario leaves the same recall answer. This is a definition wrapper, not application.",
      );
    const conditionWords = normalize(assessment.changedCondition || "")
      .split(" ")
      .filter(
        (s) =>
          s.length > 3 &&
          !/^(?:learner|claim|incorrect|correct|reasoning|condition|scenario|change|changed|source|question|answer|rather|instead|which|their|would|could|because|explanation)$/.test(
            s,
          ),
      );
    const questionWords = normalize(question.prompt);
    if (
      new Set(conditionWords.filter((word) => questionWords.includes(word)))
        .size < 2
    )
      problems.push(
        "Identify the concrete changed condition in this question, not a generic claim about diagnosing a misconception.",
      );
  }
  return problems;
}
