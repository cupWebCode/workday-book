// Dashboard: summary cards for today, this week and last week
import { useMemo } from 'react';
import Box from '@mui/material/Box';
import type { Dayjs } from 'dayjs';
import { PageHeader } from '../../../shared/components/PageHeader';
import { startOfDay, startOfWeek } from '../../../shared/dates/days';
import type { Period } from '../../../shared/dates/period';
import { SummaryCard } from './SummaryCard';

interface DashboardPageProps {
  onOpenDay: (day: Dayjs) => void;
  onOpenWeek: (weekStart: Dayjs) => void;
  onOpenReport: (period: Period) => void;
}

export function DashboardPage({ onOpenDay, onOpenWeek, onOpenReport }: DashboardPageProps) {
  // Counted once when the page opens
  const periods = useMemo(() => {
    const thisWeek = startOfWeek();
    return {
      today: { from: startOfDay(), days: 1 },
      thisWeek: { from: thisWeek, days: 7 },
      lastWeek: { from: thisWeek.subtract(7, 'day'), days: 7 },
    };
  }, []);

  return (
    <>
      <PageHeader title="Dashboard" />
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 1.5 }}>
        <SummaryCard
          title="Today"
          period={periods.today}
          onOpen={() => onOpenDay(periods.today.from)}
          onReport={() => onOpenReport(periods.today)}
        />
        <SummaryCard
          title="This week"
          period={periods.thisWeek}
          onOpen={() => onOpenWeek(periods.thisWeek.from)}
          onReport={() => onOpenReport(periods.thisWeek)}
        />
        <SummaryCard
          title="Last week"
          period={periods.lastWeek}
          onOpen={() => onOpenWeek(periods.lastWeek.from)}
          onReport={() => onOpenReport(periods.lastWeek)}
        />
      </Box>
    </>
  );
}
