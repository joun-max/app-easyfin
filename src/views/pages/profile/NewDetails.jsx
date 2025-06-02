import { Box, Card, Grid, Stack, Typography } from '@mui/material';
import Image from 'next/image';
import React, { useEffect } from 'react';
import DefaultProfile from '@/images/default/defaultProfile.png';
import moment from '@/utils/momentWithLocale';
import { Icon } from '@iconify/react';
import { formatAddress } from '@/utils/hepler';
import PersonalInfo from './partnerDetails/PersonalInfo';
import ErrorBoundary from '@/services/ErrorBoundary';
import Link from 'next/link';
import { ta } from 'date-fns/locale';
import Qualification from './partnerDetails/Qualification';
import SteuerInformation from './partnerDetails/SteuerInformation';
import Documents from './partnerDetails/Documents';
import Company from './partnerDetails/Company';
import { useRouter } from 'next/router';
import ClearanceAssign from './partnerDetails/ClearanceAssign';

const NewDetails = ({ user, slug, loading }) => {
  const [currentTab, setCurrentTab] = React.useState('overview');
  const router = useRouter();
  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'document', label: 'Dokumente' },
    { id: 'company', label: 'Unternehmen' },
    { id: 'clearance', label: 'Clearance' }
  ];

  const handleTabChange = (tabId) => {
    setCurrentTab(tabId);
    router.push(
      {
        pathname: '/partner/[id]/details/[slug]',
        query: { id: router?.query?.id, slug: tabId }
      },
      undefined,
      { shallow: true }
    );
  };

  useEffect(() => {
    if (slug) setCurrentTab(slug);
  }, [slug]);

  return (
    <>
      <Stack gap={3} alignItems={'start'} sx={{ flexDirection: { xs: 'column', sm: 'row' } }}>
        <Box sx={{ flex: '0 0 150px', position: 'sticky', top: '20px' }}>
          <Box as="ul" m={0} p={0}>
            {tabs.map((tab) => (
              <Box
                as="li"
                key={tab.id}
                className={`profile-active-li ${currentTab === tab.id ? 'active' : ''}`}
                onClick={() => handleTabChange(tab.id)}>
                <Typography as="p" variant="body1">
                  {tab.label}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>

        <Box sx={{ flex: 1 }}>
          <Card
            sx={{
              minHeight: '80vh',
              padding: { xs: '12px', sm: '28px' }
            }}>
            {currentTab === 'overview' && (
              <ErrorBoundary>
                <PersonalInfo user={user} loading={loading} />
              </ErrorBoundary>
            )}
            {currentTab === 'document' && (
              <ErrorBoundary>
                <Documents user={user} loading={loading} />
              </ErrorBoundary>
            )}
            {currentTab === 'company' && (
              <ErrorBoundary>
                <Company user={user} loading={loading} />
              </ErrorBoundary>
            )}
            {currentTab === 'clearance' && (
              <ErrorBoundary>
                <ClearanceAssign user={user} loading={loading} />
              </ErrorBoundary>
            )}
          </Card>
        </Box>
      </Stack>
    </>
  );
};

export default NewDetails;

const InfoCard = ({ label, subtitle, value }) => {};
