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
import CloseBtn from '@/views/components/atom/CloseBtn';

function EuropaseImport({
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
  const router = useRouter();
  const [relation, setRelation] = useState({
    imFirst: 'HUSBAND',
    imSecond: 'WIFE'
  });
  const [otherRelation, setOtherRelation] = useState({});
  const initialState = {
    service: service,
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
      <Stack direction={'row'} justifyContent="space-between" mb={8}>
        <Box>
          <Typography as="h4" variant="h6">
            Europace import{' '}
            {next && formik.values.caseId && (
              <Link
                href={`https://www.europace2.de/vorgang/oeffne/${formik.values.caseId}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 2 }}>
                <Typography as="span" fontWeight={600} ml={3} mr={1}>
                  {formik.values.caseId}
                </Typography>
                <Icon icon="tabler:external-link" width={22} />
              </Link>
            )}
          </Typography>
        </Box>
        <Box>
          <CloseBtn close={close} />
          {/* <IconButton onClick={close}>
            <svg xmlns="http://www.w3.org/2000/svg" width={32} height={32} viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M20.48 3.512a11.97 11.97 0 0 0-8.486-3.514C5.366-.002-.007 5.371-.007 11.999c0 3.314 1.344 6.315 3.516 8.487A11.97 11.97 0 0 0 11.995 24c6.628 0 12.001-5.373 12.001-12.001c0-3.314-1.344-6.315-3.516-8.487m-1.542 15.427a9.8 9.8 0 0 1-6.943 2.876c-5.423 0-9.819-4.396-9.819-9.819a9.8 9.8 0 0 1 2.876-6.943a9.8 9.8 0 0 1 6.942-2.876c5.422 0 9.818 4.396 9.818 9.818a9.8 9.8 0 0 1-2.876 6.942z"></path>
              <path
                fill="currentColor"
                d="m13.537 12l3.855-3.855a1.091 1.091 0 0 0-1.542-1.541l.001-.001l-3.855 3.855l-3.855-3.855A1.091 1.091 0 0 0 6.6 8.145l-.001-.001l3.855 3.855l-3.855 3.855a1.091 1.091 0 1 0 1.541 1.542l.001-.001l3.855-3.855l3.855 3.855a1.091 1.091 0 1 0 1.542-1.541l-.001-.001z"></path>
            </svg>
          </IconButton> */}
        </Box>
      </Stack>
      <Box height={'100%'} sx={{ display: 'flex', flexDirection: 'column' }}>
        {integrations && !!integrations.length && !next && (
          <form
            onSubmit={formik.handleSubmit}
            style={{ display: 'flex', flexDirection: 'column', gap: "12px", height: '100%' }}>
            <Box>
              <Typography as="label" variant="label1" mb={1} className="required">
                Accounts
              </Typography>
              <FormControl
                // variant="standard"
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
            {/* <Box mb={5}>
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
            </Box> */}
            <Box>
              <Typography as="label" variant="label1" mb={1}>
                Europace vorgangsnummer
              </Typography>
              <FormControl fullWidth>
                <TextField
                  // variant="standard"
                  size="small"
                  fullWidth
                  type="text"
                  value={formik.values.caseId}
                  name="caseId"
                  onChange={formik.handleChange}
                  InputProps={{
                    autoComplete: 'bfkhsif6s9ifks'
                  }}
                />
              </FormControl>
            </Box>
            <Box mt={4}>
              <Typography as="p" fontSize="14px" mb={3}>
                Wie finde ich die Vorgangsnummer ?
              </Typography>
              <Grid container spacing={4}>
                <Grid item xs={12} sm={6}>
                  <Box>
                    <Image
                      src={Imp1}
                      width={400}
                      height={200}
                      alt="vorgangsnummner1"
                      style={{ width: '100%', height: '135px' }}
                    />
                  </Box>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Box mb={4}>
                    <Image
                      src={Imp2}
                      width={400}
                      height={200}
                      alt="vorgangsnummner2"
                      style={{ width: '100%', height: '82px' }}
                    />
                  </Box>
                  <Box>
                    <Image
                      src={Imp3}
                      width={400}
                      height={200}
                      alt="vorgangsnummner3"
                      style={{ width: '100%', height: '80px' }}
                    />
                  </Box>
                </Grid>
              </Grid>
            </Box>
            <Box mt={'auto'}>
              <Stack direction="row" justifyContent="space-between" gap={3}>
                <Button variant="outlined" onClick={close}>
                  <Translations text="COMMON.CANCEL" />
                </Button>
                <Button
                  variant="contained"
                  // onClick={importData}
                  onClick={getCaseData}
                  disabled={!formik.values.account || !formik.values.caseId || loading}>
                  Suchen
                  {loading && <CircularProgress size={12} sx={{ marginLeft: '8px' }} />}
                </Button>
              </Stack>
            </Box>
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

export default EuropaseImport;

const ImportPreview = ({
  integrationId,
  caseId,
  setNext,
  importSave,
  newData,
  loading,
  setLoading,
  relation,
  setRelation,
  otherRelation,
  setOtherRelation
}) => {
  const [errors, setErrors] = useState({});
  const [showErrors, setShowErrors] = useState(true);

  useEffect(() => {
    if (
      !relation.imFirst &&
      newData?.households?.['0']?.applicants?.secondApplicant?.personData?.person?.firstName
    )
      setErrors((prev) => ({ ...prev, imFirst: 'Field is required' }));
    if (
      !relation.imSecond &&
      newData?.households?.['0']?.applicants?.secondApplicant?.personData?.person?.firstName
    ) {
      setErrors((prev) => ({ ...prev, imSecond: 'Field is required' }));
    }

    if (
      newData?.households?.['0']?.childCapture?.children &&
      newData?.households?.['0']?.childCapture?.children.length > 0
    ) {
      newData?.households?.['0']?.childCapture?.children.forEach((child, index) => {
        if (!relation[`child_${index}`]) {
          setErrors((prev) => ({ ...prev, [`child_${index}`]: 'Field is required' }));
          setRelation((prev) => ({ ...prev, [`child_${index}_with`]: 'both' }));
        }
      });
    }
  }, []);

  if (
    !newData?.households?.['0']?.applicants?.firstApplicant?.personData?.person?.firstName ||
    !newData?.households?.['0']?.applicants?.firstApplicant?.contactInfo?.email
  ) {
    return (
      <>
        <Stack direction="row" justifyContent="center" alignItems="center" mt={5}>
          <Typography as="p" variant="h6" color="error">
            This case has no applicant data. Please check the case in europace and try again.
            <br /> To import the case, the first applicant must have a name and email address.
          </Typography>
        </Stack>
        <Stack direction="row" justifyContent="space-between" gap={3} mt={'auto'}>
          <Button
            variant="outlined"
            color="error"
            onClick={() => {
              setNext(false);
              setLoading(false);
            }}>
            <Translations text="COMMON.CANCEL" />
          </Button>
        </Stack>
      </>
    );
  }
  return (
    <>
      <Grid container spacing={4}>
        <Grid item xs={12}>
          <Typography as="p" variant="label1">
            <Translations text="APPLICANT" />
          </Typography>
        </Grid>
        <Grid item xs={12}>
          <Stack direction="row" alignItems={'center'} gap={3} mb={2}>
            <Box
              border="1px solid #c7c4c4"
              borderRadius={1}
              p={1.9}
              sx={{
                display: 'flex',
                flex: 1,
                flexDirection: 'row',
                gap: 1,
                alignItems: 'center'
              }}>
              <Box>
                <Icon icon="lets-icons:user-fill" width={22} />
              </Box>
              <Box>
                <Typography as="p">
                  {
                    newData?.households?.['0']?.applicants?.firstApplicant?.personData?.person
                      ?.firstName
                  }{' '}
                  {
                    newData?.households?.[0]?.applicants?.firstApplicant?.personData?.person
                      ?.lastName
                  }
                </Typography>
                <Typography as="p" variant="label4" color="secondary">
                  <Translations text="APPLICANT" /> 1
                </Typography>
              </Box>
            </Box>
            {newData?.households?.['0']?.applicants?.secondApplicant?.personData?.person
              ?.firstName && (
              <Box sx={{ flex: 0.4 }}>
                <FormControl fullWidth size="large" error={showErrors && Boolean(errors?.imFirst)}>
                  <Typography variant="label2" mb={1}>
                    Beziehung
                  </Typography>
                  <Select
                    size="large"
                    native
                    name="relationshipType"
                    value={relation.imFirst || ''}
                    onChange={(e) => {
                      setRelation((prev) => ({ ...prev, imFirst: e.target.value }));
                      delete errors.imFirst;
                    }}>
                    <option selected value="" style={{ display: 'none' }}></option>

                    {Object.keys(RelationshipEnum).map((r) => {
                      if (r === 'SONSTIGES') return null;
                      return (
                        <option key={r} value={r}>
                          {RelationshipEnum[r]}
                        </option>
                      );
                    })}
                  </Select>
                  <Typography variant="label2" mt={1}>
                    von{' '}
                    {
                      newData?.households?.['0']?.applicants?.secondApplicant?.personData?.person
                        ?.firstName
                    }{' '}
                    {newData?.households?.[0]?.applicants?.secondApplicant?.personData?.person
                      ?.lastName ?? ''}
                  </Typography>
                </FormControl>

                {/* {relation === 'SONSTIGES' && (
                    <>
                      <Grid item xs={6}>
                        <FormControl fullWidth>
                          <CsFormLabel>
                            <Translations text="COMMON.RELATION.SONSTIGES" />
                          </CsFormLabel>
                          <TextField
                            size="small"
                            name="value"
                            value={otherRelation}
                            onChange={(e) => setOtherRelation(e.target.value)}
                            error={relation === 'SONSTIGES' && !otherRelation}
                            helperText={
                              relation === 'SONSTIGES' && !otherRelation && 'Field is required'
                            }
                          />
                        </FormControl>
                      </Grid>
                    </>
                  )}
                  {relation !== 'SONSTIGES' && <Grid item xs={6}></Grid>} */}
              </Box>
            )}
          </Stack>
        </Grid>
        <Grid item xs={12}>
          {newData?.households?.['0']?.applicants?.secondApplicant?.personData?.person
            ?.firstName && (
            <Stack direction="row" alignItems={'center'} gap={3}>
              <Box
                border="1px solid #c7c4c4"
                borderRadius={1}
                p={1.9}
                sx={{
                  display: 'flex',
                  flex: 1,
                  flexDirection: 'row',
                  gap: 3,
                  alignItems: 'center'
                }}>
                <Box>
                  <Icon icon="lets-icons:user-fill" width={22} />
                </Box>
                <Box>
                  <Typography as="p">
                    {
                      newData?.households?.['0']?.applicants?.secondApplicant?.personData?.person
                        ?.firstName
                    }{' '}
                    {newData?.households?.[0]?.applicants?.secondApplicant?.personData?.person
                      ?.lastName ?? ''}
                  </Typography>
                  <Typography as="p" variant="label4" color="secondary">
                    <Translations text="APPLICANT" /> 2
                  </Typography>
                </Box>
              </Box>
              <Box sx={{ flex: 0.4 }}>
                <FormControl fullWidth size="large" error={showErrors && Boolean(errors?.imSecond)}>
                  <Typography variant="label2" mb={1}>
                    Beziehung
                  </Typography>
                  <Select
                    disabled={!relation.imFirst}
                    size="large"
                    native
                    name="relationshipType"
                    value={relation.imSecond || ''}
                    onChange={(e) => {
                      setRelation((prev) => ({ ...prev, imSecond: e.target.value }));
                      delete errors.imSecond;
                    }}>
                    <option selected value="" style={{ display: 'none' }}></option>

                    {relation.imFirst &&
                      relationshipOptions[relation.imFirst].map((r) => {
                        if (r === 'SONSTIGES') return null;
                        return (
                          <option key={r} value={r}>
                            {RelationshipEnum[r]}
                          </option>
                        );
                      })}
                  </Select>
                  <Typography variant="label2" mt={1}>
                    von{' '}
                    {
                      newData?.households?.['0']?.applicants?.firstApplicant?.personData?.person
                        ?.firstName
                    }{' '}
                    {newData?.households?.[0]?.applicants?.firstApplicant?.personData?.person
                      ?.lastName ?? ''}
                  </Typography>
                </FormControl>
              </Box>
            </Stack>
          )}
        </Grid>

        {newData?.households?.['0']?.childCapture?.children &&
          newData?.households?.['0']?.childCapture?.children.length > 0 && (
            <Grid item xs={12} lg={10}>
              <Typography as="p" variant="label1" mb={2}>
                Kinder
              </Typography>
              <Box mt={4}>
                {newData?.households?.['0']?.childCapture?.children.map((child, index) => {
                  return (
                    <Stack
                      direction="row"
                      alignItems="center"
                      gap={3}
                      mb={2}
                      key={`${child?.name}-${index}`}>
                      <Box sx={{ flex: 0.4 }}>
                        <FormControl
                          fullWidth
                          size="small"
                          error={showErrors && Boolean(errors?.[`child_${index}`])}>
                          <Select
                            size="small"
                            native
                            name={`relationshipTypeKinder-${index}`}
                            value={relation[`child_${index}`] || ''}
                            onChange={(e) => {
                              setRelation((prev) => ({
                                ...prev,
                                [`child_${index}`]: e.target.value
                              }));
                              delete errors[`child_${index}`];
                            }}>
                            <option selected value="" style={{ display: 'none' }}></option>
                            return (
                            <option key={'SON'} value={'SON'}>
                              {RelationshipEnum['SON']}
                            </option>
                            <option key={'DAUGHTER'} value={'DAUGHTER'}>
                              {RelationshipEnum['DAUGHTER']}
                            </option>
                          </Select>
                        </FormControl>
                      </Box>
                      <Box
                        border="1px solid #c7c4c4"
                        borderRadius={1}
                        p={2}
                        sx={{ display: 'flex', flex: 1, direction: 'row', gap: 2 }}>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="1.5em"
                          height="1.5em"
                          viewBox="0 0 24 24">
                          <path
                            fill="black"
                            d="M7.5 2a2 2 0 0 1 2 2a2 2 0 0 1-2 2a2 2 0 0 1-2-2a2 2 0 0 1 2-2M6 7h3a2 2 0 0 1 2 2v5.5H9.5V22h-4v-7.5H4V9a2 2 0 0 1 2-2m8.5 5a2 2 0 0 1 2-2a2 2 0 0 1 2 2a2 2 0 0 1-2 2a2 2 0 0 1-2-2m-1 3h6v4H18v3h-3v-3h-1.5z"></path>
                        </svg>
                        <Typography as="p">
                          {child?.name} ({moment(child?.dateOfBirth).format('DD.MM.YYYY')})
                        </Typography>
                      </Box>
                      {newData?.households?.['0']?.applicants?.secondApplicant?.personData?.person
                        ?.firstName && (
                        <Box>
                          <FormControl fullWidth size="small">
                            <Select
                              size="small"
                              native
                              name={`relationshipTypeKinder-${index}-with`}
                              value={relation[`child_${index}_with`] || ''}
                              onChange={(e) =>
                                setRelation((prev) => ({
                                  ...prev,
                                  [`child_${index}_with`]: e.target.value
                                }))
                              }>
                              <option value={'both'}>Beide</option>
                              <option value={'firstApplicant'}>
                                {
                                  newData?.households?.['0']?.applicants?.firstApplicant?.personData
                                    ?.person?.firstName
                                }
                              </option>
                              <option value={'secondApplicant'}>
                                {
                                  newData?.households?.['0']?.applicants?.secondApplicant
                                    ?.personData?.person?.firstName
                                }
                              </option>
                            </Select>
                          </FormControl>
                        </Box>
                      )}
                    </Stack>
                  );
                })}
              </Box>
            </Grid>
          )}

        {newData?.financeObject?.immobilie?.address &&
          !!Object.values(newData?.financeObject?.immobilie?.address) && (
            <>
              <Grid item xs={12}>
                <Typography as="p" variant="label1">
                  Objekt
                </Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Box
                  border="1px solid #c7c4c4"
                  borderRadius={1}
                  p={2}
                  sx={{ display: 'flex', flexDirection: 'row', gap: 3, alignItems: 'center' }}>
                  <Box>
                    <Icon icon="ion:home-outline" width={22} />
                  </Box>
                  <Box>
                    <Typography as="p">
                      {newData?.financeObject?.immobilie?.address.street ?? ''}{' '}
                      {newData?.financeObject?.immobilie?.address.houseNo ?? ''}
                    </Typography>
                    <Typography as="p" variant="label3" color="">
                      {newData?.financeObject?.immobilie?.address.plz ?? ''}{' '}
                      {newData?.financeObject?.immobilie?.address.ort ?? ''}
                    </Typography>
                  </Box>
                </Box>
              </Grid>
            </>
          )}
      </Grid>
      <Stack direction="row" justifyContent="space-between" gap={3} mt={'auto'}>
        <Button
          variant="outlined"
          color="error"
          onClick={() => {
            setNext(false);
            setLoading(false);
          }}>
          <Translations text="COMMON.CANCEL" />
        </Button>
        <Button
          variant="contained"
          onClick={importSave}
          // onClick={getCaseData}
          disabled={loading || Object.values(errors).length > 0}>
          Importieren
          {loading && <CircularProgress size={12} sx={{ marginLeft: '8px' }} />}
        </Button>
      </Stack>
    </>
  );
};

const ImportEasyCreditPreview = ({
  integrationId,
  caseId,
  setNext,
  importSave,
  newData,
  loading,
  setLoading,
  relation,
  setRelation,
  otherRelation,
  setOtherRelation
}) => {
  const [errors, setErrors] = useState({});
  const [showErrors, setShowErrors] = useState(true);

  useEffect(() => {
    if (!relation.imFirst && newData?.secondApplicant?.personalData?.firstName)
      setErrors((prev) => ({ ...prev, imFirst: 'Field is required' }));
    if (!relation.imSecond && newData?.secondApplicant?.personalData?.firstName) {
      setErrors((prev) => ({ ...prev, imSecond: 'Field is required' }));
    }

    if (
      newData?.household?.children &&
      Array.isArray(newData?.household?.children) &&
      newData?.household?.children.length > 0
    ) {
      newData?.household?.children.forEach((child, index) => {
        if (!relation[`child_${index}`]) {
          setErrors((prev) => ({ ...prev, [`child_${index}`]: 'Field is required' }));
        }
      });
    }
  }, []);

  return (
    <>
      {console.log('newData', newData)}
      <Grid container spacing={4}>
        <Grid item xs={12}>
          <Typography as="p" variant="label1">
            <Translations text="APPLICANT" />
          </Typography>
        </Grid>
        <Grid item xs={12}>
          <Stack direction="row" alignItems={'center'} gap={3} mb={2}>
            <Box
              border="1px solid #c7c4c4"
              borderRadius={1}
              p={1.9}
              sx={{ display: 'flex', flex: 1, flexDirection: 'row', gap: 1, alignItems: 'center' }}>
              <Box>
                <Icon icon="lets-icons:user-fill" width={22} />
              </Box>
              <Box>
                <Typography as="p">
                  {newData?.firstApplicant?.personalData?.firstName}{' '}
                  {newData?.firstApplicant?.personalData?.lastName}
                </Typography>
                <Typography as="p" variant="label4" color="secondary">
                  <Translations text="APPLICANT" /> 1
                </Typography>
              </Box>
            </Box>
            {newData?.secondApplicant?.personalData?.firstName && (
              <Box sx={{ flex: 0.4 }}>
                <FormControl fullWidth size="large" error={showErrors && Boolean(errors?.imFirst)}>
                  <Typography variant="label2" mb={1}>
                    Beziehung
                  </Typography>
                  <Select
                    size="large"
                    native
                    name="relationshipType"
                    value={relation.imFirst || ''}
                    onChange={(e) => {
                      setRelation((prev) => ({ ...prev, imFirst: e.target.value }));
                      delete errors.imFirst;
                    }}>
                    <option selected value="" style={{ display: 'none' }}></option>

                    {Object.keys(RelationshipEnum).map((r) => {
                      if (r === 'SONSTIGES') return null;
                      return (
                        <option key={r} value={r}>
                          {RelationshipEnum[r]}
                        </option>
                      );
                    })}
                  </Select>
                  <Typography variant="label2" mt={1}>
                    von {newData?.secondApplicant?.personalData?.firstName}{' '}
                    {newData?.secondApplicant?.personalData?.lastName ?? ''}
                  </Typography>
                </FormControl>
              </Box>
            )}
          </Stack>
        </Grid>
        <Grid item xs={12}>
          {newData?.secondApplicant?.personalData?.firstName && (
            <Stack direction="row" alignItems={'center'} gap={3}>
              <Box
                border="1px solid #c7c4c4"
                borderRadius={1}
                p={1.9}
                sx={{
                  display: 'flex',
                  flex: 1,
                  flexDirection: 'row',
                  gap: 3,
                  alignItems: 'center'
                }}>
                <Box>
                  <Icon icon="lets-icons:user-fill" width={22} />
                </Box>
                <Box>
                  <Typography as="p">
                    {newData?.secondApplicant?.personalData?.firstName}{' '}
                    {newData?.secondApplicant?.personalData?.lastName ?? ''}
                  </Typography>
                  <Typography as="p" variant="label4" color="secondary">
                    <Translations text="APPLICANT" /> 2
                  </Typography>
                </Box>
              </Box>
              <Box sx={{ flex: 0.4 }}>
                <FormControl fullWidth size="large" error={showErrors && Boolean(errors?.imSecond)}>
                  <Typography variant="label2" mb={1}>
                    Beziehung
                  </Typography>
                  <Select
                    disabled={!relation.imFirst}
                    size="large"
                    native
                    name="relationshipType"
                    value={relation.imSecond || ''}
                    onChange={(e) => {
                      setRelation((prev) => ({ ...prev, imSecond: e.target.value }));
                      delete errors.imSecond;
                    }}>
                    <option selected value="" style={{ display: 'none' }}></option>

                    {relation.imFirst &&
                      relationshipOptions[relation.imFirst].map((r) => {
                        if (r === 'SONSTIGES') return null;
                        return (
                          <option key={r} value={r}>
                            {RelationshipEnum[r]}
                          </option>
                        );
                      })}
                  </Select>
                  <Typography variant="label2" mt={1}>
                    von {newData?.firstApplicant?.personalData?.firstName}{' '}
                    {newData?.firstApplicant?.personalData?.firstName ?? ''}
                  </Typography>
                </FormControl>
              </Box>
            </Stack>
          )}
        </Grid>

        {newData?.household?.children &&
          Array.isArray(newData?.household?.children) &&
          newData?.household?.children.length > 0 && (
            <Grid item xs={12} lg={10}>
              <Typography as="p" variant="label1" mb={2}>
                Kinder
              </Typography>
              <Box mt={4}>
                {newData?.household?.children.map((child, index) => {
                  return (
                    <Stack
                      direction="row"
                      alignItems="center"
                      gap={3}
                      mb={2}
                      key={`${child?.name}-${index}`}>
                      <Box sx={{ flex: 0.4 }}>
                        <FormControl
                          fullWidth
                          size="small"
                          error={showErrors && Boolean(errors?.[`child_${index}`])}>
                          <Select
                            size="small"
                            native
                            name={`relationshipTypeKinder-${index}`}
                            value={relation[`child_${index}`] || ''}
                            onChange={(e) => {
                              setRelation((prev) => ({
                                ...prev,
                                [`child_${index}`]: e.target.value
                              }));
                              delete errors[`child_${index}`];
                            }}>
                            <option selected value="" style={{ display: 'none' }}></option>
                            return (
                            <option key={'SON'} value={'SON'}>
                              {RelationshipEnum['SON']}
                            </option>
                            <option key={'DAUGHTER'} value={'DAUGHTER'}>
                              {RelationshipEnum['DAUGHTER']}
                            </option>
                          </Select>
                        </FormControl>
                      </Box>
                      <Box
                        border="1px solid #c7c4c4"
                        borderRadius={1}
                        p={2}
                        sx={{ display: 'flex', flex: 1, direction: 'row', gap: 2 }}>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="1.5em"
                          height="1.5em"
                          viewBox="0 0 24 24">
                          <path
                            fill="black"
                            d="M7.5 2a2 2 0 0 1 2 2a2 2 0 0 1-2 2a2 2 0 0 1-2-2a2 2 0 0 1 2-2M6 7h3a2 2 0 0 1 2 2v5.5H9.5V22h-4v-7.5H4V9a2 2 0 0 1 2-2m8.5 5a2 2 0 0 1 2-2a2 2 0 0 1 2 2a2 2 0 0 1-2 2a2 2 0 0 1-2-2m-1 3h6v4H18v3h-3v-3h-1.5z"></path>
                        </svg>
                        <Typography as="p">
                          {child?.name} ({moment(child?.dateOfBirth).format('DD.MM.YYYY')})
                        </Typography>
                      </Box>
                      {newData?.secondApplicant?.personalData?.firstName && (
                        <Box>
                          <FormControl fullWidth size="small">
                            <Select
                              size="small"
                              native
                              name={`relationshipTypeKinder-${index}-with`}
                              value={relation[`child_${index}_with`] || ''}
                              onChange={(e) =>
                                setRelation((prev) => ({
                                  ...prev,
                                  [`child_${index}_with`]: e.target.value
                                }))
                              }>
                              <option value={'firstApplicant'}>
                                {newData?.firstApplicant?.personalData?.firstName}
                              </option>
                              <option value={'secondApplicant'}>
                                {newData?.secondApplicant?.personalData?.firstName}
                              </option>
                              <option value={'both'}>Beide</option>
                            </Select>
                          </FormControl>
                        </Box>
                      )}
                    </Stack>
                  );
                })}
              </Box>
            </Grid>
          )}
      </Grid>
      <Stack direction="row" justifyContent="flex-end" gap={3} mt={5}>
        <Button
          variant="outlined"
          size="small"
          color="error"
          onClick={() => {
            setNext(false);
            setLoading(false);
          }}>
          <Translations text="COMMON.CANCEL" />
        </Button>
        {console.log('DIABLED', loading, errors)}
        <Button
          variant="contained"
          size="small"
          onClick={importSave}
          // onClick={getCaseData}
          disabled={loading || Object.values(errors).length > 0}>
          Importieren
          {loading && <CircularProgress size={12} sx={{ marginLeft: '8px' }} />}
        </Button>
      </Stack>
    </>
  );
};
