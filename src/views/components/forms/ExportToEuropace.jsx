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
  Button,
  FormHelperText
} from '@mui/material';
import { CsAutoComplete, CsSelect, CsTextField } from '@/@core/components/styledComponents';
import { EurospaceIntigrationLists } from '@/services/api/private/Intigrations';
import { ToastContainer, toast } from 'react-toastify';
import { useFormik } from 'formik';
import Translations from '@/layouts/components/Translations';
import * as yup from 'yup';
import { exportToEuropaceApi } from '@/services/api/private';
import { LoadingButton } from '@mui/lab';

function ExportToEuropace({ application, close }) {
  const [europaseAllAccounts, setEuropaceAllAccounts] = useState([]);
  const [europaseAccounts, setEuropaceAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [options, setOptions] = useState([application]);
  const loadApplicant = open && options.length === 0;

  const initialState = {
    service: 'BAUFI_SMART',
    account: [],
    applicant: ''
  };

  const schema = yup.object({
    account: yup.array().of(yup.string()).min(1, 'Feild is required').required('Feild is required'),
    applicant: yup.object()
  });
  const formik = useFormik({
    initialValues: initialState,
    validationSchema: schema,
    onSubmit: (values) => {
      exportToEuropace(values);
    }
  });

  const exportToEuropace = async (data) => {
    let noItration = data.account;
    console.log(data);
    for (let index = 0; index < noItration.length; index++) {
      setSaveLoading(true);
      let sentData = {
        service: data.service,
        integration: data.account[index]
      };
      try {
        let res = await exportToEuropaceApi(data.applicant.id, sentData);
        if (res && res.success) {
          setSaveLoading(false);
          toast.success('Successfully Exported to europace', {
            position: toast.POSITION.BOTTOM_LEFT
          });
        } else {
          setSaveLoading(false);

          toast.error('Exported to europace failed', {
            position: toast.POSITION.BOTTOM_LEFT
          });
        }
      } catch (error) {
        setSaveLoading(false);

        toast.error(JSON.stringify(error), {
          position: toast.POSITION.BOTTOM_LEFT
        });
      }
    }
    close();
  };

  useEffect(() => {
    if (application.email) {
      formik.setFieldValue('applicant', application);
    }
    getEuropaceAccounts();
  }, []);

  const getEuropaceAccounts = () => {
    setLoading(false);
    EurospaceIntigrationLists()
      .then((res) => {
        if (res && res.success) {
          setEuropaceAccounts(res.data.integrations);
          setEuropaceAllAccounts(res.data.integrations);
          setLoading(false);
        }
      })
      .catch(() => {
        toast.error('Failed to fetch europase accounts', {
          position: toast.POSITION.BOTTOM_LEFT
        });
      });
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
      {console.log('errors', formik.errors)}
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
                  name="service"
                  onChange={formik.handleChange}
                  defaultValue={'BAUFI_SMART'}>
                  <FormControlLabel value="BAUFI_SMART" control={<Radio />} label="Baufismart" />
                  <FormControlLabel value="KREDIT_SMART" control={<Radio />} label="Kreditsmart" />
                  <FormControlLabel value="all" control={<Radio />} label="All" />
                </RadioGroup>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <Typography as="label" variant="label1" mb={1} className="required">
                Accounts
              </Typography>
              <FormControl
                fullWidth
                error={formik.touched.account && Boolean(formik.errors.account)}>
                <CsSelect
                  labelId="europase-accounts"
                  id="europase-accounts"
                  multiple
                  name="account"
                  value={formik.values.account}
                  onChange={formik.handleChange}
                  renderValue={() => selectedCategories}
                  helperText={formik.touched.account && formik.errors.account}>
                  {europaseAccounts.map((account) => {
                    return (
                      <MenuItem value={account._id} key={account._id}>
                        <Checkbox checked={formik.values.account.indexOf(account._id) > -1} />
                        <ListItemText primary={account.settings.label} />
                      </MenuItem>
                    );
                  })}
                </CsSelect>
                <FormHelperText color="error">
                  {formik.touched.account && formik.errors.account}
                </FormHelperText>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <Typography as="label" variant="label1" mb={1} className="required">
                Kunde
              </Typography>
              <FormControl
                fullWidth
                error={formik.touched.applicant && Boolean(formik.errors.applicant)}>
                <Autocomplete
                  name="applicant"
                  value={formik.values.applicant.id}
                  inputValue={formik.values.applicant.email}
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
                {/* <FormHelperText color="error">
                  {formik.touched.applicant && formik.errors.applicant}
                </FormHelperText> */}
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <Stack direction="row" gap={5} justifyContent="flex-end" mt={5}>
                <Button variant="outlined" onClick={close}>
                  <Translations text="COMMON.CANCEL" />
                </Button>
                {saveLoading ? (
                  <LoadingButton
                    loading
                    loadingPosition="start"
                    variant="outlined"
                    sx={{ width: '105.7px', color: '#222' }}>
                    Save
                  </LoadingButton>
                ) : (
                  <Button variant="contained" type="submit">
                    <Translations text="COMMON.SAVE" />
                  </Button>
                )}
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
