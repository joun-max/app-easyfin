import React, { useEffect, useState } from 'react';
import CustomerPortalPreviewHeader from '../molecules/participantView/CustomerPortalPreviewHeader';
import RecipientPreviewSection from '../molecules/participantView/RecipientPreviewSection';
import { useSelector } from 'react-redux';
import { getParticipantsApi } from '@/services/api/private';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import { Skeleton, Stack } from '@mui/material';

function ParticipantViewModal({ close, activeOffer }) {
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const [recipiants, setRecipiants] = useState([]);
  const customerDocumentList = useSelector((state) => state.document.documentList);
  const participantChange = useSelector((state) => state.document.loading.participantFetch);

  const getParticipantsList = async () => {
    setLoading(true);

    try {
      const res = await getParticipantsApi(router?.query?.id);

      if (res?.success) {
        const applicants = customerDocumentList.filter((item) => item.type === 'antragsteller');

        const firstApp = applicants.find((item) => item.applicant === 'firstApplicant');

        const secondApp = applicants.find((item) => item.applicant === 'secondApplicant');
        setRecipiants(
          [
            {
              _id: firstApp?.id || 1,
              name: firstApp?.name || '',
              role: 'APPLICANT',
              uniqueId: router?.query?.id
            },
            secondApp?.id && {
              _id: secondApp?.id || 1,
              name: secondApp?.name || '',
              role: 'APPLICANT',
              uniqueId: router?.query?.id
            },
            ...res?.data
          ].filter(Boolean)
        );
      } else {
        toast.error('Die Beteiligten konnte nicht abgerufen werden');
      }
    } catch (error) {
      console.error(error);
      toast.error('Die Beteiligten konnte nicht abgerufen werden');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getParticipantsList();
  }, [participantChange]);

  return (
    <>
      <CustomerPortalPreviewHeader onClose={close} />
      {loading && (
        <Stack direction={'column'} gap={2} p={4}>
          <Skeleton animation="wave" width={'100%'} height={'50px'} sx={{ transform: 'unset' }} />
          <Skeleton animation="wave" width={'100%'} height={'50px'} sx={{ transform: 'unset' }} />
          <Skeleton animation="wave" width={'100%'} height={'50px'} sx={{ transform: 'unset' }} />
          <Skeleton animation="wave" width={'100%'} height={'50px'} sx={{ transform: 'unset' }} />
          <Skeleton animation="wave" width={'100%'} height={'50px'} sx={{ transform: 'unset' }} />
          <Skeleton animation="wave" width={'100%'} height={'50px'} sx={{ transform: 'unset' }} />
          <Skeleton animation="wave" width={'100%'} height={'50px'} sx={{ transform: 'unset' }} />
        </Stack>
      )}
      {!loading && (
        <RecipientPreviewSection
          recipients={recipiants}
          loanAppId={router?.query?.id}
          activeOffer={activeOffer}
        />
      )}
    </>
  );
}

export default ParticipantViewModal;
