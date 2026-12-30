import type { Citation, Guide, Source } from "./study";

export function resolveCitation(sources: Source[], citation: Citation) {
  for (const source of sources) {
    const passage = source.passages.find((p) => p.id === citation.passageId);
    if (passage) return { source, passage };
  }
}

export function guideMarkdown(
  guide: Guide,
  sources: Source[],
  generatedAt: string | number,
) {
  const lines = [
    `# ${guide.title}`,
    "",
    `Generated ${new Date(generatedAt).toLocaleDateString()}. Study material; check against your sources.`,
    "",
  ];
  const refs = (items: Citation[]) => {
    for (const c of items) {
      const ref = resolveCitation(sources, c);
      if (!ref)
        throw new Error(
          "A source passage is missing. Reopen the original material before exporting.",
        );
      const { source: s, passage: p } = ref;
      lines.push(`Source: ${s.name} — ${p.label}`, `> ${c.quote}`, "");
    }
  };
  for (const u of guide.units) {
    lines.push(
      `## ${u.title}`,
      u.objective,
      "",
      u.explanation,
      "",
      u.detail,
      "",
      ...u.keyPoints.map((p) => `- ${p}`),
      "",
      u.example,
      u.misconception,
      "",
      `Recall: ${u.recallPrompt}`,
      `Reference answer: ${u.recallAnswer}`,
      "",
    );
    refs(u.citations);
  }
  lines.push("## Practice", "");
  for (const q of guide.questions) {
    lines.push(
      q.prompt,
      ...q.options.map((o, i) => `${String.fromCharCode(65 + i)}. ${o.text}`),
      `Answer: ${String.fromCharCode(65 + q.correctIndex)}`,
      ...q.options.map((o) => o.explanation),
      "",
    );
    refs(q.citations);
  }
  if (guide.gaps.length)
    lines.push("## Material gaps", ...guide.gaps.map((g) => `- ${g}`));
  return lines.join("\n");
}
