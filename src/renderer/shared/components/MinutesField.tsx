// Time spent in minutes: an optional whole number from 0 to 1440.
// The value is the field text, so an empty field stays empty (parseMinutes turns it into null).
// Native min/max/step checks block the form submit, like the old UI.
import TextField, { type TextFieldProps } from '@mui/material/TextField';
import { MAX_MINUTES } from '../dates/duration';

type MinutesFieldProps = Omit<TextFieldProps, 'value' | 'onChange' | 'type'> & {
  value: string;
  onChange: (value: string) => void;
};

export function MinutesField({ value, onChange, sx, slotProps, ...props }: MinutesFieldProps) {
  return (
    <TextField
      type="number"
      placeholder="min"
      title="Time spent, in minutes"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      sx={[{ width: 90 }, ...(Array.isArray(sx) ? sx : [sx])]}
      {...props}
      slotProps={{ ...slotProps, htmlInput: { min: 0, max: MAX_MINUTES, step: 1 } }}
    />
  );
}
