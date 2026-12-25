// Design tokens: every color, size and spacing value of the UI.
// To change the look (for example from a design image), start here.
// The values are close to the VS Code dark theme.

// ---------- Colors ----------

export const colors = {
  background: '#1e1e1e', // page
  surface: '#252526',    // sidebar, cards, table header
  surfaceHover: '#2a2d2e',
  selected: '#37373d',   // active sidebar item, report day rows
  input: '#3c3c3c',      // text fields
  border: '#3c3c3c',
  primary: '#0e639c',    // main buttons
  primaryHover: '#1177bb',
  accent: '#007acc',     // focus, today, active sidebar marker
  text: '#cccccc',
  textStrong: '#ffffff',
  textMuted: '#9d9d9d',
  danger: '#c72e2e',     // Delete all
  overtime: '#f14c4c',   // more than 8 h a day or 40 h a week
  success: '#89d185',
  warning: '#cca700',
} as const;

// ---------- Print (PDF export): always light ----------

export const printColors = {
  background: '#ffffff',
  text: '#000000',
  headerBackground: '#f0f0f0',
  dayBackground: '#e0e0e0',
  weekBackground: '#c8d6e5', // total of a week in a long report
  border: '#bbbbbb',
} as const;

// ---------- Sizes ----------

export const sizes = {
  /** Base unit of theme.spacing(): spacing(2) = 16px */
  spacing: 8,
  radius: 4,
  sidebarWidth: 200,
  fontSize: 14,
  fontFamily: '"Segoe UI", system-ui, sans-serif',
} as const;
