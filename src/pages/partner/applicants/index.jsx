import { useAuth } from '@/hooks/useAuth';
import { allCustomerApi, partnerAllActiveApi } from '@/services/api/private';
import ErrorBoundary from '@/services/ErrorBoundary';
import LoanApplications from '@/views/pages/partnerDashboard/leads/LoanApplications';
import NewApplicants from '@/views/pages/partnerDashboard/leads/newApplicants';
// import { Card, Skeleton } from '@mui/material';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

const Applicants = () => {
  const [loading, setLoading] = useState(true);
  const [customers, setCustomers] = useState(null);
  const [partners, setPartners] = useState([]);
  const { addAllCustomer } = useAuth();
  useEffect(() => {
    getCustomers();
    getAllPartners();
  }, []);

  const getAllPartners = async () => {
    try {
      let res = await partnerAllActiveApi();
      if (res && res.success) {
        setPartners(res.data.partners);
      } else {
        toast.error('Es konnten nicht alle Partner abgerufen werden');
      }
    } catch (error) {
      toast.error(error);
      console.log('CATCH ERROR ALL PARTNER', error);
    }
  };

  const getCustomers = () => {
    setLoading(true);
    try {
      allCustomerApi()
        .then((res) => {
          if (res && res.success) {
            setCustomers(res.data.customers);
            addAllCustomer(res.data.customers);
            setLoading(false);
          } else {
            setLoading(false);

            toast.error('Failed to fetch customers', {
              position: toast.POSITION.BOTTOM_LEFT
            });
          }
        })
        .catch(() => {});
    } catch (error) {
      setLoading(false);
      toast.error('Somthing went wrong', {
        position: toast.POSITION.BOTTOM_LEFT
      });
    }
  };

  return (
    <>
      <ErrorBoundary>
        {/* <LoanApplications customers={customers} partners={partners} /> */}
        <NewApplicants customers={customers} partners={partners} />
      </ErrorBoundary>
      {/*     {loading && (
        <Card sx={{ minHeight: '450px', padding: '1rem' }}>
          <Skeleton animation="wave" height={'40px'} />
          <Skeleton animation="wave" height={'40px'} />
          <Skeleton animation="wave" height={'40px'} />
          <Skeleton animation="wave" height={'40px'} />
          <Skeleton animation="wave" height={'40px'} />
          <Skeleton animation="wave" height={'40px'} />
          <Skeleton animation="wave" height={'40px'} />
          <Skeleton animation="wave" height={'40px'} />
          <Skeleton animation="wave" height={'40px'} />
          <Skeleton animation="wave" height={'40px'} />
        </Card>
      )} */}
    </>
  );
};

export default Applicants;
