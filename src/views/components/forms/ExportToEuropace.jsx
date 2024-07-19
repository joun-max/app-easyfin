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
  LinearProgress
} from '@mui/material';
import { CsAutoComplete, CsSelect, CsTextField } from '@/@core/components/styledComponents';
import {
  EurospaceExportCheck,
  replaceExportToEuropaceApi,
  EurospaceIntigrationLists,
  ImportFromEuropaceApi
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
  const [checkState, setCheckState] = useState(false);
  const [checkStatusData, setCheckStatusData] = useState([]);
  const [forReview, setForReview] = useState(false);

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
    let accounts = data.account;
    let diffrence = {};
    setCheckStatusData([]);
    for (let index = 0; index < accounts.length; index++) {
      setSaveLoading(true);
      setUploading(true);
      setExportProgress((prevProgress) => {
        const newProgress = [...prevProgress];
        newProgress[index] = { ...newProgress[index], loading: true, success: false, error: null };
        return newProgress;
      });
      let sentData = {
        service: data.service,
        integration: data.account[index]
      };
      try {
        let res = await exportToEuropaceApi(data.applicant.id, sentData, (progress) =>
          updateProgress(index, progress)
        );
        if (res && res.success) {
          setSaveLoading(false);
          if (res.message === 'Already exported') {
            let getDataFromEuropace = await ImportFromEuropaceApi({
              integrationId: res.data.integrationId,
              caseId: res.data.caseId
            });
            let getDataFromEasyFin = await showLoanApplicationApi(data.applicant.id);
            if (getDataFromEuropace && getDataFromEasyFin) {
              let firstApplicantDif = getDiffApp(
                getDataFromEasyFin.data.application?.households?.['0'].applicants?.firstApplicant,
                getDataFromEuropace.data.mapData.households?.['0'].applicants?.firstApplicant
              );

              let secondApplicantDif = getDiffApp(
                getDataFromEasyFin.data.application?.households?.['0'].applicants?.secondApplicant,
                getDataFromEuropace.data.mapData.households?.['0'].applicants?.secondApplicant
              );

              let childrenDiff = getDiffApp(
                getDataFromEasyFin.data.application?.households?.['0']?.childCapture,
                getDataFromEuropace.data.mapData.households?.['0']?.childCapture
              );

              let assetDiff;
              let incomeDiff;
              let expenseDiff;
              let liabilitiesDiff;

              if (getDataFromEuropace.data.mapData.households?.['0']?.financialSituation?.assets) {
                assetDiff = getDiffApp(
                  getDataFromEasyFin.data.application?.households?.['0']?.financialSituation
                    ?.assets,
                  getDataFromEuropace.data.mapData.households?.['0']?.financialSituation?.assets
                );
              }
              if (getDataFromEuropace.data.mapData.households?.['0']?.financialSituation?.incomes) {
                incomeDiff = getDiffApp(
                  getDataFromEasyFin.data.application?.households?.['0']?.financialSituation
                    ?.incomes,
                  getDataFromEuropace.data.mapData.households?.['0']?.financialSituation?.incomes
                );
              }
              if (
                getDataFromEuropace.data.mapData.households?.['0']?.financialSituation?.expenses
              ) {
                expenseDiff = getDiffApp(
                  getDataFromEasyFin.data.application?.households?.['0']?.financialSituation
                    ?.expenses,
                  getDataFromEuropace.data.mapData.households?.['0']?.financialSituation?.expenses
                );
              }
              if (
                getDataFromEuropace.data.mapData.households?.['0']?.financialSituation?.liabilities
              ) {
                liabilitiesDiff = getDiffApp(
                  getDataFromEasyFin.data.application?.households?.['0']?.financialSituation
                    ?.liabilities,
                  getDataFromEuropace.data.mapData.households?.['0']?.financialSituation
                    ?.liabilities
                );
              }

              let existingLonsDiff;
              if (
                getDataFromEuropace.data.mapData.households?.['0']?.financialSituation
                  ?.existingImmobilienCapture
              ) {
                existingLonsDiff = getDiffApp(
                  getDataFromEasyFin.data.application?.households?.['0']?.financialSituation
                    ?.existingImmobilienCapture,
                  getDataFromEuropace.data.mapData.households?.['0']?.financialSituation
                    ?.existingImmobilienCapture
                );
              }
              let additionInfoDiff;
              if (getDataFromEuropace.data.mapData.households?.['0']?.additionInfo) {
                additionInfoDiff = getDiffApp(
                  getDataFromEasyFin.data.application?.households?.['0']?.additionInfo,
                  getDataFromEuropace.data.mapData.households?.['0']?.additionInfo
                );
              }
              let immobileDiff;
              let loanListDiff;
              if (getDataFromEuropace.data.mapData?.financeObject) {
                if (getDataFromEuropace.data.mapData?.financeObject?.immobilie) {
                  immobileDiff = getDiffApp(
                    getDataFromEasyFin.data.application?.financeObject?.immobilie,
                    getDataFromEuropace.data.mapData?.financeObject?.immobilie
                  );
                }
                if (getDataFromEuropace.data.mapData?.financeObject?.loanListCapture) {
                  loanListDiff = getDiffApp(
                    getDataFromEasyFin.data.application?.financeObject?.loanListCapture,
                    getDataFromEuropace.data.mapData?.financeObject?.loanListCapture
                  );
                }
              }

              let finpurposeDiff;
              let unsecuredLoanDiff;
              let financingModuleDiff;

              if (getDataFromEuropace.data.mapData?.financeObject) {
                if (getDataFromEuropace.data.mapData?.financeObject?.finPurpose) {
                  finpurposeDiff = getDiffApp(
                    getDataFromEasyFin.data.application?.financeObject?.finPurpose,
                    getDataFromEuropace.data.mapData?.financeObject?.finPurpose
                  );
                }

                if (getDataFromEuropace.data.mapData?.financeObject?.unsecuredExternalLoans) {
                  unsecuredLoanDiff = getDiffApp(
                    getDataFromEasyFin.data.application?.financeObject?.unsecuredExternalLoans,
                    getDataFromEuropace.data.mapData?.financeObject?.unsecuredExternalLoans
                  );
                }

                if (getDataFromEuropace.data.mapData?.financeObject?.financingModules) {
                  financingModuleDiff = getDiffApp(
                    getDataFromEasyFin.data.application?.financeObject?.financingModules,
                    getDataFromEuropace.data.mapData?.financeObject?.financingModules
                  );
                }
              }
              let bankDetailsDiff;
              if (getDataFromEuropace.data.mapData?.bankDetails) {
                bankDetailsDiff = getDiffApp(
                  getDataFromEasyFin.data.application?.bankDetails,
                  getDataFromEuropace.data.mapData?.bankDetails
                );
              }

              diffrence = {
                firstApplicant:
                  firstApplicantDif && Object.keys(firstApplicantDif).length > 0
                    ? { ...firstApplicantDif }
                    : undefined,
                secondApplicant:
                  secondApplicantDif && Object.keys(secondApplicantDif).length > 0
                    ? { ...secondApplicantDif }
                    : undefined,
                childCapture: childrenDiff,
                assets:
                  assetDiff && Object.keys(assetDiff).length > 0 ? { ...assetDiff } : undefined,
                income:
                  incomeDiff && Object.keys(incomeDiff).length > 0 ? { ...incomeDiff } : undefined,
                expense:
                  expenseDiff && Object.keys(expenseDiff).length > 0
                    ? { ...expenseDiff }
                    : undefined,
                liabilities:
                  liabilitiesDiff && Object.keys(liabilitiesDiff).length > 0
                    ? { ...liabilitiesDiff }
                    : undefined,
                existingLoan:
                  existingLonsDiff && Object.keys(existingLonsDiff).length > 0
                    ? { ...existingLonsDiff }
                    : undefined,
                additionalInfo:
                  additionInfoDiff && Object.keys(additionInfoDiff).length > 0
                    ? { ...additionInfoDiff }
                    : undefined,
                immobilie:
                  immobileDiff && Object.keys(immobileDiff).length > 0
                    ? { ...immobileDiff }
                    : undefined,
                loanListCapture:
                  loanListDiff && Object.keys(loanListDiff).length > 0
                    ? { ...loanListDiff }
                    : undefined,
                finPurpose:
                  finpurposeDiff && Object.keys(finpurposeDiff).length > 0
                    ? { ...finpurposeDiff }
                    : undefined,
                unsecuredExternalLoans:
                  unsecuredLoanDiff && Object.keys(unsecuredLoanDiff).length > 0
                    ? { ...unsecuredLoanDiff }
                    : undefined,
                financingModules:
                  financingModuleDiff && Object.keys(financingModuleDiff).length > 0
                    ? { ...financingModuleDiff }
                    : undefined,
                bankDetails:
                  bankDetailsDiff && Object.keys(bankDetailsDiff).length > 0
                    ? { ...bankDetailsDiff }
                    : undefined
              };

              let filtered = removeUndefinedValues(diffrence);

              console.log(filtered);
            }
            if (Object.keys(filtered)) {
              setForReview(true);
            } else {
              setCheckStatusData((prev) => [...prev, res.data]);
            }
            setUploading(false);
          } else {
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
          }
          formik.resetForm();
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
          toast.error('Exported to europace failed', {
            position: toast.POSITION.BOTTOM_LEFT
          });
        }
      } catch (error) {
        console.log(error);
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
    setCheckState(true);
    // close();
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
            toast.error('Exported to europace failed', {
              position: toast.POSITION.BOTTOM_LEFT
            });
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

      {checkState && checkStatusData.length > 0 && (
        <>
          {checkStatusData.map((data, index) => {
            return (
              <Box sx={{ marginTop: '2rem' }}>
                {data.caseId && (
                  <Stack direction="row" alignItems="center" gap={1}>
                    <Box sx={{ width: '50px' }}>
                      <Checkbox
                        id={`${data.caseId}`}
                        size="small"
                        onChange={(e) => handleExportCheckbox(data, e, index)}
                      />
                    </Box>
                    <Box>
                      <Typography as="label" fontSize={'14px'} htmlFor={`${data.caseId}`}>
                        Already exported to {data.label}. Would you want to replace it?
                      </Typography>
                    </Box>
                  </Stack>
                )}
                {/* {!data.caseId && (
                  <Stack direction="row" alignItems="center" gap={1} sx={{ marginTop: '2rem' }}>
                    <Box sx={{ width: '50px' }}></Box>
                    <Box>No record found. Will be exported.</Box>
                  </Stack>
                )} */}
              </Box>
            );
          })}
          <Stack direction="row" justifyContent="space-between" alignItems="center" mt={5}>
            <Button
              size="small"
              sx={{ minWidth: '200px' }}
              variant="outlined"
              color="error"
              onClick={() => setCheckState(false)}>
              Cancel
            </Button>
            <Button
              variant="contained"
              disabled={!Boolean(checkStatusData.find((item) => item.replace === true))}
              size="small"
              sx={{ minWidth: '200px' }}
              onClick={exportToEuropaceViaPut}>
              Continue
            </Button>
          </Stack>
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
                {progress.success && (
                  <Icon
                    icon="game-icons:check-mark"
                    width="2.0em"
                    height="2.0em"
                    style={{ color: '#36c723' }}
                  />
                )}
              </Box>
              <Box>
                <Typography variant="body1" style={{ marginBottom: 0 }}>
                  Exporting to {progress?.intigration?.settings?.label} :
                </Typography>
              </Box>
            </Stack>

            {progress.loading ? (
              <Box sx={{ flex: 1 }}>
                <LinearProgress style={{ flex: 1, marginRight: 8 }} />
              </Box>
            ) : progress.success ? (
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
      <ToastContainer />
    </>
  );
}

export default ExportToEuropace;
