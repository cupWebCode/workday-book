// Help topic: how to add a quick note with the global shortcut. Collapsed by default.
// The shortcut is the one of the installed app (QUICK_SHORTCUT in main.js). The development copy uses Ctrl+Alt+D
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Typography from '@mui/material/Typography';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { HelpBold as Bold } from './HelpBold';

export function QuickEntryHelp() {
  return (
    <Accordion disableGutters>
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <Typography sx={{ fontSize: 17 }}>Add a quick note</Typography>
      </AccordionSummary>
      <AccordionDetails>
        <Typography>
          Press <Bold>Ctrl+Alt+N</Bold> anywhere in Windows, type what you did and press <Bold>Enter</Bold> to save.
        </Typography>
      </AccordionDetails>
    </Accordion>
  );
}
