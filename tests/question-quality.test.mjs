import test from "node:test";
import assert from "node:assert/strict";
import {
  questionQualityProblems,
  reasoningProblems,
  repeatsExplanation,
  repeatsQuestion,
  promptHistory,
  hasReasoningRelationship,
} from "../scripts/question-quality.mjs";
import { validateTransferAssessment } from "../scripts/advanced-generation.mjs";

const quote =
  "A closed valve stops flow to the tank. An open bypass carries water around the valve. Closing the valve does not stop flow through the bypass.";

test("an explanation cannot turn a reduced rate into complete cessation", () => {
  const q = {
    prompt:
      "Why is it that Sugar production halts when electron transport is blocked?",
    options: [
      "Carbon fixation slows because the cycle needs products of the light reactions",
      "Carbon fixation accelerates because the cycle receives more energy from carbon dioxide",
      "Carbon fixation is unchanged because the cycle needs no energy from light reactions",
    ].map((text) => ({ text })),
    correctIndex: 0,
  };
  assert.match(
    questionQualityProblems(q, "explain").join(" "),
    /complete cessation/,
  );
  q.prompt =
    "Why is it that Sugar production slows when electron transport is blocked?";
  assert.deepEqual(questionQualityProblems(q, "explain"), []);
  q.options[1].text =
    "Carbon fixation accelerates even when light reactions cannot supply the usual products";
  assert.match(
    questionQualityProblems(q, "explain").join(" "),
    /only explanation/,
  );
});
const question = {
  prompt:
    "A learner claims: “With the bypass open, closing the valve stops all water reaching the tank”. Which source excerpt best corrects their reasoning?",
  options: [
    "Closing the valve does not stop flow through the bypass",
    "Closing the valve stops flow through every available route",
    "Opening the bypass stops flow through every available route",
  ].map((text) => ({ text })),
  correctIndex: 0,
  citations: [{ quote }],
};
const review = {
  otherAnswerIndices: [],
  optionAuditReason: "Neither alternative supplies another valid answer.",
  answerFitReason: "The bypass still carries water even with the valve closed.",
  answerFitsQuestion: true,
  challengeReason: "Combine the separate valve and bypass conditions.",
  cognitiveOperation: "application",
  changedCondition: "The bypass is open while the valve closes",
  scenarioEssential: true,
  noveltyReason: "Requires reasoning about two independent paths.",
  newQuestion: "new",
  ruleQuote: "Closing the valve does not stop flow through the bypass.",
  reasoningSteps: [
    "The open bypass supplies a route around the closed valve, so the valve cannot stop every path.",
  ],
  scenarioRemovedOperation: "uncertain",
  scenarioRemovedAnswer: "",
};

test("an independent audit finding another valid answer prevents acceptance", () => {
  assert.match(
    validateTransferAssessment(
      {
        ...review,
        otherAnswerIndices: [1],
        optionAuditReason:
          "The alternative paraphrases the same causal mechanism",
      },
      "apply",
      false,
      question,
    ).join(" "),
    /Another option also answers/,
  );
});

