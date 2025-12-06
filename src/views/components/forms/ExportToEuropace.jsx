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
  FormHelperText,
  LinearProgress,
  FormGroup
} from '@mui/material';
import { CsAutoComplete, CsSelect, CsTextField } from '@/@core/components/styledComponents';
import {
  replaceExportToEuropaceApi,
  EurospaceIntigrationLists,
  ImportFromEuropaceApi,
  getDiffrenceLoanAppApi
} from '@/services/api/private/Intigrations';
import { ToastContainer, toast } from 'react-toastify';
import { useFormik } from 'formik';
import Translations from '@/layouts/components/Translations';
import * as yup from 'yup';
import { exportToEuropaceApi, showLoanApplicationApi } from '@/services/api/private';
import { LoadingButton } from '@mui/lab';
import { Icon } from '@iconify/react';
import { getDiffApp, removeUndefinedValues } from '@/utils/hepler';
import { getDataGridUtilityClass } from '@mui/x-data-grid';
import Link from 'next/link';

function ExportToEuropace({ application, close }) {
  const [europaseAllAccounts, setEuropaceAllAccounts] = useState([]);
  const [europaseAccounts, setEuropaceAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [options, setOptions] = useState([application]);
  const loadApplicant = open && options.length === 0;
  const [exportProgress, setExportProgress] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [checkState, setCheckState] = useState([]);
  const [checkStatusData, setCheckStatusData] = useState([]);
  const [forReview, setForReview] = useState(false);
  const [caseId, setCaseId] = useState(null);
  const [checkboxStates, setCheckboxStates] = useState(Array(checkStatusData.length).fill(false));
  const initialState = {
    service: 'BAUFI_SMART',
    account: [],
    applicant: '',
    isNew: false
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

  const handleCheckboxChange = (index) => {
    setCheckboxStates((prev) => {
      const newStates = [...prev];
      newStates[index] = !newStates[index]; // Toggle the checkbox state
      return newStates;
    });
  };

  //   let accounts = data.account;
  //   setCheckStatusData([]);
  //   for (let index = 0; index < accounts.length; index++) {
  //     setSaveLoading(true);
  //     setUploading(true);
  //     setExportProgress((prevProgress) => {
  //       const newProgress = [...prevProgress];
  //       newProgress[index] = { ...newProgress[index], loading: true, success: false, error: null };
  //       return newProgress;
  //     });
  //     let sentData = {
  //       service: data.service,
  //       integration: data.account[index]
  //     };
  //     try {
  //       let res = await exportToEuropaceApi(data.applicant.id, sentData, (progress) =>
  //         updateProgress(index, progress)
  //       );
  //       if (res && res.success) {
  //         setSaveLoading(false);
  //         if (res.message === 'Already exported') {
  //           console.log('RES>DATA', res.data);
  //           // setCheckStatusData((prev) => [...prev, res.data]);
  //           // let getDataFromEuropace = await ImportFromEuropaceApi({
  //           //   integrationId: res.data.integrationId,
  //           //   caseId: res.data.caseId
  //           // });
  //           setCaseId(res.data.caseId);
  //           // let getDataFromEasyFin = await showLoanApplicationApi(data.applicant.id);
  //           let getDiffrence = await getDiffrenceLoanAppApi(data.applicant.id, {
  //             integration: res.data.integrationId,
  //             caseid: res.data.caseId
  //           });

  //           if (getDiffrence.message === 'No diffrence') {
  //             exportToEuropaceViaPut();
  //             return false;
  //           }
  //           if (getDiffrence && Object.keys(getDiffrence.data.diffrence)) {
  //             setCheckStatusData((prev) => [...prev, res.data]);
  //             setForReview(true);
  //           }
  //           setUploading(false);
  //         } else {
  //           setExportProgress((prevProgress) => {
  //             const newProgress = [...prevProgress];
  //             newProgress[index] = {
  //               ...newProgress[index],
  //               loading: false,
  //               success: true,
  //               error: null
  //             };
  //             return newProgress;
  //           });
  //           toast.success('Successfully Exported to europace', {
  //             position: toast.POSITION.BOTTOM_LEFT
  //           });
  //         }
  //         formik.resetForm();
  //       } else {
  //         setSaveLoading(false);
  //         setExportProgress((prevProgress) => {
  //           const newProgress = [...prevProgress];
  //           newProgress[index] = {
  //             ...newProgress[index],
  //             loading: false,
  //             success: false,
  //             error: 'Export failed'
  //           };
  //           return newProgress;
  //         });
  //         toast.error('Exported to europace failed', {
  //           position: toast.POSITION.BOTTOM_LEFT
  //         });
  //       }
  //     } catch (error) {
  //       console.log(error);
  //       setSaveLoading(false);
  //       setExportProgress((prevProgress) => {
  //         const newProgress = [...prevProgress];
  //         newProgress[index] = {
  //           ...newProgress[index],
  //           loading: false,
  //           success: false,
  //           error: JSON.stringify(error)
  //         };
  //         return newProgress;
  //       });
  //       toast.error(JSON.stringify(error), {
  //         position: toast.POSITION.BOTTOM_LEFT
  //       });
  //     }
  //   }
  //   setCheckState(true);
  //   // close();
  // };

  const exportToEuropace = async (data) => {
    let accounts = data.account;
    setCheckStatusData([]); // Reset the check status data at the beginning
    setSaveLoading(true); // Set loading state for the entire process
    setUploading(true); // Show uploading state during API calls

    // Initialize progress for all accounts at once
    setExportProgress(
      accounts.map((item, index) => ({
        index,
        loading: true,
        success: false,
        error: null,
        account: item
      }))
    );

    // Initialize check state for all accounts
    const initialCheckState = accounts.map(() => false);
    setCheckState(initialCheckState); // Set initial check state for each account

    for (let index = 0; index < accounts.length; index++) {
      let sentData = {
        service: data.service,
        integration: data.account[index],
        isNew: data.isNew
      };

      try {
        let res = await exportToEuropaceApi(data.applicant.id, sentData, (progress) =>
          updateProgress(index, progress)
        );

        if (res && res.success) {
          if (res.message === 'Already exported') {
            setCaseId(res.data.caseId);

            let getDiffrence = await getDiffrenceLoanAppApi(data.applicant.id, {
              integration: res.data.integrationId,
              caseid: res.data.caseId
            });

            if (getDiffrence.message === 'No diffrence') {
              await exportToEuropaceViaPut();
              // Update check state for this account to false (no need for review)
              handleCheckStateChange(index, false);
            } else if (getDiffrence && Object.keys(getDiffrence.data.diffrence).length) {
              setCheckStatusData((prev) => [...prev, res.data]); // Add to check status data
              handleCheckStateChange(index, true); // Set check state to true (requires review)
              setForReview(true); // Enable review mode if there are differences
            }
          } else {
            toast.success('Successfully Exported to europace', {
              position: toast.POSITION.BOTTOM_LEFT
            });
          }

          // Update progress on success
          setExportProgress((prevProgress) => {
            const newProgress = [...prevProgress];
            newProgress[index] = {
              ...newProgress[index],
              loading: false,
              success: true,
              error: null
            };
            return newProgress;
          });
        } else {
          if (res && !res.success && res?.data?.error) {
            toast.error(res?.data?.error?.message, {
              position: toast.POSITION.BOTTOM_LEFT
            });
          } else {
            toast.error('Export to europace failed', {
              position: toast.POSITION.BOTTOM_LEFT
            });
          }
          // Handle failure case

          // Update progress with error
          setExportProgress((prevProgress) => {
            const newProgress = [...prevProgress];
            newProgress[index] = {
              ...newProgress[index],
              loading: false,
              success: false,
              error: 'Export failed'
            };
            return newProgress;
          });

          handleCheckStateChange(index, false); // Set check state to false for failed export
        }
      } catch (error) {
        // Catch and handle errors
        console.error(error);

        // Update progress with error
        setExportProgress((prevProgress) => {
          const newProgress = [...prevProgress];
          newProgress[index] = {
            ...newProgress[index],
            loading: false,
            success: false,
            error: JSON.stringify(error)
          };
          return newProgress;
        });

        toast.error(`Error: ${JSON.stringify(error)}`, {
          position: toast.POSITION.BOTTOM_LEFT
        });

        handleCheckStateChange(index, false); // Set check state to false for accounts with error
      }
    }

    // Mark all iterations as completed
    setSaveLoading(false);
    setUploading(false); // Turn off uploading state after all API calls finish
  };

  const handleCheckStateChange = (index, value) => {
    setCheckState((prevState) => {
      const newState = [...prevState];
      newState[index] = value; // Set checkState for the specific account
      return newState;
    });
  };
  const updateProgress = (index, progress) => {
    setExportProgress((prevProgress) => {
      const newProgress = [...prevProgress];
      newProgress[index].progress = progress;
      return newProgress;
    });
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
          // setExportProgress(
          //   res.data.integrations.map((item) => ({
          //     loading: false,
          //     intigration: item,
          //     success: false,
          //     error: null,
          //     progress: 0
          //   }))
          // );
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

  const handleExportCheckbox = (data, e, index) => {
    let val = e.target.checked;
    let updatedItems = [...checkStatusData];
    updatedItems[index] = { ...updatedItems[index], replace: true };
    setCheckStatusData(updatedItems);
  };

  const exportToEuropaceViaPut = async () => {
    if (checkStatusData && checkStatusData.length > 0) {
      for (let index = 0; index < checkStatusData.length; index++) {
        setCheckState(false);
        setUploading(true);
        setExportProgress((prevProgress) => {
          const newProgress = [...prevProgress];
          newProgress[index] = {
            loading: true,
            success: false,
            error: null,
            intigration: {
              settings: {
                label: checkStatusData[index].label
              }
            }
          };
          return newProgress;
        });
        let sentData = {
          integration: checkStatusData[index].integrationId,
          caseId: checkStatusData[index].caseId
        };

        try {
          let res = await replaceExportToEuropaceApi(
            checkStatusData[index].applicationId,
            sentData
          );
          if (res && res.success) {
            setSaveLoading(false);

            setExportProgress((prevProgress) => {
              const newProgress = [...prevProgress];
              newProgress[index] = {
                ...newProgress[index],
                loading: false,
                success: true,
                error: null
              };
              return newProgress;
            });
            toast.success('Successfully Exported to europace', {
              position: toast.POSITION.BOTTOM_LEFT
            });
          } else {
            setSaveLoading(false);
            setExportProgress((prevProgress) => {
              const newProgress = [...prevProgress];
              newProgress[index] = {
                ...newProgress[index],
                loading: false,
                success: false,
                error: 'Export failed'
              };
              return newProgress;
            });
            if (res && !res.success && res?.data?.error) {
              toast.error(res?.data?.error?.message, {
                position: toast.POSITION.BOTTOM_LEFT
              });
            } else {
              toast.error('Export to europace failed', {
                position: toast.POSITION.BOTTOM_LEFT
              });
            }
          }
        } catch (error) {
          setSaveLoading(false);
          setExportProgress((prevProgress) => {
            const newProgress = [...prevProgress];
            newProgress[index] = {
              ...newProgress[index],
              loading: false,
              success: false,
              error: JSON.stringify(error)
            };
            return newProgress;
          });
          toast.error(JSON.stringify(error), {
            position: toast.POSITION.BOTTOM_LEFT
          });
        }
      }
    } else {
      toast.error('Nothing found to export');
    }
  };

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
                      <MenuItem
                        value={account._id}
                        key={account._id}
                        sx={{
                          '&.Mui-selected': {
                            background: 'unset !important',
                            backgroundColor: 'unset !important'
                          }
                        }}>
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
              <Stack direction="row" gap={5} mt={5}>
                <Box>
                  <FormGroup>
                    <FormControlLabel
                      name="isNew"
                      control={
                        <Checkbox
                          name="isNew"
                          value={formik.values.isNew}
                          onChange={(e) => formik.setFieldValue('isNew', e.target.checked === true)}
                        />
                      }
                      label="Export as new"
                    />
                  </FormGroup>
                </Box>
                <Box
                  ml="auto"
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 5
                  }}>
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
                </Box>
              </Stack>
            </Grid>
          </Grid>
        </form>
      ) : (
        <Stack sx={{ height: '40vh' }} justifyContent="center" alignItems="center">
          <CircularProgress />
        </Stack>
      )}

      {checkStatusData.length > 0 && (
        <>
          {checkStatusData.map((data, index) => {
            return (
              <>
                {checkState[index] && (
                  <>
                    <Box sx={{ marginTop: '2rem' }} key={index}>
                      {data.caseId && (
                        <Stack direction="row" alignItems="center" gap={1}>
                          <Box sx={{ width: '50px' }}>
                            <Checkbox
                              id={`${data.caseId}`}
                              size="small"
                              checked={checkboxStates[index]} // Set checkbox state
                              onChange={() => handleCheckboxChange(index)} // Handle checkbox change
                            />
                          </Box>
                          <Box>
                            <Typography as="label" fontSize={'14px'} htmlFor={`${data.caseId}`}>
                              Wir haben unterschiedliche Informationen über deinen Kunden in deinem{' '}
                              <Typography as="span" fontWeight={600}>
                                {data.label}
                              </Typography>{' '}
                              account festgestellt. Bitte überprüfe die Daten bevor du Sie
                              exportierst.
                            </Typography>
                          </Box>
                        </Stack>
                      )}
                    </Box>
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      alignItems="center"
                      mt={5}>
                      <Button
                        size="small"
                        sx={{ minWidth: '200px' }}
                        variant="outlined"
                        color="error"
                        onClick={() => setCheckState(false)}>
                        Cancel
                      </Button>

                      <Link
                        href={`/partner/loan-application/${application?.id}/export?caseid=${caseId}&integrationid=${data.integrationId}`}
                        target="_blank"
                        rel="noopener noreferrer">
                        <Button
                          variant="contained"
                          disabled={!checkboxStates[index]}
                          size="small"
                          sx={{ minWidth: '200px' }}
                          // onClick={exportToEuropaceViaPut}
                        >
                          Continue & Review
                        </Button>
                      </Link>
                    </Stack>
                  </>
                )}
              </>
            );
          })}
        </>
      )}

      {exportProgress.length > 0 &&
        uploading &&
        exportProgress.map((progress, index) => (
          <Box
            key={index}
            sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '16px' }}
            mt={6}>
            <Stack direction="row" alignItems="center" gap={'5px'}>
              <Box>
                {progress.success && !checkState[index] && (
                  <Icon
                    icon="game-icons:check-mark"
                    width="2.0em"
                    height="2.0em"
                    style={{ color: '#36c723' }}
                  />
                )}
              </Box>
              <Box>
                {!checkState[index] && (
                  <Typography variant="body1" style={{ marginBottom: 0 }}>
                    Exporting to{' '}
                    {
                      europaseAccounts.find((item) => item?._id === progress?.account)?.settings
                        ?.label
                    }{' '}
                    :
                  </Typography>
                )}
              </Box>
            </Stack>

            {progress.loading ? (
              <Box sx={{ flex: 1 }}>
                <LinearProgress style={{ flex: 1, marginRight: 8 }} />
              </Box>
            ) : progress.success && !checkState[index] ? (
              <Box
                sx={{
                  flex: 1,
                  textAlign: 'right',
                  display: 'flex',
                  flexDirection: 'row',
                  gap: '8px',
                  justifyContent: 'end',
                  alignItems: 'center'
                }}>
                <Icon
                  icon="lets-icons:check-fill"
                  width="1.5em"
                  height="1.5em"
                  style={{ color: '#36c723' }}
                />
                <Typography variant="body2" color="primary">
                  Completed
                </Typography>
              </Box>
            ) : progress.error ? (
              <Typography variant="body2" color="error" sx={{ flex: 1, textAlign: 'right' }}>
                {progress.error}
              </Typography>
            ) : null}
          </Box>
        ))}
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
    </>
  );
}

export default ExportToEuropace;
