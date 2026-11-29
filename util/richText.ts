import { TextStyleRange } from "../types/app";

export interface InlineStyleAttrs {
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strikethrough?: boolean;
  color?: string | null;
}

export interface StyledSegment {
  text: string;
  attrs: InlineStyleAttrs;
}

function hasAnyAttr(attrs: InlineStyleAttrs): boolean {
  return Boolean(
    attrs.bold ||
      attrs.italic ||
      attrs.underline ||
      attrs.strikethrough ||
      attrs.color
  );
}

function sameAttrs(a: InlineStyleAttrs, b: InlineStyleAttrs): boolean {
  return (
    Boolean(a.bold) === Boolean(b.bold) &&
    Boolean(a.italic) === Boolean(b.italic) &&
    Boolean(a.underline) === Boolean(b.underline) &&
    Boolean(a.strikethrough) === Boolean(b.strikethrough) &&
    (a.color ?? null) === (b.color ?? null)
  );
}

function cleanAttrs(attrs: InlineStyleAttrs): InlineStyleAttrs {
  const out: InlineStyleAttrs = {};
  if (attrs.bold) out.bold = true;
  if (attrs.italic) out.italic = true;
  if (attrs.underline) out.underline = true;
  if (attrs.strikethrough) out.strikethrough = true;
  if (attrs.color) out.color = attrs.color;
  return out;
}

export function normalizeSpans(
  spans: TextStyleRange[],
  textLength: number
): TextStyleRange[] {
  if (textLength <= 0 || spans.length === 0) return [];

  const clamped = spans
    .map((s) => ({
      ...cleanAttrs(s),
      start: Math.max(0, Math.min(textLength, s.start)),
      end: Math.max(0, Math.min(textLength, s.end)),
    }))
    .filter((s) => s.end > s.start && hasAnyAttr(s))
    .sort((a, b) => a.start - b.start || a.end - b.end);

  if (clamped.length === 0) return [];

  const merged: TextStyleRange[] = [];
  for (const span of clamped) {
    const prev = merged[merged.length - 1];
    if (prev && prev.end === span.start && sameAttrs(prev, span)) {
      prev.end = span.end;
    } else {
      merged.push({ ...span });
    }
  }
  return merged;
}

export function isStyleActiveInRange(
  spans: TextStyleRange[],
  start: number,
  end: number,
  key: "bold" | "italic" | "underline" | "strikethrough"
): boolean {
  if (end <= start) return false;
  let covered = start;
  const sorted = [...spans].sort((a, b) => a.start - b.start);

  for (const span of sorted) {
    if (span.end <= covered) continue;
    if (span.start > covered) return false;
    if (!span[key]) return false;
    covered = Math.min(end, span.end);
    if (covered >= end) return true;
  }
  return covered >= end;
}

export function getColorInRange(
  spans: TextStyleRange[],
  start: number,
  end: number
): string | null {
  if (end <= start) return null;
  for (const span of spans) {
    if (span.start <= start && span.end >= end) {
      return span.color ?? null;
    }
  }
  return null;
}

export function applyStyleToRange(
  spans: TextStyleRange[],
  start: number,
  end: number,
  patch: Partial<InlineStyleAttrs>,
  textLength: number
): TextStyleRange[] {
  const s = Math.max(0, Math.min(textLength, start));
  const e = Math.max(0, Math.min(textLength, end));
  if (e <= s) return normalizeSpans(spans, textLength);

  // Build atomic boundaries across [0, textLength]
  const points = new Set<number>([s, e]);
  for (const sp of spans) {
    const spStart = Math.max(0, Math.min(textLength, sp.start));
    const spEnd = Math.max(0, Math.min(textLength, sp.end));
    if (spEnd > spStart) {
      points.add(spStart);
      points.add(spEnd);
    }
  }
  const sortedPoints = Array.from(points).sort((a, b) => a - b);

  const next: TextStyleRange[] = [];
  for (let i = 0; i < sortedPoints.length - 1; i++) {
    const segStart = sortedPoints[i];
    const segEnd = sortedPoints[i + 1];
    if (segEnd <= segStart) continue;

    // Collect existing attrs on this segment
    let attrs: InlineStyleAttrs = {};
    for (const sp of spans) {
      if (sp.start <= segStart && sp.end >= segEnd) {
        attrs = { ...attrs, ...cleanAttrs(sp) };
      }
    }

    // Apply patch if segment lies within [s, e]
    if (segStart >= s && segEnd <= e) {
      attrs = cleanAttrs({ ...attrs, ...patch });
    }

    if (hasAnyAttr(attrs)) {
      next.push({ start: segStart, end: segEnd, ...attrs });
    }
  }

  return normalizeSpans(next, textLength);
}

