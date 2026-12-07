import { Button } from '@/shared/components/ui/button';
import { Typography } from '@/shared/components/typography';

type OfficePresenceProps = {
  name: string;
  onlineCount: number;
  onChangeName: () => void;
};

export function OfficePresence({ name, onlineCount, onChangeName }: OfficePresenceProps) {
  return (
    <div className="absolute top-3 left-3 flex items-center gap-3 rounded-md bg-white/90 px-3 py-1.5 shadow-sm">
      <Typography as="span">
        Playing as <strong>{name}</strong> · {onlineCount} online
      </Typography>
      <Button variant="link" size="sm" className="h-auto p-0" onClick={onChangeName}>
        Change name
      </Button>
    </div>
  );
}
