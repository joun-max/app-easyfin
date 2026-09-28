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
  Select,
  Alert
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
  EurospaceIntigrationLists,
  ImportFromEuropaceApi,
  ImportFromProhypApi,
  ProhypAccountSummaryList,
  ProhypIntentCaseData,
  ProhypIntigrationLists,
  ProhypSummaryCaseData,
  saveImportDataApi
} from '@/services/api/private/Intigrations';
import { useRouter } from 'next/router';
import Link from 'next/link';
import moment from '@/utils/momentWithLocale';
import { RelationshipEnum, relationshipOptions } from '@/utils/LoanAppEnums';
import { saveImportDataProhyp } from '@/services/api/private';

function ProhypImport({
  close,
  reload = false,
  setReload = undefined,
  service = 'BAUFI_SMART',
  backToSelection
}) {
  const [loading, setLoading] = useState(false);
  const [integrations, setIntegrations] = useState([]);
  const [saveLoading, setSaveLoading] = useState(false);
  const [next, setNext] = useState();
  const [importId, setImportId] = useState(null);
  const [europaceData, setEuropaceData] = useState(null);
  const [prohypSummaryList, setProhypSummaryList] = useState([]);
  const [loadingSummaryList, setLoadingSummaryList] = useState(false);
  const [loadingCaseData, setLoadingCaseData] = useState(false);
  const [caseData, setCaseData] = useState(null);
  const [exportImportId, setExportImportId] = useState(null);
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
      //   exportToEuropace(values);
      fetchCaseData(values?.caseId);
    }
  });

  const selectedCategories = useMemo(() => {
    let value = '';
    integrations.forEach((cat) => {
      if (formik.values?.account === cat._id) {
        value = cat.name;
      }
    });
    return value;
  }, [formik.values.account]);

  const getProhypAccountList = () => {
    setLoading(true);
    setTimeout(() => {
      ProhypIntigrationLists()
        .then((res) => {
          if (res && res.success) {
            setLoading(false);
            setIntegrations(res.data?.integrations);
            if (
              res.data?.integrations &&
              Array.isArray(res.data?.integrations) &&
              res.data?.integrations.length > 0
            ) {
              formik.setFieldValue('account', res.data?.integrations?.[0]?._id);
            }
          } else {
            toast.error('Failed to get integration accounts');
          }
        })
        .catch(() => {
          console.log('CATCH ERRORS');
          setLoading(false);
        });
    }, 500);
  };

  useEffect(() => {
    getProhypAccountList();
  }, []);

  useEffect(() => {
    if (formik.values.account) {
      getSummaryList(formik.values.account);
    }
  }, [formik.values.account]);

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

  function personName(p) {
    const teile = [p?.firstName, p?.lastName].filter(Boolean);

    return teile.length ? teile.join(' ') : 'ohne Namen';
  }

  function dateFormat(value) {
    if (!value) return '';
    const d = new Date(value);

    return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('de-DE');
  }

  const getSummaryList = async (id) => {
    try {
      setLoadingSummaryList(true);
      let res = await ProhypAccountSummaryList(id);
      if (res && res.success) {
        setProhypSummaryList(res?.data);
      } else {
        setProhypSummaryList([]);
      }
    } catch (error) {
      toast.error(error?.message);
    } finally {
      setLoadingSummaryList(false);
    }
  };

  const fetchCaseData = async (id) => {
    try {
      setLoadingCaseData(true);

      const [precessData, intentData] = await Promise.all([
        ProhypSummaryCaseData(formik.values.account, id),
        ProhypIntentCaseData(formik.values.account, id)
      ]);

      if (intentData && intentData.success) {
        setCaseData(intentData?.data?.data);
        setExportImportId(intentData?.data?.exportImportId);
      } else {
        setCaseData({ mortgageIntentId: id, error: true });
      }
    } catch (error) {
      setCaseData({ mortgageIntentId: id, error: true });
      console.error(error);
    } finally {
      setLoadingCaseData(false);
    }
  };

  const saveToEasyFin = async () => {
    if (!exportImportId) {
      toast.error('Export Import id is missing');
      return false;
    }
    try {
      let res = await saveImportDataProhyp(exportImportId);
      if (res && res.success) {
        setCaseData(null);
        setExportImportId(null);
        close();
        setReload((prev) => !prev);
      } else {
        toast.error('Failed to save import ');
      }
    } catch (error) {
      toast.error(error?.message || `Catch error: ${JSON.stringify(error)}`);
    }
  };

  return (
    <>
      <Box>
        {loading && (
          <Stack
            direction={'column'}
            alignItems={'center'}
            justifyContent={'center'}
            height={'310px'}>
            <CircularProgress />
          </Stack>
        )}
        {!loading && integrations && !!integrations.length && !next && (
          <>
            <form onSubmit={formik.handleSubmit}>
              <Box mb={5}>
                <Typography as="label" variant="label1" mb={1} className="required">
                  Accounts
                </Typography>
                <FormControl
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
                          <ListItemText primary={account.name} />
                        </MenuItem>
                      );
                    })}
                  </CsSelect>
                  <FormHelperText color="error">
                    {formik.touched.account && formik.errors.account}
                  </FormHelperText>
                </FormControl>
              </Box>

              <Box>
                <Typography as="label" variant="label1" mb={1}>
                  vorgangsnummer
                </Typography>
                <FormControl fullWidth>
                  <TextField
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
                <Stack direction="row" alignItems={'center'} gap={3}>
                  <Box ml="auto">
                    <Button variant="outlined" size="small" onClick={close}>
                      <Translations text="COMMON.CANCEL" />
                    </Button>
                  </Box>
                  <Button
                    variant="contained"
                    size="small"
                    // onClick={importData}
                    type="submit"
                    disabled={!formik.values.account || !formik.values.caseId || loading}>
                    Suchen
                    {loading && <CircularProgress size={12} sx={{ marginLeft: '8px' }} />}
                  </Button>
                </Stack>
              </Box>
            </form>
            <>
              {console.log('CASE DATA', caseData)}
              {!caseData ? (
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 600, mb: 2 }}>
                    Vorgänge der letzten 400 Tage
                  </Typography>
                  {loadingSummaryList ? (
                    <Stack direction="row" alignItems="center" gap={2} sx={{ py: 3 }}>
                      <CircularProgress size={16} />
                      <Typography variant="body2">wird geladen…</Typography>
                    </Stack>
                  ) : prohypSummaryList.length === 0 ? (
                    <Typography variant="body2" color="text.secondary">
                      Keine Vorgänge gefunden.
                    </Typography>
                  ) : (
                    <Box sx={{ maxHeight: '40vh', overflowY: 'auto' }}>
                      {prohypSummaryList.map((v) => {
                        const id = v?.mortgageIntentId || v?.id;

                        return (
                          <Stack
                            key={id}
                            direction="row"
                            alignItems="center"
                            gap={3}
                            sx={{ py: 2, borderBottom: '1px solid #eee' }}>
                            <Box sx={{ flex: 1 }}>
                              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                {id}
                                {v?.externalMortgageIntentId
                                  ? ` · ${v.externalMortgageIntentId}`
                                  : ''}
                              </Typography>
                            </Box>

                            <Button
                              size="small"
                              variant="outlined"
                              onClick={() => fetchCaseData(id)}
                              disabled={loadingCaseData}
                              sx={{ textTransform: 'none' }}>
                              Ansehen
                            </Button>
                          </Stack>
                        );
                      })}
                    </Box>
                  )}
                </Box>
              ) : null}

              {caseData && !caseData?.error ? (
                <Box mt={3}>
                  <Stack direction="row" alignItems="center" gap={2} sx={{ mb: 3 }}>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      Vorgang {caseData?.mortgageIntentId}
                    </Typography>
                    <Button
                      size="small"
                      onClick={() => {
                        setCaseData(null);
                        setExportImportId(null);
                      }}
                      sx={{ textTransform: 'none', ml: 'auto' }}>
                      Zurück zur Liste
                    </Button>
                  </Stack>

                  <Stack spacing={3} sx={{ mb: 4 }}>
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Personen ({caseData?.persons && Object.keys(caseData?.persons).length})
                      </Typography>
                      {Object.keys(caseData?.persons).map((p, i) => (
                        <Typography
                          key={caseData?.persons?.[p]?.externalPersonId || i}
                          variant="body2">
                          {personName(caseData?.persons?.[p])}
                          {caseData?.persons?.[p]?.birthDate
                            ? ` · geb. ${dateFormat(caseData?.persons?.[p]?.birthDate)}`
                            : ''}
                        </Typography>
                      ))}
                      {Object.keys(caseData?.persons).length === 0 ? (
                        <Typography variant="body2" color="text.secondary">
                          keine
                        </Typography>
                      ) : null}
                    </Box>

                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Kinder ({caseData?.children && Object.keys(caseData?.children).length})
                      </Typography>
                      {Object.keys(caseData?.children).map((k, i) => (
                        <Typography key={i} variant="body2">
                          {personName(caseData?.children[k])}
                          {caseData?.children?.[k]?.birthDate
                            ? ` · geb. ${dateFormat(caseData?.children?.[k].birthDate)}`
                            : ''}
                        </Typography>
                      ))}
                    </Box>

                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Objekte ({caseData?.estates && Object.keys(caseData?.estates).length})
                      </Typography>
                      {Object.keys(caseData?.estates).map((o, i) => (
                        <Typography key={i} variant="body2">
                          {caseData?.estates?.[o]?.estateRole || 'Objekt'}
                          {caseData?.estates?.[o]?.address?.postalCode ||
                          caseData?.estates?.[o]?.address?.city
                            ? ` · ${caseData?.estates?.[o]?.address.postalCode || ''} ${caseData?.estates?.[o]?.address.city || ''}`.trim()
                            : ''}
                        </Typography>
                      ))}
                    </Box>
                  </Stack>

                  <Stack direction="row" justifyContent="flex-end" gap={3}>
                    <Button
                      variant="contained"
                      onClick={saveToEasyFin}
                      disabled={saveLoading || Object.keys(caseData?.persons).length === 0}
                      startIcon={
                        saveLoading ? <CircularProgress size={16} color="inherit" /> : null
                      }
                      sx={{ textTransform: 'none' }}>
                      {saveLoading ? 'Übernimmt…' : 'Als EasyBaufi-Fall übernehmen'}
                    </Button>
                  </Stack>
                  {caseData?.persons && Object.keys(caseData?.persons).length === 0 ? (
                    <Alert severity="warning" sx={{ mt: 3, fontSize: 12.5 }}>
                      Ohne Personen entsteht keine sinnvolle Akte — dieser Vorgang ist bei eHyp
                      leer.
                    </Alert>
                  ) : null}
                </Box>
              ) : caseData?.error ? (
                <Box mt={3}>
                  <Stack direction="row" alignItems="center" gap={2} sx={{ mb: 3 }}>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      Vorgang {caseData?.mortgageIntentId}
                    </Typography>
                    <Button
                      size="small"
                      onClick={() => {
                        setCaseData(null);
                        setExportImportId(null);
                      }}
                      sx={{ textTransform: 'none', ml: 'auto' }}>
                      Zurück zur Liste
                    </Button>
                  </Stack>

                  <Stack spacing={3} sx={{ mb: 4 }}>
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Personen (0)
                      </Typography>
                    </Box>

                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Kinder (0)
                      </Typography>
                    </Box>

                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        Objekte (0)
                      </Typography>
                    </Box>
                  </Stack>

                  <Stack direction="row" justifyContent="flex-end" gap={3}>
                    <Button
                      variant="contained"

                      disabled={true}
                      sx={{ textTransform: 'none' }}>
                      Als EasyBaufi-Fall übernehmen
                    </Button>
                  </Stack>

                  <Alert severity="warning" sx={{ mt: 3, fontSize: 12.5 }}>
                    Ohne Personen entsteht keine sinnvolle Akte — dieser Vorgang ist bei eHyp leer.
                  </Alert>
                </Box>
              ) : null}
            </>
          </>
        )}

        {!loading && integrations && integrations.length === 0 && !next && (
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
      </Box>
    </>
  );
}

export default ProhypImport;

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
              sx={{ display: 'flex', flex: 1, flexDirection: 'row', gap: 1, alignItems: 'center' }}>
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
