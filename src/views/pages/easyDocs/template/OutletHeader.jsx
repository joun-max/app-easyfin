import { Box, Typography, Stack, Skeleton } from '@mui/material';
import React, { useEffect, useState } from 'react';
import OfferBox from './OfferBox';
import { getCustomerData } from '@/services/api';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import ToggleTabs from '../molecules/ToggleTabs';
import { useDispatch, useSelector } from 'react-redux';
import { setCustomerDetails } from '@/redux/slices/documentSlice';

function OutletHeader({
  offerLoading,
  offers,
  activeOfferDetails,
  activeOffer,
  setActiveOffer,
  setActiveOfferDetails,
  viewSwitch,
  handleViewSwitch
}) {
  const { user } = useAuth();
  const router = useRouter();
  const { id } = router.query;
  const customerDetails = useSelector((state) => state.document.customerDetails);
  const dispatch = useDispatch();

  const fetchCustomerDetails = async (formData) => {
    try {
      let res = await getCustomerData(id);
      if (res && res?.data?.success && !res?.data?.error) {
        // setCustomerDetails(res?.data?.data);
        dispatch(setCustomerDetails(res?.data?.data));
      } else {
        toast.error(res?.data?.error?.message || 'Failed to upload files');
      }
    } catch (error) {
      toast.error(error);
    } finally {
    }
  };

  useEffect(() => {
    fetchCustomerDetails();
  }, [router]);

  return (
    <Box>
      <Box className="header_main-flex">
        <Box className="header_info">
          <Box>
            <Stack direction="row" gap={2} alignItems={'center'}>
              <Typography
                as="p"
                variant="label3"
                sx={{ color: 'rgb(0, 107, 110)', fontSize: '13px' }}>
                Fallübersicht
              </Typography>
              <Typography as="p">
                <svg xmlns="http://www.w3.org/2000/svg" width={16} height={16} viewBox="0 0 24 24">
                  <path
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="m9 18l6-6l-6-6"></path>
                </svg>
              </Typography>
              <Typography as="p" variant="label3" sx={{ fontSize: '13px' }}>
                {customerDetails?.profileId?.data?.firstName || ''}{' '}
                {customerDetails?.profileId?.data?.lastName || ''}
              </Typography>
            </Stack>
          </Box>
          <Box>
            {offerLoading && <Skeleton animation="wave" width={200} height={40} />}
            {!offerLoading && activeOffer && (
              <OfferBox
                activeOffer={activeOffer}
                activeOfferDetails={activeOfferDetails}
                offers={offers}
                setActiveOffer={setActiveOffer}
                setActiveOfferDetails={setActiveOfferDetails}
              />
            )}
          </Box>
          <Box></Box>
        </Box>
        <Box className="header_actions">
          <ToggleTabs activeTab={viewSwitch} onChange={handleViewSwitch} />
        </Box>
      </Box>
    </Box>
  );
}

export default OutletHeader;
