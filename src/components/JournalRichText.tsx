import React from 'react';
import { journalDisplayText, parseJournalMarkdown, type JournalMdSpan } from '../utils/journalInsights';
import type { JournalEntry } from '../types';

// [v7.7.13] Markdown-lite rendering: headings, **bold**, *italic*,
// - lists. [v7.7.23] - [ ] checklists, > quotes, [label](https://…)
// links. Rendered as React nodes only — never HTML — so entry text
// cannot inject markup (no XSS surface); link hrefs are http(s)
// only, enforced by the parser.
const renderSpans = (spans: JournalMdSpan[]) =>
  spans.map((s, j) =>
    s.href ? (
      <a key={j} href={s.href} target="_blank" rel="noopener noreferrer"
        className="font-bold text-violet-700 underline underline-offset-2 break-all">
        {s.text}
      </a>
    ) : s.underline ? (
      <u key={j} data-journal-underline="true" className={`underline underline-offset-2${s.bold ? ' font-black' : ''}${s.italic ? ' italic' : ''}`}>{s.text}</u>
    )
    : s.bold ? <strong key={j}>{s.text}</strong>
    : s.italic ? <em key={j}>{s.text}</em>
    : <span key={j}>{s.text}</span>,
  );

export const JournalRichText: React.FC<{ entry: Pick<JournalEntry, 'text'>; className?: string }> = ({ entry, className }) => {
  const lines = parseJournalMarkdown(journalDisplayText(entry));
  return (
    <div className={className} data-journal-rich-text="true">
      {lines.map((line, i) => {
        if (line.kind === 'blank') return <div key={i} className="h-2" />;
        const spans = renderSpans(line.spans);
        if (line.kind === 'h1') return <p key={i} className="text-base font-black text-slate-900">{spans}</p>;
        if (line.kind === 'h2') return <p key={i} className="text-sm font-black text-slate-900">{spans}</p>;
        if (line.kind === 'li') return <p key={i} className="flex gap-1.5"><span aria-hidden="true">•</span><span className="min-w-0 break-words">{spans}</span></p>;
        if (line.kind === 'check') return (
          <p key={i} className="flex gap-1.5">
            <span aria-hidden="true">{line.checked ? '☑' : '☐'}</span>
            <span className={`min-w-0 break-words ${line.checked ? 'text-slate-400 line-through' : ''}`}>{spans}</span>
          </p>
        );
        if (line.kind === 'quote') return (
          <blockquote key={i} className="border-l-4 border-violet-200 pl-3 italic text-slate-600">
            <span className="break-words">{spans}</span>
          </blockquote>
        );
        return <p key={i} className="whitespace-pre-wrap break-words">{spans}</p>;
      })}
    </div>
  );
};
