import React from 'react';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs from 'dayjs';
import 'dayjs/locale/de';

function DatePickerField({
  formik,
  name,
  value,
  disablePast = false,
  disableFuture = false,
  minDate,
  maxDate
}) {
  return (
    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="de">
      <DatePicker
        disablePast={disablePast}
        disableFuture={disableFuture}
        minDate={minDate ? dayjs(minDate) : undefined}
        maxDate={maxDate ? dayjs(maxDate) : undefined}
        value={formik?.values[name] ? dayjs(formik?.values[name]) : null}
        onChange={(newValue) => {
          if (!newValue || !newValue.isValid()) {
            formik.setFieldValue(name, null);
            return;
          }
          formik.setFieldValue(name, newValue ? newValue.toDate().toISOString() : null);
        }}
        onBlur={() => formik.setFieldTouched(name, true)}
        slotProps={{
          textField: {
            size: 'small',
            placeholder: 'TT.MM.JJJJ',
            fullWidth: true,
            error: Boolean(formik?.touched[name] && formik?.errors[name]),
            helperText: formik?.touched[name] && formik?.errors[name] ? formik?.errors[name] : ''
          }
        }}
      />
    </LocalizationProvider>
  );
}

export default DatePickerField;
