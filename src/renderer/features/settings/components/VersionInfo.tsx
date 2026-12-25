// "Show app version" button and the version text
import { useState } from 'react';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

export function VersionInfo() {
  const [version, setVersion] = useState<string | null>(null);

  return (
    <Stack spacing={1} sx={{ alignItems: 'flex-start' }}>
      <Button variant="contained" onClick={async () => setVersion(await window.api.getVersion())}>
        Show app version
      </Button>
      {version && <Typography>Version: {version}</Typography>}
    </Stack>
  );
}
