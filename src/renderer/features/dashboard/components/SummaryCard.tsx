// Summary of one period: number of entries, the latest ones, Open and Report
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import type { Period } from '../../../shared/dates/period';
import { useEntries } from '../../../shared/hooks/useEntries';

const LATEST_COUNT = 3; // how many latest entries the card shows

interface SummaryCardProps {
  title: string;
  period: Period;
  onOpen: () => void;
  onReport: () => void;
}

export function SummaryCard({ title, period, onOpen, onReport }: SummaryCardProps) {
  const { entries } = useEntries(period);
  const latest = entries.slice(-LATEST_COUNT).reverse(); // newest first

  return (
    <Card sx={{ display: 'flex', flexDirection: 'column', minHeight: 220 }}>
      <CardContent sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 0.75 }}>
        <Typography sx={{ fontWeight: 600 }}>{title}</Typography>
        <Typography sx={{ fontSize: 40, lineHeight: 1.1, color: 'common.white' }}>{entries.length}</Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {entries.length === 1 ? 'entry' : 'entries'}
        </Typography>
        {latest.map((entry) => <Typography key={entry.id} noWrap>{entry.text}</Typography>)}
      </CardContent>
      <CardActions sx={{ px: 2, pb: 2 }}>
        <Button variant="outlined" color="inherit" onClick={onOpen}>Open</Button>
        <Button variant="contained" onClick={onReport}>Report</Button>
      </CardActions>
    </Card>
  );
}
