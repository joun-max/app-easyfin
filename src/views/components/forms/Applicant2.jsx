import {
  Box,
  Divider,
  FormControl,
  FormGroup,
  FormControlLabel,
  Grid,
  MenuItem,
  Radio,
  RadioGroup,
  Stack,
  Typography,
  Checkbox,
  Button,
  InputAdornment,
  Tooltip,
  Menu,
  Card,
  CardContent,
  Select,
  IconButton,
  Autocomplete,
  TextField,
  Alert,
  FormHelperText
} from '@mui/material';
import { Icon } from '@iconify/react';
import { useAuth } from '@/hooks/useAuth';
import moment from '@/utils/momentWithLocale';

import {
  CsTextFieldSM,
  CsSelectSM,
  CsTextAreaSM,
  CsAutoCompleteSM
} from '@/@core/components/styledComponents';
import Translations from '@/layouts/components/Translations';
import { useFormik, useFormikContext } from 'formik';
import React, { useEffect, useState } from 'react';
import { FormInitialstate, applicantOneSchema } from '@/utils/Schemas';
import { countries, euCountry, serverDateFormat } from '@/utils/hepler';
import { NoOfSalariesPerYearEnum, JobTitleEnum } from '@/utils/LoanAppEnums';
import ShortUniqueId from 'short-unique-id';

import FieldWithTooltip from '../FieldWithTooltip';
import Link from 'next/link';
import ApplicantUser from '@/images/svgComp/ApplicantUser';
import Drawer from '@/@core/layouts/components/vertical/navigation/Drawer';
import MuiDrawer from '../Cards/MuiDrawer';
import GerneralCustomer from '@/views/pages/customers/GerneralCustomer';
import { toast, ToastContainer } from 'react-toastify';
import { getRelatedCustomer } from '@/services/api/private/Customer';
import { allCustomerApi, customerShowApi } from '@/services/api/private';

