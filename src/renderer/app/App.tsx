// Main window: which page is shown, the selected day, week and report.
// No router: there are no URLs, just a few pages, so useState is enough.
// Features never import each other's pages: App passes "open X" callbacks to them.
import { useState } from 'react';
import type { Dayjs } from 'dayjs';
import { startOfDay, startOfWeek } from '../shared/dates/days';
import type { Period } from '../shared/dates/period';
import { DashboardPage } from '../features/dashboard';
import { DayPage } from '../features/day';
import { HelpPage, type HelpTopic } from '../features/help';
import { ReportPage } from '../features/report';
import { SettingsPage } from '../features/settings';
import { TemplatesPage } from '../features/templates';
import { WeekPage } from '../features/week';
import { AppLayout } from './AppLayout';
import type { Page } from './pages';
import { SidebarNav } from './SidebarNav';

// ---------- State ----------

interface ReportState {
  period: Period;
  /** Where the Back button leads */
  back: Page;
}

export function App() {
  const [page, setPage] = useState<Page>('dashboard'); // the main page
  const [day, setDay] = useState(() => startOfDay());
  const [weekStart, setWeekStart] = useState(() => startOfWeek());
  const [report, setReport] = useState<ReportState | null>(null);
  const [helpTopic, setHelpTopic] = useState<HelpTopic | null>(null); // topic that Help opens expanded

  // ---------- Navigation ----------

  function openDay(date: Dayjs) {
    setDay(startOfDay(date));
    setPage('day');
  }

  function openWeek(date: Dayjs) {
    setWeekStart(startOfWeek(date));
    setPage('week');
  }

  function openReport(period: Period) {
    setReport({ period, back: page });
    setPage('report');
  }

  // The sidebar opens Help with all topics collapsed
  function selectPage(next: Page) {
    setHelpTopic(null);
    setPage(next);
  }

  // Settings: Help with the calendar topic expanded
  function openCalendarHelp() {
    setHelpTopic('calendar');
    setPage('help');
  }

  // The report has no menu item, so the page it was opened from stays highlighted
  const selected = page === 'report' && report ? report.back : page;

  // ---------- Pages ----------

  function renderPage() {
    switch (page) {
      case 'dashboard':
        return <DashboardPage onOpenDay={openDay} onOpenWeek={openWeek} onOpenReport={openReport} />;
      case 'day':
        return <DayPage day={day} onDayChange={setDay} onOpenReport={openReport} />;
      case 'week':
        return <WeekPage weekStart={weekStart} onWeekChange={setWeekStart} onOpenDay={openDay} onOpenReport={openReport} />;
      case 'templates':
        return <TemplatesPage />;
      case 'report':
        return report && <ReportPage period={report.period} onBack={() => setPage(report.back)} />;
      case 'settings':
        return <SettingsPage onOpenCalendarHelp={openCalendarHelp} />;
      case 'help':
        return <HelpPage openTopic={helpTopic} />;
    }
  }

  return (
    <AppLayout sidebar={<SidebarNav selected={selected} onSelect={selectPage} />}>
      {renderPage()}
    </AppLayout>
  );
}
