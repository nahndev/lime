'use client';

import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import { $getRoot, COMMAND_PRIORITY_HIGH, KEY_ENTER_COMMAND } from 'lexical';
import { useEffect } from 'react';
import { $syncTimeTokens, SYNC_TAG } from './time-token-sync';

type TimeTokenPluginProps = {
  onChange: (text: string) => void;
  onSubmit: () => void;
};

export function TimeTokenPlugin({ onChange, onSubmit }: TimeTokenPluginProps) {
  const [editor] = useLexicalComposerContext();

  useEffect(
    () =>
      editor.registerUpdateListener(({ editorState, tags }) => {
        if (!tags.has(SYNC_TAG) && !editor.isComposing()) {
          editor.update($syncTimeTokens, { tag: SYNC_TAG });
        }
        onChange(editorState.read(() => $getRoot().getTextContent().replace(/\n/g, ' ')));
      }),
    [editor, onChange],
  );

  useEffect(
    () =>
      editor.registerCommand(
        KEY_ENTER_COMMAND,
        (event) => {
          event?.preventDefault();
          onSubmit();
          return true;
        },
        COMMAND_PRIORITY_HIGH,
      ),
    [editor, onSubmit],
  );

  return null;
}