export function adjustSpansForTextChange(
  oldText: string,
  newText: string,
  spans: TextStyleRange[],
  typingStyle: InlineStyleAttrs
): TextStyleRange[] {
  if (oldText === newText) return spans;
  if (newText.length === 0) return [];

  // Find minimal common prefix & suffix
  let prefix = 0;
  const minLen = Math.min(oldText.length, newText.length);
  while (prefix < minLen && oldText[prefix] === newText[prefix]) {
    prefix += 1;
  }

  let suffix = 0;
  while (
    suffix < minLen - prefix &&
    oldText[oldText.length - 1 - suffix] ===
      newText[newText.length - 1 - suffix]
  ) {
    suffix += 1;
  }

  const oldChangeEnd = oldText.length - suffix;
  const newChangeEnd = newText.length - suffix;
  const delta = newText.length - oldText.length;

  const adjusted: TextStyleRange[] = [];

  for (const sp of spans) {
    const attrs = cleanAttrs(sp);
    if (!hasAnyAttr(attrs)) continue;

    if (sp.end <= prefix) {
      // Strictly before edit
      adjusted.push({ ...attrs, start: sp.start, end: sp.end });
    } else if (sp.start >= oldChangeEnd) {
      // Strictly after edit
      adjusted.push({
        ...attrs,
        start: sp.start + delta,
        end: sp.end + delta,
      });
    } else if (sp.start < prefix && sp.end > oldChangeEnd) {
      // Edit happened strictly inside this span
      if (hasAnyAttr(typingStyle) && newChangeEnd > prefix) {
        // Split around inserted text if typingStyle overrides
        adjusted.push({ ...attrs, start: sp.start, end: prefix });
        adjusted.push({
          ...attrs,
          start: newChangeEnd,
          end: sp.end + delta,
        });
      } else {
        adjusted.push({ ...attrs, start: sp.start, end: sp.end + delta });
      }
    } else if (sp.start < prefix && sp.end <= oldChangeEnd) {
      // Left overlap: keep untouched prefix part
      adjusted.push({ ...attrs, start: sp.start, end: prefix });
    } else if (sp.start >= prefix && sp.end > oldChangeEnd) {
      // Right overlap: keep untouched suffix part
      adjusted.push({
        ...attrs,
        start: newChangeEnd,
        end: sp.end + delta,
      });
    }
    // Else: span was completely replaced/deleted
  }

  // Apply active typingStyle to newly inserted characters
  if (newChangeEnd > prefix && hasAnyAttr(typingStyle)) {
    adjusted.push({
      ...cleanAttrs(typingStyle),
      start: prefix,
      end: newChangeEnd,
    });
  }

  return normalizeSpans(adjusted, newText.length);
}

export function segmentTextWithSpans(
  text: string,
  spans?: TextStyleRange[]
): StyledSegment[] {
  if (!text) return [];
  if (!spans || spans.length === 0) {
    return [{ text, attrs: {} }];
  }

  const normalized = normalizeSpans(spans, text.length);
  if (normalized.length === 0) {
    return [{ text, attrs: {} }];
  }

  const segments: StyledSegment[] = [];
  let cursor = 0;

  for (const sp of normalized) {
    if (sp.start > cursor) {
      segments.push({ text: text.slice(cursor, sp.start), attrs: {} });
    }
    segments.push({
      text: text.slice(sp.start, sp.end),
      attrs: cleanAttrs(sp),
    });
    cursor = sp.end;
  }

  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor), attrs: {} });
  }

  return segments;
}
