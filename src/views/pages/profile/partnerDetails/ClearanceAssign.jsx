import Translations from '@/layouts/components/Translations';
import {
  createClearance,
  getClearance,
  partnerActiveApi,
  removeClearanceApi
} from '@/services/api/private';
import {
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  FormControl,
  FormControlLabel,
  FormGroup,
  FormHelperText,
  Select,
  Stack,
  TextareaAutosize,
  TextField,
  Typography
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useRouter } from 'next/router';
import { clearanceStatusEnum } from '@/utils/LoanAppEnums';

const ClearanceAssign = () => {
  const [loading, setLoading] = useState(true);
  const [managementPartner, setManagementPartner] = useState([]);
  const [clearance, setClearance] = useState(null);
  const router = useRouter();
  const { id } = router?.query;

  const getActiveList = () => {
    partnerActiveApi(1, undefined, { type: 'MANAGEMENT' }, 50)
      .then((res) => {
        if (res && res.success) {
          setManagementPartner((prevData) => [...res.data.partners.docs]);

          setLoading(false);
        } else {
          setLoading(false);

          toast.error('Failed to fetch data', {
            position: toast.POSITION.BOTTOM_LEFT
          });
        }
      })
      .catch(() => setLoading(false));
  };

  const getClearanceStatus = async () => {
    try {
      setLoading(true);
      const res = await getClearance(id);
      if (res && res.success) {
        if (res && res.success) {
          setClearance(res.data);
          setLoading(false);
        }
      }
    } catch (error) {
      toast.error(error.message || 'Failed to fetch clearance status');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getActiveList();
    getClearanceStatus();
  }, []);

  const schema = yup.object().shape({
    assignTo: yup.string().required(<Translations text="ERRORS.FEILD_REQUIRED" />),
    sectionAssigned: yup
      .array()
      .of(yup.string())
      .min(1, <Translations text="ERRORS.FEILD_REQUIRED" />)
      .required(<Translations text="ERRORS.FEILD_REQUIRED" />)
  });

  const formik = useFormik({
    initialValues: {
      assignTo: '',
      message: '',
      sectionAssigned: [],
      roleIdAssigned: id
    },
    validationSchema: schema,
    onSubmit: (values) => {
      sendForClearance(values);
    }
  });

  const sendForClearance = async (values) => {
    setLoading(true);
    try {
      let sentData = {
        message: values?.message,
        managementPartnerId: values?.assignTo,
        sectionForApproval: values?.sectionAssigned
      };

      let res = await createClearance(values?.roleIdAssigned, sentData);
      if (res && res.success) {
        formik.resetForm();
        toast.success('Assigned');
      }
    } catch (error) {
      toast.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckboxChange = (value) => {
    const current = formik.values.sectionAssigned;
    const set = new Set(current);

    if (set.has(value)) {
      set.delete(value);
    } else {
      set.add(value);
    }

    formik.setFieldValue('sectionAssigned', Array.from(set));
  };

  const removeClearance = async () => {
    setLoading(true);
    try {
      let res = await removeClearanceApi(id);
      if (res && res.success) {
        setClearance(null);
        toast.success('Clearance removed successfully');
      } else {
        if (res && !res.success && res?.data?.error) {
          toast.error(res?.data?.error?.message);
        } else {
          toast.error('Failed to remove clearance');
        }
      }
    } catch (error) {
      toast.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Stack direction="row" alignItems={'center'} justifyContent={'space-between'} gap={2}>
        <Typography as="h4" variant="h4" mb={8}>
          Clearance
        </Typography>
        {clearance?.status === clearanceStatusEnum.PENDING && (
          <Button variant="outlined" color="error" onClick={removeClearance} disabled={loading}>
            Widerrufen
          </Button>
        )}
      </Stack>
      {clearance && !loading ? (
        <Box>
          {clearance?.status === clearanceStatusEnum.PENDING ? (
            <>
              <Typography as="p" variant="body1" mb={4}>
                This partner is already in clearance process.
              </Typography>
              <Typography as="p" variant="body1" fontWeight={500} mb={2}>
                Status: <Chip label={clearance?.status.toLowerCase()} color="warning" />
              </Typography>
            </>
          ) : clearance?.status === clearanceStatusEnum.APPROVED ? (
            <>
              <Typography as="p" variant="body1" mb={4}>
                This partner has been cleared by pool partner.{' '}
              </Typography>
              <Typography as="p" variant="body1" fontWeight={500} mb={2}>
                Status: <Chip label={clearance?.status.toLowerCase()} color="success" />
              </Typography>
            </>
          ) : (
            <>
              <Typography as="p" variant="body1" mb={4}>
                This partner has been declined by pool partner.{' '}
              </Typography>
              <Typography as="p" variant="body1" fontWeight={500} mb={8}>
                Status: <Chip label={clearance?.status.toLowerCase()} color="error" />
              </Typography>
              <Typography as="p" variant="body1" mb={3}>
                Begründung
              </Typography>
              <Typography as="p" variant="body2">
                {clearance?.notes}
              </Typography>
            </>
          )}
        </Box>
      ) : !loading ? (
        <form onSubmit={formik.handleSubmit}>
          <Box>
            <FormControl
              sx={{ minWidth: '450px', marginBottom: '1.5rem' }}
              error={formik.touched.assignTo && Boolean(formik.errors.assignTo)}>
              <Typography as="p" variant="label1" fontWeight={500} mb={1}>
                Select management partner
              </Typography>
              <Select
                size="small"
                native
                name="assignTo"
                value={formik.values?.assignTo}
                onChange={formik.handleChange}>
                <option value="">
                  <Translations text="COMMON.SELECT" />
                </option>
                {managementPartner.map((item) => {
                  return (
                    <option value={item._id} key={item?._id}>
                      {item?.name}
                    </option>
                  );
                })}
              </Select>
              <FormHelperText error>
                {formik.touched.assignTo && formik.errors.assignTo}
              </FormHelperText>
            </FormControl>
          </Box>
          <Box>
            <FormControl
              sx={{ minWidth: '450px', marginBottom: '1.5rem' }}
              error={formik.touched.sectionAssigned && Boolean(formik.errors.sectionAssigned)}>
              <Typography as="p" variant="label1" fontWeight={500} mb={1}>
                What need to be send for clearance?
              </Typography>

              <FormControlLabel
                control={
                  <Checkbox
                    name="sectionAssigned"
                    onChange={() => handleCheckboxChange('DOCUMENT')}
                    value="DOCUMENT"
                  />
                }
                label="Dokumente"
              />
              <FormControlLabel
                control={
                  <Checkbox
                    name="sectionAssigned"
                    onChange={() => handleCheckboxChange('COMPANY')}
                    value="COMPANY"
                  />
                }
                label="Unternehmen"
              />

              <FormHelperText error>
                {formik.touched.sectionAssigned && formik.errors.sectionAssigned}
              </FormHelperText>
            </FormControl>
          </Box>
          <Box mb={5}>
            <FormControl fullWidth>
              <Typography as="p" variant="label1" fontWeight={500} mb={1}>
                Hinweis für den geschäftsführenden Gesellschafter
              </Typography>
              <TextField
                name="message"
                value={formik.values?.message}
                onChange={formik.handleChange}
                multiline
                rows={5}
                placeholder="Nachricht"
              />
            </FormControl>
          </Box>
          <Box>
            <Button variant="contained" type="submit" disabled={loading}>
              <Translations text="COMMON.SUBMIT" />{' '}
              {loading && <CircularProgress size={18} sx={{ marginLeft: '10px' }} />}
            </Button>
          </Box>
        </form>
      ) : (
        <Stack
          direction="column"
          justifyContent={'center'}
          alignItems={'center'}
          minHeight={'40vh'}>
          <CircularProgress />
        </Stack>
      )}
    </>
  );
};

export default ClearanceAssign;
