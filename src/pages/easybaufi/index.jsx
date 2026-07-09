import { AclSubjectEnum } from '@/configs/acl';
import { useAuth } from '@/hooks/useAuth';
import { allCustomerApi, partnerAllActiveApi } from '@/services/api/private';
import ErrorBoundary from '@/services/ErrorBoundary';
import LoanApplications from '@/views/pages/partnerDashboard/leads/LoanApplications';
import NewApplicants from '@/views/pages/partnerDashboard/leads/newApplicants';
import { CircularProgress, Stack } from '@mui/material';
// import { Card, Skeleton } from '@mui/material';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

const Applicants = () => {
  const [loading, setLoading] = useState(true);
  const [customers, setCustomers] = useState([]);
  const [partners, setPartners] = useState([]);
  const { addAllCustomer } = useAuth();
  const [reFetchCustomer, setRefetchCustomer] = useState(false);
  useEffect(() => {
    setLoading(true);

    getAllPartners();
  }, []);

  useEffect(() => {
    getCustomers();
  }, [reFetchCustomer]);

  const getAllPartners = async () => {
    try {
      let res = await partnerAllActiveApi();
      if (res && res.success) {
        setPartners(res.data.partners || []);
      } else {
        toast.error('Es konnten nicht alle Partner abgerufen werden');
      }
    } catch (error) {
      toast.error(error);
      console.log('CATCH ERROR ALL PARTNER', error);
    } finally {
      setLoading(false);
    }
  };

  const getCustomers = () => {
    try {
      allCustomerApi()
        .then((res) => {
          if (res && res.success) {
            setCustomers(res.data.customers || []);
            addAllCustomer(res.data.customers);
          } else {
            toast.error('Failed to fetch customers', {
              position: toast.POSITION.BOTTOM_LEFT
            });
          }
        })
        .catch(() => {});
    } catch (error) {
      toast.error('Somthing went wrong', {
        position: toast.POSITION.BOTTOM_LEFT
      });
    }
  };

  if (loading) {
    return (
      <Stack
        direction={'column'}
        justifyContent={'center'}
        alignItems={'center'}
        sx={{ height: '85vh' }}>
        <CircularProgress />
      </Stack>
    );
  }

  return (
    <>
      <ErrorBoundary>
        {/* <LoanApplications customers={customers} partners={partners} /> */}
        {!loading && (
          <NewApplicants
            customers={customers}
            partners={partners}
            setRefetchCustomer={setRefetchCustomer}
          />
        )}
      </ErrorBoundary>
    </>
  );
};

Applicants.acl = { action: 'manage', subject: AclSubjectEnum.LOAN_APPLICATIONS };
export default Applicants;
