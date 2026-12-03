import {
  $createRangeSelection,
  $createTextNode,
  $getRoot,
  $getSelection,
  $isElementNode,
  $isRangeSelection,
  $setSelection,
  type ElementNode,
  type PointType,
} from 'lexical';
import { findTimeTokens } from '../../lib/parse-task-title';
import { $createTimeTokenNode, $isTimeTokenNode } from './time-token-node';

export const SYNC_TAG = 'time-token-sync';

type Segment = {
  text: string;
  isToken: boolean;
};

function toSegments(text: string): Segment[] {
  const segments: Segment[] = [];
  let cursor = 0;
  for (const { start, end } of findTimeTokens(text)) {
    if (start > cursor) segments.push({ text: text.slice(cursor, start), isToken: false });
    segments.push({ text: text.slice(start, end), isToken: true });
    cursor = end;
  }
  if (cursor < text.length) segments.push({ text: text.slice(cursor), isToken: false });
  return segments;
}

function $getParagraph() {
  const paragraph = $getRoot().getFirstChild();
  return $isElementNode(paragraph) ? paragraph : null;
}

function $toTextOffset(paragraph: ElementNode, point: PointType) {
  const children = paragraph.getChildren();
  const node = point.getNode();
  const index = node.is(paragraph) ? point.offset : children.findIndex((child) => child.is(node));
  const before = children.slice(0, index).reduce((size, child) => size + child.getTextContentSize(), 0);
  return node.is(paragraph) ? before : before + point.offset;
}

function $isInSync(paragraph: ElementNode, segments: Segment[]) {
  const children = paragraph.getChildren();
  return (
    children.length === segments.length &&
    children.every(
      (child, index) =>
        child.getTextContent() === segments[index].text && $isTimeTokenNode(child) === segments[index].isToken,
    )
  );
}

function $selectTextOffsets(paragraph: ElementNode, anchor: number, focus: number) {
  const children = paragraph.getChildren();
  const toPoint = (offset: number) => {
    let remaining = offset;
    for (const child of children) {
      const size = child.getTextContentSize();
      if (remaining <= size) return { key: child.getKey(), offset: remaining };
      remaining -= size;
    }
    return { key: paragraph.getKey(), offset: children.length };
  };
  const selection = $createRangeSelection();
  const anchorPoint = toPoint(anchor);
  const focusPoint = toPoint(focus);
  selection.anchor.set(anchorPoint.key, anchorPoint.offset, anchorPoint.key === paragraph.getKey() ? 'element' : 'text');
  selection.focus.set(focusPoint.key, focusPoint.offset, focusPoint.key === paragraph.getKey() ? 'element' : 'text');
  $setSelection(selection);
}

export function $syncTimeTokens() {
  const paragraph = $getParagraph();
  if (!paragraph) return;

  const text = paragraph.getTextContent().replace(/\n/g, ' ');
  const segments = toSegments(text);
  if ($isInSync(paragraph, segments)) return;

  const selection = $getSelection();
  const offsets = $isRangeSelection(selection)
    ? [$toTextOffset(paragraph, selection.anchor), $toTextOffset(paragraph, selection.focus)]
    : null;

  paragraph.clear();
  paragraph.append(
    ...segments.map((segment) =>
      segment.isToken ? $createTimeTokenNode(segment.text) : $createTextNode(segment.text),
    ),
  );
  if (offsets) $selectTextOffsets(paragraph, offsets[0], offsets[1]);
}
