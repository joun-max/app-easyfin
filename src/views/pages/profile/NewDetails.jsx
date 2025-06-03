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
import ManagementClearanceList from './partnerDetails/ManagementClearanceList';

const NewDetails = ({ user, slug, loading }) => {
  const [currentTab, setCurrentTab] = React.useState('overview');
  const router = useRouter();
  const tabs = [
    { id: 'overview', label: 'Overview', permission: 'ALL' },
    { id: 'document', label: 'Dokumente', permission: 'MAKLER' },
    { id: 'company', label: 'Unternehmen', permission: 'MAKLER' },
    { id: 'clearance', label: 'Clearance', permission: 'MAKLER' },
    { id: 'approval-clearance', label: 'Clearance', permission: 'MANAGEMENT' }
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
            {tabs.map((tab) => {
              if (tab?.permission === user?.['@type'] || tab?.permission === 'ALL') {
                return (
                  <Box
                    as="li"
                    key={tab.id}
                    className={`profile-active-li ${currentTab === tab.id ? 'active' : ''}`}
                    onClick={() => handleTabChange(tab.id)}>
                    <Typography as="p" variant="body1">
                      {tab.label}
                    </Typography>
                  </Box>
                );
              }
            })}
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
            {currentTab === 'document' && user?.['@type'] === 'MAKLER' && (
              <ErrorBoundary>
                <Documents user={user} loading={loading} />
              </ErrorBoundary>
            )}
            {currentTab === 'company' && user?.['@type'] === 'MAKLER' && (
              <ErrorBoundary>
                <Company user={user} loading={loading} />
              </ErrorBoundary>
            )}
            {currentTab === 'clearance' && user?.['@type'] === 'MAKLER' && (
              <ErrorBoundary>
                <ClearanceAssign user={user} loading={loading} />
              </ErrorBoundary>
            )}
            {currentTab === 'approval-clearance' && user?.['@type'] === 'MANAGEMENT' && (
              <ErrorBoundary>
                <ManagementClearanceList user={user} loading={loading} />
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
