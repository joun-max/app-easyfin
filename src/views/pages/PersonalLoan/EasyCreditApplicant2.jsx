import React, { useEffect, useState } from 'react';
import Translations from '@/layouts/components/Translations';
import { Icon } from '@iconify/react';
import {
  Paper,
  Stack,
  Typography,
  Box,
  Grid,
  Button,
  FormControl,
  Select,
  MenuItem,
  CircularProgress,
  Autocomplete,
  FormHelperText,
  IconButton,
  TextField
} from '@mui/material';
import GerneralCustomer from '../customers/GerneralCustomer';
import MuiDrawer from '@/views/components/Cards/MuiDrawer';
import { useFormik, useFormikContext } from 'formik';
import { toast } from 'react-toastify';

function EasyCreditApplicant2({ MFormik, customer }) {
  const [showAddCustomerOption, setShowAddCustomerOption] = useState(false);
  const [openSideBar, setOpenSideBar] = useState(false);
  const [openGeneralCustomer, setOpenGeneralCustomer] = useState(false);
  const [relatedCustomer, setRelatedCustomer] = useState([]);
  const [allCustomer, setAllCustomer] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [sameCustomerError, setSameCustomerError] = useState(null);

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

  const handle2ApplicantChange = (event, newValue) => {
    setSelectedCustomer(newValue);
    setSameCustomerError(null);
    // if (newValue?.value === '_newCustomer') {
    //   setOpenGeneralCustomer(true);
    // }
  };

  const getNewCustomer = (data, existingCustomer = false) => {
    if (data?.error) {
      toast.error(data?.error);
      return;
    }
    console.log(data);
    try {
      setOpenGeneralCustomer(false);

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
      formik.setFieldValue('financialData.monthlyIncome', data?.data?.financialData?.monthlyIncome);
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
    } catch (error) {
      console.log('ERROR', error);
    }
  };

  const onCustomerSubmit = () => {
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
    initialValues: {
      // Person
      salutation: '',
      titleProf: false,
      titleDr: false,
      firstName: '',
      lastName: '',
      phonePrivate: '',
      phoneBusiness: '',
      email: '',
      familyStatus: '',
      birthDate: '',
      birthPlace: '',
      birthCountry: 'Deutschland',
      nationality: 'Deutschland',
      taxId: '',

      // Address
      street: '',
      houseNo: '',
      zip: '',
      city: '',
      livingSince: '',
      livingType: '',
      cars: '',
      householdMembers: '',

      // Employment
      employmentType: '',
      jobTitle: '',
      netIncome: '',
      employerName: '',
      industry: '',
      empStreet: '',
      empHouseNo: '',
      empZip: '',
      empCity: '',
      country: '',
      employmentSince: '',
      probation: false,
      employmentStatus: 'UNBEFRISTET',
      employmentUntil: ''
    },
    // enableReinitialize: true,
    onSubmit: (values) => {
      console.log('values', values);
    }
  });

  useEffect(() => {
    fetchRelatedCustomer();
  }, []);
  return (
    <>
      <Typography variant="h6" mb={4}>
        <Translations text="EASYCREDIT.APPLICANT" />
      </Typography>
      <Typography mb={3}>
        <Translations text="EASYCREDIT.SECOND_APPLICANT_NOTE" />
      </Typography>
      <Stack direction={'row'} gap={4}>
        <Box>
          <Button
            variant="contained"
            size="small"
            onClick={() => {
              setOpenSideBar(true);
              // formik.setFieldValue('isSecondApplicant', true);
            }}>
            <Translations text="EASYCREDIT.CREATE_NEW_CUSTOMER" />
          </Button>
        </Box>
        <Box>
          <Button variant="text" size="small">
            <Translations text="EASYCREDIT.NO_SECOND_APPLICANT" />
          </Button>
        </Box>
      </Stack>

      <MuiDrawer
        open={openSideBar}
        close={() => {
          setOpenSideBar(false);
          setOpenGeneralCustomer(false);
        }}>
        <Stack direction="row" alignItems={'center'} gap={3} mb={8}>
          <Typography as="p" variant="h5">
            <Translations text="EASYCREDIT.SECOND_APPLICANT" />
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
                        <Translations text="EASYCREDIT.NOTE" />
                      </Typography>
                      <Typography as="p" color={'rgb(1, 67, 97)'} fontSize={'14px'}>
                        <Translations text="EASYCREDIT.SECOND_APPLICANT_NOTE" />
                      </Typography>
                    </Box>
                  </Stack>
                  <FormControl fullWidth>
                    <Typography as="p" variant="label3" mb={1}>
                      <Translations text="EASYCREDIT.SELECT_CUSTOMER" />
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
                    <Translations text="EASYCREDIT.OR" />
                  </Typography>
                </Box>
                <Box>
                  <Button variant="outlined" onClick={() => setOpenGeneralCustomer(true)}>
                    <Translations text="EASYCREDIT.CREATE_NEW_CUSTOMER" />
                  </Button>
                </Box>
              </Stack>
            </Stack>
          </>
        ) : (
          <GerneralCustomer sm={12} getNewCustomer={getNewCustomer} profileId={customer?.id} />
        )}
      </MuiDrawer>
    </>
  );
}

export default EasyCreditApplicant2;
