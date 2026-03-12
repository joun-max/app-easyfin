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
import {
  ImportFromEuropaceApi,
  massImportApi,
  saveImportDataApi
} from '@/services/api/private/Intigrations';
import { useRouter } from 'next/router';
import Link from 'next/link';
import moment from '@/utils/momentWithLocale';
import { RelationshipEnum, relationshipOptions } from '@/utils/LoanAppEnums';

function BulkImport({
  close,
  integrations,
  reload = false,
  setReload = undefined,
  service = 'BAUFI_SMART',
  setOptions,
  setBulkData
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
    sort: 'absteigend',
    changeFrom: '',
    changeTo: '',
    limit: 10
  };

  const schema = yup.object({
    changeTo: yup.date().min(yup.ref('changeFrom'), 'changeTo must be greater than changeFrom')
  });
  const formik = useFormik({
    initialValues: initialState,
    validationSchema: schema,
    onSubmit: (values) => {
      getBulkImportData(values);
    }
  });

  const getBulkImportData = async (values) => {
    setLoading(true);
    try {
      let data = { ...values };
      let res = await massImportApi(integrations?.id, data);

      if (res && res.success) {
        setOptions(values);
        setBulkData(res.data || []);
        setReload((prev) => !prev);
        close();
      } else {
        if (res && !res.success && res?.data?.error) {
          toast.error(res.data.error?.message || 'Something went wrong');
        } else {
          toast.error(res?.message || 'Something went wrong');
        }
      }
    } catch (error) {
      toast.error(error?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Box>
        {integrations && integrations?.id && (
          <form onSubmit={formik.handleSubmit}>
            <Grid container spacing={4}>
              {/* Accounts */}
              <Grid item xs={12}>
                <Typography as="label" variant="label1" mb={1} className="required">
                  Accounts
                </Typography>

                <Typography variant="body2" mb={1}>
                  {integrations?.name}
                </Typography>
              </Grid>

              <Grid item xs={12}>
                <Typography
                  variant="h6"
                  color={'primary'}
                  sx={{ cursor: 'pointer' }}
                  onClick={() => setFilterShow((prev) => !prev)}>
                  Filters
                </Typography>
              </Grid>
              {/* Sort Order */}

              <>
                <Grid item xs={12}>
                  <Typography as="label" variant="label1" mb={1}>
                    <Translations text="SORT_ORDER" />
                  </Typography>

                  <FormControl fullWidth>
                    <CsSelect name="sort" value={formik.values.sort} onChange={formik.handleChange}>
                      <MenuItem value="absteigend">
                        <Translations text="DESCENDING" />
                      </MenuItem>
                      <MenuItem value="aufsteigend">
                        <Translations text="ASCENDING" />
                      </MenuItem>
                    </CsSelect>
                  </FormControl>
                </Grid>

                {/* Limit */}
                <Grid item xs={12}>
                  <Typography as="label" variant="label1" mb={1}>
                    <Translations text="LIMIT" />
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
                    <Translations text="CHANGE_FROM" />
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
                    <Translations text="CHANGE_TO" />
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

              {/* Submit */}
              <Grid item xs={12}>
                <Button
                  variant="contained"
                  type="submit"
                  sx={{ marginTop: '1.5rem' }}
                  disabled={loading}>
                  <Translations text="IMPORT" />{' '}
                  {loading && <CircularProgress size={20} sx={{ ml: 2 }} />}
                </Button>
              </Grid>
            </Grid>
          </form>
        )}
      </Box>
    </>
  );
}

export default BulkImport;
