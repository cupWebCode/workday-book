// Day page: entries of one day, add form, toolbar and the total time in the title
import Typography from '@mui/material/Typography';
import type { Dayjs } from 'dayjs';
import { DurationText } from '../../../shared/components/DurationText';
import { PageHeader } from '../../../shared/components/PageHeader';
import { useSnackbar } from '../../../shared/components/snackbar/SnackbarContext';
import { useTemplateList } from '../../../shared/hooks/useTemplateList';
import { sumMinutes, WORKDAY_MINUTES } from '../../../shared/dates/duration';
import type { Period } from '../../../shared/dates/period';
import { useDayEntries } from '../hooks/useDayEntries';
import { DayToolbar } from './DayToolbar';
import { EntryForm } from './EntryForm';
import { EntryList } from './EntryList';

interface DayPageProps {
  day: Dayjs;
  onDayChange: (day: Dayjs) => void;
  onOpenReport: (period: Period) => void;
}

export function DayPage({ day, onDayChange, onOpenReport }: DayPageProps) {
  const dayEntries = useDayEntries(day);
  const { entries, loaded, period } = dayEntries;
  const { templates, addText } = useTemplateList();
  const { showMessage } = useSnackbar();

  // The text of an entry becomes a template, unless the same text is one already
  async function addToTemplates(text: string) {
    try {
      const added = await addText(text);
      showMessage(added ? 'Added to templates' : 'Already in templates', added ? 'success' : 'info');
    } catch {
      showMessage('Could not add the template.', 'error');
    }
  }

  return (
    <>
      <PageHeader
        title="Day"
        total={<DurationText minutes={sumMinutes(entries)} limit={WORKDAY_MINUTES} prefix="– " />}
      >
        <DayToolbar
          day={day}
          period={period}
          onDayChange={onDayChange}
          onSynced={dayEntries.refresh}
          onOpenReport={onOpenReport}
          onDeleteAll={dayEntries.removeAll}
          canDeleteAll={entries.length > 0}
        />
      </PageHeader>

      <EntryForm suggestions={templates.map((template) => template.text)} onAdd={dayEntries.add} />

      <EntryList
        entries={entries}
        editingId={dayEntries.editingId}
        onAddToTemplates={addToTemplates}
        onEdit={dayEntries.startEdit}
        onCancelEdit={dayEntries.cancelEdit}
        onSave={dayEntries.save}
        onDelete={dayEntries.remove}
      />
      {loaded && entries.length === 0 && (
        <Typography sx={{ mt: 2, color: 'text.secondary' }}>No entries for this day.</Typography>
      )}
    </>
  );
}
