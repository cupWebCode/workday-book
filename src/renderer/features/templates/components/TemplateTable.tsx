// Table of templates. A new template is a row at the top; one row at a time can be in edit mode
import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import type { Template } from '../../../shared/api/types';
import type { EditingRow } from '../hooks/useTemplates';
import { TemplateEditRow } from './TemplateEditRow';
import { TemplateRow } from './TemplateRow';

// Edit, Delete and Apply, or Save and Cancel
const ACTIONS_WIDTH = 190;

interface TemplateTableProps {
  templates: Template[];
  editing: EditingRow;
  onEdit: (id: number) => void;
  onCancelEdit: () => void;
  onSave: (text: string) => Promise<void>;
  onDelete: (id: number) => void;
  onApply: (template: Template) => void;
}

export function TemplateTable({
  templates, editing, onEdit, onCancelEdit, onSave, onDelete, onApply,
}: TemplateTableProps) {
  return (
    <TableContainer component={Paper} variant="outlined">
      <Table size="small" sx={{ tableLayout: 'fixed' }}>
        <TableHead>
          <TableRow>
            <TableCell sx={{ fontWeight: 600 }}>Template</TableCell>
            <TableCell sx={{ width: ACTIONS_WIDTH }} />
          </TableRow>
        </TableHead>
        <TableBody>
          {editing === 'new' && <TemplateEditRow onSave={onSave} onCancel={onCancelEdit} />}
          {templates.map((template) => (template.id === editing ? (
            <TemplateEditRow
              key={template.id}
              initialText={template.text}
              onSave={onSave}
              onCancel={onCancelEdit}
            />
          ) : (
            <TemplateRow
              key={template.id}
              template={template}
              onEdit={() => onEdit(template.id)}
              onDelete={() => onDelete(template.id)}
              onApply={() => onApply(template)}
            />
          )))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
