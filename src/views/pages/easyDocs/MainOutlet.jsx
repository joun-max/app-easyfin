'use client';
import { Box, Skeleton, Stack, Typography } from '@mui/material';
import React, { useEffect, useState } from 'react';
import OutletHeader from './template/OutletHeader';
import OutletBody from './template/OutletBody';
import { ToastContainer } from 'react-toastify';
import { savedOffer } from '@/services/api/private';
import { useParams, useSearchParams } from 'next/navigation';
import { useRouter } from 'next/router';
import { fetchBankDocumentsList } from '@/services/api';
import { useDispatch } from 'react-redux';
import { setActiveCustomerDocument } from '@/redux/slices/documentSlice';

function MainOutlet() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const { id, offerId, integrationId, caseId, offerNumber, offerListId } = router.query;
  const [bankDocLoading, setBankdocLoading] = useState(true);
  const [activeOffer, setActiveOffer] = useState(null);
  const [activeOfferDetails, setActiveOfferDetails] = useState(null);
  const [savedOffers, setSavedOffers] = useState(null);
  const [bankDocuments, setBankDocuments] = useState(null);
  const [offerLoading, setOfferLoading] = useState(false);
  const [viewSwitch, setViewSwitch] = useState('easyDocs'); // [easyDocs,archive]
  const dispatch = useDispatch();

  const handleViewSwitch = (t) => {
    dispatch(setActiveCustomerDocument(null));
    setViewSwitch(t);
  };

  const getSavedOffers = async () => {
    try {
      setOfferLoading(true);
      let offers = await savedOffer(id);
      if (offers && offers.success) {
        if (offerId) {
          const activeOfferData = offers.data.offers.find((offer) => offer.id === offerId);
          setActiveOfferDetails(activeOfferData);
          // getBankDocumentsList(offerId);
        } else {
          setActiveOfferDetails(offers.data.offers[0]);
          // getBankDocumentsList(offers.data.offers[0] && offers.data.offers[0]?.id);
        }
        setActiveOffer(offerId || (offers.data.offers[0] && offers.data.offers[0]?.id));
        setSavedOffers(offers.data.offers);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setOfferLoading(false);
      setBankdocLoading(false);
    }
  };

  useEffect(() => {
    getSavedOffers();
  }, [router]);

  return (
    <>
      <Box className="main_outlet">
        <Box className="outlet_header">
          <OutletHeader
            offerLoading={offerLoading}
            offers={savedOffers}
            activeOfferDetails={activeOfferDetails}
            activeOffer={activeOffer}
            setActiveOffer={setActiveOffer}
            setActiveOfferDetails={setActiveOfferDetails}
            viewSwitch={viewSwitch}
            handleViewSwitch={handleViewSwitch}
          />
        </Box>
        <Box className="outlet_body">
          {!offerLoading && (
            <OutletBody
              bankDocLoading={bankDocLoading}
              bankDocuments={bankDocuments}
              setBankDocuments={setBankDocuments}
              activeOfferDetails={activeOfferDetails}
              activeOffer={activeOffer}
              viewSwitch={viewSwitch}
            />
          )}
          {offerLoading && (
            <Stack direction={'row'} alignItems={'center'} justifyContent={'space-between'} gap={3}>
              <Box sx={{ flex: '1 1 0%' }}>
                <Skeleton animation="wave" width={'100%'} height={'60px'} />
                <Skeleton
                  animation="wave"
                  width={'100%'}
                  height={'86vh'}
                  sx={{ transform: 'unset' }}
                />
              </Box>
              <Box sx={{ flex: '1 1 0%' }}>
                <Skeleton animation="wave" width={'100%'} height={'60px'} />
                <Skeleton
                  animation="wave"
                  width={'100%'}
                  height={'86vh'}
                  sx={{ transform: 'unset' }}
                />
              </Box>
              <Box sx={{ flex: '1 1 0%' }}>
                <Skeleton animation="wave" width={'100%'} height={'60px'} />
                <Skeleton
                  animation="wave"
                  width={'100%'}
                  height={'86vh'}
                  sx={{ transform: 'unset' }}
                />
              </Box>
              <Box sx={{ flex: '1 1 0%' }}>
                <Skeleton animation="wave" width={'100%'} height={'60px'} />
                <Skeleton
                  animation="wave"
                  width={'100%'}
                  height={'86vh'}
                  sx={{ transform: 'unset' }}
                />
              </Box>
            </Stack>
          )}
        </Box>
      </Box>
      <ToastContainer position="bottom-left" />
      <Typography sx={{ fontSize: '11px', position: 'fixed', bottom: '5px', right: '8px' }}>
        EasyDocs - v1
      </Typography>
    </>
  );
}

export default MainOutlet;
