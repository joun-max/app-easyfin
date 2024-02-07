import React, { useEffect, useMemo, useState } from 'react';
import SideBarHeader from '../SideBarHeader';
import {
  Autocomplete,
  CircularProgress,
  FormControl,
  FormControlLabel,
  Box,
  Grid,
  MenuItem,
  Radio,
  RadioGroup,
  Stack,
  TextField,
  Typography,
  Checkbox,
  ListItemText,
  Button
} from '@mui/material';
import { CsAutoComplete, CsSelect, CsTextField } from '@/@core/components/styledComponents';
import { EurospaceIntigrationLists } from '@/services/api/private/Intigrations';
import { ToastContainer, toast } from 'react-toastify';
import { useFormik } from 'formik';
import Translations from '@/layouts/components/Translations';
import * as yup from 'yup';

function ExportToEuropace({ application, close }) {
  const [europaseAllAccounts, setEuropaceAllAccounts] = useState([]);
  const [europaseAccounts, setEuropaceAccounts] = useState([
    {
      _id: '65c33f01396662f6f80df9cb',
      expiresAt: '2024-02-07T05:14:56.949Z',
      settings: {
        services: {
          baufismart: false,
          kreditsmart: false
        },
        label: 'joun 0'
      }
    },
    {
      _id: '65c33f01396662f6f80qf9cb',
      expiresAt: '2024-02-07T05:14:56.949Z',
      settings: {
        services: {
          baufismart: false,
          kreditsmart: false
        },
        label: 'joun 1'
      }
    },
    {
      _id: '65c33f01396662f6w80df9cb',
      expiresAt: '2024-02-07T05:14:56.949Z',
      settings: {
        services: {
          baufismart: false,
          kreditsmart: false
        },
        label: 'joun 2'
      }
    },
    {
      _id: '65c33f01396662ftf80df9cb',
      expiresAt: '2024-02-07T05:14:56.949Z',
      settings: {
        services: {
          baufismart: false,
          kreditsmart: false
        },
        label: 'joun 3'
      }
    }
  ]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [options, setOptions] = useState([application]);
  const loadApplicant = open && options.length === 0;

  const initialState = {
    account: [],
    applicant: ''
  };

  const schema = yup.object({
    account: yup.array().of(
      yup.object({
        _id: yup.string().required('Feild is required'),
        settings: yup.object({
          label: yup.string()
        })
      })
    ),
    applicant: yup.string().required('feild is required')
  });

  const formik = useFormik({
    initialValues: initialState,
    validationSchema: schema,
    onSubmit: (values) => {
      console.log(values);
    }
  });

  useEffect(() => {
    if (application.email) {
      formik.setFieldValue('applicant', application.email);
    }
    getEuropaceAccounts();
  }, []);

  const getEuropaceAccounts = () => {
    setLoading(false);
    // EurospaceIntigrationLists()
    //   .then((res) => {
    //     if (res && res.success) {
    //       setEuropaceAccounts(res.data.integrations);
    //       setEuropaceAllAccounts(res.data.integrations);
    //       setLoading(false);
    //     }
    //   })
    //   .catch(() => {
    //     toast.error('Failed to fetch europase accounts', {
    //       position: toast.POSITION.BOTTOM_LEFT
    //     });
    //   });
  };

  const filterAccount = (e) => {
    let val = e.target.value;
    if (val !== 'all') {
      setEuropaceAccounts((prevState) =>
        prevState.filter((account) => account.settings.services[val] === true)
      );
    } else {
      setEuropaceAccounts(europaseAllAccounts);
    }
  };

  const selectedCategories = useMemo(() => {
    let value = '';
    europaseAccounts.forEach((cat) => {
      if (formik.values?.account.some((catId) => catId === cat._id)) {
        if (value) {
          value += ', ' + cat.settings.label;
        } else {
          value = cat.settings.label;
        }
      }
    });
    return value;
  }, [formik.values.account]);

  return (
    <>
      <SideBarHeader title="Export to europace" close={close} />

      {!loading ? (
        <form onSubmit={formik.handleSubmit}>
          <Grid container spacing={5} mt={4}>
            <Grid item xs={12}>
              <Typography as="label" variant="label1" mb={1}>
                Plattform
              </Typography>
              <FormControl>
                <RadioGroup
                  row
                  aria-labelledby="demo-row-radio-buttons-group-label"
                  name="row-radio-buttons-group"
                  onChange={filterAccount}>
                  <FormControlLabel value="baufismart" control={<Radio />} label="Baufismart" />
                  <FormControlLabel value="kreditsmart" control={<Radio />} label="Kreditsmart" />
                  <FormControlLabel value="all" control={<Radio />} label="All" />
                </RadioGroup>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <Typography as="label" variant="label1" mb={1} className="required">
                Accounts
              </Typography>
              <FormControl fullWidth>
                <CsSelect
                  labelId="europase-accounts"
                  id="europase-accounts"
                  multiple
                  name="account"
                  value={formik.values.account}
                  onChange={formik.handleChange}
                  renderValue={() => selectedCategories}>
                  {europaseAccounts.map((account) => {
                    return (
                      <MenuItem value={account._id} key={account._id}>
                        <Checkbox checked={formik.values.account.indexOf(account._id) > -1} />
                        <ListItemText primary={account.settings.label} />
                      </MenuItem>
                    );
                  })}
                </CsSelect>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <Typography as="label" variant="label1" mb={1} className="required">
                Kunde
              </Typography>
              <FormControl fullWidth>
                <Autocomplete
                  name="applicant"
                  value={formik.values.applicant}
                  inputValue={formik.values.applicant}
                  size="small"
                  id="asynchronous-demo"
                  open={open}
                  onOpen={() => {
                    setOpen(true);
                  }}
                  onClose={() => {
                    setOpen(false);
                  }}
                  isOptionEqualToValue={(option, value) => option.email === value}
                  renderOption={(props, option) => (
                    <Box component="li" sx={{ '& > img': { mr: 2, flexShrink: 0 } }} {...props}>
                      <Typography as="p" variant="label1">
                        {option?.firstName} {option?.lastName}
                      </Typography>

                      <Typography as="p" variant="label2">
                        ({option?.email})
                      </Typography>
                    </Box>
                  )}
                  getOptionLabel={(option) => option.email || ''}
                  options={options}
                  loading={loadApplicant}
                  renderInput={(params) => (
                    <TextField
                      name="applicant"
                      size="small"
                      {...params}
                      InputProps={{
                        ...params.InputProps,
                        endAdornment: (
                          <React.Fragment>
                            {loading ? <CircularProgress color="inherit" size={20} /> : null}
                            {params.InputProps.endAdornment}
                          </React.Fragment>
                        )
                      }}
                    />
                  )}
                />
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <Stack direction="row" gap={5} justifyContent="flex-end" mt={5}>
                <Button variant="outlined" onClick={close}>
                  <Translations text="COMMON.CANCEL" />
                </Button>
                <Button variant="contained" type="submit">
                  <Translations text="COMMON.SAVE" />
                </Button>
              </Stack>
            </Grid>
          </Grid>
        </form>
      ) : (
        <Stack sx={{ height: '40vh' }} justifyContent="center" alignItems="center">
          <CircularProgress />
        </Stack>
      )}
      <ToastContainer />
    </>
  );
}

export default ExportToEuropace;
