'use client';

import { AutoFocusPlugin } from '@lexical/react/LexicalAutoFocusPlugin';
import { type InitialConfigType, LexicalComposer } from '@lexical/react/LexicalComposer';
import { ContentEditable } from '@lexical/react/LexicalContentEditable';
import { LexicalErrorBoundary } from '@lexical/react/LexicalErrorBoundary';
import { PlainTextPlugin } from '@lexical/react/LexicalPlainTextPlugin';
import { Typography } from '@/shared/components/typography';
import { TimeTokenNode } from './time-token-node';
import { TimeTokenPlugin } from './time-token-plugin';

const initialConfig: InitialConfigType = {
  namespace: 'task-title',
  nodes: [TimeTokenNode],
  onError: (error) => {
    throw error;
  },
};

type TaskTitleEditorProps = {
  placeholder: string;
  onChange: (text: string) => void;
  onSubmit: () => void;
};

export function TaskTitleEditor({ placeholder, onChange, onSubmit }: TaskTitleEditorProps) {
  return (
    <LexicalComposer initialConfig={initialConfig}>
      <div className="relative min-w-0 flex-1">
        <PlainTextPlugin
          contentEditable={
            <ContentEditable
              aria-label="Task"
              aria-placeholder={placeholder}
              placeholder={
                <Typography
                  variant="muted"
                  as="span"
                  className="pointer-events-none absolute top-2.25 left-3.25 right-3.25 truncate text-neutral-400"
                >
                  {placeholder}
                </Typography>
              }
              className="overflow-hidden rounded-md border border-neutral-300 px-3 py-2 text-sm whitespace-pre outline-none focus:border-neutral-900"
            />
          }
          ErrorBoundary={LexicalErrorBoundary}
        />
        <AutoFocusPlugin />
        <TimeTokenPlugin onChange={onChange} onSubmit={onSubmit} />
      </div>
    </LexicalComposer>
  );
}
