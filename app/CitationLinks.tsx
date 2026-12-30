import { FileText, ExternalLink } from "lucide-react";
import type { Citation, Source } from "../lib/study";
import { resolveCitation } from "../lib/guide-export";

export function CitationLinks({
  items,
  sources,
  open,
}: {
  items: Citation[];
  sources: Source[];
  open: (citation: Citation) => void;
}) {
  return (
    <div className="citations">
      {items.map((citation, index) => {
        const ref = resolveCitation(sources, citation);
        return (
          <button
            key={citation.passageId + "-" + index}
            onClick={() => open(citation)}
            disabled={!ref}
            title={ref?.source.name}
          >
            <FileText size={13} />
            {ref ? ref.passage.label || "View source" : "Source unavailable"}
            <ExternalLink size={11} />
          </button>
        );
      })}
    </div>
  );
}
