// Date and time formats used everywhere in the UI
import dayjs, { type Dayjs } from 'dayjs';
// en-gb: the week starts on Monday, English month and day names
import 'dayjs/locale/en-gb';

dayjs.locale('en-gb');

// ---------- Formats ----------

/** Format of date fields and short dates: 25.12.2026 */
export const DATE_FORMAT = 'DD.MM.YYYY';
/** 24-hour time: 14:05 */
export const TIME_FORMAT = 'HH:mm';
/** Locale passed to the MUI X LocalizationProvider */
export const DATE_LOCALE = 'en-gb';

// ---------- Helpers ----------

/** "14:05" from an ISO string or a Dayjs value */
export const toTime = (value: string | Dayjs) => dayjs(value).format(TIME_FORMAT);

/** "25 December 2026" */
export const toDateText = (value: string | Dayjs) => dayjs(value).format('D MMMM YYYY');

/** "Friday, 25 December 2026" */
export const toLongDate = (value: string | Dayjs) => dayjs(value).format('dddd, D MMMM YYYY');
