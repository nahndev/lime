'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';
import { Button } from '@/shared/components/ui/button';
import { useOfficeProfile } from '../hooks/use-office-profile';
import { useOfficeRoom } from '../hooks/use-office-room';
import { OfficeConnectionStatus } from '../office.constants';
import { OfficeJoinForm } from './office-join-form';
import { OfficeNotice } from './office-notice';

const OfficeScene = dynamic(() => import('./office-scene'), {
  ssr: false,
  loading: () => <OfficeNotice message="Loading office…" />,
});

// Client only (localStorage): asks for a name once, then joins the shared office room.
export default function OfficeSession() {
  const { profile, saveName } = useOfficeProfile();
  const [isEditingName, setIsEditingName] = useState(false);
  const { room, status, retry } = useOfficeRoom(isEditingName ? null : profile);

  if (!profile || isEditingName) {
    return (
      <OfficeJoinForm
        defaultName={profile?.name}
        onCancel={profile ? () => setIsEditingName(false) : undefined}
        onSubmit={(name) => {
          saveName(name);
          setIsEditingName(false);
        }}
      />
    );
  }

  if (room) {
    return <OfficeScene room={room} name={profile.name} onChangeName={() => setIsEditingName(true)} />;
  }

  if (status === OfficeConnectionStatus.FAILED) {
    return (
      <OfficeNotice message="Cannot reach the office server.">
        <Button onClick={retry}>Retry</Button>
      </OfficeNotice>
    );
  }

  if (status === OfficeConnectionStatus.REPLACED) {
    return (
      <OfficeNotice message="You joined the office from another tab.">
        <Button onClick={retry}>Play here</Button>
      </OfficeNotice>
    );
  }

  return <OfficeNotice message="Connecting to the office…" />;
}
