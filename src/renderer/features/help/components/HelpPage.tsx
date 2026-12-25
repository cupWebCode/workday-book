// Help: how to use the app. Each topic is an accordion, collapsed by default.
// openTopic: a topic that starts expanded (when another page sends the user here)
import Box from '@mui/material/Box';
import { PageHeader } from '../../../shared/components/PageHeader';
import type { HelpTopic } from '../topics';
import { CalendarHelp } from './CalendarHelp';
import { QuickEntryHelp } from './QuickEntryHelp';

interface HelpPageProps {
  openTopic?: HelpTopic | null;
}

export function HelpPage({ openTopic = null }: HelpPageProps) {
  return (
    <Box sx={{ maxWidth: 700 }}>
      <PageHeader title="Help" />
      <QuickEntryHelp />
      <CalendarHelp defaultExpanded={openTopic === 'calendar'} />
    </Box>
  );
}
