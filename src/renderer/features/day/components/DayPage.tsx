// Day page: entries of one day, add form, toolbar and the total time in the title
import Typography from '@mui/material/Typography';
import type { Dayjs } from 'dayjs';
import { DurationText } from '../../../shared/components/DurationText';
import { PageHeader } from '../../../shared/components/PageHeader';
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
          onReport={() => onOpenReport(period)}
          onDeleteAll={dayEntries.removeAll}
          canDeleteAll={entries.length > 0}
        />
      </PageHeader>

      <EntryForm onAdd={dayEntries.add} />

      <EntryList
        entries={entries}
        editingId={dayEntries.editingId}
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
