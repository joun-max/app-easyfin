import Translations from '@/layouts/components/Translations';
import { Icon } from '@iconify/react';
import {
  Autocomplete,
  Box,
  Button,
  Card,
  FormControl,
  Stack,
  TextField,
  Typography,
  InputAdornment,
  IconButton,
  useMediaQuery,
  Tooltip
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import List from './List';
import { toast, ToastContainer } from 'react-toastify';
import MuiDrawer from '@/views/components/Cards/MuiDrawer';
import CloseBtn from '@/views/components/atom/CloseBtn';
import { allCustomerApi, partnerAllActiveApi } from '@/services/api/private';
import { useAuth } from '@/hooks/useAuth';
import ErrorBoundary from '@/services/ErrorBoundary';
import { useRouter } from 'next/router';
import { useTranslation } from 'react-i18next';
import ModalHeader from '@/views/components/molecules/ModalHeader';
import LeadFilters from './LeadFilters';
import { widgetTypeRender } from '@/utils/hepler';
import LocalServices from '@/services/LocalServices';

const NewLeads = () => {
  const { t } = useTranslation();
  const [openProjectLead, setOpenProjectLead] = useState();
  const [loading, setLoading] = useState(true);
  const [allCustomers, setAllCustomers] = useState([]);
  const [newCustomer, setNewCustomerEmail] = useState('');
  const { customers, addAllCustomer } = useAuth();
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const route = useRouter();
  const { q, limit } = route.query;
  const [reload, setReload] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [clearSearch, setClearSearch] = useState(false);
  const [filters, setFilters] = useState({});
  const [filterSideBar, setFilterSideBar] = React.useState(false);
  const [partners, setPartners] = useState(false);
  const mediaBTWSmMd = useMediaQuery((theme) => theme.breakpoints.between('sm', 'md'));
  const mediaDownXS = useMediaQuery((theme) => theme.breakpoints.down('sm'));
  const mediaDownMD = useMediaQuery((theme) => theme.breakpoints.down('lg'));
  const mediaUpLG = useMediaQuery((theme) => theme.breakpoints.up('lg'));

  const closeFilterSideBAr = () => {
    setFilterSideBar(false);
  };

  const openFilterSideBar = () => {
    setFilterSideBar(true);
  };

  const handleClose = () => {
    setOpenProjectLead(false);
  };

  const getAllPartners = async () => {
    try {
      let res = await partnerAllActiveApi();
      if (res && res.success) {
        setPartners(res.data.partners || []);
      } else {
        toast.error('Es konnten nicht alle Partner abgerufen werden');
      }
    } catch (error) {
      toast.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getAllPartners();
  }, []);

  useEffect(() => {
    if (q) setSearchQuery(q);
    if (q) setClearSearch(true);
  }, [route.query]);

  const handleSearchFilter = (e) => {
    let val = e.target.value;
    if (val) {
      setSearchQuery(val);
      setClearSearch(false);

      if (val.length >= 3) {
        searchGlobal(val);
      }
    } else {
      setSearchQuery(val);
      setClearSearch(false);
      removeSearchParam();
    }
  };

  const searchGlobal = (val) => {
    if (searchQuery.length >= 3 || val.length >= 3) {
      const updatedQuery = { ...route.query, q: val || searchQuery }; // Keep existing queries and add/update `q`

      route.push({
        pathname: route.pathname, // Keep the current page
        query: updatedQuery // Pass the updated query
      });
      setClearSearch(true);
    } else {
      removeSearchParam();
    }
  };

  const removeSearchParam = () => {
    // Parse the current URL query parameters
    const queryParams = new URLSearchParams(window.location.search);

    // Remove the 'q' parameter
    queryParams.delete('q');

    // Convert the remaining parameters back to an object
    const remainingQuery = Object.fromEntries(queryParams.entries());

    // Update the router
    route.push({
      pathname: route.pathname,
      query: Object.keys(remainingQuery).length ? remainingQuery : undefined // Pass remaining params
    });
  };
  const clearQueryFilter = () => {
    setSearchQuery('');
    setClearSearch(false);

    removeSearchParam();
  };

  const removeFilter = (k) => {
    if (k && filters.hasOwnProperty(k)) {
      let fill = filters;
      let thisIsObject = Object.keys(fill)
        .filter((key) => key !== k)
        .reduce((obj, key) => {
          obj[key] = fill[key];
          return obj;
        }, {});
      setFilters((prev) => ({ ...thisIsObject }));

      window.localStorage.setItem('LeadFilters', JSON.stringify(thisIsObject));
    }
  };

  const refeshList = () => {
    setReload((prev) => !prev);
  };

  useEffect(() => {
    if (window.localStorage.getItem('LeadFilters')) {
      let filter = JSON.parse(window.localStorage.getItem('LeadFilters'));
      setFilters((prev) => {
        // Prevent unnecessary updates
        return JSON.stringify(prev) === JSON.stringify(filter) ? prev : { ...prev, ...filter };
      });
    }
  }, [reload]);

  return (
    <>
      <Stack direction="row" justifyContent="start" gap={5} mb={5} flexWrap="wrap">
        <Box>
          <Typography as="h3" variant="h5">
            <Translations text="MENU.LEADS" />
          </Typography>
        </Box>
      </Stack>

      <Stack
        direction="row"
        // alignItems="center"
        gap={4}
        mb={5}
        sx={{ flexDirection: { xs: 'column', sm: 'row', md: 'row' } }}>
        <Box>
          <TextField
            fullWidth
            size="small"
            placeholder={t('COMMON.SEARCH')}
            value={searchQuery}
            onChange={handleSearchFilter}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && e.target.value) {
                e.preventDefault(); // Prevent default form submission behavior
                searchGlobal(); // Call the search function
              }
            }}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  {clearSearch ? (
                    <IconButton size="small" onClick={clearQueryFilter}>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="1.2em"
                        height="1.2em"
                        viewBox="0 0 24 24">
                        <g fill="none" fillRule="evenodd">
                          <path d="m12.593 23.258l-.011.002l-.071.035l-.02.004l-.014-.004l-.071-.035q-.016-.005-.024.005l-.004.01l-.017.428l.005.02l.01.013l.104.074l.015.004l.012-.004l.104-.074l.012-.016l.004-.017l-.017-.427q-.004-.016-.017-.018m.265-.113l-.013.002l-.185.093l-.01.01l-.003.011l.018.43l.005.012l.008.007l.201.093q.019.005.029-.008l.004-.014l-.034-.614q-.005-.018-.02-.022m-.715.002a.02.02 0 0 0-.027.006l-.006.014l-.034.614q.001.018.017.024l.015-.002l.201-.093l.01-.008l.004-.011l.017-.43l-.003-.012l-.01-.01z"></path>
                          <path
                            fill="black"
                            d="m12 14.122l5.303 5.303a1.5 1.5 0 0 0 2.122-2.122L14.12 12l5.304-5.303a1.5 1.5 0 1 0-2.122-2.121L12 9.879L6.697 4.576a1.5 1.5 0 1 0-2.122 2.12L9.88 12l-5.304 5.304a1.5 1.5 0 1 0 2.122 2.12z"></path>
                        </g>
                      </svg>
                    </IconButton>
                  ) : (
                    <IconButton size="small" onClick={searchGlobal}>
                      <Icon icon="ion:search-outline" />
                    </IconButton>
                  )}
                </InputAdornment>
              )
            }}
          />
        </Box>
        <Box ml="auto">
          <Stack direction={'row'} alignItems={'center'} gap={3}>
            <Box>
              <Button variant="outlined" onClick={refeshList}>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width={18}
                  height={18}
                  viewBox="0 0 24 24"
                  style={{ marginRight: '8px' }}>
                  <path d="M0 0h24v24H0z" fill="none" />
                  <g
                    fill="none"
                    stroke="currentColor"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2">
                    <path d="M19.933 13.041a8 8 0 1 1-9.925-8.788c3.899-1 7.935 1.007 9.425 4.747" />
                    <path d="M20 4v5h-5" />
                  </g>
                </svg>
                <Translations text="COMMON.REFRESH" />
              </Button>
            </Box>
            <Box>
              {Object.keys(filters).length > 0 && (
                <Stack direction="row" alignItems="center" gap={3}>
                  <ShowFilters
                    partners={partners}
                    show={
                      mediaUpLG
                        ? 3
                        : mediaDownMD && !mediaBTWSmMd && !mediaDownXS
                          ? 2
                          : mediaBTWSmMd
                            ? 0
                            : 0
                    }
                    filters={filters}
                    removeFilter={removeFilter}
                  />
                  {Object.keys(filters).length > 3 && (
                    <>
                      <Box
                        onClick={handleFilterPoperClick}
                        sx={{
                          background: '#d1d1d1',
                          borderRadius: '3px',
                          padding: '0px 5px',
                          width: '35px',
                          height: '25px',
                          display: 'flex',
                          justifyContent: 'center',
                          alignItems: 'center',
                          cursor: 'pointer'
                        }}>
                        <Typography as="span" fontSize="12px">
                          +
                          {mediaUpLG
                            ? Object.keys(filters).length - 3
                            : mediaDownMD && !mediaBTWSmMd && !mediaDownXS
                              ? Object.keys(filters).length - 2
                              : mediaBTWSmMd
                                ? Object.keys(filters).length - 0
                                : Object.keys(filters).length - 0}
                        </Typography>
                      </Box>
                      <Popper
                        id={id}
                        open={openExtraFilter}
                        anchorEl={anchorEl}
                        transition
                        placement="bottom-end"
                        sx={{ zIndex: 999 }}>
                        {({ TransitionProps }) => (
                          <Fade {...TransitionProps} timeout={350}>
                            <Stack direction="column" alignItems="center" gap={3}>
                              <Box sx={{ mb: 2, p: 1, bgcolor: 'background.paper' }}>
                                <ShowFilters
                                  partners={partners}
                                  popup={true}
                                  show={
                                    mediaUpLG
                                      ? Object.keys(filters).length - 3
                                      : mediaDownMD && !mediaBTWSmMd && !mediaDownXS
                                        ? Object.keys(filters).length - 2
                                        : mediaBTWSmMd
                                          ? Object.keys(filters).length - 0
                                          : Object.keys(filters).length - 0
                                  }
                                  filters={filters}
                                  removeFilter={removeFilter}
                                  mb={2}
                                />
                              </Box>
                            </Stack>
                          </Fade>
                        )}
                      </Popper>
                    </>
                  )}
                </Stack>
              )}
            </Box>
            <Box>
              <Button variant="outlined" onClick={openFilterSideBar}>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width={18}
                  height={18}
                  viewBox="0 0 36 36"
                  style={{ marginRight: '8px' }}>
                  <path d="M0 0h36v36H0z" fill="none" />
                  <path
                    fill="currentColor"
                    d="M33 4H3a1 1 0 0 0-1 1v1.67a1.8 1.8 0 0 0 .53 1.27L14 19.58v10.2l2 .76V19a1 1 0 0 0-.29-.71L4 6.59V6h28v.61L20.33 18.29A1 1 0 0 0 20 19v13.21l2 .79V19.5L33.47 8A1.8 1.8 0 0 0 34 6.7V5a1 1 0 0 0-1-1"
                    class="clr-i-outline clr-i-outline-path-1"
                  />
                  <path fill="none" d="M0 0h36v36H0z" />
                </svg>
                Filters{' '}
                {Object.values(filters).length > 0 ? `(${Object.values(filters).length})` : ''}
              </Button>
            </Box>
          </Stack>
        </Box>
      </Stack>

      <ErrorBoundary>
        <Card>
          <List filters={filters} reload={reload} setReload={setReload} searchQuery={searchQuery} />
        </Card>
      </ErrorBoundary>

      <MuiDrawer open={filterSideBar} onClose={closeFilterSideBAr}>
        <ModalHeader title="Filters" close={closeFilterSideBAr} />
        <Box>
          <LeadFilters
            setFilters={setFilters}
            close={closeFilterSideBAr}
            filters={filters}
            setFilterSideBar={setFilterSideBar}
            partners={partners}
            setPartners={setPartners}
          />
        </Box>
      </MuiDrawer>

      <ToastContainer position="bottom-left" />
    </>
  );
};

