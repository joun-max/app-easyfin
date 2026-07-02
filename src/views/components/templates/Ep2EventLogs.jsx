import Translations from '@/layouts/components/Translations';
import { fetchOffers, regenerateOffers, savedOffer } from '@/services/api/private';
import { ExportImportPools, getEp2EventLogApi } from '@/services/api/private/Intigrations';
import NoRecord from '@/images/NoRecord.jpg';
import {
  Box,
  CircularProgress,
  Stack,
  Typography,
  Button,
  Skeleton,
  Tabs,
  Tab,
  Tooltip
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import Offers from '../offer/Offers';
import SavedOffers from '../offer/SavedOffers';
import Image from 'next/image';
import ErrorBoundary from '@/services/ErrorBoundary';
import Ep2EventLogTimeLine from './Ep2EventLogTimeLine';
import ActivityHistorySkeleton from './ActivityHistorySkeleton';

function Ep2EventLogs({
  id,
  ep2SavedOffers,
  ep2SavedFilteredOffers,
  setEp2SavedFilteredOffers,
  setEp2SavedOffers
}) {
  const eventLogCache = React.useRef({});
  const [pools, setPools] = useState([]);
  const [eventLogs, setEventLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [eventLoading, setEventLoading] = useState(false);
  const [offerLoading, setOfferLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [isOfferSaved, setisOfferSaved] = useState(false);
  const [ep2Offers, setEp2Offers] = useState([]);
  const [ep2FilteredOffers, setEp2FilteredOffers] = useState([]);
  const [savedOfferLoading, setSavedOfferLoading] = useState(false);
  const [selectedPool, setSelectedPool] = useState([]);
  const [showDetails, setShowDetails] = useState(false);
  const [tabValue, setTabValue] = React.useState(0);

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);

    getEventLog(pools[newValue]);
  };

  const getEventLog = async (pool, forceRefresh = false) => {
    if (!pool) return;

    const cacheKey = `${pool.intigrationId?._id}_${pool.caseId}`;

    if (!forceRefresh && eventLogCache.current[cacheKey]) {
      setEventLogs(eventLogCache.current[cacheKey]);
      return;
    }

    setEventLoading(true);

    try {
      const response = await getEp2EventLogApi(pool.intigrationId?._id, pool.caseId);

      if (response?.success) {
        const logs = response.data.logs || [];

        eventLogCache.current[cacheKey] = logs;
        setEventLogs(logs);
      }
    } finally {
      setEventLoading(false);
    }
  };

  const getExportImportPools = async () => {
    try {
      // API call to fetch pools
      const response = await ExportImportPools(id);
      if (response && response.success) {
        setPools(response.data?.pools || []);
        if (
          response.data?.pools &&
          Array.isArray(response.data?.pools) &&
          response.data?.pools.length > 0
        ) {
          getEventLog(response.data?.pools[0]);
        }
      }
    } catch (error) {
      console.log('ERROR', error);
      toast.error('Failed to fetch pools');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getExportImportPools();
  }, []);

  if (loading) {
    return (
      <Stack
        direction={'column'}
        justifyContent={'center'}
        alignItems={'center'}
        minHeight={'40vh'}>
        <CircularProgress />
      </Stack>
    );
  }

  return (
    <>
      <Box sx={{ width: '100%' }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={handleTabChange}>
            {pools?.map((pool, index) => (
              <Tab
                key={pool.caseId || index}
                label={`${pool?.intigrationId?.settings?.label} (${pool?.caseId})`}
                {...a11yProps(index)}
              />
            ))}
          </Tabs>
        </Box>

        {pools?.map((pool, index) => (
          <CustomTabPanel key={pool.caseId || index} value={tabValue} index={index}>
            {eventLoading ? (
              <ActivityHistorySkeleton />
            ) : (
              <>
                <Stack direction="row" justifyContent="flex-end" alignItems="center" mb={2}>
                  <Button variant="outlined" onClick={() => getEventLog(pool, true)}>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="18px"
                      height="18px"
                      viewBox="0 0 24 24" style={{ marginRight: '8px' }}>
                      <path d="M0 0h24v24H0z" fill="none" />
                      <path
                        fill="none"
                        stroke="currentColor"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M20 11A8.1 8.1 0 0 0 4.5 9M4 5v4h4m-4 4a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4"
                      />
                    </svg>
                    Aktualisieren
                  </Button>
                </Stack>
                <Ep2EventLogTimeLine activities={eventLogs} activeTab={pools[tabValue]} />
              </>
            )}
            {/* Render whatever belongs to this pool */}
          </CustomTabPanel>
        ))}
      </Box>
    </>
  );
}

export default Ep2EventLogs;

function CustomTabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

function a11yProps(index) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`
  };
}
