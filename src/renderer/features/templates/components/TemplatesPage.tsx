// Templates page: a table of ready-made texts. Add a template, edit, delete,
// or Apply one to every day of a period
import { useState } from 'react';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import type { Template } from '../../../shared/api/types';
import { PageHeader } from '../../../shared/components/PageHeader';
import { ToolbarActions } from '../../../shared/components/ToolbarActions';
import { useTemplates } from '../hooks/useTemplates';
import { ApplyTemplateDialog } from './ApplyTemplateDialog';
import { TemplateTable } from './TemplateTable';

export function TemplatesPage() {
  const list = useTemplates();
  const [applying, setApplying] = useState<Template | null>(null); // the template in the Apply dialog

  const hasRows = list.templates.length > 0 || list.editing === 'new';

  return (
    <>
      <PageHeader title="Templates">
        <Button variant="contained" disabled={list.editing === 'new'} onClick={list.startAdd}>Add</Button>
        <ToolbarActions>
          <Button variant="outlined" color="error" disabled={list.templates.length === 0} onClick={list.removeAll}>
            Remove all
          </Button>
        </ToolbarActions>
      </PageHeader>

      {hasRows && (
        <TemplateTable
          templates={list.templates}
          editing={list.editing}
          onEdit={list.startEdit}
          onCancelEdit={list.cancelEdit}
          onSave={list.save}
          onDelete={list.remove}
          onApply={setApplying}
        />
      )}
      {list.loaded && !hasRows && (
        <Typography sx={{ color: 'text.secondary' }}>No templates yet.</Typography>
      )}

      {applying && <ApplyTemplateDialog template={applying} onClose={() => setApplying(null)} />}
    </>
  );
}
