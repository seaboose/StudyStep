import assert from "node:assert/strict";
import { validateReview } from "../scripts/generation-quality.mjs";

// Fixed inputs keep this check independent of model output.
const quote = "Guard cells regulate the opening and closing of stomata.";
const items = [{
  id: "question-0",
  type: "multiple-choice question",
  expectedAnswer: 0,
  content: {
    prompt: "Which cells regulate the opening and closing of stomata?",
    options: ["Guard cells", "Roots", "Flowers"],
  },
  evidence: [quote],
}];
const supported = { checks: [{
  id: "question-0",
  verdict: "supported",
  answerIndex: 0,
  reason: "The source directly names these cells.",
  supportingQuote: quote,
  optionChecks: Object.fromEntries(items[0].content.options.map((_, index) => [
    String(index),
    { verdict: index === 0 ? "answers" : "does_not_answer", reason: "Check the cells named in the source." },
  ])),
}] };
assert.deepEqual(validateReview(supported, items), []);
const fabricated = structuredClone(supported);
fabricated.checks[0].supportingQuote = "Guard cells regulate all plant transport.";
const rejected = validateReview(fabricated, items);
assert.ok(rejected.some((problem) => problem.includes("exact supporting")));
console.log(JSON.stringify({ source: quote, fabricatedQuote: fabricated.checks[0].supportingQuote, rejected }));
