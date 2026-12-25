// One template: the text, Edit, Delete and Apply
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import Tooltip from '@mui/material/Tooltip';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlineOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import type { Template } from '../../../shared/api/types';

interface TemplateRowProps {
  template: Template;
  onEdit: () => void;
  onDelete: () => void;
  onApply: () => void;
}

export function TemplateRow({ template, onEdit, onDelete, onApply }: TemplateRowProps) {
  return (
    <TableRow hover>
      {/* pre-wrap: keeps the new lines of multi-line templates */}
      <TableCell sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{template.text}</TableCell>
      <TableCell sx={{ verticalAlign: 'top' }}>
        <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center', justifyContent: 'flex-end' }}>
          <Tooltip title="Edit">
            <IconButton aria-label="Edit" onClick={onEdit}>
              <EditOutlinedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete">
            <IconButton aria-label="Delete" onClick={onDelete}>
              <DeleteOutlineIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Button variant="contained" size="small" onClick={onApply}>Apply</Button>
        </Stack>
      </TableCell>
    </TableRow>
  );
}
