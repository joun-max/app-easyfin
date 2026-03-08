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
  Backdrop,
  Select
} from '@mui/material';
import {
  CsAutoComplete,
  CsFormLabel,
  CsSelect,
  CsTextField
} from '@/@core/components/styledComponents';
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
import Link from 'next/link';
import moment from '@/utils/momentWithLocale';
import { RelationshipEnum, relationshipOptions } from '@/utils/LoanAppEnums';

function BulkImport({
  close,
  integrations,
  reload = false,
  setReload = undefined,
  service = 'BAUFI_SMART'
}) {
  const [loading, setLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [next, setNext] = useState();
  const [importId, setImportId] = useState(null);
  const [europaceData, setEuropaceData] = useState(null);
  const [filterShow, setFilterShow] = useState(false);
  const router = useRouter();
  const [relation, setRelation] = useState({
    imFirst: '',
    imSecond: ''
  });
  const [otherRelation, setOtherRelation] = useState({});
  const initialState = {
    service: service,
    account: '',
    sort: 'absteigend',
    changeFrom: '',
    changeTo: '',
    limit: 10
  };

  const schema = yup.object({
    account: yup.string().required('Feild is required'),
    changeTo: yup.date().min(yup.ref('changeFrom'), 'changeTo must be greater than changeFrom')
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
      caseId: formik.values.caseId,
      service: formik.values.service
    };
    console.log('SENTDATA', sendData);
    let data = await ImportFromEuropaceApi(sendData);

    if (data && data.success) {
      setLoading(false);
      setNext(true);
      // toast.success(
      //   'Successfully fetched data from europace. Click on import to create loan application'
      // );
      console.log('data', data.data.mapData);
      setEuropaceData(data.data.mapData);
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
        let sentData;

        if (relation === 'SONSTIGES' && !otherRelation) {
          sentData = {
            relationshipType: relation
          };
        } else {
          sentData = {
            relationshipType: relation,
            otherValue: otherRelation
          };
        }
        let save = await saveImportDataApi(importId, sentData, service);
        if (save && save.success) {
          setImportId(null);
          formik.resetForm();
          toast.success('Imported successfully');
          if (reload) {
            close();
            setReload((prev) => !prev);
          } else {
            setReload((prev) => !prev);
            // router.push('/easybaufi');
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
      <Box>
        {integrations && !!integrations.length && !next && (
          <form onSubmit={formik.handleSubmit}>
            <Grid container spacing={4}>
              {/* Accounts */}
              <Grid item xs={12}>
                <Typography as="label" variant="label1" mb={1} className="required">
                  Accounts
                </Typography>

                <FormControl
                  fullWidth
                  error={formik.touched.account && Boolean(formik.errors.account)}>
                  <Select
                    size="small"
                    labelId="europase-accounts"
                    id="europase-accounts"
                    name="account"
                    value={formik.values.account}
                    onChange={formik.handleChange}>
                    {integrations.map((account) => (
                      <MenuItem value={account._id} key={account._id}>
                        <ListItemText primary={account.settings.label} />
                      </MenuItem>
                    ))}
                  </Select>

                  <FormHelperText>{formik.touched.account && formik.errors.account}</FormHelperText>
                </FormControl>
              </Grid>

              <Grid item xs={12}>
                <Typography
                  variant="h6"
                  color={'primary'}
                  sx={{ cursor: 'pointer' }}
                  onClick={() => setFilterShow((prev) => !prev)}>
                  Filters
                  {filterShow ? (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width={20}
                      height={20}
                      viewBox="0 0 20 20"
                      style={{ marginLeft: '8px' }}>
                      <g fill="currentColor">
                        <path d="m15.36 13.268l-6-5c-1.025-.853.256-2.39 1.28-1.536l6 5c1.024.853-.256 2.39-1.28 1.536"></path>
                        <path d="m3.36 11.732l6-5c1.024-.854 2.305.683 1.28 1.536l-6 5c-1.024.854-2.305-.683-1.28-1.536"></path>
                      </g>
                    </svg>
                  ) : (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width={20}
                      height={20}
                      viewBox="0 0 20 20"
                      style={{ marginLeft: '8px' }}>
                      <g fill="currentColor">
                        <path d="m16.64 8.268l-6 5c-1.024.854-2.304-.683-1.28-1.536l6-5c1.024-.854 2.305.683 1.28 1.536"></path>
                        <path d="m4.64 6.732l6 5c1.024.853-.256 2.39-1.28 1.536l-6-5c-1.024-.853.256-2.39 1.28-1.536"></path>
                      </g>
                    </svg>
                  )}
                </Typography>
              </Grid>
              {/* Sort Order */}
              {filterShow && (
                <>
                  <Grid item xs={12}>
                    <Typography as="label" variant="label1" mb={1}>
                      Sort Order
                    </Typography>

                    <FormControl fullWidth>
                      <CsSelect
                        name="sort"
                        value={formik.values.sort}
                        onChange={formik.handleChange}>
                        <MenuItem value="absteigend">Absteigend</MenuItem>
                        <MenuItem value="aufsteigend">Aufsteigend</MenuItem>
                      </CsSelect>
                    </FormControl>
                  </Grid>

                  {/* Limit */}
                  <Grid item xs={12}>
                    <Typography as="label" variant="label1" mb={1}>
                      Limit
                    </Typography>

                    <CsTextField
                      type="number"
                      name="limit"
                      value={formik.values.limit}
                      onChange={formik.handleChange}
                      fullWidth
                      inputProps={{ min: 1 }}
                    />
                  </Grid>

                  {/* Change From */}
                  <Grid item xs={6}>
                    <Typography as="label" variant="label1" mb={1}>
                      Change From
                    </Typography>

                    <CsTextField
                      type="date"
                      name="changeFrom"
                      value={formik.values.changeFrom}
                      onChange={formik.handleChange}
                      fullWidth
                      InputLabelProps={{ shrink: true }}
                    />
                  </Grid>

                  {/* Change To */}
                  <Grid item xs={6}>
                    <Typography as="label" variant="label1" mb={1}>
                      Change To
                    </Typography>

                    <CsTextField
                      type="date"
                      name="changeTo"
                      value={formik.values.changeTo}
                      onChange={formik.handleChange}
                      fullWidth
                      InputLabelProps={{ shrink: true }}
                    />
                  </Grid>
                </>
              )}

              {/* Submit */}
              <Grid item xs={12}>
                <Button variant="contained" type="submit">
                  Submit
                </Button>
              </Grid>
            </Grid>
          </form>
        )}{' '}
        {integrations && integrations.length === 0 && !next && (
          <>
            <Box mb={5}>
              <Typography as="p" mb={5}>
                Im YPU-Profil wurde keine Integration gefunden. Bitte fügen Sie die Integration vor
                dem Import hinzu. Klicken Sie unten, um zur Integrationsseite zu gelangen
              </Typography>
              <Link href="/settings">
                <Button variant="contained">Integrationen hinzufügen</Button>
              </Link>
            </Box>
          </>
        )}
        {next && service === 'BAUFI_SMART' && (
          <ImportPreview
            integrationId={formik.values.account}
            caseId={formik.values.caseId}
            setNext={setNext}
            importSave={importData}
            newData={europaceData}
            loading={saveLoading}
            setLoading={setSaveLoading}
            relation={relation}
            setRelation={setRelation}
            otherRelation={otherRelation}
            setOtherRelation={setOtherRelation}
          />
        )}
        {next && service === 'KREDIT_SMART' && (
          <ImportEasyCreditPreview
            integrationId={formik.values.account}
            caseId={formik.values.caseId}
            setNext={setNext}
            importSave={importData}
            newData={europaceData}
            loading={saveLoading}
            setLoading={setSaveLoading}
            relation={relation}
            setRelation={setRelation}
            otherRelation={otherRelation}
            setOtherRelation={setOtherRelation}
          />
        )}
        <Backdrop open={loading} sx={{ zIndex: 9999 }}>
          <CircularProgress />
        </Backdrop>
      </Box>
    </>
  );
}

export default BulkImport;
