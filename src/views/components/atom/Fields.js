import { InputAdornment, TextField } from "@mui/material";

export const EuroField = (props) => (
  <TextField
    size="small"
    fullWidth
    InputProps={{
      endAdornment: <InputAdornment position="end">€</InputAdornment>,
    }}
    {...props}
  />
);

export const AreaField = (props) => (
  <TextField
    size="small"
    fullWidth
    InputProps={{
      endAdornment: <InputAdornment position="end">m²</InputAdornment>,
    }}
    {...props}
  />
);

export const PercentField = (props) => (
  <TextField
    size="small"
    fullWidth
    InputProps={{
      endAdornment: <InputAdornment position="end">%</InputAdornment>,
    }}
    {...props}
  />
);
