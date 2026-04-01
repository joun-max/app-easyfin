import CustomerLayout from '@/views/layouts/CustomerLayout';

import { Card, CardContent, Typography, Grid, Avatar, Box, Divider, Chip } from '@mui/material';

import Image from 'next/image';
import React, { useEffect, useState } from 'react';
import Translations from '@/layouts/components/Translations';
import { CustomerDetails } from '@/services/api/private/Customer';
import { toast, ToastContainer } from 'react-toastify';

function index(props) {
  let customerId = props?.id;
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(false);
  const [customerDetails, setCustomerDetails] = useState(null);
  const getCustomerDetails = async () => {
    try {
      let res = await CustomerDetails(customerId);
      if (res && res.success) {
        console.log('res?.data?.profile', res?.data?.profile);
        setCustomerDetails(res?.data?.profile);
      } else {
        setApiError(true);
      }
    } catch (error) {
      setApiError(true);
      toast.error(JSON.stringify(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getCustomerDetails();
  }, []);

  return (
    <>
      <CustomerLayout id={props.id}>
        <Box position="relative">
          <Typography as="h5" variant="h5">
            <Translations text="CUSTOMERS.DETAILS.DETAIL" />
          </Typography>

          <UserOverview
            user={{
              name: customerDetails?.data?.firstName + ' ' + customerDetails?.data?.lastName,
              email: customerDetails?.email,
              dob: customerDetails?.data?.dob,
              id: customerDetails?.profileId,
              profession: customerDetails?.data?.profession
            }}
          />

          <UserFinancialOverview user={customerDetails} />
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

const UserOverview = ({ user }) => {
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
          <Avatar sx={{ width: 56, height: 56 }}>{user?.name?.charAt(0)}</Avatar>
          <Box>
            <Typography variant="h6">{user?.name}</Typography>
            <Typography variant="body2" color="text.secondary">
              {user?.profession}
            </Typography>
          </Box>
        </Box>

        <Divider sx={{ mb: 2 }} />

        {/* Details */}
        <Grid container spacing={2}>
          <Grid item xs={6}>
            <Typography variant="caption" color="text.secondary">
              Email
            </Typography>
            <Typography variant="body1">{user?.email}</Typography>
          </Grid>

          <Grid item xs={6}>
            <Typography variant="caption" color="text.secondary">
              Date of Birth
            </Typography>
            <Typography variant="body1">{user?.dob}</Typography>
          </Grid>

          <Grid item xs={6}>
            <Typography variant="caption" color="text.secondary">
              User ID
            </Typography>
            <Typography variant="body1">{user?.id}</Typography>
          </Grid>

          <Grid item xs={6}>
            <Typography variant="caption" color="text.secondary">
              Profession
            </Typography>
            <Typography variant="body1">{user?.profession}</Typography>
          </Grid>
        </Grid>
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

const Item = ({ label, value }) => (
  <Grid item xs={12} sm={6}>
    <Typography variant="caption" color="text.secondary">
      {label}
    </Typography>
    <Typography variant="body1">{value || '-'}</Typography>
  </Grid>
);

const UserFinancialOverview = ({ user }) => {
  const data = user?.data || {};
  const bank = data?.bankDetails || {};
  const marital = data?.maritalStatus || {};
  const financial = data?.financialData || {};

  return (
    <Card
      sx={{
        maxWidth: 800,
        margin: 'auto',
        mt: 4,
        borderRadius: 3,
        boxShadow: 3
      }}>
      <CardContent>
        {/* Monthly Income */}
        <Section title="Monthly Income">
          <Grid container spacing={2}>
            <Item label="Monthly Income" value={`€ ${data?.monthlyIncome || '-'}`} />
          </Grid>
        </Section>

        {/* Bank Details */}
        <Section title="Bank Details">
          <Grid container spacing={2}>
            <Item label="IBAN" value={bank?.iban} />
            <Item label="BIC" value={bank?.bic} />
          </Grid>
        </Section>

        {/* Marital Status */}
        <Section title="Marital Status">
          <Grid container spacing={2}>
            <Item label="Status" value={marital?.['@type']} />
            <Item
              label="Separate Goods Agreed"
              value={marital?.separateGoodAgreed ? 'Yes' : 'No'}
            />
          </Grid>
        </Section>

        {/* Financial Data */}
        <Section title="Financial Data">
          <Grid container spacing={2}>
            <Item label="Tax ID" value={financial?.taxId} />
            <Item label="Monthly Income" value={`€ ${financial?.monthlyIncome || '-'}`} />

            <Item label="Employment Status" value={financial?.occupation?.employmentStatus} />
            <Item label="Profession" value={financial?.occupation?.profession} />

            <Item label="Employer" value={financial?.occupation?.employmentType?.employer?.name} />
            <Item
              label="Employment Since"
              value={
                financial?.occupation?.employmentType?.employmentSince
                  ? new Date(
                      financial.occupation.employmentType.employmentSince
                    ).toLocaleDateString()
                  : '-'
              }
            />

            <Item
              label="Probationary Period"
              value={financial?.occupation?.employmentType?.probationaryPeriod ? 'Yes' : 'No'}
            />

            <Item
              label="Salaries per Year"
              value={financial?.occupation?.employmentType?.noOfSalriesPerYear}
            />
          </Grid>
        </Section>
      </CardContent>
    </Card>
  );
};
