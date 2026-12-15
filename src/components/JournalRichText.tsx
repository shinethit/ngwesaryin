import React from 'react';
import { journalDisplayText, parseJournalMarkdown } from '../utils/journalInsights';
import type { JournalEntry } from '../types';

// [v7.7.13] Markdown-lite rendering: headings, **bold**, *italic*,
// - lists. Rendered as React nodes only — never HTML — so entry
// text cannot inject markup (no XSS surface).
export const JournalRichText: React.FC<{ entry: Pick<JournalEntry, 'text'>; className?: string }> = ({ entry, className }) => {
  const lines = parseJournalMarkdown(journalDisplayText(entry));
  return (
    <div className={className} data-journal-rich-text="true">
      {lines.map((line, i) => {
        if (line.kind === 'blank') return <div key={i} className="h-2" />;
        const spans = line.spans.map((s, j) =>
          s.bold ? <strong key={j}>{s.text}</strong> : s.italic ? <em key={j}>{s.text}</em> : <span key={j}>{s.text}</span>,
        );
        if (line.kind === 'h1') return <p key={i} className="text-base font-black text-slate-900">{spans}</p>;
        if (line.kind === 'h2') return <p key={i} className="text-sm font-black text-slate-900">{spans}</p>;
        if (line.kind === 'li') return <p key={i} className="flex gap-1.5"><span aria-hidden="true">•</span><span className="min-w-0 break-words">{spans}</span></p>;
        return <p key={i} className="whitespace-pre-wrap break-words">{spans}</p>;
      })}
    </div>
  );
};
