import { Box, Typography, Stack, Skeleton, Button, CircularProgress } from '@mui/material';
import React, { useEffect, useState } from 'react';
import OfferBox from './OfferBox';
import { downloadEp2CaseDocumentApi, getCustomerData } from '@/services/api';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import ToggleTabs from '../molecules/ToggleTabs';
import { useDispatch, useSelector } from 'react-redux';
import { setCustomerDetails } from '@/redux/slices/documentSlice';
import { navigatorCheck } from '@/utils/hepler';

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
  const [downloadLoader, setDownloadLoader] = useState(false);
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

  const downloadDocuments = async (e) => {
    setDownloadLoader(true);
    try {
      let senData = {
        offerId: router?.query?.offerId,
        integrationId: router?.query?.integrationId,
        caseId: router?.query.caseId
      };
      let res;
      // res = await downloadCaseDocumentApi(id);
      res = await downloadEp2CaseDocumentApi(id, senData);

      if (res?.data && res?.data?.success) {
        if (res?.data?.data?.url) {
          navigatorCheck(res?.data?.data?.url);
        } else {
          toast.error('Download url missing');
        }
      } else {
        toast.error(res?.error?.message || 'Failed to fetch document');
      }
    } catch (error) {
      toast.error(error?.message || 'An error occurred');
    } finally {
      setDownloadLoader(false);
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
                sx={{ color: 'rgba(34, 34, 34, 1)', fontSize: '13px' }}>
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
          <button className="zip_btn" onClick={downloadDocuments}>
            {downloadLoader ? (
              <CircularProgress size={14} />
            ) : (
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#1565C0"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ marginRight: '8px' }}>
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
            )}
            Zip
          </button>
        </Box>
      </Box>
    </Box>
  );
}

export default OutletHeader;
