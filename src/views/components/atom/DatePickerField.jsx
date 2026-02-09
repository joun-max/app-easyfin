import React from 'react';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs from 'dayjs';
import 'dayjs/locale/de';

function DatePickerField({
  formik,
  setFieldValue,
  name,
  value,
  disablePast = false,
  disableFuture = false,
  minDate,
  maxDate,
  isDob = false
}) {
  const dobMaxDate = isDob ? dayjs().subtract(18, 'year') : maxDate;
  return (
    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="de">
      <DatePicker
        disablePast={disablePast}
        disableFuture={disableFuture}
        minDate={minDate ? dayjs(minDate, 'DD/MM/YYYY') : undefined}
        maxDate={dobMaxDate ? dayjs(dobMaxDate, 'DD/MM/YYYY') : undefined}
        value={value ? dayjs(value, 'DD/MM/YYYY') : null}
        onChange={(newValue) => {
          if (!newValue || !newValue.isValid()) {
            setFieldValue(name, null);
            return;
          }

          setFieldValue(name, newValue.format('DD/MM/YYYY'));
        }}
        onBlur={() => setFieldTouched(name, true)}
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
