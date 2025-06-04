import { useEffect, useState } from 'react';
import Error from 'next/error';
import Backdrop from '@mui/material/Backdrop';
import CircularProgress from '@mui/material/CircularProgress';
import LocalServices from '@/services/LocalServices';
import UserLayout from '@/layouts/UserLayout';
import ManagementUserLayout from '@/layouts/ManagementUserLayout';

const LayoutWrapper = ({ children, contentHeightFixed = false, loading = false }) => {
  const [isManagement, setIsManagement] = useState(false);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);

    try {
      const user = JSON.parse(localStorage.getItem('userData'));
      console.log('pppppppppppppp', user);
      if (user?.roleData?.role === 'MANAGEMENT') {
        setIsManagement(true);
      }
    } catch (err) {
      console.error('Failed to parse user from localStorage', err);
    }
  }, []);

  if (!isClient) return null; // Avoid hydration mismatch

  if (isManagement)
    return (
      <>
        {loading && (
          <Backdrop
            open={loading}
            sx={{ zIndex: 9999999, color: '#fff', background: 'rgba(255,255,255,.5)' }}>
            <CircularProgress sx={{ color: '#1A83CB' }} />
          </Backdrop>
        )}
        <ManagementUserLayout contentHeightFixed={contentHeightFixed}>
          {children}
        </ManagementUserLayout>
      </>
    );

  return (
    <>
      {loading && (
        <Backdrop
          open={loading}
          sx={{ zIndex: 9999999, color: '#fff', background: 'rgba(255,255,255,.5)' }}>
          <CircularProgress sx={{ color: '#1A83CB' }} />
        </Backdrop>
      )}
      <UserLayout contentHeightFixed={contentHeightFixed}>{children}</UserLayout>
    </>
  );
};

export default LayoutWrapper;
