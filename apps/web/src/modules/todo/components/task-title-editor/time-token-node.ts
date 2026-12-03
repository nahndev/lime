import { type EditorConfig, type LexicalNode, TextNode } from 'lexical';

export class TimeTokenNode extends TextNode {
  $config() {
    return this.config('time-token', { extends: TextNode });
  }

  createDOM(config: EditorConfig) {
    const dom = super.createDOM(config);
    dom.className = 'rounded-sm bg-amber-100 text-amber-900';
    return dom;
  }
}

export function $createTimeTokenNode(text: string) {
  return new TimeTokenNode(text);
}

export function $isTimeTokenNode(node: LexicalNode | null | undefined): node is TimeTokenNode {
  return node instanceof TimeTokenNode;
}
