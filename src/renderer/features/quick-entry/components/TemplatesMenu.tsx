// "Templates" button of the quick entry window: opens a list, a click puts the template text into the entry.
// A menu is used instead of a drop-down list under the text: the window is only 260px high, so a list under
// the field would be cut off. The menu opens upward from the button and scrolls when it is long
import { useRef, useState } from 'react';
import Button from '@mui/material/Button';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp';
import type { Template } from '../../../shared/api/types';

interface TemplatesMenuProps {
  templates: Template[];
  onSelect: (text: string) => void;
}

export function TemplatesMenu({ templates, onSelect }: TemplatesMenuProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        ref={buttonRef}
        variant="outlined"
        color="inherit"
        disabled={templates.length === 0}
        endIcon={<ArrowDropUpIcon />}
        onClick={() => setOpen(true)}
      >
        Templates
      </Button>
      <Menu
        open={open}
        anchorEl={buttonRef.current}
        onClose={() => setOpen(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'left' }}
        transformOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        // Focus goes to the text (autoFocus of the entry), not back to the button
        disableRestoreFocus
        slotProps={{ paper: { sx: { maxHeight: 180, maxWidth: 420 } } }}
      >
        {templates.map((template) => (
          <MenuItem
            key={template.id}
            onClick={() => {
              setOpen(false);
              onSelect(template.text);
            }}
            // One line per template, the rest is cut with "..."
            sx={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
          >
            {template.text}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
