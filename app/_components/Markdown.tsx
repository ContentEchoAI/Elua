import Link from 'next/link';
import type { ReactNode } from 'react';

/**
 * Tiny, dependency-free renderer for the markdown subset used in /content:
 * headings, paragraphs, bullet/numbered lists, blockquotes, tables, rules,
 * **bold**, *italic*, `code` and [links](/path). A paragraph that is only a
 * bold link (**[Label](/path)**) is rendered as a call-to-action button.
 */

function linkEl(label: string, href: string, key: string, className: string) {
  if (href.startsWith('/') || href.startsWith('#')) {
    if (href.startsWith('#')) {
      return (
        <a key={key} href={href} className={className}>
          {label}
        </a>
      );
    }
    return (
      <Link key={key} href={href} className={className}>
        {label}
      </Link>
    );
  }
  return (
    <a key={key} href={href} className={className}>
      {label}
    </a>
  );
}

const LINK_CLASS =
  'font-semibold text-[#F2705B] underline underline-offset-2 hover:text-[#ff8a76]';

function inline(text: string, keyPrefix = 'i'): ReactNode[] {
  const out: ReactNode[] = [];
  const re =
    /(\*\*([^*]+)\*\*)|(\*([^*]+)\*)|(`([^`]+)`)|(\[([^\]]+)\]\(([^)]+)\))/g;
  let last = 0;
  let n = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const key = `${keyPrefix}-${n++}`;
    if (m[1]) {
      out.push(
        <strong key={key} className="font-semibold text-[#F6F1E7]">
          {inline(m[2], key)}
        </strong>
      );
    } else if (m[3]) {
      out.push(<em key={key}>{inline(m[4], key)}</em>);
    } else if (m[5]) {
      out.push(
        <code key={key} className="rounded bg-white/10 px-1 py-0.5 text-[0.9em]">
          {m[6]}
        </code>
      );
    } else {
      out.push(linkEl(m[8], m[9], key, LINK_CLASS));
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

function splitRow(line: string) {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((c) => c.trim());
}

export default function Markdown({ source }: { source: string }) {
  const lines = source.split('\n');
  const blocks: ReactNode[] = [];
  let i = 0;
  let k = 0;

  while (i < lines.length) {
    const line = lines[i];
    const key = `b${k++}`;

    if (!line.trim()) {
      i++;
      continue;
    }

    if (/^---+$/.test(line.trim())) {
      blocks.push(<hr key={key} className="my-8 border-[#F6F1E7]/10" />);
      i++;
      continue;
    }

    const h = line.match(/^(#{1,3})\s+(.*)$/);
    if (h) {
      const level = h[1].length;
      const content = inline(h[2], key);
      if (level === 1) {
        blocks.push(
          <h1
            key={key}
            className="font-serif text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl"
          >
            {content}
          </h1>
        );
      } else if (level === 2) {
        blocks.push(
          <h2
            key={key}
            className="mt-12 font-serif text-2xl font-semibold tracking-tight sm:text-3xl"
          >
            {content}
          </h2>
        );
      } else {
        blocks.push(
          <h3 key={key} className="mt-8 text-lg font-semibold">
            {content}
          </h3>
        );
      }
      i++;
      continue;
    }

    // table
    if (line.trim().startsWith('|') && /^\s*\|?[\s:|-]+\|?\s*$/.test(lines[i + 1] ?? '')) {
      const head = splitRow(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(splitRow(lines[i]));
        i++;
      }
      blocks.push(
        <div key={key} className="my-6 overflow-x-auto rounded-xl border border-[#F6F1E7]/10">
          <table className="w-full min-w-[32rem] border-collapse text-left text-sm">
            <thead className="bg-white/5">
              <tr>
                {head.map((c, ci) => (
                  <th key={ci} className="px-4 py-3 font-semibold">
                    {inline(c, `${key}h${ci}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, ri) => (
                <tr key={ri} className="border-t border-[#F6F1E7]/10">
                  {r.map((c, ci) => (
                    <td key={ci} className="px-4 py-3 text-[#F6F1E7]/80">
                      {inline(c, `${key}r${ri}c${ci}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // blockquote (consecutive "> " lines, one paragraph per line)
    if (line.startsWith('>')) {
      const parts: string[] = [];
      while (i < lines.length && lines[i].startsWith('>')) {
        parts.push(lines[i].replace(/^>\s?/, ''));
        i++;
      }
      blocks.push(
        <blockquote
          key={key}
          className="my-4 space-y-2 rounded-r-xl border-l-4 border-[#F2705B]/70 bg-white/5 px-4 py-3 text-[#F6F1E7]/85"
        >
          {parts
            .filter((p) => p.trim())
            .map((p, pi) => (
              <p key={pi} className="leading-relaxed">
                {inline(p, `${key}q${pi}`)}
              </p>
            ))}
        </blockquote>
      );
      continue;
    }

    // lists
    const ul = /^[-*]\s+/;
    const ol = /^\d+\.\s+/;
    if (ul.test(line) || ol.test(line)) {
      const ordered = ol.test(line);
      const re = ordered ? ol : ul;
      const items: string[] = [];
      while (i < lines.length && re.test(lines[i])) {
        items.push(lines[i].replace(re, ''));
        i++;
      }
      const Tag = ordered ? 'ol' : 'ul';
      blocks.push(
        <Tag
          key={key}
          className={`my-4 space-y-2 pl-6 leading-relaxed text-[#F6F1E7]/85 ${
            ordered ? 'list-decimal' : 'list-disc'
          } marker:text-[#F2705B]`}
        >
          {items.map((it, ii) => (
            <li key={ii}>{inline(it, `${key}l${ii}`)}</li>
          ))}
        </Tag>
      );
      continue;
    }

    // button: a line that is only **[Label](/path)**
    const btn = line.trim().match(/^\*\*\[([^\]]+)\]\(([^)]+)\)\*\*$/);
    if (btn) {
      blocks.push(
        <div key={key} className="my-5">
          {linkEl(
            btn[1],
            btn[2],
            key,
            'inline-block rounded-2xl bg-[#F2705B] px-6 py-4 text-center text-sm font-bold text-white shadow-lg shadow-black/30 transition hover:bg-[#e4614c]'
          )}
        </div>
      );
      i++;
      continue;
    }

    blocks.push(
      <p key={key} className="my-3 leading-relaxed text-[#F6F1E7]/85">
        {inline(line.trim(), key)}
      </p>
    );
    i++;
  }

  return <>{blocks}</>;
}
