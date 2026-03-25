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
  Divider,
  FormControl,
  FormControlLabel,
  FormGroup,
  FormHelperText,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextareaAutosize,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { useFormik } from 'formik';
import * as yup from 'yup';
import { useRouter } from 'next/router';
import { clearanceStatusEnum } from '@/utils/LoanAppEnums';
import { dateFormat } from '@/utils/hepler';

const ClearanceAssign = () => {
  const [loading, setLoading] = useState(true);
  const [managementPartner, setManagementPartner] = useState([]);
  const [clearance, setClearance] = useState(null);
  const router = useRouter();
  const { id } = router?.query;
  const [reload, setReload] = useState(false);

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
  }, [reload]);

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
        setReload((prev) => !prev);
      } else {
        if (res?.data?.error?.code === 'ALREADY_EXISTS') {
          toast.error('Bereits diesem Verwaltungsbenutzer zugewiesen');
        } else {
          toast.error('Zuweisung fehlgeschlagen');
        }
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
      {clearance && Array.isArray(clearance) && clearance.length > 0 && !loading && (
        <>
          <Stack direction="row" alignItems={'center'} justifyContent={'space-between'} gap={2}>
            <Typography as="h4" variant="h4" mb={8}>
              Clearance
            </Typography>
          </Stack>
          <Box mb={10} sx={{ border: '1px solid #bbb', borderRadius: '4px' }}>
            <TableContainer component={Paper}>
              <Table aria-label="simple table">
                <TableHead>
                  <TableRow>
                    <TableCell>S.No</TableCell>
                    <TableCell>
                      <Translations text="CLEARANCE_P.SHARED_WITH" />
                    </TableCell>
                    <TableCell>
                      <Translations text="CLEARANCE_P.PERMISSION_FOR" />
                    </TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell sx={{ width: '200px' }}>
                      <Translations text="CLEARANCE_P.MESSAGE" />
                    </TableCell>
                    <TableCell>
                      <Translations text="COMMON.CREATED_AT" />
                    </TableCell>
                    {/* <TableCell>Actions</TableCell> */}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {clearance.map((item, i) => {
                    return (
                      <TableRow key={item?._id}>
                        <TableCell>
                          <Typography as="p" variant="label2">
                            {i + 1}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography as="p" variant="label2">
                            {item?.sharedTo?.userId?.fullName}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography as="p" variant="label2">
                            {Array.isArray(item?.permissionsFor) &&
                              item?.permissionsFor.join(', ').toLowerCase()}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={item?.status ? item.status.toLowerCase() : '-'}
                            color={
                              item?.status === 'APPROVED'
                                ? 'success'
                                : item?.status === 'PENDING'
                                  ? 'warning'
                                  : 'error'
                            }
                          />
                        </TableCell>
                        <TableCell>
                          <Tooltip title={item?.message} placement="top">
                            <Typography
                              as="p"
                              variant="label2"
                              sx={{
                                whiteSpace: 'nowrap',
                                width: '180px',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis'
                              }}>
                              {item?.message}
                            </Typography>
                          </Tooltip>
                        </TableCell>

                        <TableCell>
                          <Typography as="p" variant="label2">
                            {dateFormat(item?.createdAt)}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
          <Divider sx={{ borderColor: '#bbb', borderRadius: '3px', borderWidth: '2px', my: '5' }} />
        </>
      )}

      {!loading ? (
        <form onSubmit={formik.handleSubmit}>
          <Box mt={10}>
            <Typography as="h4" variant="h4" mb={8}>
              <Translations text="ACTIVELIST.OVERVIEW.CLEARANCE.TITLE" />
            </Typography>
            <FormControl
              sx={{ minWidth: '450px', marginBottom: '1.5rem' }}
              error={formik.touched.assignTo && Boolean(formik.errors.assignTo)}>
              <Typography as="p" variant="label1" fontWeight={500} mb={1}>
                <Translations text="CLEARANCE_P.SELECT_MANAGEMNT" />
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
                <Translations text="ACTIVELIST.OVERVIEW.CLEARANCE.WHAT_TO_SEND" />
              </Typography>

              <FormControlLabel
                control={
                  <Checkbox
                    name="sectionAssigned"
                    onChange={() => handleCheckboxChange('DOCUMENT')}
                    value="DOCUMENT"
                  />
                }
                label={<Translations text="ACTIVELIST.OVERVIEW.CLEARANCE.DOCUMENTS" />}
              />
              <FormControlLabel
                control={
                  <Checkbox
                    name="sectionAssigned"
                    onChange={() => handleCheckboxChange('COMPANY')}
                    value="COMPANY"
                  />
                }
                label={<Translations text="ACTIVELIST.OVERVIEW.CLEARANCE.COMPANY" />}
              />

              <FormHelperText error>
                {formik.touched.sectionAssigned && formik.errors.sectionAssigned}
              </FormHelperText>
            </FormControl>
          </Box>
          <Box mb={5}>
            <FormControl fullWidth>
              <Typography as="p" variant="label1" fontWeight={500} mb={1}>
                <Translations text="ACTIVELIST.OVERVIEW.CLEARANCE.NOTE_FOR_MANAGER" />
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
