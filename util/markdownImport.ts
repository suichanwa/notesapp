import { NoteTableData, TextStyleRange } from "../types/app";
import { normalizeSpans } from "./richText";

export interface ImportedBlock {
  type: "text" | "checkbox" | "heading" | "bullet" | "quote" | "table";
  text: string;
  checked?: boolean;
  spans: TextStyleRange[];
  table?: NoteTableData;
}

const TABLE_SEP_RE = /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$/;
const HEADING_RE = /^\s{0,3}(#{1,6})\s+(.+)$/;
const CHECKBOX_RE = /^\s*[-*+]\s+\[([ xX])\]\s*(.*)$/;
const BULLET_RE = /^\s*[-*+•]\s+(.+)$/;
const QUOTE_RE = /^\s*>\s?(.*)$/;
const HR_RE = /^\s*(?:-\s*){3,}$|^\s*(?:\*\s*){3,}$|^\s*(?:_\s*){3,}$/;

/**
 * Unescape common Markdown backslash escapes (e.g. "01\." -> "01.", "\*" -> "*").
 */
function unescapeMarkdown(input: string): string {
  return input.replace(/\\([\\`*_{}[\]()#+\-.!|])/g, "$1");
}

/**
 * Parse inline Markdown formatting into clean text + exact 1:1 TextStyleRange spans.
 * Supports: ***bold italic***, **bold**, __underline/bold__, *italic*, _italic_, ~~strike~~, `code`.
 */
export function parseInlineMarkdown(raw: string): {
  text: string;
  spans: TextStyleRange[];
} {
  const input = unescapeMarkdown(raw);
  let out = "";
  const spans: TextStyleRange[] = [];
  let i = 0;

  while (i < input.length) {
    // ***bold italic***
    if (input.startsWith("***", i)) {
      const end = input.indexOf("***", i + 3);
      if (end !== -1 && end > i + 3) {
        const inner = input.slice(i + 3, end);
        const start = out.length;
        out += inner;
        spans.push({ start, end: out.length, bold: true, italic: true });
        i = end + 3;
        continue;
      }
    }

    // **bold**
    if (input.startsWith("**", i)) {
      const end = input.indexOf("**", i + 2);
      if (end !== -1 && end > i + 2) {
        const inner = input.slice(i + 2, end);
        const start = out.length;
        out += inner;
        spans.push({ start, end: out.length, bold: true });
        i = end + 2;
        continue;
      }
    }

    // ~~strikethrough~~
    if (input.startsWith("~~", i)) {
      const end = input.indexOf("~~", i + 2);
      if (end !== -1 && end > i + 2) {
        const inner = input.slice(i + 2, end);
        const start = out.length;
        out += inner;
        spans.push({ start, end: out.length, strikethrough: true });
        i = end + 2;
        continue;
      }
    }

    // __underline__
    if (input.startsWith("__", i)) {
      const end = input.indexOf("__", i + 2);
      if (end !== -1 && end > i + 2) {
        const inner = input.slice(i + 2, end);
        const start = out.length;
        out += inner;
        spans.push({ start, end: out.length, underline: true });
        i = end + 2;
        continue;
      }
    }

    // `inline code` -> render cleanly without backticks
    if (input[i] === "`") {
      const end = input.indexOf("`", i + 1);
      if (end !== -1 && end > i + 1) {
        const inner = input.slice(i + 1, end);
        out += inner;
        i = end + 1;
        continue;
      }
    }

    // *italic* (avoid matching standalone " * ")
    if (input[i] === "*" && input[i + 1] && input[i + 1] !== " " && input[i + 1] !== "*") {
      const end = input.indexOf("*", i + 1);
      if (end !== -1 && end > i + 1 && input[end - 1] !== " ") {
        const inner = input.slice(i + 1, end);
        const start = out.length;
        out += inner;
        spans.push({ start, end: out.length, italic: true });
        i = end + 1;
        continue;
      }
    }

    // _italic_ (only at word boundaries so snake_case isn't italicized)
    if (
      input[i] === "_" &&
      (i === 0 || /\s|[(\["']/.test(input[i - 1])) &&
      input[i + 1] &&
      input[i + 1] !== " " &&
      input[i + 1] !== "_"
    ) {
      const end = input.indexOf("_", i + 1);
      if (
        end !== -1 &&
        end > i + 1 &&
        input[end - 1] !== " " &&
        (end + 1 === input.length || /[\s.,!?;:)\]"']/.test(input[end + 1]))
      ) {
        const inner = input.slice(i + 1, end);
        const start = out.length;
        out += inner;
        spans.push({ start, end: out.length, italic: true });
        i = end + 1;
        continue;
      }
    }

    // [link text](url) -> keep clean label
    if (input[i] === "[") {
      const closeBracket = input.indexOf("]", i + 1);
      if (
        closeBracket !== -1 &&
        input[closeBracket + 1] === "("
      ) {
        const closeParen = input.indexOf(")", closeBracket + 2);
        if (closeParen !== -1) {
          const label = input.slice(i + 1, closeBracket);
          const start = out.length;
          out += label;
          spans.push({ start, end: out.length, underline: true });
          i = closeParen + 1;
          continue;
        }
      }
    }

    out += input[i];
    i += 1;
  }

  return { text: out, spans: normalizeSpans(spans, out.length) };
}

function splitTableRow(line: string): string[] {
  let trimmed = line.trim();
  if (trimmed.startsWith("|")) trimmed = trimmed.slice(1);
  if (trimmed.endsWith("|")) trimmed = trimmed.slice(0, -1);
  return trimmed.split("|").map((cell) => parseInlineMarkdown(cell.trim()).text);
}

/**
 * Quick heuristic to detect pasted Markdown / ChatGPT formatted text
 * without false-triggering during normal character-by-character typing.
 */
export function looksLikeFormattedMarkdown(text: string): boolean {
  if (!text || text.length < 4) return false;
  const lines = text.replace(/\r\n/g, "\n").split("\n");

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (HEADING_RE.test(line)) return true;
    if (CHECKBOX_RE.test(line)) return true;
    if (TABLE_SEP_RE.test(line) && i > 0 && lines[i - 1].includes("|")) {
      return true;
    }
    if (lines.length >= 2 && BULLET_RE.test(line)) return true;
    if (lines.length >= 2 && QUOTE_RE.test(line)) return true;
  }

  // Inline markdown markers (bold, strikethrough, underline, italic, escaped numbers like 01\.)
  if (/\*\*[^*\n]+\*\*/.test(text)) return true;
  if (/~~[^~\n]+~~/.test(text)) return true;
  if (/__[^_\n]+__/.test(text)) return true;
  if (/(?:^|[\s(])\*[^*\s][^*\n]*[^*\s]\*(?:$|[\s.,!?;:)])/.test(text)) {
    return true;
  }
  if (/\\\./.test(text)) return true;

  return false;
}

/**
 * Convert raw Markdown / ChatGPT / Notion text into structured NoteEditor blocks.
 */
export function parseMarkdownToBlocks(rawInput: string): ImportedBlock[] {
  const lines = rawInput.replace(/\r\n/g, "\n").split("\n");
  const blocks: ImportedBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Skip blank lines between structured blocks; preserve single paragraph spacing
    if (line.trim() === "") {
      i += 1;
      continue;
    }

    // Horizontal rule -> skip cleanly
    if (HR_RE.test(line)) {
      i += 1;
      continue;
    }

    // Markdown pipe table: header row + separator row + 0+ body rows
    if (
      line.includes("|") &&
      i + 1 < lines.length &&
      TABLE_SEP_RE.test(lines[i + 1])
    ) {
      const headers = splitTableRow(line);
      const rows: string[][] = [];
      i += 2; // skip header & separator
      while (i < lines.length && lines[i].includes("|") && lines[i].trim() !== "") {
        const row = splitTableRow(lines[i]);
        // Pad or trim to match header count
        while (row.length < headers.length) row.push("");
        rows.push(row.slice(0, headers.length));
        i += 1;
      }
      blocks.push({
        type: "table",
        text: headers.join(" | "),
        spans: [],
        table: { headers, rows },
      });
      continue;
    }

    // Heading (# / ## / ### ...)
    const headingMatch = line.match(HEADING_RE);
    if (headingMatch) {
      const parsed = parseInlineMarkdown(headingMatch[2].trim());
      blocks.push({
        type: "heading",
        text: parsed.text,
        spans: parsed.spans,
      });
      i += 1;
      continue;
    }

    // Checkbox (- [ ] / - [x])
    const checkMatch = line.match(CHECKBOX_RE);
    if (checkMatch) {
      const parsed = parseInlineMarkdown(checkMatch[2].trim());
      blocks.push({
        type: "checkbox",
        checked: checkMatch[1].toLowerCase() === "x",
        text: parsed.text,
        spans: parsed.spans,
      });
      i += 1;
      continue;
    }

    // Bullet (* / - / +)
    const bulletMatch = line.match(BULLET_RE);
    if (bulletMatch) {
      const parsed = parseInlineMarkdown(bulletMatch[1].trim());
      blocks.push({
        type: "bullet",
        text: parsed.text,
        spans: parsed.spans,
      });
      i += 1;
      continue;
    }

    // Quote (> ...)
    const quoteMatch = line.match(QUOTE_RE);
    if (quoteMatch) {
      const parsed = parseInlineMarkdown(quoteMatch[1].trim());
      blocks.push({
        type: "quote",
        text: parsed.text,
        spans: parsed.spans,
      });
      i += 1;
      continue;
    }

    // Normal paragraph line (merge consecutive plain lines in same paragraph)
    const parsed = parseInlineMarkdown(line);
    const prev = blocks[blocks.length - 1];
    if (prev && prev.type === "text" && i > 0 && lines[i - 1].trim() !== "") {
      const offset = prev.text.length + 1;
      prev.text = `${prev.text}\n${parsed.text}`;
      prev.spans = normalizeSpans(
        [
          ...prev.spans,
          ...parsed.spans.map((sp) => ({
            ...sp,
            start: sp.start + offset,
            end: sp.end + offset,
          })),
        ],
        prev.text.length
      );
    } else {
      blocks.push({
        type: "text",
        text: parsed.text,
        spans: parsed.spans,
      });
    }
    i += 1;
  }

  return blocks.length > 0
    ? blocks
    : [{ type: "text", text: "", spans: [] }];
}
