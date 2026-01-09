import { Fragment, useState } from 'react';

import { CsTextField, CsSelect, CsFormLabel } from '@/@core/components/styledComponents';
import {
  Grid,
  FormGroup,
  Typography,
  Button,
  FormControlLabel,
  Checkbox,
  Box,
  Stack,
  Select,
  MenuItem,
  Radio,
  RadioGroup,
  FormControl,
  Backdrop,
  CircularProgress,
  IconButton
} from '@mui/material';
import Icon from 'src/@core/components/icon';
import * as yup from 'yup';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { errorTransaltion } from '@/helper';
import FormError from '@/views/components/FormError';
// import { ApiOnboarding } from "@/services/api/ApiOnboarding";
import { useAuth } from '@/hooks/useAuth';
// import { setLocale } from 'yup';

const TaxInfoForm = ({ partnerOnboarding, toggleSideBar }) => {
  const [loading, setLoading] = useState(false);
  const { setPartnerOnboarding, user } = useAuth();

  const schema = yup.object().shape({
    taxId: yup.string().required(errorTransaltion.required),
    iban: yup.string().required(errorTransaltion.required)
  });

  const {
    control,
    setError,
    handleSubmit,
    formState: { errors, isDirty }
  } = useForm({
    defaultValues: { ...partnerOnboarding },
    mode: 'onBlur',
    resolver: yupResolver(schema)
  });

  const submit = (data) => {
    //  console.log("data",data)
    setLoading(false);
    let sentData = {
      taxId: data.taxId,
      iban: data.iban,
      company_form: data.company_form,
      referred_from: data.referred_from,
      holding_over_10p: data.holding_over_10p
    };

    if (isDirty) {
      setPartnerOnboarding({ ...partnerOnboarding, ...data });
      ApiOnboarding.saveTaxInfoInfo(user.id, sentData)
        .then((res) => {
          if (res && res.code === 200) {
            setLoading(true);

            toggleSideBar();
          } else {
            toast.error('Failed to save data', {
              position: toast.POSITION.BOTTOM_LEFT
            });
          }
        })
        .catch((err) => {
          toast.error('Failed to save data', {
            position: toast.POSITION.BOTTOM_LEFT
          });
        });
    } else {
      toggleSideBar();
    }
  };

  return (
    <Fragment>
      <form onSubmit={handleSubmit(submit)} style={{ padding: '1rem' }}>
        <Grid container spacing={3}>
          <Grid item xs={11}>
            <Typography as="p" variant="h5">
              Makler Information
            </Typography>
          </Grid>
          <Grid item xs={1} textAlign={'right'}>
            <IconButton onClick={toggleSideBar}>
              <Icon icon="ion:close-outline" />
            </IconButton>
          </Grid>

          <Grid item xs={12} sm={6}>
            <FormGroup>
              <CsFormLabel className="required">Steuer ID</CsFormLabel>
              <Controller
                name="taxId"
                control={control}
                render={({ field: { value, onChange, onBlur } }) => (
                  <CsTextField type="text" value={value} onChange={onChange} onBlur={onBlur} />
                )}
              />
            </FormGroup>
            <FormError errors={errors} name="taxId" />
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormGroup>
              <CsFormLabel>Unternehmensform</CsFormLabel>
              <Controller
                name="company_form"
                control={control}
                render={({ field: { value, onChange, onBlur } }) => (
                  <CsSelect onChange={onChange} value={value}>
                    <MenuItem value="Einzelunternehmen">Einzelunternehmen</MenuItem>
                    <MenuItem value="Gesellschaft bürgerlichen Rechts (GbR)">
                      Gesellschaft bürgerlichen Rechts (GbR)
                    </MenuItem>
                    <MenuItem value="Eingetragener Kaufmann (e.K.)">
                      Eingetragener Kaufmann (e.K.)
                    </MenuItem>
                    <MenuItem value="Offene Handelsgesellschaft (OHG)">
                      Offene Handelsgesellschaft (OHG)
                    </MenuItem>
                    <MenuItem value="Kommanditgesellschaft (KG)">
                      Kommanditgesellschaft (KG)
                    </MenuItem>
                    <MenuItem value="Gesellschaft mit beschränkter Haftung (GmbH) oder">
                      Gesellschaft mit beschränkter Haftung (GmbH) oder
                    </MenuItem>
                    <MenuItem value="Unternehmergesellschaft (haftungsbeschränkt)">
                      Unternehmergesellschaft (haftungsbeschränkt)
                    </MenuItem>
                    <MenuItem value="Aktiengesellschaft (AG)">Aktiengesellschaft (AG)</MenuItem>
                    <MenuItem value="GmbH & Co KG">GmbH & Co KG</MenuItem>
                  </CsSelect>
                )}
              />
            </FormGroup>
          </Grid>

          <Grid item xs={12} sm={6}>
            <FormGroup>
              <CsFormLabel className="required">IBAN </CsFormLabel>
              <Controller
                name="iban"
                control={control}
                render={({ field: { value, onChange, onBlur } }) => (
                  <CsTextField type="text" value={value} onChange={onChange} onBlur={onBlur} />
                )}
              />
            </FormGroup>
            <FormError errors={errors} name="iban" />
          </Grid>

          <Grid item xs={12} sm={6}>
            <FormGroup>
              <CsFormLabel>Recommendation From </CsFormLabel>
              <Controller
                name="referred_from"
                control={control}
                render={({ field: { value, onChange, onBlur } }) => (
                  <CsTextField type="text" value={value} onChange={onChange} onBlur={onBlur} />
                )}
              />
            </FormGroup>
          </Grid>
          <Grid item xs={12} sm={12}>
            <FormControl>
              <CsFormLabel>
                Beteiligungen: von und an Versicherungsunternehmen über 10%{' '}
              </CsFormLabel>
              <Controller
                name="holding_over_10p"
                control={control}
                render={({ field: { value, onChange, onBlur } }) => (
                  <RadioGroup
                    row
                    value={value}
                    name="simple-radio"
                    onChange={onChange}
                    aria-label="simple-radio">
                    <FormControlLabel
                      sx={{ fontSize: '14px' }}
                      value="yes"
                      control={<Radio />}
                      label="Ja"
                    />
                    <FormControlLabel
                      sx={{ fontSize: '14px' }}
                      value="no"
                      control={<Radio />}
                      label="Nein"
                    />
                  </RadioGroup>
                )}
              />
            </FormControl>
          </Grid>
          <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button variant="contained" type="submit">
              Submit
            </Button>
          </Grid>
        </Grid>
      </form>
      <Backdrop open={loading} sx={{ zIndex: 9999 }}>
        <CircularProgress />
      </Backdrop>
      <ToastContainer
        position="bottom-left"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick={false}
        rtl={false}
        pauseOnFocusLoss
        pauseOnHover
      />
    </Fragment>
  );
};

export default TaxInfoForm;
