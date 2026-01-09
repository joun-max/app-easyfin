import { Fragment, useState } from 'react';

import {
  CsTextField,
  CsSelect,
  CsFormLabel,
  CsTextArea
} from '@/@core/components/styledComponents';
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
import { useAuth } from '@/hooks/useAuth';
import Icon from 'src/@core/components/icon';
import * as yup from 'yup';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { errorTransaltion } from '@/helper';
import FormError from '@/views/components/FormError';
// import { ApiOnboarding } from "@/services/api/ApiOnboarding";

// import { setLocale } from 'yup';

const LegalForm = ({ partnerOnboarding, toggleSideBar }) => {
  const [loading, setLoading] = useState(false);
  const { setPartnerOnboarding, user } = useAuth();

  // const schema = yup.object().shape({
  //   // iban: yup.string().required(errorTransaltion.required),
  //   impressumLink:yup.string()
  //   .matches(
  //       /((https?):\/\/)?(www.)?[a-z0-9]+(\.[a-z]{2,}){1,3}(#?\/?[a-zA-Z0-9#]+)*\/?(\?[a-zA-Z0-9-_]+=[a-zA-Z0-9-%]+&?)?$/,
  //       'Please enter valid url'
  //   )
  //   .typeError('Please enter valid url'),
  // });

  const {
    control,
    setError,
    handleSubmit,
    formState: { errors, isDirty }
  } = useForm({
    defaultValues: partnerOnboarding,
    mode: 'onBlur'
  });

  const submit = (data) => {
    if (isDirty) {
      setPartnerOnboarding({ ...partnerOnboarding, ...data });
      let sentData = {
        impressumLink: data.impressumLink,
        impressum: data.impressum
      };

      ApiOnboarding.saveImpressum(user.id, sentData)
        .then((res) => {
          if (res && res.code === 200) {
            setLoading(true);

            handleNext();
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
      setLoading(false);
      handleNext();
    }
  };

  return (
    <Fragment>
      <form onSubmit={handleSubmit(submit)} style={{ padding: '1rem' }}>
        <Grid container spacing={3}>
          <Grid item xs={11}>
            <Typography as="p" variant="h5">
              Legal Information
            </Typography>
          </Grid>
          <Grid item xs={1} textAlign={'right'}>
            <IconButton onClick={toggleSideBar}>
              <Icon icon="ion:close-outline" />
            </IconButton>
          </Grid>

          <Grid item xs={12}>
            <FormGroup>
              <CsFormLabel>Impressum Link</CsFormLabel>
              <Controller
                name="impressumLink"
                control={control}
                render={({ field: { value, onChange, onBlur } }) => (
                  <CsTextArea value={value} onChange={onChange} onBlur={onBlur} />
                )}
              />
            </FormGroup>
            <FormError errors={errors} name="impressumLink" />
          </Grid>
          <Grid item xs={12}>
            <FormGroup>
              <CsFormLabel>Impressum </CsFormLabel>
              <Controller
                name="impressum"
                control={control}
                render={({ field: { value, onChange, onBlur } }) => (
                  <CsTextArea
                    multiline
                    rows={8}
                    value={value}
                    onChange={onChange}
                    onBlur={onBlur}
                  />
                )}
              />
            </FormGroup>
          </Grid>

          <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button variant="contained" type="submit">
              Submit
            </Button>
          </Grid>
        </Grid>
      </form>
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
      <Backdrop open={loading} sx={{ zIndex: 9999 }}>
        <CircularProgress />
      </Backdrop>
    </Fragment>
  );
};

export default LegalForm;