function Applicant2({ collectData, LoanCustmerId }) {
  // eslint
  const formikContext = useFormikContext();
  const { applicantData, setApplicantData, setFormDirty, importData, submitForms, setSubmitForms } =
    useAuth();
  const secondApplicantNewData = importData?.households?.[0]?.applicants?.secondApplicant;
  const uid = new ShortUniqueId();
  const [cities, setCities] = useState([]);
  const [findCity, setFindCity] = useState(false);
  const [oldcities, setOldCities] = useState([]);
  const [findOldCity, setFindOldCity] = useState(false);
  const [showPreviousAddress, setShowPreviousAddress] = useState(false);
  const [showAddress, setShowAddress] = useState(false);
  const [addApplicantMenu, setAddApplicantMenu] = useState(null);
  const [showAddCustomerOption, setShowAddCustomerOption] = useState(false);
  const [openSideBar, setOpenSideBar] = useState(false);
  const [openGeneralCustomer, setOpenGeneralCustomer] = useState(false);
  const [relatedCustomer, setRelatedCustomer] = useState([]);
  const [allCustomer, setAllCustomer] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [sameCustomerError, setSameCustomerError] = useState(null);

  const getNewCustomer = async (data, existingCustomer = false) => {
    if (data?.error) {
      toast.error(data?.error);
      return;
    }
    try {
      let res = await customerShowApi(data?._id);
      console.log('CUSTOMER FETCH DATA', res);
      if (res && res.success) {
        setOpenGeneralCustomer(false);
        data['data'] = res?.data?.customer?.profile;
        const address = data?.data?.addresses?.[0];
        const email =
          data?.data?.contacts.find((item) => item?.['@type'] === 'EMAIL')?.value || data?.email;
        const phone =
          data?.data?.contacts.find((item) => item?.['@type'] === 'TELEPHONE')?.value || '';

        formik.setFieldValue('personData.person.firstName', data?.data?.firstName);
        formik.setFieldValue('personData.person.lastName', data?.data?.lastName);
        formik.setFieldValue('personData.dob', data?.data?.dob);
        formik.setFieldValue('personData.nationality', data?.data?.nationality);
        formik.setFieldValue('externalId', existingCustomer ? data?.profileId : data?._id);
        formik.setFieldValue('personData.person.gender', data?.data?.salutation);
        formik.setFieldValue(
          'contactInfo.telephone.phoneNumber',
          phone ? phone.split(' ').join('') : ''
        );
        formik.setFieldValue('contactInfo.email', email);
        formik.setFieldValue('livingSituation.address.street', address?.street);
        formik.setFieldValue('livingSituation.address.plz', address?.zipCode);
        formik.setFieldValue('personData.nationality', data?.data?.nationality);
        formik.setFieldValue(
          'personData.notEUCitizen.inGermanySince',
          data?.data?.notEUCitizen?.inGermanySince
        );
        formik.setFieldValue(
          'personData.notEUCitizen.residencePermit["@type"]',
          data?.data?.notEUCitizen?.residencePermit?.['@type']
        );
        formik.setFieldValue(
          'personData.notEUCitizen.residencePermit.limitedTo',
          data?.data?.notEUCitizen?.residencePermit?.limitedTo
        );
        formik.setFieldValue(
          'personData.notEUCitizen.residencePermit.workPermit["@type"]',
          data?.data?.notEUCitizen?.residencePermit?.workPermit?.['@type']
        );
        formik.setFieldValue(
          'personData.notEUCitizen.residencePermit.workPermit.limitedTo',
          data?.data?.notEUCitizen?.residencePermit?.workPermit?.limitedTo
        );
        formik.setFieldValue(
          'personData.maritalStatus["@type"]',
          data?.data?.maritalStatus?.['@type']
        );
        formik.setFieldValue(
          'personData.maritalStatus.separateGoodAgreed',
          data?.data?.maritalStatus?.separateGoodAgreed
        );
        formik.setFieldValue('financialData.taxId', data?.data?.financialData?.taxId);
        formik.setFieldValue(
          'financialData.monthlyIncome',
          data?.data?.financialData?.monthlyIncome
        );
        formik.setFieldValue(
          'financialData.occupation["@type"]',
          data?.data?.financialData?.occupation?.['@type']
        );
        formik.setFieldValue(
          'financialData.occupation.profession',
          data?.data?.financialData?.occupation?.profession
        );
        formik.setFieldValue(
          'financialData.occupation.situationAfterRetirement.retirementDate',
          data?.data?.financialData?.occupation?.situationAfterRetirement?.retirementDate
        );
        formik.setFieldValue(
          'financialData.occupation.situationAfterRetirement.statutoryPensionMonthly',
          data?.data?.financialData?.occupation?.situationAfterRetirement?.statutoryPensionMonthly
        );
        formik.setFieldValue(
          'financialData.occupation.situationAfterRetirement.privatePensionMonthly',
          data?.data?.financialData?.occupation?.situationAfterRetirement?.privatePensionMonthly
        );
        formik.setFieldValue(
          'financialData.occupation.situationAfterRetirement.otherIncomeMonthly',
          data?.data?.financialData?.occupation?.situationAfterRetirement?.otherIncomeMonthly
        );
        formik.setFieldValue(
          'financialData.occupation.employmentStatus',
          data?.data?.financialData?.occupation?.employmentStatus
        );
        formik.setFieldValue(
          'financialData.occupation.employmentType.employer.name',
          data?.data?.financialData?.occupation?.employmentType.employer?.name
        );
        formik.setFieldValue(
          'financialData.occupation.employmentType.employer.inGermany',
          data?.data?.financialData?.occupation?.employmentType.employer?.inGermany
        );
        formik.setFieldValue(
          'financialData.occupation.employmentType.probationaryPeriod',
          data?.data?.financialData?.occupation?.employmentType?.probationaryPeriod
        );
        formik.setFieldValue(
          'financialData.occupation.employmentType.noOfSalriesPerYear',
          data?.data?.financialData?.occupation?.employmentType?.noOfSalriesPerYear
        );
        formik.setFieldValue(
          'financialData.occupation.employmentType.employmentSince',
          data?.data?.financialData?.occupation?.employmentType?.employmentSince
        );
        formik.setFieldValue(
          'financialData.occupation.independentActivity.workingSince',
          data?.data?.financialData?.independentActivity?.workingSince
        );
        formik.setFieldValue(
          'financialData.occupation.independentActivity.jobTitle',
          data?.data?.financialData?.independentActivity?.jobTitle
        );
        formik.setFieldValue(
          'financialData.occupation.independentActivity.company',
          data?.data?.financialData?.independentActivity?.company
        );

        formik.setFieldValue(
          'financialData.otherInfo.grossAnnualIncomeExpected',
          data?.data?.financialData?.otherInfo?.grossAnnualIncomeExpected
        );
        formik.setFieldValue(
          'financialData.otherInfo.prevGrossAnnualIncome',
          data?.data?.financialData?.otherInfo?.prevGrossAnnualIncome
        );
        formik.setFieldValue(
          'financialData.otherInfo.socialSecurityNumber',
          data?.data?.financialData?.otherInfo?.socialSecurityNumber
        );

        setApplicantData((prevState) => ({
          ...prevState,
          households: prevState.households.map((household) => ({
            ...household,
            applicants: {
              ...household.applicants, // Preserve other applicants data
              secondApplicant: {
                ...household.applicants?.secondApplicant,
                externalId: existingCustomer ? data?.profileId : data?._id
              }
            }
          }))
        }));
        setOpenSideBar(false);
        setShowAddCustomerOption(false);
        setSelectedCustomer(null);
      } else {
        toast.error('Kunde konnte nicht gefunden werden');
      }
    } catch (error) {
      console.log('ERROR', error);
    }
  };

  const onCustomerSubmit = () => {
    console.log('CALLLED ON CUSTOMER SUBMIT');
    let ap1Id = applicantData?.households?.['0']?.applicants?.firstApplicant?.externalId;
    let ap2Id = selectedCustomer?.profileId || selectedCustomer?._id;
    if (ap1Id && ap2Id) {
      if (ap1Id.toString() === ap2Id.toString()) {
        setSameCustomerError('Kunde existiert als Antragsteller 1');

        return false;
      }
    }
    if (selectedCustomer && selectedCustomer?.relation) {
      getNewCustomer(selectedCustomer?.profileId);
    } else {
      getNewCustomer(selectedCustomer, true);
    }
  };

  const fetchRelatedCustomer = async () => {
    console.log(
      'FETCH RELATED CUSTOMER',
      applicantData?.households?.['0']?.applicants?.firstApplicant
    );
    try {
      let customerId =
        applicantData?.households?.['0']?.applicants?.firstApplicant?.externalId || LoanCustmerId;
      if (customerId) {
        let res = await getRelatedCustomer(customerId);

        if (res && res.success) {
          setRelatedCustomer(res?.data?.data);
        }

        let allCustomer = await allCustomerApi(true);

        if (allCustomer && allCustomer.success) {
          try {
            const array1Id = res?.data?.map((item) => item._id);
            const relationData = res?.data?.map((item) => ({
              ...item,
              _id: item._id,
              relation: true
            }));

            const filteredArray2 = allCustomer?.data?.customers.filter((item) => {
              return !array1Id.includes(item.id);
            });

            setAllCustomer(relationData.concat(filteredArray2));
          } catch (error) {
            console.error(error);
          }
        }
      }
    } catch (error) {
      toast.error(error);
    }
  };

  const fetchZipCityData = async (plz, setState) => {
    const response = await fetch('/data/zipCity.json');
    const zipCityR = await response.json();
    const filtered = zipCityR.filter((item) => item.PLZ === plz);

    setState(filtered);
  };

  const formik = useFormik({
    initialValues:
      applicantData?.households?.[0]?.applicants?.secondApplicant &&
      Object.keys(applicantData?.households?.[0]?.applicants?.secondApplicant).length > 0
        ? applicantData?.households?.[0]?.applicants?.secondApplicant
          : FormInitialstate.applicant,
    // enableReinitialize: true,
    onSubmit: (values) => {
      let ranDomId;
      if (!applicantData?.households?.[0]?.applicants?.secondApplicant?.referenceId) {
        ranDomId = uid.rnd();
      } else {
        ranDomId = applicantData?.households?.[0]?.applicants?.secondApplicant?.referenceId;
      }
      if (submitForms) collectData('secondApplicant', { ...values, referenceId: ranDomId });
      // if (submitForms) {
      //   if (values?.personData?.person?.firstName) {
      //     setApplicantData((prevState) => ({
      //       ...prevState,
      //       households: prevState.households.map((household) => ({
      //         ...household,
      //         applicants: {
      //           ...household.applicants,
      //           secondApplicant: values
      //         }
      //       }))
      //     }));
      //   } else {
      //     setApplicantData((prevState) => ({
      //       ...prevState,
      //       households: prevState.households.map((household) => ({
      //         ...household,
      //         applicants: {
      //           ...household.applicants,
      //           secondApplicant: null
      //         }
      //       }))
      //     }));
      //   }
      //   // collectData('secondApplicant', { ...values, referenceId: ranDomId });
      // }
    }
  });

  useEffect(() => {
    fetchRelatedCustomer();
  }, []);
  useEffect(() => {
    setFormDirty(!!formik.dirty);
    if (formik.dirty && !formik.values?.referenceId) {
      createRefrenceId();
    }
  }, [formik.dirty, applicantData?.households?.['0']?.secondApplicant?.externalId]);
  useEffect(() => {
    if (submitForms) {
      submit();
    }

    if (Object.keys(formik.errors).length > 0) {
      return setSubmitForms(false);
    }
  }, [submitForms]);

  useEffect(() => {
    const plz = formik.values?.livingSituation?.address?.plz;
    if (plz && plz.length > 2) fetchZipCityData(plz, setCities);
  }, [formik.values?.livingSituation?.address?.plz]);
  useEffect(() => {
    const plz = formik.values?.livingSituation?.previousAddress?.plz;
    if (plz && plz.length > 2) fetchZipCityData(plz, setOldCities);
  }, [formik.values?.livingSituation?.previousAddress?.plz]);

  const createRefrenceId = () => {
    // let val = e.target.value;
    if (!applicantData?.households?.[0]?.applicants?.secondApplicant?.referenceId) {
      let ranDomId;
      if (!applicantData?.households?.[0]?.applicants?.secondApplicant?.referenceId) {
        ranDomId = uid.rnd();
      } else {
        ranDomId = applicantData?.households?.[0]?.applicants?.secondApplicant?.referenceId;
      }
      formik.setFieldValue('referenceId', ranDomId);

      setApplicantData((prevState) => ({
        ...prevState,
        households: prevState.households.map((household) => ({
          ...household,
          applicants: {
            ...household.applicants, // Preserve other applicants data
            secondApplicant: {
              ...household.applicants?.secondApplicant, // Preserve other fields in secondApplicant
              referenceId: ranDomId // Update referenceId only
            }
          }
        }))
      }));
    }
  };

  const submit = () => {
    formik.submitForm();
  };

  const resetSecondApplicant = () => {
    setApplicantData((prevState) => ({
      ...prevState,
      households: prevState.households.map((houshold) => ({
        ...houshold,
        applicants: {
          ...houshold.applicants,
          secondApplicant: {} // Clear secondApplicant data
        }
      }))
    }));

    // Now reset the form with the blank initial state
    formik.resetForm({ values: FormInitialstate.applicant });
  };
  const switchValueAction = (name, value) => {
    formik.setFieldValue(name, value);
  };
  const addApplicantMenuHandler = () => {};
  const open = Boolean(addApplicantMenu);
  const addApplicantMenuHandlerOpen = (event) => {
    setAddApplicantMenu(event.currentTarget);
  };
  const addApplicantMenuHandlerClose = () => {
    setAddApplicantMenu(null);
  };

  const handle2ApplicantChange = (event, newValue) => {
    setSelectedCustomer(newValue);
    setSameCustomerError(null);
    // if (newValue?.value === '_newCustomer') {
    //   setOpenGeneralCustomer(true);
    // }
  };

  const allOptions = [
    ...allCustomer.map((customer) => ({
      label: customer?.relation
        ? `${customer?.profileId?.data?.firstName || ''} ${customer?.profileId?.data?.lastName || ''} (zugehörige)`
        : customer?.name,
      value: customer?._id,
      isRelation: !!customer?.relation,
      ...customer
    }))
  ];

  if (
    applicantData?.households?.['0']?.applicants?.secondApplicant?.externalId ||
    formik.values?.externalId ||
    applicantData?.households?.['0']?.applicants?.secondApplicant?.personData?.person?.firstName
  ) {
    return (
      <>
        <Stack direction="row" justifyContent="space-between" mb={2}>
          <Typography
            as="p"
            fontWeight={600}
            sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Translations text="APPLICANT" /> 2
            {applicantData?.households?.['0']?.applicants?.secondApplicant?.externalId && (
              <Link
                href={`/customers/${applicantData?.households?.['0']?.applicants?.secondApplicant?.externalId}/overview`}>
                <ApplicantUser width={30} height={30} />
              </Link>
            )}
          </Typography>
          <Typography as="span">
            Optional &nbsp;&nbsp;
            <Icon
              icon="carbon:trash-can"
              width={16}
              onClick={resetSecondApplicant}
              style={{ cursor: 'pointer' }}
            />
          </Typography>
        </Stack>

        <form>
          <Box className="applicant_form bg_main " mt={-0.5} sx={{ background: '#fff' }}>
            <Grid container columnSpacing={2} rowSpacing={2}>
              <Grid item xs={12}>
                <Stack direction="row">
                  <FormControl>
                    <RadioGroup
                      row
                      aria-labelledby="demo-row-radio-buttons-group-label"
                      name={`personData.person.gender`}
                      value={formik.values.personData?.person?.gender}
                      onChange={formik.handleChange}>
                      <FormControlLabel
                        sx={{ fontSize: '14px' }}
                        value="HERR"
                        control={<Radio />}
                        label={<Translations text="HOUSEHOLD.GENDER.HERR" />}
                      />
                      <FormControlLabel
                        sx={{ fontSize: '14px' }}
                        value="FRAU"
                        control={<Radio />}
                        label={<Translations text="HOUSEHOLD.GENDER.FRAU" />}
                      />
                    </RadioGroup>
                  </FormControl>
                  <FormGroup row>
                    <FormControlLabel
                      sx={{ fontSize: '14px' }}
                      onChange={(e) =>
                        formik.setFieldValue('personData.person.title.prof', e.target.checked)
                      }
                      name="personData.person.title.prof"
                      checked={formik.values.personData?.person?.title?.prof}
                      control={<Checkbox />}
                      label="Prof."
                    />
                    <FormControlLabel
                      sx={{ fontSize: '14px' }}
                      onChange={(e) =>
                        formik.setFieldValue('personData.person.title.dr', e.target.checked)
                      }
                      name="personData.person.title.dr"
                      checked={formik.values.personData?.person?.title?.dr}
                      control={<Checkbox />}
                      label="Dr."
                    />
                  </FormGroup>
                </Stack>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FieldWithTooltip
                  action={switchValueAction}
                  name={`personData.person.firstName`}
                  label={<Translations text="COMMON.FIRST_NAME" />}
                  serverData={formik.values.personData?.person?.firstName}
                  thirdPartyData={secondApplicantNewData?.personData?.person?.firstName}>
                  <CsTextFieldSM
                    fullWidth
                    name={`personData.person.firstName`}
                    value={formik.values.personData?.person?.firstName}
                    onChange={formik.handleChange}
                    // onBlur={createRefrenceId}
                    error={
                      formik.touched.personData?.person?.firstName &&
                      Boolean(formik.errors.personData?.person?.firstName)
                    }
                    helperText={
                      formik.touched.personData?.person?.firstName &&
                      formik.errors.personData?.person?.firstName
                    }
                  />
                </FieldWithTooltip>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FieldWithTooltip
                  action={switchValueAction}
                  name={`personData.person.lastName`}
                  label={<Translations text="COMMON.LAST_NAME" />}
                  serverData={formik.values.personData?.person?.lastName}
                  thirdPartyData={secondApplicantNewData?.personData?.person?.lastName}>
                  <CsTextFieldSM
                    fullWidth
                    name={`personData.person.lastName`}
                    value={formik.values.personData?.person?.lastName}
                    className="border_0 c_input"
                    onChange={formik.handleChange}
                    error={
                      formik.touched.personData?.person?.lastName &&
                      Boolean(formik.errors.personData?.person?.lastName)
                    }
                    helperText={
                      formik.touched.personData?.person?.lastName &&
                      formik.errors.personData?.person?.lastName
                    }
                  />
                </FieldWithTooltip>
              </Grid>
              <Grid item xs={12} sm={2}>
                <FieldWithTooltip
                  action={switchValueAction}
                  name={`contactInfo.telephone.phonePrefix`}
                  label={<Translations text="COMMON.PHONE" />}
                  serverData={formik.values.contactInfo?.telephone?.phonePrefix}
                  thirdPartyData={secondApplicantNewData?.contactInfo?.telephone?.phonePrefix}>
                  <CsTextFieldSM
                    fullWidth
                    type="number"
                    className="border_0 c_input"
                    name={`contactInfo.telephone.phonePrefix`}
                    value={formik.values.contactInfo?.telephone?.phonePrefix}
                    onChange={formik.handleChange}
                  />
                </FieldWithTooltip>
              </Grid>
              <Grid item xs={12} sm={1} sx={{ alignSelf: 'end' }}>
                <Box alignSelf="center" textAlign="center">
                  -
                </Box>
              </Grid>
              <Grid item xs={12} sm={3} sx={{ alignSelf: 'end' }}>
                <FieldWithTooltip
                  action={switchValueAction}
                  name={`contactInfo.telephone.phoneNumber`}
                  label={''}
                  serverData={formik.values.contactInfo?.telephone?.phoneNumber}
                  thirdPartyData={secondApplicantNewData?.contactInfo?.telephone?.phoneNumber}>
                  <CsTextFieldSM
                    fullWidth
                    type="number"
                    className="border_0 c_input"
                    name={`contactInfo.telephone.phoneNumber`}
                    value={formik.values.contactInfo?.telephone?.phoneNumber}
                    onChange={formik.handleChange}
                  />
                </FieldWithTooltip>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FieldWithTooltip
                  action={switchValueAction}
                  name={`contactInfo.email`}
                  label={<Translations text="COMMON.EMAIL" />}
                  serverData={formik.values.contactInfo?.email}
                  thirdPartyData={secondApplicantNewData?.contactInfo?.email}>
                  <CsTextFieldSM
                    fullWidth
                    type="email"
                    name={`contactInfo.email`}
                    value={formik.values.contactInfo?.email}
                    className="border_0 c_input"
                    onChange={formik.handleChange}
                    error={
                      formik.touched.contactInfo?.email && Boolean(formik.errors.contactInfo?.email)
                    }
                    helperText={
                      formik.touched.contactInfo?.email && formik.errors.contactInfo?.email
                    }
                  />
                </FieldWithTooltip>
              </Grid>
              <Grid item xs={12} sm={3}>
                <FieldWithTooltip
                  action={switchValueAction}
                  name={`personData.dob`}
                  label={<Translations text="HOUSEHOLD.DOB" />}
                  serverData={moment(formik.values.personData?.dob).format('YYYY-MM-DD')}
                  thirdPartyData={secondApplicantNewData?.personData?.dob}>
                  <CsTextFieldSM
                    fullWidth
                    type="date"
                    className="border_0 c_input"
                    name={`personData.dob`}
                    value={serverDateFormat(formik.values.personData?.dob)}
                    onChange={formik.handleChange}
                    inputProps={{
                      max: moment().format('YYYY-MM-DD')
                    }}
                  />
                </FieldWithTooltip>
              </Grid>
              <Grid item xs={12} sm={3}>
                <FieldWithTooltip
                  action={switchValueAction}
                  name={`personData.birthPlace`}
                  label={<Translations text="HOUSEHOLD.BIRTH_PLACE" />}
                  serverData={formik.values.personData?.birthPlace}
                  thirdPartyData={secondApplicantNewData?.personData?.birthPlace}>
                  <CsTextFieldSM
                    fullWidth
                    type="text"
                    className="border_0 c_input"
                    name={`personData.birthPlace`}
                    value={formik.values.personData?.birthPlace}
                    onChange={formik.handleChange}
                  />
                </FieldWithTooltip>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FieldWithTooltip
                  action={switchValueAction}
                  name={`contactInfo.additionalInfo`}
                  label={<Translations text="HOUSEHOLD.FURTHER_CONTACT_OPTION" />}
                  serverData={formik.values.contactInfo?.additionalInfo}
                  thirdPartyData={secondApplicantNewData?.contactInfo?.additionalInfo}>
                  <CsTextAreaSM
                    fullWidth
                    multiline
                    rows={1}
                    sx={{ minHeight: '30px' }}
                    name={`contactInfo.additionalInfo`}
                    value={formik.values.contactInfo?.additionalInfo}
                    className="text_area"
                    onChange={formik.handleChange}
                  />
                </FieldWithTooltip>
              </Grid>
              <Grid item xs={12}>
                <Divider sx={{ borderColor: '#444', borderWidth: '1px', margin: '8px 0' }} />
              </Grid>
              {/* <Grid item xs={12}>
              <Typography as="label" fontWeight={600} variant="body1" mb={1}>
                <Translations text="COMMON.ADDRESS.ADDRESS" />
              </Typography>
            </Grid> */}
              {showAddress && (
                <>
                  <Grid item xs={12} sm={5}>
                    <FieldWithTooltip
                      action={switchValueAction}
                      name="livingSituation.address.street"
                      label={<Translations text="COMMON.ADDRESS.STREET" />}
                      serverData={formik.values.livingSituation?.address?.street}
                      thirdPartyData={secondApplicantNewData?.livingSituation?.address?.street}>
                      <CsTextFieldSM
                        fullWidth
                        type="text"
                        className="border_0 c_input"
                        name="livingSituation.address.street"
                        value={formik.values.livingSituation?.address?.street}
                        onChange={formik.handleChange}
                      />
                    </FieldWithTooltip>
                  </Grid>
                  <Grid item xs={12} sm={1}>
                    <FieldWithTooltip
                      action={switchValueAction}
                      name="livingSituation.address.houseNo"
                      label={<Translations text="COMMON.ADDRESS.HOUSE_NO" />}
                      serverData={formik.values.livingSituation?.address?.houseNo}
                      thirdPartyData={secondApplicantNewData?.livingSituation?.address?.houseNo}>
                      <CsTextFieldSM
                        fullWidth
                        type="text"
                        className="border_0 c_input"
                        name="livingSituation.address.houseNo"
                        value={formik.values.livingSituation?.address?.houseNo}
                        onChange={formik.handleChange}
                      />
                    </FieldWithTooltip>
                  </Grid>
                  <Grid item xs={12} sm={2}>
                    <FieldWithTooltip
                      action={switchValueAction}
                      name="livingSituation.address.plz"
                      label={<Translations text="COMMON.ADDRESS.ZIP" />}
                      serverData={formik.values.livingSituation?.address?.plz}
                      thirdPartyData={secondApplicantNewData?.livingSituation?.address?.plz}>
                      <CsTextFieldSM
                        fullWidth
                        type="text"
                        className="border_0 c_input"
                        name="livingSituation.address.plz"
                        value={formik.values.livingSituation?.address?.plz}
                        onBlur={() => setFindCity((prev) => !prev)}
                        onChange={(e) => {
                          if (e.target.value.length <= 5) {
                            formik.handleChange(e);
                            // setFindCity(false);
                            formik.setFieldValue('livingSituation.address.ort', '');
                          } else {
                            return () => {};
                          }
                        }}
                      />
                    </FieldWithTooltip>
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <FieldWithTooltip
                      action={switchValueAction}
                      name="livingSituation.address.ort"
                      label={<Translations text="COMMON.ADDRESS.CITY" />}
                      serverData={formik.values?.livingSituation?.address?.ort}
                      thirdPartyData={secondApplicantNewData?.livingSituation?.address?.ort}>
                      <CsAutoCompleteSM
                        key={formik.values.livingSituation?.address?.plz}
                        freeSolo
                        name="livingSituation.address.ort"
                        onChange={(event, newValue) => {
                          let city = newValue?.Ortstteil
                            ? newValue?.Ort + '(' + newValue?.Ortstteil + ')'
                            : newValue?.Ort;
                          formik.setFieldValue('livingSituation.address.ort', city || '');
                        }}
                        inputValue={formik.values?.livingSituation?.address?.ort}
                        onInputChange={(event, newInputValue) => {
                          formik.setFieldValue('livingSituation.address.ort', newInputValue || '');
                        }}
                        size="small"
                        disablePortal
                        id="city"
                        options={cities}
                        getOptionLabel={(option) => option.Ort || ''}
                        renderOption={(props, option) => (
                          <Box component="li" {...props}>
                            <Typography as="p">
                              {option.Ort}
                              {option.Ortstteil ? `(${option.Ortstteil})` : ''}
                            </Typography>
                          </Box>
                        )}
                        renderInput={(params) => (
                          <CsTextFieldSM {...params} name="livingSituation.address.ort" />
                        )}
                      />
                    </FieldWithTooltip>
                  </Grid>
                </>
              )}

              <Grid item xs={12} sm={4}>
                <FieldWithTooltip
                  action={switchValueAction}
                  name="livingSituation.residenseSince"
                  label={<Translations text="HOUSEHOLD.RESIDENCE_SINCE" />}
                  serverData={moment(formik.values?.livingSituation?.residenseSince).format(
                    'YYYY-MM-DD'
                  )}
                  thirdPartyData={secondApplicantNewData?.livingSituation?.residenseSince}>
                  <CsTextFieldSM
                    fullWidth
                    type="date"
                    className="border_0 c_input"
                    name="livingSituation.residenseSince"
                    value={serverDateFormat(formik.values.livingSituation?.residenseSince)}
                    onChange={formik.handleChange}
                  />
                </FieldWithTooltip>
              </Grid>
              {!showAddress && (
                <Grid item xs={12} sm={12} md={12} lg={8}>
                  <Typography marginTop={'-5px'}>&nbsp;</Typography>
                  <Button
                    variant="outlined"
                    color="secondary"
                    onClick={() => setShowAddress(true)}
                    size="small">
                    Abweichende Anschrift erfassen
                  </Button>
                </Grid>
              )}
              {serverDateFormat(formik.values.livingSituation?.residenseSince) &&
                !showPreviousAddress && (
                  <Grid item xs={12} sm={12}>
                    <Typography>&nbsp;</Typography>
                    {new Date().getFullYear() -
                      moment(formik.values.livingSituation?.residenseSince).format('YYYY') >=
                      3 && (
                      <Button
                        variant="outlined"
                        color="secondary"
                        sx={{ height: '32px', marginTop: '2px', fontSize: '13px' }}
                        onClick={() => setShowPreviousAddress(true)}>
                        <Translations text="HOUSEHOLD.SHOW_PREVIOUS_BTN_TEXT" />
                      </Button>
                    )}
                  </Grid>
                )}
              {(showPreviousAddress ||
                new Date().getFullYear() -
                  moment(formik.values.livingSituation?.residenseSince).format('YYYY') <=
                  2) &&
                formik.values.livingSituation?.residenseSince && (
                  <>
                    <Grid item xs={12}>
                      <Divider sx={{ borderColor: '#fff', borderWidth: '1px' }} />
                    </Grid>
                    <Grid item xs={12}>
                      <Typography as="label" fontWeight={600} variant="body1" mb={1}>
                        <Translations text="COMMON.ADDRESS.PREVIOUS_ADDRESS" />
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={5}>
                      <FieldWithTooltip
                        action={switchValueAction}
                        name="livingSituation.previousAddress.street"
                        label={<Translations text="COMMON.ADDRESS.STREET" />}
                        serverData={formik.values?.livingSituation?.previousAddress?.street}
                        thirdPartyData={
                          secondApplicantNewData?.livingSituation?.previousAddress?.street
                        }>
                        <CsTextFieldSM
                          fullWidth
                          type="text"
                          className="border_0 c_input"
                          name="livingSituation.previousAddress.street"
                          value={formik.values.livingSituation?.previousAddress?.street}
                          onChange={formik.handleChange}
                        />
                      </FieldWithTooltip>
                    </Grid>
                    <Grid item xs={12} sm={1}>
                      <FieldWithTooltip
                        action={switchValueAction}
                        name="livingSituation.previousAddress.houseNo"
                        label={<Translations text="COMMON.ADDRESS.HOUSE_NO" />}
                        serverData={formik.values?.livingSituation?.previousAddress?.houseNo}
                        thirdPartyData={
                          secondApplicantNewData?.livingSituation?.previousAddress?.houseNo
                        }>
                        <CsTextFieldSM
                          fullWidth
                          type="text"
                          className="border_0 c_input"
                          name="livingSituation.previousAddress.houseNo"
                          value={formik.values.livingSituation?.previousAddress?.houseNo}
                          onChange={formik.handleChange}
                        />
                      </FieldWithTooltip>
                    </Grid>
                    <Grid item xs={12} sm={2}>
                      <FieldWithTooltip
                        action={switchValueAction}
                        name="livingSituation.previousAddress.plz"
                        label={<Translations text="COMMON.ADDRESS.ZIP" />}
                        serverData={formik.values?.livingSituation?.previousAddress?.plz}
                        thirdPartyData={
                          secondApplicantNewData?.livingSituation?.previousAddress?.plz
                        }>
                        <CsTextFieldSM
                          fullWidth
                          type="text"
                          className="border_0 c_input"
                          name="livingSituation.previousAddress.plz"
                          value={formik.values.livingSituation?.previousAddress?.plz}
                          onChange={(e) => {
                            if (e.target.value.length <= 5) {
                              formik.handleChange(e);

                              formik.setFieldValue('livingSituation.previousAddress.ort', '');
                            } else {
                              return () => {};
                            }
                          }}
                          onBlur={() => setFindOldCity((prev) => !prev)}
                        />
                      </FieldWithTooltip>
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <FieldWithTooltip
                        action={switchValueAction}
                        name="livingSituation.previousAddress.ort"
                        label={<Translations text="COMMON.ADDRESS.CITY" />}
                        serverData={formik.values?.livingSituation?.previousAddress?.plz}
                        thirdPartyData={
                          secondApplicantNewData?.livingSituation?.previousAddress?.plz
                        }>
                        <CsAutoCompleteSM
                          key={formik.values.livingSituation?.previousAddress?.plz}
                          freeSolo
                          name="livingSituation.previousAddress.ort"
                          onChange={(event, newValue) => {
                            let city = newValue?.Ortstteil
                              ? newValue?.Ort + '(' + newValue?.Ortstteil + ')'
                              : newValue?.Ort;
                            formik.setFieldValue('livingSituation.previousAddress.ort', city || '');
                          }}
                          inputValue={formik.values?.livingSituation?.previousAddress?.ort}
                          onInputChange={(event, newInputValue) => {
                            formik.setFieldValue(
                              'livingSituation.previousAddress.ort',
                              newInputValue || ''
                            );
                          }}
                          size="small"
                          disablePortal
                          id="city-old"
                          options={oldcities}
                          getOptionLabel={(option) =>
                            option.Ortstteil
                              ? option.Ort + '(' + option.Ortstteil + ')'
                              : option.Ort || ''
                          }
                          renderOption={(props, option) => (
                            <Box component="li" {...props}>
                              <Typography as="p">
                                {option.Ort}
                                {option.Ortstteil ? `(${option.Ortstteil})` : ''}
                              </Typography>
                            </Box>
                          )}
                          renderInput={(params) => (
                            <CsTextFieldSM {...params} name="livingSituation.previousAddress.ort" />
                          )}
                        />
                      </FieldWithTooltip>
                    </Grid>
                  </>
                )}
              <Grid item xs={12}>
                <Divider sx={{ borderColor: '#444', borderWidth: '1px', margin: '8px 0' }} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FieldWithTooltip
                  action={switchValueAction}
                  name="personData.maritalStatus['@type']"
                  label={<Translations text="HOUSEHOLD.MARITAL_STATUS" />}
                  serverData={formik.values?.personData?.maritalStatus?.['@type']}
                  thirdPartyData={secondApplicantNewData?.personData?.maritalStatus?.['@type']}>
                  <FormControl fullWidth>
                    <CsSelectSM
                      className="border_0 c_input"
                      name="personData.maritalStatus['@type']"
                      value={formik.values.personData?.maritalStatus?.['@type'] || ''}
                      onChange={formik.handleChange}>
                      <MenuItem value="">
                        --
                        <Translations text="COMMON.SELECT" />
                        --
                      </MenuItem>
                      <MenuItem value="VERHEIRATET">
                        <Translations text="HOUSEHOLD.MARITAL_STATUS_OPTIONS.OPTION_1" />
                      </MenuItem>
                      <MenuItem value="LEDIG">
                        <Translations text="HOUSEHOLD.MARITAL_STATUS_OPTIONS.OPTION_2" />
                      </MenuItem>
                      <MenuItem value="GETRENNT_LEBEND">
                        <Translations text="HOUSEHOLD.MARITAL_STATUS_OPTIONS.OPTION_3" />
                      </MenuItem>
                      <MenuItem value="GESCHIEDEN">
                        <Translations text="HOUSEHOLD.MARITAL_STATUS_OPTIONS.OPTION_4" />
                      </MenuItem>
                      <MenuItem value="LEBENSPARTNERSCHAFT">
                        <Translations text="HOUSEHOLD.MARITAL_STATUS_OPTIONS.OPTION_5" />
                      </MenuItem>
                      <MenuItem value="VERWITWET">
                        <Translations text="HOUSEHOLD.MARITAL_STATUS_OPTIONS.OPTION_6" />
                      </MenuItem>
                    </CsSelectSM>
                  </FormControl>
                </FieldWithTooltip>
              </Grid>
              <Grid item xs={12}>
                {['GETRENNT_LEBEND', 'LEBENSPARTNERSCHAFT', 'VERHEIRATET'].includes(
                  formik.values.personData?.maritalStatus?.['@type']
                ) && (
                  <>
                    <FieldWithTooltip
                      action={switchValueAction}
                      name={`personData.maritalStatus.separateGoodAgreed`}
                      label={<Translations text="HOUSEHOLD.SEPERATION_AGREED" />}
                      serverData={formik.values?.personData?.maritalStatus?.separateGoodAgreed}
                      thirdPartyData={
                        secondApplicantNewData?.personData?.maritalStatus?.separateGoodAgreed
                      }>
                      <FormControl fullWidth>
                        <RadioGroup
                          row
                          aria-labelledby="demo-row-radio-buttons-group-label"
                          name={`personData.maritalStatus.separateGoodAgreed`}
                          value={formik.values.personData?.maritalStatus?.separateGoodAgreed}
                          onChange={formik.handleChange}>
                          <FormControlLabel
                            sx={{ fontSize: '14px' }}
                            value={true}
                            control={<Radio />}
                            label={<Translations text="COMMON.YES" />}
                          />
                          <FormControlLabel
                            sx={{ fontSize: '14px' }}
                            value={false}
                            control={<Radio />}
                            label={<Translations text="COMMON.NO" />}
                          />
                        </RadioGroup>
                      </FormControl>
                    </FieldWithTooltip>
                  </>
                )}
              </Grid>
              <Grid item xs={12} sm={5}>
                <FieldWithTooltip
                  action={switchValueAction}
                  name="personData.nationality"
                  label={<Translations text="COMMON.ADDRESS.NATIONALITY" />}
                  serverData={formik.values?.personData?.nationality}
                  thirdPartyData={secondApplicantNewData?.personData?.nationality}>
                  <FormControl fullWidth>
                    <CsSelectSM
                      className="border_0 c_input"
                      name="personData.nationality"
                      value={formik.values.personData?.nationality}
                      onChange={formik.handleChange}>
                      {countries.map((country) => {
                        return (
                          <MenuItem value={country.code} key={country.code}>
                            {country.label}
                          </MenuItem>
                        );
                      })}
                    </CsSelectSM>
                  </FormControl>
                </FieldWithTooltip>
              </Grid>
              <Grid item xs={12} sm={3}>
                <FieldWithTooltip
                  action={switchValueAction}
                  name={`financialData.taxId`}
                  label={<Translations text="HOUSEHOLD.TAX_ID" />}
                  serverData={formik.values.financialData?.taxId}
                  thirdPartyData={secondApplicantNewData?.financialData?.taxId}>
                  <CsTextFieldSM
                    fullWidth
                    type="text"
                    className="border_0 c_input"
                    name="financialData.taxId"
                    value={formik.values.financialData?.taxId}
                    onChange={formik.handleChange}
                  />
                </FieldWithTooltip>
              </Grid>
              {!euCountry.includes(formik.values.personData?.nationality) && (
                <>
                  <Grid item xs={12} sm={4}>
                    <FieldWithTooltip
                      action={switchValueAction}
                      name={`personData.notEUCitizen.inGermanySince`}
                      label={<Translations text="HOUSEHOLD.IN_GERMANY_SINCE" />}
                      serverData={moment(
                        formik.values.personData?.notEUCitizen?.inGermanySince
                      ).format('YYYY-MM-DD')}
                      thirdPartyData={
                        secondApplicantNewData?.personData?.notEUCitizen?.inGermanySince
                      }>
                      <CsTextFieldSM
                        fullWidth
                        type="date"
                        className="border_0 c_input"
                        name="personData.notEUCitizen.inGermanySince"
                        value={serverDateFormat(
                          formik.values.personData?.notEUCitizen?.inGermanySince
                        )}
                        onChange={formik.handleChange}
                      />
                    </FieldWithTooltip>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <FieldWithTooltip
                      action={switchValueAction}
                      name={`personData.notEUCitizen.residencePermit['@type']`}
                      label={<Translations text="HOUSEHOLD.RESIDENCE_PERMIT" />}
                      serverData={
                        formik.values.personData?.notEUCitizen?.residencePermit?.['@type']
                      }
                      thirdPartyData={
                        secondApplicantNewData?.personData?.notEUCitizen?.residencePermit?.['@type']
                      }>
                      <FormControl fullWidth>
                        <CsSelectSM
                          className="border_0 c_input"
                          name="personData.notEUCitizen.residencePermit['@type']"
                          value={
                            formik.values.personData?.notEUCitizen?.residencePermit?.['@type'] || ''
                          }
                          onChange={formik.handleChange}>
                          <MenuItem value="">
                            <Translations text="COMMON.SELECT" />
                          </MenuItem>
                          <MenuItem value="VISUM">
                            <Translations text="HOUSEHOLD.RESIDENCE_PERMIT_OBJ.VISA" />
                          </MenuItem>
                          <MenuItem value="AUFENTHALTSERLAUBNIS">
                            <Translations text="HOUSEHOLD.RESIDENCE_PERMIT_OBJ.RESIDENCE_PERMIT" />
                          </MenuItem>
                          <MenuItem value="NIEDERLASSUNGSERLAUBNIS">
                            <Translations text="HOUSEHOLD.RESIDENCE_PERMIT_OBJ.SETTELMENT_PERMIT" />
                          </MenuItem>
                          <MenuItem value="DAUERAUFENTHALT_EU">
                            <Translations text="HOUSEHOLD.RESIDENCE_PERMIT_OBJ.PERMANENT_PERMIT" />
                          </MenuItem>
                        </CsSelectSM>
                      </FormControl>
                    </FieldWithTooltip>
                  </Grid>
                  {['VISUM', 'AUFENTHALTSERLAUBNIS'].includes(
                    formik.values.personData?.notEUCitizen?.residencePermit?.['@type']
                  ) && (
                    <>
                      <Grid item xs={12} sm={6}>
                        <FieldWithTooltip
                          action={switchValueAction}
                          name={`personData.notEUCitizen.residencePermit.limitedTo`}
                          label={<Translations text="HOUSEHOLD.LIMITED_UNTILL" />}
                          serverData={moment(
                            formik.values.personData?.notEUCitizen?.residencePermit?.limitedTo
                          ).format('YYYY-MM-DD')}
                          thirdPartyData={
                            secondApplicantNewData?.personData?.notEUCitizen?.residencePermit
                              ?.limitedTo
                          }>
                          <CsTextFieldSM
                            fullWidth
                            type="date"
                            className="border_0 c_input"
                            name="personData.notEUCitizen.residencePermit.limitedTo"
                            value={serverDateFormat(
                              formik.values.personData?.notEUCitizen?.residencePermit?.limitedTo
                            )}
                            onChange={formik.handleChange}
                          />
                        </FieldWithTooltip>
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <FieldWithTooltip
                          action={switchValueAction}
                          name={`personData.notEUCitizen.residencePermit.workPermit['@type']`}
                          label={<Translations text="HOUSEHOLD.WORK_PERMIT" />}
                          serverData={
                            formik.values.personData?.notEUCitizen?.residencePermit?.workPermit?.[
                              '@type'
                            ]
                          }
                          thirdPartyData={
                            secondApplicantNewData?.personData?.notEUCitizen?.residencePermit
                              ?.workPermit?.['@type']
                          }>
                          <FormControl fullWidth>
                            <CsSelectSM
                              className="border_0 c_input"
                              name="personData.notEUCitizen.residencePermit.workPermit['@type']"
                              value={
                                formik.values.personData?.notEUCitizen?.residencePermit
                                  ?.workPermit?.['@type']
                              }
                              onChange={formik.handleChange}>
                              <MenuItem value="ARBEITSERLAUBNIS_VORHANDEN">
                                Work permit available
                              </MenuItem>
                              <MenuItem value="KEINE_ARBEITSERLAUBNIS">No work permit</MenuItem>
                            </CsSelectSM>
                          </FormControl>
                        </FieldWithTooltip>
                      </Grid>
                      {formik.values.personData?.notEUCitizen?.residencePermit?.workPermit?.[
                        '@type'
                      ] === 'ARBEITSERLAUBNIS_VORHANDEN' && (
                        <Grid item xs={12} sm={6}>
                          <FieldWithTooltip
                            action={switchValueAction}
                            name={`personData.notEUCitizen.residencePermit.workPermit.limitedTo`}
                            label={<Translations text="HOUSEHOLD.WORK_PERMIT_LIMITED_UNTILL" />}
                            serverData={moment(
                              formik.values.personData?.notEUCitizen?.residencePermit?.workPermit
                                ?.limitedTo
                            ).format('YYYY-MM-DD')}
                            thirdPartyData={
                              secondApplicantNewData?.personData?.notEUCitizen?.residencePermit
                                ?.workPermit?.limitedTo
                            }>
                            <CsTextFieldSM
                              fullWidth
                              type="date"
                              className="border_0 c_input"
                              name="personData.notEUCitizen.residencePermit.workPermit.limitedTo"
                              value={serverDateFormat(
                                formik.values.personData?.notEUCitizen?.residencePermit?.workPermit
                                  ?.limitedTo
                              )}
                              onChange={formik.handleChange}
                            />
                          </FieldWithTooltip>
                        </Grid>
                      )}
                    </>
                  )}
                </>
              )}
              <Grid item xs={12}>
                <Divider sx={{ borderColor: '#fff', borderWidth: '1px' }} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FieldWithTooltip
                  action={switchValueAction}
                  name={`financialData.occupation['@type']`}
                  label={<Translations text="HOUSEHOLD.TYPE_OF_EMPLOYMENT" />}
                  serverData={formik.values.financialData?.occupation?.['@type']}
                  thirdPartyData={secondApplicantNewData?.financialData?.occupation?.['@type']}>
                  <FormControl fullWidth>
                    <CsSelectSM
                      className="border_0 c_input"
                      name="financialData.occupation['@type']"
                      value={formik.values.financialData?.occupation?.['@type'] || ''}
                      onChange={(e) => {
                        formik.handleChange(e);

                        setApplicantData((prevState) => ({
                          ...prevState,
                          households: prevState.households.map((household) => ({
                            ...household,
                            applicants: {
                              ...household.applicants, // Preserve other applicants data
                              secondApplicant: {
                                ...household.applicants?.secondApplicant,
                                financialData: {
                                  ...household?.applicantData?.secondApplicant?.financialData,
                                  occupation: {
                                    ...household?.applicantData?.secondApplicant?.financialData
                                      ?.occupation,
                                    '@type': e.target.value
                                  }
                                }
                              }
                            }
                          }))
                        }));
                      }}>
                      <MenuItem value="">
                        --
                        <Translations text="COMMON.SELECT" />
                        --
                      </MenuItem>
                      <MenuItem value="ANGESTELLTER">
                        <Translations text="HOUSEHOLD.TYPE_OF_EMPLOYMENT_OPTION.OPTION_1" />
                      </MenuItem>
                      <MenuItem value="ARBEITER">
                        <Translations text="HOUSEHOLD.TYPE_OF_EMPLOYMENT_OPTION.OPTION_2" />
                      </MenuItem>
                      <MenuItem value="ARBEITSLOSER">
                        <Translations text="HOUSEHOLD.TYPE_OF_EMPLOYMENT_OPTION.OPTION_3" />
                      </MenuItem>
                      <MenuItem value="BEAMTER">
                        <Translations text="HOUSEHOLD.TYPE_OF_EMPLOYMENT_OPTION.OPTION_4" />
                      </MenuItem>
                      <MenuItem value="FREIBERUFLER">
                        <Translations text="HOUSEHOLD.TYPE_OF_EMPLOYMENT_OPTION.OPTION_5" />
                      </MenuItem>
                      <MenuItem value="HAUSHALTENDE_PERSON">
                        <Translations text="HOUSEHOLD.TYPE_OF_EMPLOYMENT_OPTION.OPTION_6" />
                      </MenuItem>
                      <MenuItem value="RENTNER">
                        <Translations text="HOUSEHOLD.TYPE_OF_EMPLOYMENT_OPTION.OPTION_7" />
                      </MenuItem>
                      <MenuItem value="SELBSTSTAENDIGER">
                        <Translations text="HOUSEHOLD.TYPE_OF_EMPLOYMENT_OPTION.OPTION_8" />
                      </MenuItem>
                    </CsSelectSM>
                  </FormControl>
                </FieldWithTooltip>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FieldWithTooltip
                  action={switchValueAction}
                  name={`financialData.monthlyIncome`}
                  label={
                    <>
                      {formik.values.financialData?.occupation?.['@type'] === 'RENTNER' && (
                        <Translations text="HOUSEHOLD.STATE_PENSION" />
                      )}
                      {(formik.values.financialData?.occupation?.['@type'] === 'ARBEITSLOSER' ||
                        formik.values.financialData?.occupation?.['@type'] === 'ARBEITSLOSER') && (
                        <Translations text="HOUSEHOLD.OTHER_REGULAR_INCOME" />
                      )}

                      {(formik.values.financialData?.occupation?.['@type'] === 'FREIBERUFLER' ||
                        formik.values.financialData?.occupation?.['@type'] ===
                          'SELBSTSTAENDIGER') && <Translations text="HOUSEHOLD.NET_INCOME_PA" />}
                      {formik.values.financialData?.occupation?.['@type'] !== 'ARBEITSLOSER' &&
                        formik.values.financialData?.occupation?.['@type'] !== 'ARBEITSLOSER' &&
                        formik.values.financialData?.occupation?.['@type'] !== 'RENTNER' &&
                        formik.values.financialData?.occupation?.['@type'] !== 'FREIBERUFLER' &&
                        formik.values.financialData?.occupation?.['@type'] !==
                          'SELBSTSTAENDIGER' && <Translations text="HOUSEHOLD.NET_INCOME" />}
                    </>
                  }
                  serverData={formik.values.financialData?.monthlyIncome}
                  thirdPartyData={secondApplicantNewData?.financialData?.monthlyIncome}>
                  <CsTextFieldSM
                    fullWidth
                    type="number"
                    className="border_0 c_input"
                    name={`financialData.monthlyIncome`}
                    value={formik.values.financialData?.monthlyIncome}
                    onChange={formik.handleChange}
                    sx={{ maxWidth: '100px' }}
                    InputProps={{
                      endAdornment: <InputAdornment position="end">€</InputAdornment>
                    }}
                  />
                </FieldWithTooltip>
              </Grid>
              {[
                'ANGESTELLTER',
                'ARBEITER',
                'ARBEITSLOSER',
                'BEAMTER',
                'FREIBERUFLER',
                'HAUSHALTENDE_PERSON',
                'SELBSTSTAENDIGER'
              ].includes(formik.values.financialData?.occupation?.['@type']) && (
                <Grid item xs={12} sm={6}>
                  <FieldWithTooltip
                    action={switchValueAction}
                    name={`financialData.occupation.profession`}
                    label={<Translations text="HOUSEHOLD.PROFESSION" />}
                    serverData={formik.values.financialData?.occupation?.profession}
                    thirdPartyData={secondApplicantNewData?.financialData?.occupation?.profession}>
                    <CsTextFieldSM
                      fullWidth
                      className="border_0 c_input"
                      name="financialData.occupation.profession"
                      value={formik.values.financialData?.occupation?.profession}
                      onChange={formik.handleChange}
                    />
                  </FieldWithTooltip>
                </Grid>
              )}
              {['ANGESTELLTER', 'ARBEITER', 'BEAMTER'].includes(
                formik.values.financialData?.occupation?.['@type']
              ) && (
                <Grid item xs={12} sm={6}>
                  <FieldWithTooltip
                    action={switchValueAction}
                    name={`financialData.occupation.employmentType.noOfSalriesPerYear`}
                    label={<Translations text="HOUSEHOLD.NO_SALRIES_PER_YEAR" />}
                    serverData={
                      formik.values.financialData?.occupation?.employmentType?.noOfSalriesPerYear
                    }
                    thirdPartyData={
                      secondApplicantNewData?.financialData?.occupation?.employmentType
                        ?.noOfSalriesPerYear
                    }>
                    <FormControl fullWidth>
                      <CsSelectSM
                        className="border_0 c_input"
                        name="financialData.occupation.employmentType.noOfSalriesPerYear"
                        value={
                          formik.values.financialData?.occupation?.employmentType
                            ?.noOfSalriesPerYear
                        }
                        onChange={formik.handleChange}>
                        <MenuItem value={NoOfSalariesPerYearEnum.ZWOELF}>12</MenuItem>
                        <MenuItem value={NoOfSalariesPerYearEnum.ZWOELF_EINHALB}>12,5</MenuItem>
                        <MenuItem value={NoOfSalariesPerYearEnum.DREIZEHN}>13</MenuItem>
                        <MenuItem value={NoOfSalariesPerYearEnum.DREIZEHN_EINHALB}>13,5</MenuItem>
                        <MenuItem value={NoOfSalariesPerYearEnum.VIERZEHN}>14</MenuItem>
                        <MenuItem value={NoOfSalariesPerYearEnum.VIERZEHN_EINHALB}>14,5</MenuItem>
                        <MenuItem value={NoOfSalariesPerYearEnum.FUENFZEHN}>15</MenuItem>
                      </CsSelectSM>
                    </FormControl>
                  </FieldWithTooltip>
                </Grid>
              )}
              {['ANGESTELLTER', 'ARBEITER', 'BEAMTER'].includes(
                formik.values.financialData?.occupation?.['@type']
              ) && (
                <Grid item xs={12} sm={6}>
                  <FieldWithTooltip
                    action={switchValueAction}
                    name={`financialData.occupation.employmentType.employer.name`}
                    label={<Translations text="HOUSEHOLD.EMPLOYER" />}
                    serverData={
                      formik.values.financialData?.occupation?.employmentType?.employer?.name
                    }
                    thirdPartyData={
                      secondApplicantNewData?.financialData?.occupation?.employmentType?.employer
                        ?.name
                    }>
                    <CsTextFieldSM
                      fullWidth
                      type="text"
                      className="border_0 c_input"
                      name="financialData.occupation.employmentType.employer.name"
                      value={
                        formik.values.financialData?.occupation?.employmentType?.employer?.name
                      }
                      onChange={formik.handleChange}
                    />
                  </FieldWithTooltip>
                </Grid>
              )}
              {['ANGESTELLTER', 'ARBEITER', 'BEAMTER'].includes(
                formik.values.financialData?.occupation?.['@type']
              ) && (
                <Grid item xs={12} sm={6}>
                  <FieldWithTooltip
                    action={switchValueAction}
                    name={`financialData.occupation.employmentType.employer.inGermany`}
                    label={<Translations text="HOUSEHOLD.IS_EMPLOYER_BASED_GERMANY" />}
                    serverData={
                      formik.values.financialData?.occupation?.employmentType?.employer?.inGermany
                    }
                    thirdPartyData={
                      secondApplicantNewData?.financialData?.occupation?.employmentType?.employer
                        ?.inGermany
                    }>
                    <FormControl>
                      <RadioGroup
                        row
                        aria-labelledby="emplyoye-row-radio-buttons-group-label"
                        name="financialData.occupation.employmentType.employer.inGermany"
                        value={
                          formik.values.financialData?.occupation?.employmentType?.employer
                            ?.inGermany
                        }
                        onChange={formik.handleChange}>
                        <FormControlLabel
                          sx={{ fontSize: '14px' }}
                          value={true}
                          control={<Radio />}
                          label={<Translations text="COMMON.YES" />}
                        />
                        <FormControlLabel
                          sx={{ fontSize: '14px' }}
                          value={false}
                          control={<Radio />}
                          label={<Translations text="COMMON.NO" />}
                        />
                      </RadioGroup>
                    </FormControl>
                  </FieldWithTooltip>
                </Grid>
              )}
              {['ANGESTELLTER', 'ARBEITER', 'BEAMTER'].includes(
                formik.values.financialData?.occupation?.['@type']
              ) && (
                <Grid item xs={12} sm={6}>
                  <FieldWithTooltip
                    action={switchValueAction}
                    name={`financialData.occupation.employmentType.employmentSince`}
                    label={
                      <>
                        {formik.values.financialData?.occupation?.['@type'] === 'BEAMTER' ? (
                          <Translations text="HOUSEHOLD.EMPLOYED_SINCE" />
                        ) : (
                          <Translations text="HOUSEHOLD.EMPLOYED_SINCE_O" />
                        )}
                      </>
                    }
                    serverData={moment(
                      formik.values.financialData?.occupation?.employmentType?.employmentSince
                    ).format('YYYY-MM-DD')}
                    thirdPartyData={
                      secondApplicantNewData?.financialData?.occupation?.employmentType
                        ?.employmentSince
                    }>
                    <CsTextFieldSM
                      fullWidth
                      type="date"
                      className="border_0 c_input"
                      name="financialData.occupation.employmentType.employmentSince"
                      value={serverDateFormat(
                        formik.values.financialData?.occupation?.employmentType?.employmentSince
                      )}
                      onChange={formik.handleChange}
                    />
                  </FieldWithTooltip>
                </Grid>
              )}
              {['FREIBERUFLER', 'SELBSTSTAENDIGER'].includes(
                formik.values.financialData?.occupation?.['@type']
              ) && (
                <Grid item xs={12} sm={6}>
                  <FieldWithTooltip
                    action={switchValueAction}
                    name={`financialData.occupation.independentActivity.jobTitle`}
                    label={<Translations text="HOUSEHOLD.JOB_TITLE" />}
                    serverData={
                      formik.values.financialData?.occupation?.independentActivity?.jobTitle
                    }
                    thirdPartyData={
                      secondApplicantNewData?.financialData?.occupation?.independentActivity
                        ?.jobTitle
                    }>
                    <FormControl fullWidth>
                      <CsSelectSM
                        name="financialData.occupation.independentActivity.jobTitle"
                        value={
                          formik.values.financialData?.occupation?.independentActivity?.jobTitle
                        }
                        onChange={formik.handleChange}>
                        <MenuItem value="">Wähle bitte ...</MenuItem>
                        <MenuItem value={JobTitleEnum.ALTENPFLEGER}>Altenpfleger</MenuItem>
                        <MenuItem value={JobTitleEnum.AMBULANTER_KRANKENPFLEGER}>
                          Ambulanter Krankenpfleger
                        </MenuItem>
                        <MenuItem value={JobTitleEnum.ANWALT}>Anwalt</MenuItem>
                        <MenuItem value={JobTitleEnum.APOTHEKER}>Apotheker</MenuItem>
                        <MenuItem value={JobTitleEnum.ARCHITEKT}>Architekt</MenuItem>
                        <MenuItem value={JobTitleEnum.ARZT}>Arzt</MenuItem>
                        <MenuItem value={JobTitleEnum.BESTATTER}>Bestatter</MenuItem>
                        <MenuItem value={JobTitleEnum.DATENSCHUTZBEAUFTRAGTER}>
                          Datenschutzbeauftragter
                        </MenuItem>
                        <MenuItem value={JobTitleEnum.DEKORATEUR}>Dekorateur</MenuItem>
                        <MenuItem value={JobTitleEnum.DIAETASSISTENT}>Diätassistent</MenuItem>
                        <MenuItem value={JobTitleEnum.DOLMETSCHER}>Dolmetscher</MenuItem>
                        <MenuItem value={JobTitleEnum.EDV_BERATER}>EDV-Berater</MenuItem>
                        <MenuItem value={JobTitleEnum.ERGOTHERAPEUT}>Ergotherapeut</MenuItem>
                        <MenuItem value={JobTitleEnum.ERNAEHRUNGSBERATER}>
                          Ernährungsberater
                        </MenuItem>
                        <MenuItem value={JobTitleEnum.FOTOGRAF}>Fotograf</MenuItem>
                        <MenuItem value={JobTitleEnum.GEOGRAF}>Geograf</MenuItem>
                        <MenuItem value={JobTitleEnum.GRAFIKDESIGNER}>Grafikdesigner</MenuItem>
                        <MenuItem value={JobTitleEnum.GRAFIKER}>Grafiker</MenuItem>
                        <MenuItem value={JobTitleEnum.HEBAMME}>Hebamme</MenuItem>
                        <MenuItem value={JobTitleEnum.HEILMASSEUR}>Heilmasseur</MenuItem>
                        <MenuItem value={JobTitleEnum.HEILPRAKTIKER}>Heilpraktiker</MenuItem>
                        <MenuItem value={JobTitleEnum.HISTORIKER}>Historiker</MenuItem>
                        <MenuItem value={JobTitleEnum.INFORMATIKER}>Informatiker</MenuItem>
                        <MenuItem value={JobTitleEnum.INGENIEUR}>Ingenieur</MenuItem>
                        <MenuItem value={JobTitleEnum.INSOLVENZVERWALTER}>
                          Insolvenzverwalter
                        </MenuItem>
                        <MenuItem value={JobTitleEnum.JOURNALIST}>Journalist</MenuItem>
                        <MenuItem value={JobTitleEnum.KLASSISCHER_KONZERTMUSIKER}>
                          Klassischer Konzertmusiker
                        </MenuItem>
                        <MenuItem value={JobTitleEnum.KONSTRUKTEUR}>Konstrukteur</MenuItem>
                        <MenuItem value={JobTitleEnum.KRANKENGYMNAST}>Krankengymnast</MenuItem>
                        <MenuItem value={JobTitleEnum.KRANKENPFLEGER}>Krankenpfleger</MenuItem>
                        <MenuItem value={JobTitleEnum.KRANKENSCHWESTER}>Krankenschwester</MenuItem>
                        <MenuItem value={JobTitleEnum.LOGOPAEDE}>Logopäde</MenuItem>
                        <MenuItem value={JobTitleEnum.MEDIZINISCH_TECHN_ASSISTENT}>
                          Medizinisch-technischer Assistent
                        </MenuItem>
                        <MenuItem value={JobTitleEnum.NOTAR}>Notar</MenuItem>
                        <MenuItem value={JobTitleEnum.OPERNSAENGER}>Opernsaenger</MenuItem>
                        <MenuItem value={JobTitleEnum.PERSONALBERATER}>Personalberater</MenuItem>
                        <MenuItem value={JobTitleEnum.PHYSIOTHERAPEUT}>Physiotherapeut</MenuItem>
                        <MenuItem value={JobTitleEnum.PSYCHOLOGE}>Psychologe</MenuItem>
                        <MenuItem value={JobTitleEnum.RAUMAUSSTATTER}>Raumausstatter</MenuItem>
                        <MenuItem value={JobTitleEnum.RUNDFUNKSPRECHER}>Rundfunksprecher</MenuItem>
                        <MenuItem value={JobTitleEnum.SACHVERSTAENDIGER}>Sachverständiger</MenuItem>
                        <MenuItem value={JobTitleEnum.STADTPLANER}>Stadtplaner</MenuItem>
                        <MenuItem value={JobTitleEnum.STATIKER}>Statiker</MenuItem>
                        <MenuItem value={JobTitleEnum.STEUERBERATER}>Steuerberater</MenuItem>
                        <MenuItem value={JobTitleEnum.TIERARZT}>Tierarzt</MenuItem>
                        <MenuItem value={JobTitleEnum.UNTERNEHMENSBERATER}>
                          Unternehmensberater
                        </MenuItem>
                        <MenuItem value={JobTitleEnum.VERMITTLER}>Vermittler</MenuItem>
                        <MenuItem value={JobTitleEnum.WIRTSCH_BUCHPRUEFER_REVISOR}>
                          Wirtschafts-/ Buchprüfer/ Revisor
                        </MenuItem>
                        <MenuItem value={JobTitleEnum.ZAHNARZT}>Zahnarzt</MenuItem>
                        <MenuItem value={JobTitleEnum.ZAHNTECHNIKER}>Zahntechniker</MenuItem>
                        <MenuItem value={JobTitleEnum.SONSTIGES}>Sonstiges</MenuItem>
                      </CsSelectSM>
                    </FormControl>
                  </FieldWithTooltip>
                </Grid>
              )}
              {['FREIBERUFLER', 'SELBSTSTAENDIGER'].includes(
                formik.values.financialData?.occupation?.['@type']
              ) && (
                <>
                  <Grid item xs={12} sm={6}>
                    <FieldWithTooltip
                      action={switchValueAction}
                      name={`financialData.occupation.independentActivity.workingSince`}
                      label={
                        <>
                          {formik.values.financialData?.occupation?.['@type'] ===
                            'FREIBERUFLER' && <Translations text="HOUSEHOLD.ACTIVE_SINCE" />}
                          {formik.values.financialData?.occupation?.['@type'] ===
                            'SELBSTSTAENDIGER' && <Translations text="HOUSEHOLD.FRELANCER_SINCE" />}
                        </>
                      }
                      serverData={moment(
                        formik.values.financialData?.occupation?.independentActivity?.workingSince
                      ).format('YYYY-MM-DD')}
                      thirdPartyData={
                        secondApplicantNewData?.financialData?.occupation?.independentActivity
                          ?.workingSince
                      }>
                      <CsTextFieldSM
                        fullWidth
                        type="date"
                        className="border_0 c_input"
                        name="financialData.occupation.independentActivity.workingSince"
                        value={serverDateFormat(
                          formik.values.financialData?.occupation?.independentActivity?.workingSince
                        )}
                        onChange={formik.handleChange}
                      />
                    </FieldWithTooltip>
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <FieldWithTooltip
                      action={switchValueAction}
                      name={`financialData.occupation.independentActivity.company`}
                      label={<Translations text="HOUSEHOLD.COMPANY" />}
                      serverData={
                        formik.values.financialData?.occupation?.independentActivity?.company
                      }
                      thirdPartyData={
                        secondApplicantNewData?.financialData?.occupation?.independentActivity
                          ?.company
                      }>
                      <CsTextFieldSM
                        fullWidth
                        type="text"
                        className="border_0 c_input"
                        name="financialData.occupation.independentActivity.company"
                        value={
                          formik.values.financialData?.occupation?.independentActivity?.company
                        }
                        onChange={formik.handleChange}
                      />
                    </FieldWithTooltip>
                  </Grid>
                </>
              )}
              {['ANGESTELLTER', 'ARBEITER', 'BEAMTER'].includes(
                formik.values.financialData?.occupation?.['@type']
              ) && (
                <Grid item xs={12} sm={6}>
                  <FieldWithTooltip
                    action={switchValueAction}
                    name={`financialData.occupation.employmentType.probationaryPeriod`}
                    label={''}
                    serverData={
                      formik.values.financialData?.occupation?.employmentType?.probationaryPeriod
                    }
                    thirdPartyData={
                      secondApplicantNewData?.financialData?.occupation?.employmentType
                        ?.probationaryPeriod
                    }>
                    <>
                      <Checkbox
                        sx={{ marginTop: '-10px' }}
                        checked={
                          formik.values.financialData?.occupation?.employmentType
                            ?.probationaryPeriod
                        }
                        name="financialData.occupation.employmentType.probationaryPeriod"
                        id="probationaryPeriod"
                        onChange={(e) =>
                          formik.setFieldValue(
                            'financialData.occupation.employmentType.probationaryPeriod',
                            e.target.checked
                          )
                        }
                      />
                      <label
                        className="f15w400"
                        style={{ marginLeft: '5px' }}
                        htmlFor="probationaryPeriod">
                        <Translations text="HOUSEHOLD.PROBATION_PERIOD" />
                      </label>
                    </>
                  </FieldWithTooltip>
                </Grid>
              )}
              {['ANGESTELLTER', 'ARBEITER'].includes(
                formik.values.financialData?.occupation?.['@type']
              ) && (
                <Grid item xs={12} sm={6}>
                  <FieldWithTooltip
                    action={switchValueAction}
                    name={`financialData.occupation.employmentStatus`}
                    label={<Translations text="HOUSEHOLD.EMPLOYMENT_STATUS" />}
                    serverData={formik.values.financialData?.occupation?.employmentStatus}
                    thirdPartyData={
                      secondApplicantNewData?.financialData?.occupation?.employmentStatus
                    }>
                    <FormControl>
                      <RadioGroup
                        row
                        aria-labelledby="emplyoye-row-radio-buttons-group-label"
                        name="financialData.occupation.employmentStatus"
                        value={formik.values.financialData?.occupation?.employmentStatus}
                        onChange={formik.handleChange}>
                        <FormControlLabel
                          sx={{ fontSize: '14px' }}
                          value={'UNBEFRISTET'}
                          control={<Radio />}
                          label={<Translations text="HOUSEHOLD.PERMANENT" />}
                        />
                        <FormControlLabel
                          sx={{ fontSize: '14px' }}
                          value={'BEFRISTET'}
                          control={<Radio />}
                          label={<Translations text="HOUSEHOLD.LIMITED" />}
                        />
                      </RadioGroup>
                    </FormControl>
                  </FieldWithTooltip>
                </Grid>
              )}
              {formik.values.financialData?.occupation?.['@type'] !== 'RENTNER' && (
                <>
                  <Grid item xs={12}>
                    <Divider sx={{ borderColor: '#fff', borderWidth: '1px' }} />
                    <Typography as="h4" mt={1} fontWeight={600}>
                      <Translations text="HOUSEHOLD.SITUATION_AFTER_RETIREMENT" />
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={3}>
                    <FieldWithTooltip
                      action={switchValueAction}
                      name={`financialData.occupation.situationAfterRetirement.retirementDate`}
                      label={<Translations text="HOUSEHOLD.START_OF_RETIREMENT" />}
                      serverData={
                        moment(
                          formik.values?.financialData?.occupation?.situationAfterRetirement
                            ?.retirementDate
                        ).format('YYYY-MM-DD') || ''
                      }
                      thirdPartyData={
                        secondApplicantNewData?.financialData?.occupation?.situationAfterRetirement
                          ?.retirementDate
                      }>
                      <CsTextFieldSM
                        fullWidth
                        type="date"
                        className="border_0 c_input"
                        name="financialData.occupation.situationAfterRetirement.retirementDate"
                        value={serverDateFormat(
                          formik.values.financialData?.occupation?.situationAfterRetirement
                            ?.retirementDate || ''
                        )}
                        onChange={formik.handleChange}
                      />
                    </FieldWithTooltip>
                  </Grid>
                  <Grid item xs={12} sm={3}>
                    <FieldWithTooltip
                      action={switchValueAction}
                      name={`financialData.occupation.situationAfterRetirement.statutoryPensionMonthly`}
                      label={
                        <Tooltip
                          title={
                            formik.values?.financialData?.occupation?.['@type'] === 'BEAMTER' ? (
                              <Translations text="HOUSEHOLD.STATTUTORY_PENSION" />
                            ) : (
                              <Translations text="HOUSEHOLD.STATTUTORY_PENSION_O" />
                            )
                          }
                          placement="top">
                          <Typography
                            as="span"
                            sx={{
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis'
                            }}
                            variant="label4">
                            {formik.values?.financialData?.occupation?.['@type'] === 'BEAMTER' ? (
                              <Translations text="HOUSEHOLD.STATTUTORY_PENSION" />
                            ) : (
                              <Translations text="HOUSEHOLD.STATTUTORY_PENSION_O" />
                            )}
                          </Typography>
                        </Tooltip>
                      }
                      serverData={
                        formik.values.financialData?.occupation?.situationAfterRetirement
                          ?.statutoryPensionMonthly || ''
                      }
                      thirdPartyData={
                        secondApplicantNewData?.financialData?.occupation?.situationAfterRetirement
                          ?.statutoryPensionMonthly
                      }>
                      <CsTextFieldSM
                        fullWidth
                        type="number"
                        className="border_0 c_input"
                        name="financialData.occupation.situationAfterRetirement.statutoryPensionMonthly"
                        value={
                          formik.values.financialData?.occupation?.situationAfterRetirement
                            ?.statutoryPensionMonthly || ''
                        }
                        onChange={formik.handleChange}
                      />
                    </FieldWithTooltip>
                  </Grid>
                  <Grid item xs={12} sm={3}>
                    <FieldWithTooltip
                      action={switchValueAction}
                      name={`financialData.occupation.situationAfterRetirement.privatePensionMonthly`}
                      label={<Translations text="HOUSEHOLD.PRIVATE_RENT" />}
                      serverData={
                        formik.values.financialData?.occupation?.situationAfterRetirement
                          ?.privatePensionMonthly || ''
                      }
                      thirdPartyData={
                        secondApplicantNewData?.financialData?.occupation?.situationAfterRetirement
                          ?.privatePensionMonthly
                      }>
                      <CsTextFieldSM
                        fullWidth
                        type="number"
                        className="border_0 c_input"
                        name="financialData.occupation.situationAfterRetirement.privatePensionMonthly"
                        value={
                          formik.values.financialData?.occupation?.situationAfterRetirement
                            ?.privatePensionMonthly || ''
                        }
                        onChange={formik.handleChange}
                      />
                    </FieldWithTooltip>
                  </Grid>
                  <Grid item xs={12} sm={3}>
                    <FieldWithTooltip
                      action={switchValueAction}
                      name={`financialData.occupation.situationAfterRetirement.otherIncomeMonthly`}
                      label={
                        <Tooltip
                          title={<Translations text="HOUSEHOLD.OTHER_INCOME" />}
                          placement="top">
                          <Typography
                            as="span"
                            sx={{
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis'
                            }}
                            variant="label4">
                            <Translations text="HOUSEHOLD.OTHER_INCOME" />
                          </Typography>
                        </Tooltip>
                      }
                      serverData={
                        formik.values.financialData?.occupation?.situationAfterRetirement
                          ?.otherIncomeMonthly || ''
                      }
                      thirdPartyData={
                        secondApplicantNewData?.financialData?.occupation?.situationAfterRetirement
                          ?.otherIncomeMonthly
                      }>
                      <CsTextFieldSM
                        fullWidth
                        type="number"
                        className="border_0 c_input"
                        name="financialData.occupation.situationAfterRetirement.otherIncomeMonthly"
                        value={
                          formik.values.financialData?.occupation?.situationAfterRetirement
                            ?.otherIncomeMonthly || ''
                        }
                        onChange={formik.handleChange}
                      />
                    </FieldWithTooltip>
                  </Grid>
                </>
              )}
              <Grid item xs={12}>
                <Divider sx={{ borderColor: '#fff', borderWidth: '1px' }} />
                <Typography as="h4" mt={1} fontWeight={600}>
                  <Translations text="HOUSEHOLD.RIESTER_INFORMATION" />
                </Typography>
              </Grid>
              <Grid item xs={12} sm={5}>
                <FieldWithTooltip
                  action={switchValueAction}
                  name={`financialData.otherInfo.socialSecurityNumber`}
                  label={
                    <Tooltip
                      title={<Translations text="HOUSEHOLD.SOCIAL_SECURITY_NO" />}
                      placement="top">
                      <Typography
                        as="span"
                        sx={{
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis'
                        }}
                        variant="label4">
                        <Translations text="HOUSEHOLD.SOCIAL_SECURITY_NO" />
                      </Typography>
                    </Tooltip>
                  }
                  serverData={formik.values.financialData?.otherInfo?.socialSecurityNumber}
                  thirdPartyData={
                    secondApplicantNewData?.financialData?.otherInfo?.socialSecurityNumber
                  }>
                  <CsTextFieldSM
                    fullWidth
                    type="text"
                    className="border_0 c_input"
                    name={`financialData.otherInfo.socialSecurityNumber`}
                    value={formik.values.financialData?.otherInfo?.socialSecurityNumber}
                    onChange={formik.handleChange}
                  />
                </FieldWithTooltip>
              </Grid>
              <Grid item xs={12} sm={4}>
                <FieldWithTooltip
                  action={switchValueAction}
                  name={`financialData.otherInfo.prevGrossAnnualIncome`}
                  label={
                    <Tooltip
                      title={<Translations text="HOUSEHOLD.INCOME_PREVIOUS_YEAR" />}
                      placement="top">
                      <Typography
                        as="span"
                        sx={{
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis'
                        }}
                        variant="label4">
                        <Translations text="HOUSEHOLD.INCOME_PREVIOUS_YEAR" />
                      </Typography>
                    </Tooltip>
                  }
                  serverData={formik.values.financialData?.otherInfo?.prevGrossAnnualIncome}
                  thirdPartyData={
                    secondApplicantNewData?.financialData?.otherInfo?.prevGrossAnnualIncome
                  }>
                  <CsTextFieldSM
                    fullWidth
                    type="number"
                    className="border_0 c_input"
                    name={`financialData.otherInfo.prevGrossAnnualIncome`}
                    value={formik.values.financialData?.otherInfo?.prevGrossAnnualIncome}
                    onChange={formik.handleChange}
                  />
                </FieldWithTooltip>
              </Grid>
              <Grid item xs={12} sm={3}>
                <FieldWithTooltip
                  action={switchValueAction}
                  name={`financialData.otherInfo.grossAnnualIncomeExpected`}
                  label={
                    <Tooltip
                      title={<Translations text="HOUSEHOLD.INCOME_ACT_YEAR" />}
                      placement="top">
                      <Typography
                        as="span"
                        sx={{
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis'
                        }}
                        variant="label4">
                        <Translations text="HOUSEHOLD.INCOME_ACT_YEAR" />
                      </Typography>
                    </Tooltip>
                  }
                  serverData={formik.values.financialData?.otherInfo?.grossAnnualIncomeExpected}
                  thirdPartyData={
                    secondApplicantNewData?.financialData?.otherInfo?.grossAnnualIncomeExpected
                  }>
                  <CsTextFieldSM
                    fullWidth
                    type="number"
                    className="border_0 c_input"
                    name={`financialData.otherInfo.grossAnnualIncomeExpected`}
                    value={formik.values.financialData?.otherInfo?.grossAnnualIncomeExpected}
                    onChange={formik.handleChange}
                  />
                </FieldWithTooltip>
              </Grid>
            </Grid>
          </Box>
        </form>
      </>
    );
  }

  if (
    !applicantData?.households?.['0']?.applicants?.secondApplicant?.externalId &&
    !formik.values?.externalId &&
    !applicantData?.households?.['0']?.applicants?.secondApplicant?.personData?.person?.firstName
  ) {
    return (
      <Stack
        sx={{ height: { xs: 'initial', md: '400px' } }}
        direction="column"
        alignItems={'center'}
        justifyContent={'start'}
        gap={3}>
        {!showAddCustomerOption && (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              gap: 3,
              width: '100%',
              marginTop: '2.2rem'
            }}>
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                boxShadow: '0 0 11px 1px #c9c9c9',
                '&:hover': {
                  boxShadow: '0 0 22px 1px #c9c9c9'
                },
                padding: '10px',
                cursor: 'pointer',
                width: '100%',
                minHeight: '200px',
                height: { xs: 'initial', sm: '40vh' }
              }}
              onClick={() => setOpenSideBar(true)}>
              <Box
                p={2}
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: 2
                }}>
                <svg xmlns="http://www.w3.org/2000/svg" width={50} height={50} viewBox="0 0 32 32">
                  <path
                    fill="currentColor"
                    d="M16 3C8.832 3 3 8.832 3 16s5.832 13 13 13s13-5.832 13-13S23.168 3 16 3m0 2c6.087 0 11 4.913 11 11s-4.913 11-11 11S5 22.087 5 16S9.913 5 16 5m-1 5v5h-5v2h5v5h2v-5h5v-2h-5v-5z"></path>
                </svg>
                <Typography as="h5" variant="h5" sx={{ marginLeft: '8px' }}>
                  <Translations text="APPLICANT2" />
                </Typography>
              </Box>
            </Box>
          </Box>
        )}

        <>
          <MuiDrawer
            open={openSideBar}
            close={() => {
              setOpenSideBar(false);
              setOpenGeneralCustomer(false);
            }}>
            <Stack direction="row" alignItems={'center'} gap={3} mb={8}>
              <Typography as="p" variant="h5">
                <Translations text="APPLICANT2" />
              </Typography>
              <IconButton
                onClick={() => {
                  setOpenSideBar(false);
                  setOpenGeneralCustomer(false);
                }}
                sx={{ marginLeft: 'auto' }}>
                <svg xmlns="http://www.w3.org/2000/svg" width={25} height={25} viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M20.48 3.512a11.97 11.97 0 0 0-8.486-3.514C5.366-.002-.007 5.371-.007 11.999c0 3.314 1.344 6.315 3.516 8.487A11.97 11.97 0 0 0 11.995 24c6.628 0 12.001-5.373 12.001-12.001c0-3.314-1.344-6.315-3.516-8.487m-1.542 15.427a9.8 9.8 0 0 1-6.943 2.876c-5.423 0-9.819-4.396-9.819-9.819a9.8 9.8 0 0 1 2.876-6.943a9.8 9.8 0 0 1 6.942-2.876c5.422 0 9.818 4.396 9.818 9.818a9.8 9.8 0 0 1-2.876 6.942z"></path>
                  <path
                    fill="currentColor"
                    d="m13.537 12l3.855-3.855a1.091 1.091 0 0 0-1.542-1.541l.001-.001l-3.855 3.855l-3.855-3.855A1.091 1.091 0 0 0 6.6 8.145l-.001-.001l3.855 3.855l-3.855 3.855a1.091 1.091 0 1 0 1.541 1.542l.001-.001l3.855-3.855l3.855 3.855a1.091 1.091 0 1 0 1.542-1.541l-.001-.001z"></path>
                </svg>
              </IconButton>
            </Stack>

            {!openGeneralCustomer ? (
              <>
                <Stack direction={'column'} gap={3}>
                  {allCustomer && Array.isArray(allCustomer) && (
                    <Box>
                      <Stack
                        direction="row"
                        gap={4}
                        backgroundColor={'rgb(229, 246, 253)'}
                        sx={{ padding: '16px 16px', borderRadius: '4px', marginBottom: '2rem' }}>
                        <Box>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width={22}
                            height={22}
                            style={{ marginTop: '-5px', color: 'rgb(2, 136, 209)' }}
                            viewBox="0 0 24 24">
                            <path
                              fill="currentColor"
                              d="M12 17q.425 0 .713-.288T13 16v-4q0-.425-.288-.712T12 11t-.712.288T11 12v4q0 .425.288.713T12 17m0-8q.425 0 .713-.288T13 8t-.288-.712T12 7t-.712.288T11 8t.288.713T12 9m0 13q-2.075 0-3.9-.788t-3.175-2.137T2.788 15.9T2 12t.788-3.9t2.137-3.175T8.1 2.788T12 2t3.9.788t3.175 2.137T21.213 8.1T22 12t-.788 3.9t-2.137 3.175t-3.175 2.138T12 22m0-2q3.35 0 5.675-2.325T20 12t-2.325-5.675T12 4T6.325 6.325T4 12t2.325 5.675T12 20m0-8"></path>
                          </svg>
                        </Box>
                        <Box>
                          <Typography
                            as="p"
                            fontSize={'14px'}
                            mb={1}
                            fontWeight={600}
                            color={'rgb(1, 67, 97)'}>
                            <Translations text="EASYBAUFI.NOTE" />
                          </Typography>
                          <Typography as="p" color={'rgb(1, 67, 97)'} fontSize={'14px'}>
                            <Translations text="EASYBAUFI.APPLICANT_NOTE_DESCRIPTION" />
                          </Typography>
                        </Box>
                      </Stack>
                      <FormControl fullWidth>
                        <Typography as="p" variant="label3" mb={1}>
                          <Translations text="EASYBAUFI.SELECT_CUSTOMER" />
                        </Typography>
                        <Autocomplete
                          size="small"
                          options={allOptions}
                          getOptionLabel={(option) => option.label || ''}
                          onChange={handle2ApplicantChange}
                          value={selectedCustomer}
                          renderInput={(params) => <TextField {...params} variant="outlined" />}
                          isOptionEqualToValue={(option, value) => option.value === value?.value}
                        />
                        <FormHelperText error>{sameCustomerError}</FormHelperText>
                      </FormControl>
                    </Box>
                  )}

                  <Stack direction="row" alignItems={'center'} gap={3} mt={3}>
                    <Button variant="contained" onClick={onCustomerSubmit}>
                      <Translations text="COMMON.SUBMIT" />
                    </Button>
                    <Box ml="auto">
                      <Typography as="p" variant="h6">
                        <Translations text="EASYBAUFI.OR" />
                      </Typography>
                    </Box>
                    <Box>
                      <Button variant="outlined" onClick={() => setOpenGeneralCustomer(true)}>
                        <Translations text="EASYBAUFI.CREATE_NEW_CUSTOMER" />
                      </Button>
                    </Box>
                  </Stack>
                </Stack>
              </>
            ) : (
              <GerneralCustomer
                sm={12}
                getNewCustomer={getNewCustomer}
                profileId={applicantData?.households?.['0']?.applicants?.firstApplicant?.externalId}
              />
            )}
            <ToastContainer
              position="bottom-left"
              autoClose={5000}
              hideProgressBar={false}
              newestOnTop={false}
              closeOnClick={false}
              pauseOnFocusLoss
              pauseOnHover
              style={{ zIndex: 9900 }} // higher than MUI Drawer (default 1200)
              toastStyle={{ zIndex: 900 }} // ensures individual toasts also have high z-index
            />
          </MuiDrawer>
        </>

        <Box></Box>
      </Stack>
    );
  }
}

export default Applicant2;
