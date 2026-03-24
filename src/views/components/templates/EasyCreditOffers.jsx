import Translations from '@/layouts/components/Translations';
import {
  easyCreditSavedOffer,
  fetchOffers,
  regenerateEasyCreditOffers,
  regenerateOffers,
  savedOffer
} from '@/services/api/private';
import { ExportImportPools } from '@/services/api/private/Intigrations';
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
  Tooltip,
  Select,
  MenuItem,
  Chip,
  OutlinedInput,
  FormControl
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import Offers from '../offer/Offers';
import SavedOffers from '../offer/SavedOffers';
import Image from 'next/image';
import EasyCreditSavedOffers from '../offer/EasyCreditSavedOffers';
import EasyCreditReCalculatedOffer from '../offer/EasyCreditReCalculatedOffer';
import { useFormik } from 'formik';

const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;
const MenuProps = {
  PaperProps: {
    style: {
      maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
      width: 250
    }
  }
};

function EasyCreditOffers({ id }) {
  const [pools, setPools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [offerLoading, setOfferLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [isOfferSaved, setisOfferSaved] = useState(false);
  const [ep2Offers, setEp2Offers] = useState([]);
  const [ep2FilteredOffers, setEp2FilteredOffers] = useState([]);
  const [savedOfferLoading, setSavedOfferLoading] = useState(false);
  const [selectedPool, setSelectedPool] = useState([]);
  const [showDetails, setShowDetails] = useState(false);
  const [tabValue, setTabValue] = React.useState(0);
  const [savedOffers, setSavedOffers] = React.useState([]);

  const initialValules = {
    includeVollstaendigkeitsstatus: ['UNVOLLSTAENDIG', 'VOLLSTAENDIG'],
    includeMachbarkeitsstatus: ['MACHBAR', 'MACHBAR_UNTER_VORBEHALT', 'NICHT_MACHBAR']
  };
  const filterForm = useFormik({
    initialValues: initialValules,
    onSubmit: (values) => {
      getOffers(values);
    }
  });

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
    if (newValue === 0) {
      getSavedOffers();
    }
  };

  const getExportImportPools = async () => {
    try {
      // API call to fetch pools
      const response = await ExportImportPools(id);
      if (response && response.success) {
        setPools(response.data?.pools || []);
      }
    } catch (error) {
      toast.error('Failed to fetch pools');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getExportImportPools();
  }, []);

  const handlePoolSelection = (pool) => {
    setSelectedPool((prev) =>
      prev.includes(pool?._id) ? prev.filter((id) => id !== pool?._id) : [...prev, pool?._id]
    );
  };

  const getOffers = async (inputOptions) => {
    if (selectedPool.length === 0) {
      toast.error('Bitte wählen Sie mindestens einen Pool aus.');
      return;
    }
    // setEp2SavedFilteredOffers(null);

    //gemerktesAngebot
    setEp2Offers([]);
    setEp2FilteredOffers([]);
    setOfferLoading(true);
    try {
      let offers = await regenerateEasyCreditOffers(id, {
        pools: selectedPool,
        inputOptions: inputOptions
      });
      if (offers && offers.success) {
        // setEp2SavedFilteredOffers(null);

        //gemerktesAngebot
        setEp2Offers(offers.data.offers);
        setEp2FilteredOffers(offers.data.offers);
        // setPools(offers.data.pools);
      } else {
        if (offers && !offers.success && offers?.data.error.errorCode) {
          toast.error(offers?.data.error.message);
        }
        toast.error('Angebote konnten nicht abgerufen werden');
      }
    } catch (error) {
      console.error(error);
    } finally {
      setOfferLoading(false);
    }
  };

  const getSavedOffers = async () => {
    setSavedOfferLoading(true);
    try {
      let offers = await easyCreditSavedOffer(id);
      if (offers && offers.success) {
        console.log(offers);

        setSavedOffers(offers.data.offers.flat());
        //  savedStartedOfferOfEp2(offers.data.offers.flat());
        // setPools(offers.data.pools);
      } else {
        if (offers && !offers.success && offers?.data.error.errorCode) {
          toast.error(offers?.data.error.message);
        }
        // toast.error('Das Abrufen gespeicherter Angebote ist fehlgeschlagen');
      }
    } catch (error) {
      console.error(error);
    } finally {
      setSavedOfferLoading(false);
    }
  };

  React.useEffect(() => {
    getSavedOffers();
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

  if (!loading && Array.isArray(pools) && pools.length === 0) {
    return (
      <Stack
        direction={'column'}
        justifyContent={'center'}
        alignItems={'center'}
        minHeight={'40vh'}>
        <Image src={NoRecord} alt="Not exported" width={200} height={200} />
        <Typography as="h5" variant="h5" textAlign={'center'}>
          <Translations text="NOT_EXPORTED_YET" />
        </Typography>
      </Stack>
    );
  }

  return (
    <>
      <Box sx={{ width: '100%' }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={handleTabChange} aria-label="basic tabs example">
            <Tab label="Gespeicherte Angebote" {...a11yProps(0)} />
            <Tab label="Angebote neu generieren" {...a11yProps(1)} />
          </Tabs>
        </Box>
        <CustomTabPanel value={tabValue} index={0}>
          <EasyCreditSavedOffers
            offers={savedOffers}
            applicationId={id}
            loading={savedOfferLoading}
          />
        </CustomTabPanel>
        <CustomTabPanel value={tabValue} index={1}>
          <Stack direction={'row'} alignContent={'center'} gap={2} flexWrap={'wrap'} mb={5}>
            {pools.map((pool, index) => (
              <Stack
                key={index}
                direction={'column'}
                // border={'1px solid #e0e0e0'}
                borderRadius={'8px'}
                padding={'16px'}
                width={'130px'}
                minHeight={'100px'}
                boxShadow={4}
                sx={{ cursor: 'pointer' }}
                justifyContent={'center'}
                alignItems={'center'}
                position={'relative'}
                onClick={() => handlePoolSelection(pool)}>
                <Box sx={{ position: 'absolute', top: 2, right: 2 }}>
                  {selectedPool?.includes(pool?._id) ? (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width={18}
                      height={18}
                      viewBox="0 0 32 32">
                      <path
                        fill="#1A83CB"
                        d="M26 4H6a2 2 0 0 0-2 2v20a2 2 0 0 0 2 2h20a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2M14 21.5l-5-4.957L10.59 15L14 18.346L21.409 11L23 12.577Z"></path>
                      <path
                        fill="none"
                        d="m14 21.5l-5-4.957L10.59 15L14 18.346L21.409 11L23 12.577Z"></path>
                    </svg>
                  ) : (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width={18}
                      height={18}
                      viewBox="0 0 32 32">
                      <path
                        fill="#1A83CB"
                        d="M26 4H6a2 2 0 0 0-2 2v20a2 2 0 0 0 2 2h20a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2M6 26V6h20v20Z"></path>
                    </svg>
                  )}
                </Box>
                <Tooltip title={pool?.intigrationId?.settings?.label || ''} arrow placement="top">
                  <Typography
                    as="h6"
                    variant="h6"
                    textAlign={'center'}
                    mb={1}
                    mt={4}
                    sx={{
                      width: '110px',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}>
                    {pool?.intigrationId?.settings?.label || ''}
                  </Typography>
                </Tooltip>
                <Typography as="p" variant="label4" textAlign={'center'}>
                  {pool?.caseId || ''}
                </Typography>
              </Stack>
            ))}
          </Stack>
          <Button variant="contained" onClick={() => getOffers(initialValules)}>
            {offerLoading ? (
              <CircularProgress size={18} style={{ marginRight: '10px' }} sx={{ color: '#fff' }} />
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width={18}
                height={18}
                viewBox="0 0 24 24"
                style={{ marginRight: '10px' }}>
                <path
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="m15.167 1l.598 1.118c.404.755.606 1.133.472 1.295c-.133.162-.573.031-1.454-.23A9.8 9.8 0 0 0 12 2.78c-5.247 0-9.5 4.128-9.5 9.22a8.97 8.97 0 0 0 1.27 4.61M8.834 23l-.598-1.118c-.404-.756-.606-1.134-.472-1.295c.133-.162.573-.032 1.454.23c.88.261 1.815.402 2.783.402c5.247 0 9.5-4.128 9.5-9.22a8.97 8.97 0 0 0-1.27-4.609"></path>
              </svg>
            )}
            Aktualisieren
          </Button>

          <Box mt={'2rem'} sx={{}}>
            {ep2FilteredOffers &&
              Array.isArray(ep2FilteredOffers) &&
              ep2FilteredOffers.length > 0 && (
                <>
                  <form onSubmit={filterForm.handleSubmit}>
                    <Stack
                      direction={'row'}
                      alignItems={'flex-end'}
                      gap={4}
                      justifyContent={'flex-end'}
                      mb={4}>
                      <Box>
                        <Typography as="p" variant="label4">
                          <Translations text="KREDITSMART.COMPLETNESS" /> status
                        </Typography>
                        <FormControl sx={{ width: 250 }}>
                          <Select
                            labelId="demo-completion-chip-label"
                            id="completion-chip"
                            multiple
                            name="includeVollstaendigkeitsstatus"
                            size="small"
                            onChange={filterForm.handleChange}
                            value={filterForm.values?.includeVollstaendigkeitsstatus}
                            input={<OutlinedInput id="select-completion-chip" />}
                            renderValue={(selected) => (
                              <Box sx={{ display: 'flex', gap: 0.5 }}>
                                {selected.map((value) => (
                                  <Chip
                                    size="small"
                                    key={value}
                                    label={
                                      value === 'UNVOLLSTAENDIG' ? (
                                        <Translations text="KREDITSMART.INCOMPLETE" />
                                      ) : (
                                        <Translations text="KREDITSMART.COMPLETE" />
                                      )
                                    }
                                  />
                                ))}
                              </Box>
                            )}
                            MenuProps={MenuProps}>
                            <MenuItem value="UNVOLLSTAENDIG">
                              <Translations text="KREDITSMART.INCOMPLETE" />
                            </MenuItem>
                            <MenuItem value="VOLLSTAENDIG">
                              <Translations text="KREDITSMART.COMPLETE" />
                            </MenuItem>
                          </Select>
                        </FormControl>
                      </Box>
                      <Box>
                        <Typography as="p" variant="label4">
                          <Translations text="KREDITSMART.FEASIBILITY" /> status
                        </Typography>
                        <FormControl sx={{ width: 300 }}>
                          <Select
                            labelId="demo-feasiblity-chip-label"
                            id="feasiblity-chip"
                            multiple
                            size="small"
                            name="includeMachbarkeitsstatus"
                            onChange={filterForm.handleChange}
                            value={filterForm.values?.includeMachbarkeitsstatus}
                            input={<OutlinedInput id="select-feasiblity-chip" />}
                            renderValue={(selected) => (
                              <Box sx={{ display: 'flex', gap: 0.5 }}>
                                {selected.map((value) => (
                                  <Chip
                                    key={value}
                                    label={
                                      value === 'MACHBAR' ? (
                                        <Translations text="KREDITSMART.FEASIBLITY" />
                                      ) : value === 'MACHBAR_UNTER_VORBEHALT' ? (
                                        <Translations text="KREDITSMART.FEASIBILITY_WITH_RESERVATION" />
                                      ) : (
                                        <Translations text="KREDITSMART.NOT_FEASIBLE" />
                                      )
                                    }
                                    size="small"
                                  />
                                ))}
                              </Box>
                            )}
                            MenuProps={MenuProps}>
                            <MenuItem value="MACHBAR">
                              <Translations text="KREDITSMART.FEASIBLITY" />
                            </MenuItem>
                            <MenuItem value="MACHBAR_UNTER_VORBEHALT">
                              <Translations text="KREDITSMART.FEASIBILITY_WITH_RESERVATION" />
                            </MenuItem>
                            <MenuItem value="NICHT_MACHBAR">
                              <Translations text="KREDITSMART.NOT_FEASIBLE" />
                            </MenuItem>
                          </Select>
                        </FormControl>
                      </Box>
                      <Box>
                        <Button variant="contained" type="submit">
                          <Translations text="COMMON.SEARCH" />
                        </Button>
                      </Box>
                    </Stack>
                  </form>
                  <EasyCreditReCalculatedOffer
                    offers={ep2FilteredOffers}
                    setEp2FilteredOffers={setEp2FilteredOffers}
                    setEp2Offers={setEp2Offers}
                    applicationId={id}
                    isOfferSaved={isOfferSaved}
                    onModal={false}
                    setShowDetails={setShowDetails}
                    showDetails={showDetails}
                  />
                </>
              )}
            {offerLoading && (
              <>
                <Skeleton
                  animation="wave"
                  width={'100%'}
                  height={'80px'}
                  sx={{ transform: 'scale(1, 0.9)' }}
                />
                <Skeleton
                  animation="wave"
                  width={'100%'}
                  height={'50px'}
                  sx={{ transform: 'scale(1, 0.9)' }}
                />
                <Skeleton
                  animation="wave"
                  width={'100%'}
                  height={'50px'}
                  sx={{ transform: 'scale(1, 0.9)' }}
                />
                <Skeleton
                  animation="wave"
                  width={'100%'}
                  height={'50px'}
                  sx={{ transform: 'scale(1, 0.9)' }}
                />
                <Skeleton
                  animation="wave"
                  width={'100%'}
                  height={'50px'}
                  sx={{ transform: 'scale(1, 0.9)' }}
                />
                <Skeleton
                  animation="wave"
                  width={'100%'}
                  height={'50px'}
                  sx={{ transform: 'scale(1, 0.9)' }}
                />
                <Skeleton
                  animation="wave"
                  width={'100%'}
                  height={'50px'}
                  sx={{ transform: 'scale(1, 0.9)' }}
                />
              </>
            )}
          </Box>
        </CustomTabPanel>
      </Box>
    </>
  );
}

export default EasyCreditOffers;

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