test("grounded application can pass while a confident definition wrapper fails its removal test", () => {
  assert.deepEqual(
    validateTransferAssessment(review, "apply", false, question),
    [],
  );
  const wrapper = {
    ...review,
    scenarioRemovedOperation: "recall",
    scenarioRemovedAnswer: question.options[0].text,
  };
  assert.match(
    validateTransferAssessment(wrapper, "apply", false, question).join(" "),
    /definition wrapper/,
  );
});
test("a model cannot approve a fabricated supporting rule, empty inference, or generic changed condition", () => {
  for (const changes of [
    { ruleQuote: "A closed valve stops every path to the tank." },
    { reasoningSteps: [] },
    { changedCondition: "The learner has an incorrect causal explanation" },
  ]) {
    const raw = { ...review, ...changes };
    assert.ok(reasoningProblems(raw, question, "apply").length);
    assert.throws(() =>
      validateTransferAssessment(
        { ...review, ruleQuote: undefined },
        "apply",
        false,
        question,
      ),
    );
  }
});
test("rewording a previously tested short answer cannot establish harder practice", () => {
  const q = {
    ...question,
    options: [
      "positive reinforcement",
      "negative punishment",
      "negative reinforcement",
    ].map((text) => ({ text })),
  };
  const previous = [
    {
      question: "What is adding a reward to increase a behavior called?",
      answer: "Positive reinforcement",
    },
  ];
  assert.match(
    questionQualityProblems(q, "apply", previous).join(" "),
    /already tested/,
  );
  assert.deepEqual(questionQualityProblems(q, "foundation", previous), []);
  assert.deepEqual(
    questionQualityProblems(
      { ...q, prompt: "Which outlet is selected before the seal breaks?" },
      "apply",
      previous,
    ),
    [],
  );
});
test("a long source key cannot be singled out by two terse distractors", () => {
  const q = {
    ...question,
    options: [
      question.options[0],
      { text: "evaporation" },
      { text: "gravity" },
    ],
  };
  assert.match(
    questionQualityProblems(q, "explain").join(" "),
    /option-length cue/,
  );
  assert.deepEqual(questionQualityProblems(question, "apply"), []);
});

test("an explanation cannot merely combine two previously tested definition clauses", () => {
  const previous = [
    { answer: "behavior may increase through reinforcement" },
    { answer: "decrease through punishment or extinction" },
  ];
  assert.equal(
    repeatsExplanation(
      "may increase through reinforcement or decrease through punishment or extinction",
      previous,
    ),
    true,
  );
  assert.equal(
    repeatsExplanation(
      "Unrewarded responses during intermittent training make a missing reward less informative",
      previous,
    ),
    false,
  );
});

test("reordering a scenario's words cannot create a second question in a batch", () => {
  const first =
    "Which source excerpt best explains why Sugar production slows despite abundant carbon dioxide when electron transport is blocked?";
  const second =
    "Which source excerpt best explains why Sugar production slows when electron transport is blocked despite abundant carbon dioxide?";
  assert.equal(repeatsQuestion(second, [first]), true);
  assert.equal(
    repeatsQuestion("Why is water splitting needed to release oxygen?", [
      first,
    ]),
    false,
  );
});

test("model history fits a byte budget without clipping questions or duplicating known prompts", () => {
  const pairs = Array.from({ length: 12 }, (_, i) => ({
    question: `Question ${i} ` + "condition ".repeat(20),
    answer: `Answer ${i} ` + "mechanism ".repeat(12),
  }));
  const history = promptHistory(
    pairs.map((p) => p.question),
    pairs,
    1200,
  );
  assert(Buffer.byteLength(JSON.stringify(history)) <= 1200);
  assert(history.previousItems.length > 0);
  assert(
    history.previousItems.some((p) => p.question === pairs.at(-1).question),
  );
  assert(
    history.previousItems.every((p) =>
      pairs.some(
        (original) =>
          original.question === p.question && original.answer === p.answer,
      ),
    ),
  );
  assert(
    history.previousQuestions.every(
      (q) => !history.previousItems.some((p) => p.question === q),
    ),
  );
});

test("a definition in a causal paragraph is not itself an explanatory answer", () => {
  assert.equal(
    hasReasoningRelationship(
      "Reinforcements are environmental stimuli that increase behaviors, whereas punishments decrease behaviors",
      "Reinforcements increase behavior whereas punishments decrease it.",
    ),
    false,
  );
  assert.equal(
    hasReasoningRelationship(
      "Neither reinforcement nor extinction need to be deliberate",
      "A child reads because it is fun.",
    ),
    false,
  );
  const clause =
    "the parents' decision to ignore reading will not remove its intrinsic reward";
  assert.equal(
    hasReasoningRelationship(clause, "If reading is fun, then " + clause + "."),
    true,
  );
  assert.equal(
    hasReasoningRelationship(
      "Blocking electron transport reduces ATP production",
      "Light reactions supply ATP.",
    ),
    true,
  );
});
