import { Fragment, type ReactNode } from 'react';

interface AIMessageTextProps {
  text: string;
  invert?: boolean;
}

function renderInline(line: string, invert: boolean): ReactNode[] {
  const tokens = line.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith('`') && token.endsWith('`') && token.length >= 2) {
      return (
        <code
          key={idx}
          className={`px-1.5 py-0.5 rounded text-[0.88em] font-mono ${
            invert ? 'bg-white/15 text-white' : 'bg-[#EAF0EB] text-[#1D3729]'
          }`}
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    if (token.startsWith('**') && token.endsWith('**') && token.length >= 4) {
      return (
        <strong
          key={idx}
          className={invert ? 'font-bold text-white' : 'font-bold text-[#0F1813]'}
        >
          {token.slice(2, -2)}
        </strong>
      );
    }
    return <Fragment key={idx}>{token}</Fragment>;
  });
}

export function AIMessageText({ text, invert = false }: AIMessageTextProps) {
  if (!text) return null;

  const blocks = text.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-2.5 text-[14px] sm:text-[14.5px] leading-[1.6] break-words">
      {blocks.map((block, bIdx) => {
        if (block.startsWith('```') && block.endsWith('```')) {
          const inner = block.slice(3, -3).replace(/^[a-zA-Z0-9_-]+\n/, '');
          return (
            <pre
              key={bIdx}
              className={`rounded-xl p-3 overflow-x-auto text-[12.5px] font-mono leading-relaxed ${
                invert
                  ? 'bg-black/30 text-white border border-white/15'
                  : 'bg-[#0F1813] text-[#EEF4EF]'
              }`}
            >
              <code>{inner}</code>
            </pre>
          );
        }

        const lines = block.split('\n');
        const elements: ReactNode[] = [];
        let listItems: { ordered: boolean; text: string }[] = [];

        const flushList = (keyBase: string) => {
          if (listItems.length === 0) return;
          const ordered = listItems[0].ordered;
          const Tag = ordered ? 'ol' : 'ul';
          elements.push(
            <Tag
              key={`list-${keyBase}`}
              className={`space-y-1.5 pl-5 ${
                ordered ? 'list-decimal' : 'list-disc'
              }`}
            >
              {listItems.map((item, lIdx) => (
                <li key={lIdx}>{renderInline(item.text, invert)}</li>
              ))}
            </Tag>
          );
          listItems = [];
        };

        lines.forEach((rawLine, lIdx) => {
          const line = rawLine.trimEnd();
          const trimmed = line.trim();

          if (!trimmed) {
            flushList(`${bIdx}-${lIdx}`);
            return;
          }

          const ulMatch = /^[-*•]\s+(.*)$/.exec(trimmed);
          const olMatch = /^\d+[.)]\s+(.*)$/.exec(trimmed);

          if (ulMatch) {
            if (listItems.length > 0 && listItems[0].ordered) {
              flushList(`${bIdx}-${lIdx}-switch`);
            }
            listItems.push({ ordered: false, text: ulMatch[1] });
            return;
          }

          if (olMatch) {
            if (listItems.length > 0 && !listItems[0].ordered) {
              flushList(`${bIdx}-${lIdx}-switch`);
            }
            listItems.push({ ordered: true, text: olMatch[1] });
            return;
          }

          flushList(`${bIdx}-${lIdx}`);

          const headingMatch = /^#{1,4}\s+(.*)$/.exec(trimmed);
          if (headingMatch) {
            elements.push(
              <p
                key={`h-${bIdx}-${lIdx}`}
                className={`font-bold text-[15px] pt-1 ${
                  invert ? 'text-white' : 'text-[#0F1813]'
                }`}
              >
                {renderInline(headingMatch[1], invert)}
              </p>
            );
            return;
          }

          elements.push(
            <p key={`p-${bIdx}-${lIdx}`}>{renderInline(trimmed, invert)}</p>
          );
        });

        flushList(`${bIdx}-end`);

        return <Fragment key={bIdx}>{elements}</Fragment>;
      })}
    </div>
  );
}