export default NewLeads;

const ShowFilters = ({
  filters,
  finPurposeTypeMap,
  removeFilter,
  show,
  mb = 0,
  popup = false,
  partners = []
}) => {
  const [iteration, setIteration] = useState(show);

  const getAdvisorName = (roleIds) => {
    if (!Array.isArray(roleIds)) {
      roleIds = [roleIds]; // Ensure it's always an array
    }

    let advisorNames = roleIds
      .map((roleId) => {
        let match =
          partners && Array.isArray(partners) && partners.find((partner) => partner?.id === roleId);
        if (match) {
          return match?.name;
        }
        if (roleId === LocalServices.getServices('user').roleId) {
          return LocalServices.getServices('user').name;
        }
        if (roleId === 'All') return 'All Bearbeiter';
        return '';
      })
      .filter(Boolean) // Remove empty values
      .join(', ');

    return advisorNames || ''; // Return empty string if no match
  };

  useEffect(() => {
    setIteration(show);
  }, [show]);

  if (popup) {
    return (
      <>
        {Object.keys(filters)
          .reverse()
          .map((filter, index) => {
            if (index + 1 > show) return <></>;
            return (
              <Box
                key={filter}
                sx={{
                  background: '#d1d1d1',
                  borderRadius: '3px',
                  padding: '0px 5px',
                  marginBottom: mb,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  zIndex: '999 !important'
                }}>
                <Tooltip
                  position="top"
                  arrow
                  sx={{ zIndex: '999 !important' }}
                  title={
                    filter === 'type'
                      ? widgetTypeRender(filters['type'])
                      : filter === 'partner'
                        ? getAdvisorName(filters[filter])
                        : filters[filter]
                  }>
                  <Typography
                    as="span"
                    fontSize="12px"
                    mr={2}
                    sx={{
                      maxWidth: '100px',
                      overflow: 'hidden',
                      whiteSpace: 'nowrap',
                      textOverflow: 'ellipsis',
                      zIndex: 999999
                    }}>
                    {filter === 'type'
                      ? widgetTypeRender(filters['type'])
                      : filter === 'partner'
                        ? getAdvisorName(filters[filter])
                        : filters[filter]}
                  </Typography>
                </Tooltip>

                <Typography
                  as="span"
                  sx={{ cursor: 'pointer' }}
                  onClick={() => removeFilter(filter)}>
                  <Icon icon="bytesize:close" width={12} />
                </Typography>
              </Box>
            );
          })}
      </>
    );
  }

  return (
    <>
      {Object.keys(filters).map((filter, index) => {
        if (index + 1 > show) return <></>;

        return (
          <>
            {filters[filter] && (
              <Box
                key={filter}
                sx={{
                  background: '#d1d1d1',
                  borderRadius: '3px',
                  padding: '0px 5px',
                  marginBottom: mb,
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center'
                }}>
                <Tooltip
                  position="top"
                  arrow
                  title={
                    filter === 'type'
                      ? widgetTypeRender(filters['type'])
                      : filter === 'partner'
                        ? getAdvisorName(filters[filter])
                        : filters[filter]
                  }>
                  <Typography
                    as="span"
                    fontSize="12px"
                    mr={2}
                    sx={{
                      maxWidth: '100px',
                      overflow: 'hidden',
                      whiteSpace: 'nowrap',
                      textOverflow: 'ellipsis'
                    }}>
                    {filter === 'type'
                      ? widgetTypeRender(filters['type'])
                      : filter === 'partner'
                        ? getAdvisorName(filters[filter])
                        : filters[filter]}
                  </Typography>
                </Tooltip>

                <Typography
                  as="span"
                  sx={{ cursor: 'pointer' }}
                  onClick={() => removeFilter(filter)}>
                  <Icon icon="bytesize:close" width={12} />
                </Typography>
              </Box>
            )}
          </>
        );
      })}
    </>
  );
};
