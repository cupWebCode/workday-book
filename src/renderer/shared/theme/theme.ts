// The MUI theme: built from tokens.ts. One dark theme for both windows
import { createTheme } from '@mui/material/styles';
// Adds the types for MuiDateField, MuiTimePicker and other picker keys below
import type {} from '@mui/x-date-pickers/themeAugmentation';
import { DATE_FORMAT, TIME_FORMAT } from '../dates/format';
import { colors, sizes } from './tokens';

// ---------- Theme ----------

export const theme = createTheme({
  spacing: sizes.spacing,
  shape: { borderRadius: sizes.radius },

  palette: {
    mode: 'dark',
    primary: { main: colors.primary, light: colors.primaryHover, contrastText: colors.textStrong },
    secondary: { main: colors.accent },
    error: { main: colors.overtime, dark: colors.danger },
    success: { main: colors.success },
    warning: { main: colors.warning },
    background: { default: colors.background, paper: colors.surface },
    text: { primary: colors.text, secondary: colors.textMuted },
    divider: colors.border,
    action: { hover: colors.surfaceHover, selected: colors.selected },
  },

  typography: {
    fontFamily: sizes.fontFamily,
    fontSize: sizes.fontSize,
    h1: { fontSize: 26, fontWeight: 400 },  // page titles
    h2: { fontSize: 18, fontWeight: 400 },  // sections in Settings
    button: { textTransform: 'none' },
  },

  components: {
    // Full height for the window content, so layouts can stretch
    MuiCssBaseline: {
      styleOverrides: {
        'html, body, #root': { height: '100%' },
        body: { overflow: 'hidden' },
      },
    },

    // Compact buttons: 12px on the sides, like the old VS Code style (MUI default is 16px)
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        contained: { paddingLeft: 12, paddingRight: 12 },
        outlined: { paddingLeft: 11, paddingRight: 11 }, // 1px less: the border takes 1px
      },
    },
    MuiIconButton: { defaultProps: { size: 'small' } },
    MuiCard: { defaultProps: { variant: 'outlined' } },
    MuiTableCell: { styleOverrides: { root: { borderColor: colors.border } } },

    // Sidebar items: a blue marker on the left of the active one, like VS Code
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderLeft: '3px solid transparent',
          '&.Mui-selected, &.Mui-selected:hover': {
            backgroundColor: colors.selected,
            borderLeftColor: colors.accent,
            color: colors.textStrong,
          },
        },
      },
    },
    MuiListItemIcon: { styleOverrides: { root: { minWidth: 36, color: 'inherit' } } },
    // Dark MUI paper gets a light overlay by default: keep the flat VS Code look
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
    MuiTextField: { defaultProps: { size: 'small' } },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: colors.input,
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: colors.accent, borderWidth: 1 },
        },
        notchedOutline: { borderColor: colors.border },
      },
    },
    // Date and time fields have their own input component: give it the same look as MuiOutlinedInput
    MuiPickersOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: colors.input,
          '&.Mui-focused .MuiPickersOutlinedInput-notchedOutline': { borderColor: colors.accent, borderWidth: 1 },
        },
        notchedOutline: { borderColor: colors.border },
      },
    },
    // A lower calendar popup: day cells 30px instead of 36px (6 rows of 32px with the margin)
    MuiPickerDay: { styleOverrides: { root: { width: 30, height: 30, fontSize: '0.8rem' } } },
    MuiDayCalendar: {
      styleOverrides: {
        weekDayLabel: { width: 30, height: 30 },
        slideTransition: { minHeight: 192 },
      },
    },
    MuiDateCalendar: { styleOverrides: { root: { height: 268 } } },
    MuiTooltip: { defaultProps: { disableInteractive: true } },

    // Date and time: DD.MM.YYYY and 24-hour time everywhere
    MuiDateField: { defaultProps: { format: DATE_FORMAT, size: 'small' } },
    MuiDatePicker: { defaultProps: { format: DATE_FORMAT, slotProps: { textField: { size: 'small' } } } },
    MuiTimeField: { defaultProps: { format: TIME_FORMAT, ampm: false, size: 'small' } },
    MuiTimePicker: {
      defaultProps: { format: TIME_FORMAT, ampm: false, slotProps: { textField: { size: 'small' } } },
    },
  },
});
