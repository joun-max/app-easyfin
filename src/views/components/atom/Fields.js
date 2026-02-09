import { InputAdornment, TextField } from '@mui/material';
import FormatedTextField from '../molecules/FormatedTextField';

export const EuroField = (props) => (
  <>
    <FormatedTextField
      size="small"
      fullWidth
      InputProps={{
        endAdornment: <InputAdornment position="end">€</InputAdornment>
      }}
      {...props}
    />
  </>
);

export const AreaField = (props) => (
  <FormatedTextField
    size="small"
    fullWidth
    InputProps={{
      endAdornment: <InputAdornment position="end">m²</InputAdornment>
    }}
    {...props}
  />
);

export const PercentField = (props) => (
  <FormatedTextField
    size="small"
    fullWidth
    InputProps={{
      endAdornment: <InputAdornment position="end">%</InputAdornment>
    }}
    {...props}
  />
);
