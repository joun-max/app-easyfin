'use client';
import { Box } from '@mui/material';
import React, { useEffect, useState } from 'react';
import OutletHeader from './template/OutletHeader';
import OutletBody from './template/OutletBody';
import { ToastContainer } from 'react-toastify';
import { savedOffer } from '@/services/api/private';
import { useParams, useSearchParams } from 'next/navigation';
import { useRouter } from 'next/router';

function MainOutlet() {
  const router = useRouter();
  const { id } = router.query;
  const params = useParams();
  const searchParams = useSearchParams();
  const [bankDocLoading, setBankdocLoading] = useState(true);
  const [activeOfferDetails, setActiveOfferDetails] = useState(null);
  const [savedOffers, setSavedOffers] = useState(null);
  const [bankDocuments, setBankDocuments] = useState(null);
  const [offerLoading, setOfferLoading] = useState(false);

  const getBankDocumentsList = async () => {
    try {
      setBankdocLoading(true);
      let data = {
        integrationId: searchParams.get('integrationId'),
        caseId: searchParams.get('caseId'),
        offerListId: searchParams.get('offerListId'),
        offerNumber: searchParams.get('offerNumber'),
        offerId: searchParams.get('offerId')
      };

      if (data && Array.isArray(data) && data.length > 0) {
        let res = await fetchBankDocumentsList(params?.id, data);
        if (res && res.data?.success) {
          setBankDocuments(res?.data?.data?.bankDocumentList);
          // toast.success('Bank Documents successfully fetched');

          return true;
        } else {
          toast.error(res?.data?.error?.message || 'Failed to get bank document list');
        }
      }
    } catch (error) {
      toast.error(error?.message || 'An error occurred while updating document slot ');
    } finally {
      setBankdocLoading(false);
    }

    return false;
  };

  const getSavedOffers = async () => {
    try {
      setOfferLoading(true);
      let offers = await savedOffer(id);
      if (offers && offers.success) {
        if (offerId) {
          const activeOfferData = offers.data.offers.find((offer) => offer.id === offerId);
          setActiveOfferDetails(activeOfferData);
          getBankDocumentsList();
        } else {
          setActiveOfferDetails(offers.data.offers[0]);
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
            offers={savedOffer}
            activeOffer={activeOfferDetails}
          />
        </Box>
        <Box className="outlet_body">
          <OutletBody
            bankDocLoading={bankDocLoading}
            bankDocuments={bankDocuments}
            activeOffer={activeOfferDetails}
          />
        </Box>
      </Box>
      <ToastContainer position="bottom-left" />
    </>
  );
}

export default MainOutlet;
