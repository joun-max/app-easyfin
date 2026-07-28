import React, { useEffect, useState } from 'react';
import Error from 'next/error';
import Backdrop from '@mui/material/Backdrop';
import CircularProgress from '@mui/material/CircularProgress';
import LocalServices from '@/services/LocalServices';
import UserLayout from '@/layouts/UserLayout';
import ManagementUserLayout from '@/layouts/ManagementUserLayout';
import { useAuth } from '@/hooks/useAuth';
import { UserRoleEnum } from '@/utils/LoanAppEnums';

const LayoutWrapper = ({ children, contentHeightFixed = false, loading = false }) => {
  const [isManagement, setIsManagement] = useState(false);
  const [role, setRole] = useState(null);
  const [isClient, setIsClient] = useState(false);
  const auth = useAuth();

  useEffect(() => {
    setIsClient(true);

    try {
      const user = auth.user;

      if (user?.roleData?.role) {
        if (
          user.roleData.role === UserRoleEnum.MANAGEMENT ||
          user.roleData?.role === UserRoleEnum.TIPGIVER
        ) {
          setIsManagement(true);
        }
        setRole(user.roleData.role);
      }
    } catch (err) {
      console.error('Failed to parse user from localStorage', err);
    }
  }, [auth.user]);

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
          {React.cloneElement(children, {
            role: role // Pass the role to children if needed
          })}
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
      <UserLayout contentHeightFixed={contentHeightFixed}>
        {React.cloneElement(children, {
          role: role // Pass the role to children if needed
        })}
      </UserLayout>
    </>
  );
};

export default LayoutWrapper;
