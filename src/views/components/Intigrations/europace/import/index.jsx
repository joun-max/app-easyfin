import { Icon } from '@iconify/react';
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
  FormHelperText,
  LinearProgress,
  IconButton,
  InputAdornment,
  Backdrop
} from '@mui/material';
import { CsAutoComplete, CsSelect, CsTextField } from '@/@core/components/styledComponents';
import React, { useEffect, useState, useMemo } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import { useFormik } from 'formik';
import Translations from '@/layouts/components/Translations';
import * as yup from 'yup';
import Image from 'next/image';
import Imp1 from '@/images/Ahmad.png';
import Imp2 from '@/images/mast2.png';
import Imp3 from '@/images/mat4.png';
import { ImportFromEuropaceApi, saveImportDataApi } from '@/services/api/private/Intigrations';
import { useRouter } from 'next/router';

function EuropaseImport({ close, integrations, reload = false, setReload = undefined }) {
  const [loading, setLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [importId, setImportId] = useState(null);
  const router = useRouter();
  const initialState = {
    service: 'BAUFI_SMART',
    account: '',
    caseId: ''
  };

  const schema = yup.object({
    account: yup.string().required('Feild is required'),
    caseId: yup.string().required('Feild is required')
  });
  const formik = useFormik({
    initialValues: initialState,
    validationSchema: schema,
    onSubmit: (values) => {
      console.log('submit', values);
      //   exportToEuropace(values);
    }
  });

  const selectedCategories = useMemo(() => {
    let value = '';
    integrations.forEach((cat) => {
      if (formik.values?.account === cat._id) {
        value = cat.settings.label;
      }
    });
    return value;
  }, [formik.values.account]);

  const getCaseData = async () => {
    if (Object.keys(formik.errors).length > 0) return false;
    setLoading(true);
    let sendData = {
      integrationId: formik.values.account,
      caseId: formik.values.caseId
    };
    let data = await ImportFromEuropaceApi(sendData);
    if (data) {
      setLoading(false);
      toast.success(
        'Successfully fetched data from europace. Click on import to create loan application'
      );
      setImportId(data.data.importId);
    } else {
      setLoading(false);
      toast.error('Failed to fetched data from europace.');
    }
    try {
    } catch (error) {
      setLoading(false);
    }
  };

  const importData = async () => {
    try {
      setSaveLoading(true);
      if (importId) {
        let save = await saveImportDataApi(importId);
        if (save && save.success) {
          setImportId(null);
          formik.resetForm();
          toast.success('Imported successfully');
          if (reload) {
            close();
            setReload((prev) => !prev);
          } else {
            router.push('/dashboard/partner/applicants');
          }
        } else {
          setSaveLoading(false);
          setImportId(null);
        }
      } else {
        toast.error('Import id missing');
      }
    } catch (error) {
      setSaveLoading(false);
      setImportId(null);
      toast.error('Somthing went wrong');
    }
  };

  return (
    <>
      <Stack direction={'row'} justifyContent="space-between" mb={8}>
        <Box>
          <Typography as="h4" variant="h6">
            Europace import
          </Typography>
        </Box>
        <Box>
          <IconButton size="small" onClick={close}>
            <Icon icon="carbon:close-large" />
          </IconButton>
        </Box>
      </Stack>
      <Box>
        <form onSubmit={formik.handleSubmit}>
          <Box mb={5}>
            <Typography as="label" variant="label1" mb={1} className="required">
              Accounts
            </Typography>
            <FormControl
              variant="standard"
              fullWidth
              error={formik.touched.account && Boolean(formik.errors.account)}>
              <CsSelect
                labelId="europase-accounts"
                id="europase-accounts"
                name="account"
                value={formik.values.account}
                onChange={formik.handleChange}
                renderValue={() => selectedCategories}
                helperText={formik.touched.account && formik.errors.account}>
                {integrations.map((account) => {
                  return (
                    <MenuItem value={account._id} key={account._id}>
                      <ListItemText primary={account.settings.label} />
                    </MenuItem>
                  );
                })}
              </CsSelect>
              <FormHelperText color="error">
                {formik.touched.account && formik.errors.account}
              </FormHelperText>
            </FormControl>
          </Box>
          <Box mb={5}>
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
                <FormControlLabel
                  sx={{ fontSize: '14px' }}
                  value="BAUFI_SMART"
                  control={<Radio />}
                  label="Baufismart"
                />
                <FormControlLabel
                  sx={{ fontSize: '14px' }}
                  value="KREDIT_SMART"
                  control={<Radio />}
                  label="Kreditsmart"
                />
                <FormControlLabel
                  sx={{ fontSize: '14px' }}
                  value="all"
                  control={<Radio />}
                  label="All"
                />
              </RadioGroup>
            </FormControl>
          </Box>
          <Box>
            <Typography as="label" variant="label1" mb={1}>
              Europace vorgangsnummer
            </Typography>
            <FormControl fullWidth>
              <TextField
                variant="standard"
                fullWidth
                type="text"
                value={formik.values.caseId}
                name="caseId"
                onChange={formik.handleChange}
                InputProps={{
                  autoComplete: 'bfkhsif6s9ifks',
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton size="small" onClick={getCaseData}>
                        <Icon icon="tabler:search" />
                      </IconButton>
                    </InputAdornment>
                  )
                }}
              />
            </FormControl>
          </Box>
          <Box mt={4}>
            <Typography as="p" fontSize="14px" mb={3}>
              wei finde dei vorgangsnummer ?
            </Typography>
            <Grid container spacing={4}>
              <Grid item xs={12} sm={6}>
                <Image
                  src={Imp1}
                  width={400}
                  height={200}
                  alt="vorgangsnummner1"
                  style={{ width: '100%', height: 'auto' }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Box mb={4}>
                  <Image
                    src={Imp2}
                    width={400}
                    height={200}
                    alt="vorgangsnummner2"
                    style={{ width: '100%', height: 'auto' }}
                  />
                </Box>
                <Box>
                  <Image
                    src={Imp3}
                    width={400}
                    height={200}
                    alt="vorgangsnummner3"
                    style={{ width: '100%', height: 'auto' }}
                  />
                </Box>
              </Grid>
            </Grid>
          </Box>
          <Box mt={4}>
            <Stack direction="row" justifyContent="flex-end" gap={3}>
              <Button variant="outlined" size="small">
                <Translations text="COMMON.BACK" />
              </Button>
              <Button
                variant="contained"
                size="small"
                onClick={importData}
                disabled={!importId || saveLoading}>
                Importieren
                {saveLoading && <CircularProgress size={12} sx={{ marginLeft: '8px' }} />}
              </Button>
            </Stack>
          </Box>
        </form>
        <Backdrop open={loading}>
          <CircularProgress />
        </Backdrop>
      </Box>
    </>
  );
}

export default EuropaseImport;
