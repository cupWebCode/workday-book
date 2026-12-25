// Help topic: how to connect Google Calendar. Collapsed by default, unless the page asks to open it
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Button from '@mui/material/Button';
import List from '@mui/material/List';
import Typography from '@mui/material/Typography';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { HelpBold as Bold } from './HelpBold';
import { HelpStep as Step } from './HelpStep';

export function CalendarHelp({ defaultExpanded = false }: { defaultExpanded?: boolean }) {
  return (
    <Accordion defaultExpanded={defaultExpanded} disableGutters>
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <Typography sx={{ fontSize: 17 }}>Connect Google Calendar</Typography>
      </AccordionSummary>
      <AccordionDetails>
        <List component="ol" sx={{ listStyleType: 'decimal', pl: 3, pt: 0 }}>
          <Step>
            Open Google Calendar settings:{' '}
            <Button size="small" variant="outlined" color="inherit" onClick={() => window.api.openCalendarSettings()}>
              Open in browser
            </Button>
          </Step>
          <Step>On the left, under <Bold>Settings for my calendars</Bold>, choose a calendar.</Step>
          <Step>Scroll to <Bold>Integrate calendar</Bold>.</Step>
          <Step>Copy <Bold>Secret address in iCal format</Bold>.</Step>
          <Step>
            Here, open <Bold>Settings</Bold>, enter a name, paste the address and press <Bold>Add calendar</Bold>.
          </Step>
        </List>
        <Typography>Do not share this address: anyone who has it can see your calendar.</Typography>
      </AccordionDetails>
    </Accordion>
  );
}
