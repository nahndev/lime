'use client';

import { OFFICE_PLAYER_NAME_MAX_LENGTH } from '@lime/constants';
import { useState, type FormEvent } from 'react';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Typography } from '@/shared/components/typography';
import { officeNameSchema } from '../lib/office-profile';

type OfficeJoinFormProps = {
  defaultName?: string;
  onSubmit: (name: string) => void;
  onCancel?: () => void;
};

export function OfficeJoinForm({ defaultName = '', onSubmit, onCancel }: OfficeJoinFormProps) {
  const [name, setName] = useState(defaultName);
  const isValid = officeNameSchema.safeParse(name).success;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (isValid) onSubmit(name);
  };

  return (
    <div className="absolute inset-0 flex items-center justify-center p-4">
      <form className="flex w-full max-w-xs flex-col gap-3" onSubmit={handleSubmit}>
        <Typography variant="h2">Join the office</Typography>
        <Typography variant="muted">Everyone in the office sees this name above your character.</Typography>
        <Input
          autoFocus
          aria-label="Your name"
          placeholder="Your name"
          maxLength={OFFICE_PLAYER_NAME_MAX_LENGTH}
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <div className="flex gap-2">
          <Button type="submit" className="flex-1" disabled={!isValid}>
            Enter
          </Button>
          {onCancel && (
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
