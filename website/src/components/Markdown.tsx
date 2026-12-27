// Tiny renderer for the tutorial markdown subset (headings, code fences,
// lists, blockquote banners, paragraphs). Renders via React elements only —
// every text node is escaped by React, so no raw HTML is ever injected.
// MIT License.
import { Fragment, type ReactNode } from "react";

function renderInline(text: string, keyBase: string): ReactNode {
  // Supports **bold** and `code` — the subset used by the tutorials.
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).filter(Boolean);
  return parts.map((part, i) => {
    const key = `${keyBase}-${i}`;
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={key}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return <code key={key} className="font-mono text-[0.9em] text-teal-dark">{part.slice(1, -1)}</code>;
    }
    return <Fragment key={key}>{part}</Fragment>;
  });
}

export function Markdown({ source }: { source: string }) {
  const lines = source.split("\n");
  const out: ReactNode[] = [];
  let i = 0;
  let key = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (line.startsWith("```")) {
      const code: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].startsWith("```")) {
        code.push(lines[i]);
        i += 1;
      }
      i += 1; // closing fence
      out.push(
        <pre key={`k${key++}`} className="my-4 overflow-x-auto rounded-lg border-l-4 border-teal bg-[#f4f6f8] p-4 font-mono text-[13px] leading-relaxed text-[#17212b]">
          <code>{code.join("\n")}</code>
        </pre>
      );
      continue;
    }

    const image = line.match(/^!\[(.*)\]\(([\w.-]+)\)$/);
    if (image) {
      out.push(<img key={`k${key++}`} src={`${import.meta.env.BASE_URL}content/books/${image[2]}`} alt={image[1]} loading="lazy" className="my-4 h-auto max-w-full" />);
      i += 1;
      continue;
    }

    if (line.startsWith("> ")) {
      out.push(
        <blockquote key={`k${key++}`} className="my-4 rounded-r-lg border-l-4 border-teal bg-teal-light/60 px-4 py-3 text-sm">
          {renderInline(line.slice(2), `q${key}`)}
        </blockquote>
      );
      i += 1;
      continue;
    }

    if (/^#{1,3} /.test(line)) {
      const level = line.match(/^#+/)![0].length;
      const text = line.replace(/^#+ /, "");
      const cls = level === 1
        ? "mt-8 text-2xl font-bold text-ink"
        : level === 2
          ? "mt-6 text-xl font-bold text-ink"
          : "mt-4 text-lg font-semibold text-ink";
      out.push(<p key={`k${key++}`} className={cls}>{renderInline(text, `h${key}`)}</p>);
      i += 1;
      continue;
    }

    if (/^\d+\. /.test(line) || /^- /.test(line)) {
      const items: string[] = [];
      const ordered = /^\d+\. /.test(line);
      while (i < lines.length && (/^\d+\. /.test(lines[i]) || /^- /.test(lines[i]))) {
        items.push(lines[i].replace(/^(\d+\. |- )/, ""));
        i += 1;
      }
      const ListTag = ordered ? "ol" : "ul";
      out.push(
        <ListTag key={`k${key++}`} className={`my-3 list-inside space-y-1 ${ordered ? "list-decimal" : "list-disc"}`}>
          {items.map((item, idx) => (
            <li key={idx} className="text-[15px] leading-relaxed">{renderInline(item, `li${idx}`)}</li>
          ))}
        </ListTag>
      );
      continue;
    }

    if (line.startsWith("|") && i + 1 < lines.length && /^\|[\s:|-]+\|/.test(lines[i + 1])) {
      // markdown table subset
      const rows: string[][] = [];
      while (i < lines.length && lines[i].startsWith("|")) {
        if (!/^\|[\s:|-]+\|$/.test(lines[i])) {
          rows.push(lines[i].split("|").slice(1, -1).map((c) => c.trim()));
        }
        i += 1;
      }
      const [head, ...body] = rows;
      out.push(
        <div key={`k${key++}`} className="my-4 overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-teal text-left text-white">
                {head?.map((h, idx) => <th key={idx} className="px-3 py-2 font-semibold">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {body.map((r, ri) => (
                <tr key={ri} className={ri % 2 === 0 ? "bg-white" : "bg-mist"}>
                  {r.map((c, ci) => <td key={ci} className="border-t border-[#becfcc] px-3 py-2">{renderInline(c, `tc${ci}`)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    if (line.trim() === "") {
      i += 1;
      continue;
    }

    out.push(
      <p key={`k${key++}`} className="my-3 text-[15px] leading-relaxed">
        {renderInline(line, `p${key}`)}
      </p>
    );
    i += 1;
  }

  return <div className="markdown">{out}</div>;
}
