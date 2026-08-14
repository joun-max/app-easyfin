import { useFormik } from 'formik';
import CustomerLayout from '@/views/layouts/CustomerLayout';

import {
  Card,
  CardContent,
  Typography,
  Grid,
  Avatar,
  Box,
  Divider,
  TextField,
  MenuItem,
  Button,
  Skeleton,
  CircularProgress,
  FormControl,
  Select,
  FormLabel,
  Stack
} from '@mui/material';
import NoRecord from '@/images/NoRecord.jpg';
import Image from 'next/image';
import React, { useEffect, useState } from 'react';
import Translations from '@/layouts/components/Translations';
import { CustomerDetails, updateDetailsApi } from '@/services/api/private/Customer';
import { toast, ToastContainer } from 'react-toastify';
import { NoOfSalariesPerYearEnum, OccupationEnum } from '@/utils/LoanAppEnums';
import { EuroField } from '@/views/components/atom/Fields';
import { Trans } from 'react-i18next';

function index(props) {
  let customerId = props?.id;
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(false);
  const [customerDetails, setCustomerDetails] = useState(null);
  const [customerNotFound, setCustomerNotFound] = useState(false);

  const getCustomerDetails = async () => {
    debugger;
    try {
      let res = await CustomerDetails(customerId);
      if (res && res.success) {
        setCustomerDetails(res?.data?.profile);
      } else {
        if (res.status === 409 || res.status === 404 || res.status === 400) {
          setCustomerNotFound(true);
        }
        setApiError(true);
      }
    } catch (error) {
      setApiError(true);
      toast.error(JSON.stringify(error));
    } finally {
      setLoading(false);
    }
  };

  const updateDetails = async (details) => {
    try {
      setLoading(true);
      let res = await updateDetailsApi(customerId, details);
      if (res && res.success) {
        toast.success('Details updated successfully');
      } else {
        toast.error('Failed to update');
      }
    } catch (error) {
      toast.error(JSON.stringify(error));
      console.log(JSON.stringify(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getCustomerDetails();
  }, []);

  if (customerNotFound) {
    return (
      <Stack
        direction="column"
        sx={{ height: '80vh' }}
        justifyContent={'center'}
        alignItems="center"
        gap={4}>
        <Box>
          <Image src={NoRecord} alt="no-record" width="200" height="200" />
        </Box>
        <Typography variant="h6">
          <Translations text="CUSTOMERS.CUSTOMER_NOT_FOUND" />
        </Typography>
      </Stack>
    );
  }

  return (
    <>
      <CustomerLayout id={props.id}>
        <Box position="relative">
          <Typography as="h5" variant="h5">
            <Translations text="CUSTOMERS.DETAILS.DETAIL" />
          </Typography>

          <UserOverview
            loading={loading}
            user={{
              name: customerDetails?.data?.firstName + ' ' + customerDetails?.data?.lastName,
              email: customerDetails?.email,
              dob: customerDetails?.data?.dob,
              id: customerDetails?.profileId,
              profession: customerDetails?.data?.profession
            }}
          />

          <UserFinancialOverview
            user={customerDetails}
            onSubmit={updateDetails}
            loading={loading}
          />
        </Box>
        <ToastContainer position="bottom-left" />
      </CustomerLayout>
    </>
  );
}

export default index;

export async function getServerSideProps(context) {
  return { props: { id: context.query.id } };
}

const UserOverview = ({ user, loading }) => {
  return (
    <Card
      sx={{
        mt: 4,
        borderRadius: 3,
        boxShadow: 3
      }}>
      <CardContent>
        {/* Header */}
        <Box display="flex" alignItems="center" gap={2} mb={2}>
          {loading ? (
            <Skeleton width={60} height={60} animation variant="circular" />
          ) : (
            <Avatar sx={{ width: 56, height: 56 }}>{user?.name?.charAt(0)}</Avatar>
          )}
          <Box>
            {loading ? (
              <>
                <Skeleton width={225} height={15} animation />
                <Skeleton width={225} height={15} animation />
              </>
            ) : (
              <>
                <Typography variant="h6">{user?.name}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {user?.profession}
                </Typography>
              </>
            )}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

const Section = ({ title, children }) => (
  <Box mb={3}>
    <Typography variant="subtitle1" fontWeight={600} gutterBottom>
      {title}
    </Typography>
    <Divider sx={{ mb: 2 }} />
    {children}
  </Box>
);

const UserFinancialOverview = ({ user, onSubmit, loading }) => {
  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      monthlyIncome: user?.data?.monthlyIncome || '',
      iban: user?.data?.bankDetails?.iban || '',
      bic: user?.data?.bankDetails?.bic || '',
      maritalStatus: user?.data?.maritalStatus?.['@type'] || '',
      separateGoodAgreed: user?.data?.maritalStatus?.separateGoodAgreed || false,
      employmentType: user?.data?.financialData?.occupation?.['@type'],
      taxId: user?.data?.financialData?.taxId || '',
      financialIncome: user?.data?.financialData?.monthlyIncome || '',
      profession: user?.data?.financialData?.occupation?.profession || '',
      employmentStatus: user?.data?.financialData?.occupation?.employmentStatus || '',
      employer: user?.data?.financialData?.occupation?.employmentType?.employer?.name || '',
      employmentSince:
        user?.data?.financialData?.occupation?.employmentType?.employmentSince?.split('T')[0] || '',
      salariesPerYear:
        user?.data?.financialData?.occupation?.employmentType?.noOfSalriesPerYear || '',
      prevGrossAnnualIncome: user?.data?.financialData?.otherInfo?.prevGrossAnnualIncome,
      socialSecurityNumber: user?.data?.financialData?.otherInfo?.socialSecurityNumber,
      secondaryIncome: user?.data?.secondaryIncome,
      otherIncome: user?.data?.otherIncome,
      incomeCapitalAsset: user?.data?.incomeCapitalAsset
    },
    onSubmit: (values) => {
      let sentData = {
        data: {
          monthlyIncome: values?.monthlyIncome,
          bankDetails: {
            iban: values?.iban,
            bic: values?.bic
          },
          maritalStatus: {
            '@type': values?.maritalStatus,
            separateGoodAgreed: values?.separateGoodAgreed
          },
          financialData: {
            taxId: values?.taxId,
            otherInfo: {
              socialSecurityNumber: values?.socialSecurityNumber,
              prevGrossAnnualIncome: values?.prevGrossAnnualIncome
            },
            occupation: {
              '@type': values?.employmentType,
              profession: values?.profession,
              employmentType: {
                employer: {
                  name: values?.employer
                },
                noOfSalriesPerYear: values?.salariesPerYear,
                employmentSince: values?.employmentSince
              }
            }
          },
          secondaryIncome: values?.secondaryIncome,
          otherIncome: values?.otherIncome,
          incomeCapitalAsset: values?.incomeCapitalAsset
        }
      };
      onSubmit(sentData);
    }
  });

  return (
    <form onSubmit={formik.handleSubmit}>
      <Card sx={{ mt: 4, borderRadius: 3 }}>
        <CardContent>
          {/* Monthly Income */}
          <Section title={<Translations text="CUSTOMERS.DETAILS.INCOME" />}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <FormLabel className="form-label">
                  <Translations text="CUSTOMERS.DETAILS.INCOME_FROM_DEPENDENT_EMPLOYMENT" />
                </FormLabel>
                <EuroField
                  name="monthlyIncome"
                  value={formik.values.monthlyIncome}
                  // onChange={formik.handleChange}
                  setFieldValue={formik.setFieldValue}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormLabel className="form-label">
                  <Translations text="CUSTOMERS.DETAILS.INCOME_FROM_SELF_EMPLOYMENT" />
                </FormLabel>
                <EuroField
                  name="secondaryIncome"
                  value={formik.values.secondaryIncome}
                  // onChange={formik.handleChange}
                  setFieldValue={formik.setFieldValue}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormLabel className="form-label">
                  <Translations text="CUSTOMERS.DETAILS.INCOME_FROM_CAPITAL_ASSETS" />
                </FormLabel>
                <EuroField
                  name="incomeCapitalAsset"
                  value={formik.values.incomeCapitalAsset}
                  // onChange={formik.handleChange}
                  setFieldValue={formik.setFieldValue}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormLabel className="form-label">
                  <Translations text="CUSTOMERS.DETAILS.INCOME_FROM_OTHER_WORK" />
                </FormLabel>
                <EuroField
                  name="otherIncome"
                  value={formik.values.otherIncome}
                  // onChange={formik.handleChange}
                  setFieldValue={formik.setFieldValue}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormLabel className="form-label">
                  <Translations text="CUSTOMERS.DETAILS.INCOME_PREVIOUS_YEAR" />
                </FormLabel>
                <EuroField
                  name="prevGrossAnnualIncome"
                  value={formik.values.prevGrossAnnualIncome}
                  // onChange={formik.handleChange}
                  setFieldValue={formik.setFieldValue}
                />
              </Grid>
            </Grid>
          </Section>

          {/* Bank Details */}
          <Section title={<Translations text="CUSTOMERS.DETAILS.BANK_DETAILS" />}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <FormLabel className="form-label">IBAN</FormLabel>
                <TextField
                  fullWidth
                  size="small"
                  name="iban"
                  value={formik.values.iban}
                  onChange={formik.handleChange}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormLabel className="form-label">BIC</FormLabel>
                <TextField
                  fullWidth
                  size="small"
                  name="bic"
                  value={formik.values.bic}
                  onChange={formik.handleChange}
                />
              </Grid>
            </Grid>
          </Section>

          {/* Marital Status */}
          <Section title={<Translations text="CUSTOMERS.DETAILS.MARITAL_STATUS" />}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <FormLabel className="form-label">
                  <Translations text="CUSTOMERS.DETAILS.MARITAL_STATUS" />
                </FormLabel>
                <Select
                  native
                  fullWidth
                  size="small"
                  name="maritalStatus"
                  value={formik.values.maritalStatus}
                  onChange={formik.handleChange}>
                  <option value="LEDIG">
                    <Translations text="CUSTOMERS.DETAILS.SINGLE" />
                  </option>
                  <option value="VERHEIRATET">
                    <Translations text="CUSTOMERS.DETAILS.MARRIED" />
                  </option>
                  
                  <option value="GESCHIEDEN">
                    <Translations text="EASYCREDIT.MARITAL_STATUS_DIVORCED" />
                  </option>
                  <option value="VERWITWET">
                    <Translations text="EASYCREDIT.MARITAL_STATUS_WIDOWED" />
                  </option>
                  <option value="GETRENNT_LEBEND">
                    {' '}
                    <Translations text="EASYCREDIT.MARITAL_STATUS_SEPARATED" />
                  </option>
                  <option value="EHEAEHNLICHE_LEBENSGEMEINSCHAFT">
                    <Translations text="EASYCREDIT.MARITAL_STATUS_PARTNERSHIP" />
                  </option>
                  <option value="EINGETRAGENE_LEBENSPARTNERSCHAFT">
                    <Translations text="EASYCREDIT.MARITAL_STATUS_REGISTERED_PARTNERSHIP" />
                  </option>
                </Select>
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormLabel className="form-label">
                  <Translations text="CUSTOMERS.DETAILS.SEPARATE_GOODS_AGREED" />
                </FormLabel>
                <Select
                  native
                  fullWidth
                  size="small"
                  name="separateGoodAgreed"
                  value={formik.values.separateGoodAgreed}
                  onChange={formik.handleChange}>
                  <option value={true}>
                    <Translations text="COMMON.YES" />
                  </option>
                  <option value={false}>
                    <Translations text="COMMON.NO" />
                  </option>
                </Select>
              </Grid>
            </Grid>
          </Section>

          {/* Financial Data */}
          <Section title={<Translations text="CUSTOMERS.DETAILS.FINANCIAL_DATA" />}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth size="small">
                  <FormLabel className="form-label">
                    <Translations text="HOUSEHOLD.TYPE_OF_EMPLOYMENT" />
                  </FormLabel>

                  <Select
                    native
                    size="small"
                    name="employmentType"
                    value={formik.values.employmentType}
                    onChange={formik.handleChange}>
                    {OccupationEnum &&
                      Object.keys(OccupationEnum).map((item) => {
                        return <option value={item}>{OccupationEnum[item]}</option>;
                      })}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormLabel className="form-label">
                  <Translations text="CUSTOMERS.DETAILS.TAX_ID" />
                </FormLabel>
                <TextField
                  fullWidth
                  size="small"
                  name="taxId"
                  value={formik.values.taxId}
                  onChange={formik.handleChange}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormLabel className="form-label">
                  <Translations text="CUSTOMERS.DETAILS.PROFESSION" />
                </FormLabel>
                <TextField
                  fullWidth
                  size="small"
                  name="profession"
                  value={formik.values.profession}
                  onChange={formik.handleChange}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormLabel className="form-label">
                  <Translations text="CUSTOMERS.DETAILS.EMPLOYER" />
                </FormLabel>
                <TextField
                  fullWidth
                  size="small"
                  name="employer"
                  value={formik.values.employer}
                  onChange={formik.handleChange}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormLabel className="form-label">
                  <Translations text="CUSTOMERS.DETAILS.EMPLOYMENT_SINCE" />
                </FormLabel>
                <TextField
                  type="date"
                  fullWidth
                  size="small"
                  name="employmentSince"
                  InputLabelProps={{ shrink: true }}
                  value={formik.values.employmentSince}
                  onChange={formik.handleChange}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControl fullWidth size="small">
                  <FormLabel className="form-label">
                    <Translations text="HOUSEHOLD.NO_SALRIES_PER_YEAR" />
                  </FormLabel>
                  <Select
                    native
                    name="salariesPerYear"
                    value={formik.values.salariesPerYear}
                    onChange={formik.handleChange}>
                    <option value={NoOfSalariesPerYearEnum.ZWOELF}>12</option>
                    <option value={NoOfSalariesPerYearEnum.ZWOELF_EINHALB}>12,5</option>
                    <option value={NoOfSalariesPerYearEnum.DREIZEHN}>13</option>
                    <option value={NoOfSalariesPerYearEnum.DREIZEHN_EINHALB}>13,5</option>
                    <option value={NoOfSalariesPerYearEnum.VIERZEHN}>14</option>
                    <option value={NoOfSalariesPerYearEnum.VIERZEHN_EINHALB}>14,5</option>
                    <option value={NoOfSalariesPerYearEnum.FUENFZEHN}>15</option>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormLabel className="form-label">
                  <Translations text="CUSTOMERS.DETAILS.SOCIAL_SECURITY_NUMBER" />
                </FormLabel>
                <TextField
                  fullWidth
                  size="small"
                  name="socialSecurityNumber"
                  InputLabelProps={{ shrink: true }}
                  value={formik.values.socialSecurityNumber}
                  onChange={formik.handleChange}
                />
              </Grid>
            </Grid>
          </Section>

          {/* Submit */}
          <Box textAlign="left" mt={8}>
            <Button variant="contained" type="submit" disabled={loading}>
              <Translations text="COMMON.SAVE" />{' '}
              {loading && <CircularProgress size={15} sx={{ marginLeft: '8px' }} />}
            </Button>
          </Box>
        </CardContent>
      </Card>
    </form>
  );
};
