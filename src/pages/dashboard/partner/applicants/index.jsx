import { useAuth } from '@/hooks/useAuth';
import { allCustomerApi } from '@/services/api/private';
import LoanApplications from '@/views/pages/partnerDashboard/leads/LoanApplications';
import { Card, Skeleton } from '@mui/material';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

const Applicants = () => {
  const [loading, setLoading] = useState(false);
  const [customers, setCustomers] = useState(null);
  useEffect(() => {
    getCustomers();
  }, []);

  const getCustomers = () => {
    setLoading(true);
    try {
      allCustomerApi()
        .then((res) => {
          if (res && res.success) {
            setCustomers(res.data.customers);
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
      {!loading && <LoanApplications customers={customers} />}
      {loading && (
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
      )}
    </>
  );
};

export default Applicants;
