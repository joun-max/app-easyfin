import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Icon } from '@iconify/react';
import PC24Icon from '@/images/pc24.png';
import BDIcon from '@/images/BD.png';
import {
  Box,
  IconButton,
  Menu,
  MenuItem,
  Stack,
  Tooltip,
  Typography,
  useTheme,
  CircularProgress,
  Backdrop,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Paper,
  Button,
  Drawer,
  TextField,
  InputLabel,
  InputAdornment,
  Popper,
  ButtonGroup,
  ClickAwayListener,
  MenuList,
  Grow,
  Modal,
  FormControl,
  Select,
  FormHelperText,
  useMediaQuery
} from '@mui/material';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';

import LeadForm from '@/views/components/forms/LeadForm';
import Translations from '@/layouts/components/Translations';
import { customersListApi } from '@/services/api/private';
import { useRouter } from 'next/router';
import { toast, ToastContainer } from 'react-toastify';
import { Tab } from 'react-bootstrap';
import moment from '@/utils/momentWithLocale';
import RefImage from '@/images/refNumber.png';
import {
  countries,
  dateFormat,
  formatAddress2,
  formatPhoneNumber,
  getCountryName
} from '@/utils/hepler';
import DialogAlert from '@/views/components/DialogAlert';
import { deleteHard, deletesoft } from '@/services/api/private/Customer';
import {
  BDImportCustomer,
  PC24ImportCustomer,
  PC24IntigrationLists
} from '@/services/api/private/Intigrations';
import Image from 'next/image';
import MuiDrawer from '@/views/components/Cards/MuiDrawer';
import CloseBtn from '@/views/components/atom/CloseBtn';
import CustomerImported from './CustomerImported';
import ModalHeader from '@/views/components/molecules/ModalHeader';
import CustomerFilters from '@/views/components/CustomerFilters';
import { FormatNumber } from '@/utils/Formator';
import configs from '@/configs/config';
import { useAuth } from '@/hooks/useAuth';
import LocalServices from '@/services/LocalServices';
import { CustomeToolTip } from '@/@core/components/styledComponents';
import DateTimelineTooltip from '@/views/components/molecules/DateTimelineTooltip';
import ModulKopf from '@/moduleNativ/gemeinsam/ModulKopf';

const options = [
  {
    modalTitle: 'Procheck24 Kunde import',
    id: 'PC24',
    menuTitle: 'Procheck24 import',
    icon: PC24Icon
  },
  {
    modalTitle: 'Blaudirekt Kunde import',
    id: 'BD',
    menuTitle: 'Blaudirekt import',
    icon: BDIcon
  }
];
const modalStyle = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 400,
  background: '#fff',
  boxShadow: '0 0 11px 0 #bbb',
  borderRadius: '4px',
  width: { sm: '80%', md: '40vw' },
  zIndex: 999
};

const CustomerList = () => {
  const theme = useTheme();
  const { user } = useAuth();
  const [rows, setRows] = useState([]);
  const [order, setOrder] = React.useState('desc');
  const [orderBy, setOrderBy] = React.useState('_id');
  const [selected, setSelected] = React.useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActinLoading] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [totalRow, setTotalRow] = useState(0);
  const [page, setPage] = React.useState(0);
  const route = useRouter();
  const { q, limit } = route.query;
  const [rowsPerPage, setRowsPerPage] = React.useState(limit || 10);
  const [partners, setPartners] = useState([]);
  const [reload, setReload] = useState(false);
  const [activeRow, setActiveRow] = useState(null);
  const [sideDrawer, setSideDrawer] = useState(false);
  const [anchorEl, setAnchorEl] = React.useState({});
  const [anchorElMenu, setAnchorElMenu] = React.useState({});
  const [anchorElContact, setAnchorElContact] = React.useState({});
  const [pc24Modal, setPc24Modal] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [copiedTelephone, setCopiedTelephone] = useState(false);
  const [copiedWebsite, setCopiedWebsite] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [clearSearch, setClearSearch] = useState(false);
  const [filters, setFilters] = useState({});
  const tableRef = useRef(null);
  const [deleteConfermation, setDeleteConfermation] = useState(false);
  const [open, setOpen] = React.useState(false);
  const anchorRef = React.useRef(null);
  const [opendSideBar, setOpenSideBar] = React.useState(false);
  const [selectedIntegration, setSelectedIntegration] = React.useState('');
  const [integrations, seIntegrations] = useState([]);
  const [integrationLoading, setIntegrationLoading] = useState(true);
  const [selectedType, setSelectedType] = React.useState({});
  const [integrationInputValue, setIntegrationInputValue] = React.useState('');
  const [isSubmitted, setIsSubmitted] = React.useState(false);
  const [filterSideBar, setFilterSideBar] = React.useState(false);
  const mediaBTWSmMd = useMediaQuery((theme) => theme.breakpoints.between('sm', 'md'));
  const mediaDownXS = useMediaQuery((theme) => theme.breakpoints.down('sm'));
  const mediaDownMD = useMediaQuery((theme) => theme.breakpoints.down('lg'));
  const mediaUpLG = useMediaQuery((theme) => theme.breakpoints.up('lg'));
  const handleToggle = () => {
    setOpen((prevOpen) => !prevOpen);
  };

  const handleopendSideBar = () => {
    setOpenSideBar(true);
  };
  const handleClosedSideBar = () => {
    setOpenSideBar(false);
  };

  const handleClose = (event) => {
    if (anchorRef.current && anchorRef.current.contains(event.target)) {
      return;
    }

    setOpen(false);
  };

  useEffect(() => {
    if (integrations.length === 0) {
      getPC24AccountList();
    }
  }, []);

  const handlePc24Open = (e, opt) => {
    setPc24Modal(true);
    setSelectedType(opt);
    handleToggle();
  };
  const handlePc24Close = () => {
    setPc24Modal(false);
    setSelectedIntegration('');
    setIntegrationInputValue('');
  };

  const [cachedPages, setCachedPages] = useState({}); // Cache fetched pages
  const newApplicantForm = () => {
    setSideDrawer((prevState) => !prevState);
  };

  const handleActionClose = (id) => {
    setAnchorEl((prev) => ({ ...prev, [id]: null }));
  };
  const handleActionMenuClick = (id, event) => {
    setAnchorElMenu((prev) => ({ ...prev, [id]: event.currentTarget }));
  };
  const handleActionMenuClose = (id) => {
    setAnchorElMenu((prev) => ({ ...prev, [id]: null }));
  };
  const handleContactClick = (id, event) => {
    setAnchorElContact((prev) => ({ ...prev, [id]: event.currentTarget }));
  };
  const handleContactClose = (id) => {
    setAnchorElContact((prev) => ({ ...prev, [id]: null }));
  };
  const handleOpenDeleteConfirmation = (v) => {
    setDeleteConfermation(v);
  };
  const handleSelectAllClick = (event) => {
    if (event.target.checked) {
      const newSelected = rows.map((n) => n.id);
      setSelected(newSelected);
      return;
    }
    setSelected([]);
  };

  const getPC24AccountList = () => {
    setIntegrationLoading(true);
    setTimeout(() => {
      PC24IntigrationLists()
        .then((res) => {
          if (res && res.success) {
            setIntegrationLoading(false);
            seIntegrations(res.data?.integrations);
          }
        })
        .catch(() => {
          setIntegrationLoading(false);
        });
    }, 2000);
  };

  const importPc24Customer = async () => {
    setIsSubmitted(true);
    setFormLoading(true);
    if (!Boolean(selectedIntegration) || !Boolean(integrationInputValue)) {
      setFormLoading(false);
      return;
    }
    let actionId = integrationInputValue.split('-')[1];
    let res = await PC24ImportCustomer(selectedIntegration, { actionId });
    if (res && res.success) {
      handlePc24Close();
      toast.success('Customer imported successfully');
      setReload((prev) => !prev);
    } else {
      toast.error('Failed to import customer');
    }
    setIsSubmitted(false);
    setFormLoading(false);
  };
  const importBDCustomer = async () => {
    setIsSubmitted(true);
    setFormLoading(true);
    if (!Boolean(integrationInputValue)) {
      setFormLoading(false);
      return;
    }
    let customerId = integrationInputValue;
    let res = await BDImportCustomer(selectedIntegration, customerId);
    if (res && res.success) {
      handlePc24Close();
      toast.success('Customer imported successfully');
      setReload((prev) => !prev);
    } else {
      toast.error('Failed to import customer');
    }
    setIsSubmitted(false);
    setFormLoading(false);
  };

  const closeFilterSideBAr = () => {
    setFilterSideBar(false);
  };

  const openFilterSideBar = () => {
    setFilterSideBar(true);
  };
  useEffect(() => {
    if (window.localStorage.getItem('customerListFilters')) {
      let filter = JSON.parse(window.localStorage.getItem('customerListFilters'));
      setFilters((prev) => ({ ...prev, ...filter }));
    }
  }, [reload]);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
    if (cachedPages[newPage]) {
      // If data for the page exists, use it instead of fetching
      setRows(cachedPages[newPage]);
    } else {
      getCustomers(newPage);
    }
    if (tableRef.current) {
      tableRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };
  const handleRequestSort = (event, property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const handleChangeRowsPerPage = (event) => {
    const newLimit = parseInt(event.target.value, 10);

    setCachedPages({});
    setRowsPerPage(newLimit);
    setPage(0);

    route.push(
      {
        pathname: route.pathname,
        query: {
          ...route.query,
          limit: newLimit
        }
      },
      undefined,
      { shallow: true }
    );
  };

  // Avoid a layout jump when reaching the last page with empty rows.
  const emptyRows = page > 0 ? Math.max(0, (1 + page) * rowsPerPage - rows.length) : 0;
  const getCustomers = async (p) => {
    //mock.restore()
    setLoading(true);
    try {
      customersListApi(p + 1, q, filters, rowsPerPage)
        .then((res) => {
          if (res && res.success) {
            setRows(res.data.customers);
            setTotalRow(res?.data?.totalCount);
            setCachedPages((prevCache) => ({ ...prevCache, [p]: res.data.customers }));
            setLoading(false);
          } else {
            setLoading(false);

            toast.error('Failed to fetch customers', {
              position: toast.POSITION.BOTTOM_LEFT
            });
          }
        })
        .catch(() => {
          setLoading(false);
        });
    } catch (error) {
      setLoading(false);
      toast.error('Somthing went wrong', {
        position: toast.POSITION.BOTTOM_LEFT
      });
    }
  };

  useEffect(() => {
    if (q) setSearchQuery(q);
    if (q) setClearSearch(true);
    if (limit) setRowsPerPage(limit);
    getCustomers(0, q ? q : '', limit);
  }, [reload, route.query, filters]);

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

  const handleFilter = (filters) => {
    setFilters(filters);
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

      window.localStorage.setItem('customerListFilters', JSON.stringify(thisIsObject));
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

  const clearQueryFilter = () => {
    setSearchQuery('');
    setClearSearch(false);

    removeSearchParam();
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

  const handleCopy = (val, type) => {
    if (val && type === 'email') {
      navigator.clipboard.writeText(val);
      setCopied(true);
      setTimeout(() => {
        setCopied(false);
      }, 1500);
    }
    if (val && type === 'phone') {
      navigator.clipboard.writeText(val);
      setCopiedPhone(true);
      setTimeout(() => {
        setCopiedPhone(false);
      }, 1500);
    }
    if (val && type === 'telephone') {
      navigator.clipboard.writeText(val);
      setCopiedTelephone(true);
      setTimeout(() => {
        setCopiedTelephone(false);
      }, 1500);
    }
    if (val && type === 'website') {
      navigator.clipboard.writeText(val);
      setCopiedWebsite(true);
      setTimeout(() => {
        setCopiedWebsite(false);
      }, 1500);
    }
  };

  const getContacts = (contacts) => {
    if (contacts && contacts.length > 0) {
      return contacts.filter(
        (contact) => contact['@type'] === 'EMAIL' || contact['@type'] === 'MOBILE'
      );
    }
    return []; // Return an empty array if contacts is undefined or empty
  };

  const checkContactType = (contacts, type) => {
    if (contacts && contacts.length > 0) {
      return contacts.find((contact) => contact['@type'] === type);
    }
    return null; // Return null if contacts is undefined or empty
  };

  const removeSpace = (value) => {
    if (value) {
      return value.toString()?.split(' ').join('');
    } else {
      return '';
    }
  };

  const deleteCustomer = async (id) => {
    setActinLoading(true);
    try {
      let res;
      // if (process.env.NODE_ENV === 'development') {
      //   res = await deleteHard(id);
      // } else {
      res = await deletesoft(id);
      // }
      if (res && res.success) {
        setDeleteConfermation(false);

        toast.success('Successfully deleted the customer');
        setReload((prev) => !prev);
      } else {
        if (res && !res.success && res?.response?.data?.error) {
          toast.error(res?.response?.data?.error?.message);
        } else {
          toast.error('Failed to delete customer');
        }
      }
    } catch (error) {
      toast.error(error);
    } finally {
      setActinLoading(false);
    }
  };

  const refeshList = () => {
    getCustomers(0, q ? q : '', limit);
  };

  return (
    <>
      {/* <Stack direction="row" flexWrap={'wrap'} alignItems={'center'} mb={5}>
        <Box>
          <Typography as="h2" variant="h5">
            <Translations text="MENU.CUSTOMERS" />
          </Typography>
        </Box>

        <Box ml="auto">
          <Button variant="contained" onClick={newApplicantForm} sx={{ textTransform: 'initial' }}>
            <Icon icon="tdesign:plus" style={{ marginRight: '5px' }} width={28} />{' '}
            <Translations text="COMMON.ADD_NEW" />
          </Button>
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
            placeholder="Kunde"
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
            <Box>
              <Button variant="outlined" onClick={handleopendSideBar}>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width={18}
                  height={18}
                  viewBox="0 0 16 16"
                  style={{ marginRight: '5px' }}>
                  <path
                    fill="none"
                    stroke="currentColor"
                    strokeLinejoin="round"
                    d="M13 11H7.5M9 9l-2 2l2 2m.5 1.5h-6v-13H9m0 0V5h3.5M9 1.5L12.5 5m0 0v2.5"
                    strokeWidth={1}></path>
                </svg>
                <Translations text="IMPORT" /> <Translations text="MENU.CUSTOMERS" />
              </Button>
            </Box>
          </Stack>
        </Box>
      </Stack> */}

      <ModulKopf
        modul="kunden"
        titel="Kunden"
        untertitel="Privat- und Firmenkunden, Anschriften und Betreuung"
        aktionen={
          <Button
            size="small"
            variant="contained"
            onClick={newApplicantForm}
            sx={{ textTransform: 'initial' }}>
            <Icon icon="tdesign:plus" style={{ marginRight: '5px' }} width={22} />{' '}
            <Translations text="COMMON.ADD_NEW" />
          </Button>
        }
        werkzeuge={
          <>
            <Box>
              <TextField
                fullWidth
                size="small"
                placeholder="Suche: Name, Kunden-Nr., E-Mail …"
                value={searchQuery}
                onChange={handleSearchFilter}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault(); // kein Formular-Absenden
                    clearTimeout(sucheTimer.current); // Debounce überspringen
                    searchGlobal(e.target.value);
                  } else if (e.key === 'Escape') {
                    clearQueryFilter();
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
                        <IconButton size="small" onClick={() => searchGlobal()}>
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
                    <Icon icon="clarity:filter-line" style={{ marginRight: '8px' }} />
                    Filters{' '}
                    {Object.values(filters).length > 0 ? `(${Object.values(filters).length})` : ''}
                  </Button>
                </Box>
                <Box>
                  <Button variant="outlined" onClick={handleopendSideBar}>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width={20}
                      height={20}
                      viewBox="0 0 16 16"
                      style={{ marginRight: '5px' }}>
                      <path
                        fill="none"
                        stroke="currentColor"
                        strokeLinejoin="round"
                        d="M13 11H7.5M9 9l-2 2l2 2m.5 1.5h-6v-13H9m0 0V5h3.5M9 1.5L12.5 5m0 0v2.5"
                        strokeWidth={1}></path>
                    </svg>
                    <Translations text="IMPORT" /> <Translations text="MENU.CUSTOMERS" />
                  </Button>
                </Box>
              </Stack>
            </Box>
          </>
        }
      />

      <Paper sx={{ width: '100%', mb: 2, height: '60.5vh' }}>
        {/* <EnhancedTableToolbar numSelected={selected.length} /> */}
        <TableContainer ref={tableRef} sx={{ height: '61vh', overflowY: 'scroll' }}>
          <Table stickyHeader sx={{ minWidth: 750 }} aria-labelledby="tableTitle" size="small">
            <EnhancedTableHead
              numSelected={selected.length}
              order={order}
              orderBy={orderBy}
              onSelectAllClick={handleSelectAllClick}
              onRequestSort={handleRequestSort}
              rowCount={rows && rows?.length}
            />
            {!loading && (
              <TableBody>
                {rows &&
                  rows.map((row, index) => {
                    const isItemSelected = selected.includes(row.id);
                    const labelId = `enhanced-table-checkbox-${index}`;

                    return (
                      <TableRow
                        // hover
                        // onClick={(event) => handleClick(event, row.id)}
                        // role="checkbox"
                        aria-checked={isItemSelected}
                        tabIndex={-1}
                        key={row.id}
                        selected={isItemSelected}>
                        {/* <TableCell padding="checkbox">
                      <Checkbox
                        color="primary"
                        checked={isItemSelected}
                        inputProps={{
                          'aria-labelledby': labelId
                        }}
                      />
                    </TableCell> */}
                        <TableCell sx={{ padding: '8px 12px' }}>
                          <Typography
                            as="span"
                            variant="label2"
                            color={'primary.main'}
                            sx={{ position: 'relative', width: 'fit-content' }}>
                            <Link href={`/customers/${row?.userProfileId}/overview`}>
                              {row?.customerId}
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="12"
                                height="12"
                                viewBox="0 0 24 24"
                                style={{ position: 'absolute', top: '-5px', right: '-10px' }}>
                                <path
                                  fill="currentColor"
                                  d="M18 7.05a1 1 0 0 0-1-1L9 6a1 1 0 0 0 0 2h5.56l-8.27 8.29a1 1 0 0 0 0 1.42a1 1 0 0 0 1.42 0L16 9.42V15a1 1 0 0 0 1 1a1 1 0 0 0 1-1Z"
                                />
                              </svg>
                            </Link>
                          </Typography>
                        </TableCell>
                        <TableCell
                          align="left"
                          sx={{
                            padding: '8px 12px',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis'
                          }}>
                          {row?.profileId?.data?.firstName &&
                            row?.profileId?.data?.['@type'] === 'GENERAL' && (
                              <Stack direction={'row'} alignItems={'center'} gap={2}>
                                <Box
                                  sx={{
                                    background: '#f7f7f7',
                                    borderRadius: '50%',
                                    padding: '9px',
                                    width: '30px',
                                    height: '30px',
                                    display: 'flex',
                                    justifyContent: 'center',
                                    alignItems: 'center'
                                  }}>
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width={20.5}
                                    height={24}
                                    viewBox="0 0 448 512"
                                    style={{ color: 'rgb(138, 209, 23)' }}>
                                    <path
                                      fill="currentColor"
                                      d="M224 256c70.7 0 128-57.3 128-128S294.7 0 224 0S96 57.3 96 128s57.3 128 128 128m89.6 32h-16.7c-22.2 10.2-46.9 16-72.9 16s-50.6-5.8-72.9-16h-16.7C60.2 288 0 348.2 0 422.4V464c0 26.5 21.5 48 48 48h352c26.5 0 48-21.5 48-48v-41.6c0-74.2-60.2-134.4-134.4-134.4"></path>
                                  </svg>
                                </Box>
                                <Box>
                                  <Typography
                                    as="span"
                                    variant="label2"
                                    sx={{ display: 'inline !important' }}>
                                    {row?.profileId?.data?.salutation ? (
                                      row?.profileId?.data?.salutation === 'HERR' ? (
                                        <Translations text="COMMON.HERR" />
                                      ) : row?.profileId?.data?.salutation === 'FRAU' ? (
                                        <Translations text="COMMON.FRAU" />
                                      ) : (
                                        ''
                                      )
                                    ) : (
                                      ''
                                    )}{' '}
                                    {row?.profileId?.data?.firstName +
                                      ' ' +
                                      row?.profileId?.data?.lastName}
                                  </Typography>
                                </Box>
                              </Stack>
                            )}
                          {row?.profileId?.data?.company &&
                            row?.profileId?.data?.['@type'] === 'BUSINESS' && (
                              <Stack direction={'row'} alignItems={'center'} gap={2}>
                                <Box
                                  sx={{
                                    background: '#f7f7f7',
                                    borderRadius: '50%',
                                    padding: '9px',
                                    width: '40px',
                                    height: '40px',
                                    display: 'flex',
                                    justifyContent: 'center',
                                    alignItems: 'center'
                                  }}>
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width={32}
                                    height={32}
                                    viewBox="0 0 24 24"
                                    style={{ color: 'rgb(209, 107, 23)' }}>
                                    <path
                                      fill="currentColor"
                                      d="M8 6a1 1 0 1 1-2 0a1 1 0 0 1 2 0m-1 4a1 1 0 1 0 0-2a1 1 0 0 0 0 2m1 2a1 1 0 1 1-2 0a1 1 0 0 1 2 0m0 3a1 1 0 1 1-2 0a1 1 0 0 1 2 0m-1 4a1 1 0 1 0 0-2a1 1 0 0 0 0 2m7-3a1 1 0 1 0 0-2a1 1 0 0 0 0 2m3 0a1 1 0 1 0 0-2a1 1 0 0 0 0 2m0-3a1 1 0 1 0 0-2a1 1 0 0 0 0 2m-2-1a1 1 0 1 1-2 0a1 1 0 0 1 2 0m2-2a1 1 0 1 0 0-2a1 1 0 0 0 0 2m-2-1a1 1 0 1 1-2 0a1 1 0 0 1 2 0m-1-4v-.75A2.25 2.25 0 0 0 11.75 2h-6.5A2.25 2.25 0 0 0 3 4.25v16.5c0 .414.336.75.75.75h16.5a.75.75 0 0 0 .75-.75V7.25A2.25 2.25 0 0 0 18.75 5zm-9.5-.75a.75.75 0 0 1 .75-.75h6.5a.75.75 0 0 1 .75.75V5h-.25A2.25 2.25 0 0 0 10 7.25V20H4.5zM14.5 20v-1.5h2V20zm3.5-2.25a.75.75 0 0 0-.75-.75h-3.5a.75.75 0 0 0-.75.75V20h-1.5V7.25a.75.75 0 0 1 .75-.75h6.5a.75.75 0 0 1 .75.75V20H18z"></path>
                                  </svg>
                                </Box>
                                <Box>
                                  <Typography
                                    as="span"
                                    variant="label2"
                                    sx={{ display: 'inline !important' }}>
                                    {row?.profileId?.data?.company}
                                  </Typography>
                                </Box>
                              </Stack>
                            )}
                        </TableCell>
                        <TableCell align="left" sx={{ padding: '8px 12px' }}>
                          <Stack
                            onClick={(e) => handleContactClick(row._id, e)}
                            direction={'row'}
                            alignItems={'center'}
                            gap={2}
                            sx={{
                              cursor: 'pointer',
                              '&:hover': { color: theme.palette.primary.main }
                            }}>
                            {checkContactType(row?.profileId?.data?.contacts, 'EMAIL') && (
                              <Typography
                                as="p"
                                // href={`mailto:${row.email}`}
                                variant="label2"
                                sx={{
                                  cursor: 'pointer',
                                  color: 'inherit'
                                  // '&:hover': { color: theme.palette.primary.main }
                                }}>
                                <Icon icon="line-md:email" width="25" height="25" />
                              </Typography>
                            )}
                            {(checkContactType(row?.profileId?.data?.contacts, 'MOBILE') ||
                              checkContactType(row?.profileId?.data?.contacts, 'TELEPHONE')) && (
                              <Typography
                                as="p"
                                // href={`tel:${row.phone}`}
                                variant="label2"
                                sx={{
                                  cursor: 'pointer',
                                  color: 'inherit'
                                  // '&:hover': { color: theme.palette.primary.main }
                                }}>
                                <Icon icon="line-md:phone" width="25" height="25" />
                              </Typography>
                            )}
                          </Stack>

                          {(checkContactType(row?.profileId?.data?.contacts, 'EMAIL') ||
                            checkContactType(row?.profileId?.data?.contacts, 'MOBILE')) && (
                            <Box>
                              <Menu
                                id={`b-${row._id}`}
                                anchorEl={anchorElContact[row._id]}
                                open={Boolean(anchorElContact[row._id])}
                                onClose={(e) => handleContactClose(row._id, e)}
                                MenuListProps={{
                                  'aria-labelledby': 'basic-button'
                                }}>
                                {checkContactType(row?.profileId?.data?.contacts, 'EMAIL') && (
                                  <MenuItem
                                    sx={{ display: 'flex', justifyContent: 'space-between' }}
                                    onClick={(e) => {
                                      handleActionClose(row._id, e);
                                    }}>
                                    <Link
                                      href={`mailto:${checkContactType(row?.profileId?.data?.contacts, 'EMAIL')?.value}`}
                                      style={{ display: 'block' }}>
                                      <Icon
                                        icon="carbon:email"
                                        width="18"
                                        height="18"
                                        style={{ marginRight: '5px' }}
                                      />

                                      {
                                        checkContactType(row?.profileId?.data?.contacts, 'EMAIL')
                                          ?.value
                                      }
                                    </Link>
                                    <IconButton
                                      onClick={() =>
                                        handleCopy(
                                          checkContactType(row?.profileId?.data?.contacts, 'EMAIL')
                                            ?.value,
                                          'email'
                                        )
                                      }
                                      size="small"
                                      style={{ marginLeft: '15px' }}>
                                      <Icon
                                        icon={copied ? 'mdi:check' : 'mdi:content-copy'}
                                        width="18"
                                        height="18"
                                      />
                                    </IconButton>{' '}
                                  </MenuItem>
                                )}
                                {checkContactType(row?.profileId?.data?.contacts, 'MOBILE') && (
                                  <MenuItem
                                    sx={{ display: 'flex', justifyContent: 'space-between' }}
                                    onClick={(e) => {
                                      handleActionClose(row.id, e);
                                    }}>
                                    <Link
                                      href={`tel:${removeSpace(checkContactType(row?.profileId?.data?.contacts, 'MOBILE')?.value)}`}
                                      style={{ display: 'block' }}>
                                      <Icon
                                        icon="ant-design:mobile-outlined"
                                        width="18"
                                        height="18"
                                        style={{ marginRight: '5px' }}
                                      />

                                      {checkContactType(row?.profileId?.data?.contacts, 'MOBILE')
                                        ? formatPhoneNumber(
                                            checkContactType(
                                              row?.profileId?.data?.contacts,
                                              'MOBILE'
                                            )?.value
                                          )
                                        : ''}
                                    </Link>
                                    <IconButton
                                      onClick={() =>
                                        handleCopy(
                                          checkContactType(row?.profileId?.data?.contacts, 'MOBILE')
                                            ?.value,
                                          'phone'
                                        )
                                      }
                                      size="small"
                                      style={{ marginLeft: '15px' }}>
                                      <Icon
                                        icon={copiedPhone ? 'mdi:check' : 'mdi:content-copy'}
                                        width="18"
                                        height="18"
                                      />
                                    </IconButton>
                                  </MenuItem>
                                )}
                                {checkContactType(row?.profileId?.data?.contacts, 'TELEPHONE') && (
                                  <MenuItem
                                    sx={{ display: 'flex', justifyContent: 'space-between' }}
                                    onClick={(e) => {
                                      handleActionClose(row.id, e);
                                    }}>
                                    <Link
                                      href={`tel:${removeSpace(checkContactType(row?.profileId?.data?.contacts, 'TELEPHONE')?.value)}`}
                                      style={{ display: 'block' }}>
                                      <Icon
                                        icon="tabler:phone"
                                        width="18"
                                        height="18"
                                        style={{ marginRight: '5px' }}
                                      />

                                      {checkContactType(row?.profileId?.data?.contacts, 'TELEPHONE')
                                        ? formatPhoneNumber(
                                            checkContactType(
                                              row?.profileId?.data?.contacts,
                                              'TELEPHONE'
                                            )?.value
                                          )
                                        : ''}
                                    </Link>
                                    <IconButton
                                      onClick={() =>
                                        handleCopy(
                                          checkContactType(
                                            row?.profileId?.data?.contacts,
                                            'TELEPHONE'
                                          )?.value,
                                          'telephone'
                                        )
                                      }
                                      size="small"
                                      style={{ marginLeft: '15px' }}>
                                      <Icon
                                        icon={copiedTelephone ? 'mdi:check' : 'mdi:content-copy'}
                                        width="18"
                                        height="18"
                                      />
                                    </IconButton>
                                  </MenuItem>
                                )}
                                {checkContactType(row?.profileId?.data?.contacts, 'FAX') && (
                                  <MenuItem
                                    sx={{ display: 'flex', justifyContent: 'space-between' }}
                                    onClick={(e) => {
                                      handleActionClose(row.id, e);
                                    }}>
                                    <Typography>
                                      <Icon
                                        icon="material-symbols-light:fax-outline"
                                        width="20"
                                        height="20"
                                        style={{ marginRight: '5px' }}
                                      />

                                      {
                                        checkContactType(row?.profileId?.data?.contacts, 'FAX')
                                          ?.value
                                      }
                                    </Typography>
                                    <IconButton
                                      onClick={() =>
                                        handleCopy(
                                          checkContactType(row?.profileId?.data?.contacts, 'FAX')
                                            ?.value,
                                          'fax'
                                        )
                                      }
                                      size="small"
                                      style={{ marginLeft: '15px' }}>
                                      <Icon
                                        icon={copiedPhone ? 'mdi:check' : 'mdi:content-copy'}
                                        width="18"
                                        height="18"
                                      />
                                    </IconButton>
                                  </MenuItem>
                                )}
                                {checkContactType(row?.profileId?.data?.contacts, 'WEBSITE') && (
                                  <MenuItem
                                    sx={{ display: 'flex', justifyContent: 'space-between' }}
                                    onClick={(e) => {
                                      handleActionClose(row.id, e);
                                    }}>
                                    <Link
                                      href={`${checkContactType(row?.profileId?.data?.contacts, 'WEBSITE')?.value}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      style={{
                                        display: 'block',
                                        maxWidth: '300px',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        whiteSpace: 'nowrap'
                                      }}>
                                      <Icon
                                        icon="solar:link-outline"
                                        width="18"
                                        height="18"
                                        style={{ marginRight: '5px' }}
                                      />

                                      {
                                        checkContactType(row?.profileId?.data?.contacts, 'WEBSITE')
                                          ?.value
                                      }
                                    </Link>

                                    <IconButton
                                      onClick={() =>
                                        handleCopy(
                                          checkContactType(
                                            row?.profileId?.data?.contacts,
                                            'WEBSITE'
                                          )?.value,
                                          'website'
                                        )
                                      }
                                      size="small"
                                      style={{ marginLeft: '15px' }}>
                                      <Icon
                                        icon={copiedWebsite ? 'mdi:check' : 'mdi:content-copy'}
                                        width="18"
                                        height="18"
                                      />
                                    </IconButton>
                                  </MenuItem>
                                )}
                              </Menu>
                            </Box>
                          )}
                        </TableCell>
                        <TableCell align="left" sx={{ padding: '8px 12px', width: '130px' }}>
                          {row?.profileId?.data?.['@type'] ? (
                            <Typography
                              as="p"
                              variant="label2"
                              className={
                                row?.profileId?.data?.['@type'] === 'GENERAL'
                                  ? 'custumer-type-chip custumer-type-chip-general'
                                  : 'custumer-type-chip custumer-type-chip-business'
                              }>
                              {row?.profileId?.data?.['@type'] === 'GENERAL'
                                ? 'Privatkunde'
                                : 'Geschäftskunde'}
                            </Typography>
                          ) : (
                            '-'
                          )}
                        </TableCell>
                        <TableCell align="left" sx={{ padding: '8px 12px' }}>
                          {row?.profileId?.data?.addresses &&
                          row?.profileId?.data?.addresses.length > 0 ? (
                            <>
                              {row?.profileId?.data?.addresses.find(
                                (item) => item.isMain === true
                              ) ? (
                                <Tooltip
                                  placement="top"
                                  title={formatAddress2(
                                    row?.profileId?.data?.addresses.find(
                                      (item) => item.isMain === true
                                    )
                                  )}>
                                  <Typography
                                    as="p"
                                    variant="label2"
                                    sx={{
                                      whiteSpace: 'nowrap',
                                      overflow: 'hidden',
                                      textOverflow: 'ellipsis',
                                      width: '180px'
                                    }}>
                                    {formatAddress2(
                                      row?.profileId?.data?.addresses.find(
                                        (item) => item.isMain === true
                                      )
                                    )}
                                  </Typography>
                                </Tooltip>
                              ) : (
                                <Tooltip
                                  placement="top"
                                  title={formatAddress2(row?.profileId?.data?.addresses[1] ?? {})}>
                                  <Typography
                                    as="p"
                                    variant="label2"
                                    sx={{
                                      whiteSpace: 'nowrap',
                                      overflow: 'hidden',
                                      textOverflow: 'ellipsis',
                                      width: '180px'
                                    }}>
                                    {formatAddress2(row?.profileId?.data?.addresses[1] ?? {})}
                                  </Typography>
                                </Tooltip>
                              )}
                            </>
                          ) : (
                            '-'
                          )}
                        </TableCell>

                        <TableCell align="center" sx={{ padding: '8px 12px' }}>
                          <Typography as="p" variant="label2" width={'fit-content'}>
                            {row?.profileId?.data?.monthlyIncome ? (
                              <>
                                {FormatNumber(row?.profileId?.data?.monthlyIncome)}{' '}
                                {configs.currency}
                              </>
                            ) : (
                              '-'
                            )}
                          </Typography>
                        </TableCell>
                        <TableCell align="left" sx={{ padding: '8px 12px' }}>
                          {!row?.profileId?.data?.mediator ? (
                            '-'
                          ) : (
                            <>
                              {user?.role === 'OWNER' ||
                              user.roleId === row?.profileId?.data?.mediator ? (
                                <Link
                                  style={{ color: theme?.palette?.primary?.main }}
                                  href={
                                    user.roleId === row?.profileId?.data?.mediator
                                      ? `/profile`
                                      : `/partner/${row?.profileId?.data?.mediator}/details`
                                  }>
                                  <Typography
                                    as="p"
                                    variant="label3"
                                    color={'inherit'}
                                    width={'fit-content'}>
                                    {row?.mediatorFirstName || ''} {row?.mediatorLastName || ''}
                                  </Typography>
                                </Link>
                              ) : (
                                <Typography
                                  as="p"
                                  variant="label3"
                                  color={'inherit'}
                                  width={'fit-content'}>
                                  {row?.mediatorFirstName || ''} {row?.mediatorLastName || ''}
                                </Typography>
                              )}
                            </>
                          )}
                        </TableCell>
                        <TableCell align="left" sx={{ padding: '8px 12px' }}>
                          {!row?.updatedAt ? (
                            '-'
                          ) : (
                            <CustomeToolTip
                              title={
                                <DateTimelineTooltip
                                  createdAt={row?.createdAt}
                                  updatedAt={row?.updatedAt}
                                />
                              }
                              placement="top">
                              <Typography as="p" variant="label2" width={'fit-content'}>
                                {dateFormat(row?.updatedAt)}{' '}
                              </Typography>
                            </CustomeToolTip>
                          )}
                        </TableCell>
                        <TableCell
                          align="left"
                          sx={{
                            position: 'sticky',
                            right: 0,
                            // zIndex: 88,
                            backgroundColor: '#fff',
                            padding: 0,
                            paddingRight: '0 !important'
                          }}>
                          <>
                            <Stack
                              direction="row"
                              alignItems="center"
                              sx={{ padding: '6px', boxShadow: '-4px 0px 6px rgba(0,0,0,0.2)' }}>
                              <Link href={`/customers/${row?.userProfileId}/overview`}>
                                <IconButton>
                                  <Icon icon="tabler:edit" />
                                </IconButton>
                              </Link>
                              <IconButton
                                id="basic-button"
                                onClick={(e) => handleActionMenuClick(row?._id, e)}>
                                <Icon icon="bi:three-dots-vertical" />
                              </IconButton>
                              <Menu
                                id={`b-${row?._id}`}
                                anchorEl={anchorElMenu[row?._id]}
                                open={Boolean(anchorElMenu[row?._id])}
                                onClose={(e) => handleActionMenuClose(row?._id, e)}
                                MenuListProps={{
                                  'aria-labelledby': 'basic-button'
                                }}>
                                <MenuItem
                                  sx={{ color: '#f00', paddingLeft: '0.6rem' }}
                                  onClick={(e) => {
                                    setActiveRow(row);
                                    handleOpenDeleteConfirmation(true);
                                    handleActionMenuClose(row?._id, e);
                                  }}>
                                  <Icon
                                    icon="tabler:trash"
                                    width="18px"
                                    height="18px"
                                    style={{ marginRight: '8px' }}
                                  />{' '}
                                  Delete
                                </MenuItem>
                              </Menu>
                            </Stack>
                          </>
                        </TableCell>
                      </TableRow>
                    );
                  })}
              </TableBody>
            )}

            {loading && (
              <TableBody>
                <TableRow height={'100%'}>
                  <TableCell colSpan={10} sx={{ height: '65vh', textAlign: 'center' }}>
                    <Stack
                      direction="row"
                      justifyContent="center"
                      alignItems="center"
                      sx={{ height: '100%' }} // Ensures full height inside the cell
                    >
                      <CircularProgress />
                    </Stack>
                  </TableCell>
                </TableRow>
              </TableBody>
            )}
          </Table>
        </TableContainer>
        <Backdrop open={actionLoading} sx={{ zIndex: 1000 }}>
          <CircularProgress />
        </Backdrop>
        <ToastContainer position="bottom-left" />
        <TablePagination
          labelRowsPerPage={<Translations text="COMMON.ROW_PER_PAGE" />}
          labelDisplayedRows={({ from, to, count }) =>
            `${from} - ${to} von ${count === -1 ? `more than ${to}` : count}`
          }
          rowsPerPageOptions={[10, 20, 30, 50]}
          component="div"
          count={totalRow}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          sx={{
            background: '#f6f6f7',
            boxShadow: '0 1px 6px rgba(0, 0, 0, .2)'
          }}
        />
      </Paper>

      <MuiDrawer open={filterSideBar} onClose={closeFilterSideBAr}>
        <ModalHeader title="Filters" close={closeFilterSideBAr} />
        <Box>
          <CustomerFilters
            setFilters={handleFilter}
            close={closeFilterSideBAr}
            filters={filters}
            setFilterSideBar={setFilterSideBar}
            partners={partners}
            setPartners={setPartners}
          />
        </Box>
      </MuiDrawer>

      <Drawer
        anchor="right"
        open={sideDrawer}
        onClose={newApplicantForm}
        sx={{
          '& .MuiDrawer-paper': { width: { xs: 350, sm: 450 }, padding: '1rem 1rem 2rem 1rem' }
        }}>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          marginBottom="1rem">
          <Box>
            <Typography as="p" variant="body2">
              <Translations text="APPLICANT_FORM.BASIC_INFORMATION" />
            </Typography>
          </Box>
          <Box>
            <IconButton onClick={newApplicantForm}>
              <Icon icon="carbon:close" />
            </IconButton>
          </Box>
        </Stack>
        <LeadForm close={newApplicantForm} reload={setReload} />
      </Drawer>

      <DialogAlert
        title="Sind Sie sicher, dass Sie dies löschen wollen?"
        subtitle={
          'Dies ist eine irreversible Aktion, wenn Sie diese löschen, können Sie sie nicht wiederherstellen.'
        }
        open={deleteConfermation}
        close={() => handleOpenDeleteConfirmation(false)}
        primaryBtnText={'WEITER'}
        action={() => deleteCustomer(activeRow?._id)}
      />
      <MuiDrawer open={opendSideBar} onClose={handleClosedSideBar}>
        <Stack direction={'row'} alignItems={'center'}>
          <Box>
            <Typography as="p" variant="h6">
              <Translations text="IMPORT" /> <Translations text="MENU.CUSTOMERS" />
            </Typography>
          </Box>
          <Box ml="auto">
            <CloseBtn close={handleClosedSideBar} />
          </Box>
        </Stack>
        <Box mt={10}>
          <CustomerImported reload={setReload} close={handleClosedSideBar} />
        </Box>
      </MuiDrawer>
      <Modal open={pc24Modal} onClose={handlePc24Close} size="large">
        <Box sx={modalStyle}>
          <Stack
            direction={'row'}
            alignItems={'center'}
            justifyContent={'space-between'}
            px={3}
            pl={'2rem'}
            py={4}
            mb={'2.5rem'}
            // borderBottom={'1px solid #ccc'}
            boxShadow={'0px 2px 5px 0px #f2f2f2'}>
            <Typography variant="h6">{selectedType?.modalTitle}</Typography>
            <IconButton size="small" onClick={handlePc24Close}>
              <svg xmlns="http://www.w3.org/2000/svg" width={25} height={25} viewBox="0 0 20 20">
                <path
                  fill="currentColor"
                  d="M2.93 17.07A10 10 0 1 1 17.07 2.93A10 10 0 0 1 2.93 17.07m1.41-1.41A8 8 0 1 0 15.66 4.34A8 8 0 0 0 4.34 15.66m9.9-8.49L11.41 10l2.83 2.83l-1.41 1.41L10 11.41l-2.83 2.83l-1.41-1.41L8.59 10L5.76 7.17l1.41-1.41L10 8.59l2.83-2.83z"></path>
              </svg>
            </IconButton>
          </Stack>
          {selectedType?.id === 'PC24' && (
            <Box mt={5} px={'2rem'} pb={'2rem'}>
              <FormControl
                variant="standard"
                fullWidth
                sx={{ marginBottom: '1.5rem' }}
                error={isSubmitted && !Boolean(selectedIntegration)}>
                <Typography as="p" variant="label1" mb={2}>
                  Integration auswählen
                </Typography>

                <Select
                  // variant="standared"
                  value={selectedIntegration}
                  onChange={(e) => setSelectedIntegration(e.target.value)}
                  sx={{
                    '& .MuiSelect-select:focus': {
                      background: 'unset'
                    }
                  }}>
                  {integrationLoading && (
                    <MenuItem>
                      <Stack direction={'row'} alignItems={'center'} justifyContent={'center'}>
                        <CircularProgress />
                      </Stack>
                    </MenuItem>
                  )}
                  {!integrationLoading &&
                    integrations.map((option, index) => (
                      <MenuItem value={option?._id} key={option?._id}>
                        {option?.name}
                        <span style={{ fontSize: '12px', marginLeft: '8px' }}>
                          ({option?.value})
                        </span>
                      </MenuItem>
                    ))}
                </Select>
                {isSubmitted && !Boolean(selectedIntegration) && (
                  <FormHelperText error>
                    <Translations text="ERRORS.FEILD_REQUIRED" />
                  </FormHelperText>
                )}
              </FormControl>
              <FormControl fullWidth mt={4} error={!Boolean(integrationInputValue)}>
                <Stack direction={'row'} alignItems={'center'} gap={2} mb={2}>
                  <Typography as="p" variant="label1">
                    Action Ref Id
                  </Typography>
                  <Box>
                    <Tooltip
                      placement="top"
                      title={
                        <Image
                          src={RefImage}
                          width={250}
                          height={200}
                          style={{ width: '100%' }}
                          alt="exaple arf number "
                          priority
                        />
                      }>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width={16}
                        height={16}
                        viewBox="0 0 24 24">
                        <g
                          fill="none"
                          stroke="currentColor"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}>
                          <circle cx={12} cy={12} r={10}></circle>
                          <path d="M12 16v-4m0-4h.01"></path>
                        </g>
                      </svg>
                    </Tooltip>
                  </Box>
                </Stack>
                <TextField
                  variant="standard"
                  placeholder="RK-6573826"
                  value={integrationInputValue}
                  onChange={(e) => setIntegrationInputValue(e.target.value)}
                  error={isSubmitted && !Boolean(integrationInputValue)}
                  helperText={
                    isSubmitted &&
                    !Boolean(integrationInputValue) && <Translations text="ERRORS.FEILD_REQUIRED" />
                  }
                />
              </FormControl>
              <Box mt={'3.5rem'}>
                <Stack direction={'row'} justifyContent={'flex-end'} gap={4}>
                  <Button variant="outlined" error onClick={handlePc24Close}>
                    <Translations text="COMMON.CANCEL" />
                  </Button>
                  <Button variant="contained" onClick={importPc24Customer}>
                    Importieren
                    {formLoading && (
                      <CircularProgress size={18} sx={{ color: '#fff', marginLeft: '10px' }} />
                    )}
                  </Button>
                </Stack>
              </Box>
            </Box>
          )}
          {selectedType?.id === 'BD' && (
            <Box mt={5} px={'2rem'} pb={'2rem'}>
              <FormControl fullWidth mt={4} error={!Boolean(integrationInputValue)}>
                <Stack direction={'row'} alignItems={'center'} gap={2} mb={2}>
                  <Typography as="p" variant="label1" className="required">
                    Kunden-Id
                  </Typography>
                  <Box></Box>
                </Stack>
                <TextField
                  variant="standard"
                  placeholder="5001859386"
                  value={integrationInputValue}
                  onChange={(e) => setIntegrationInputValue(e.target.value)}
                  error={isSubmitted && !Boolean(integrationInputValue)}
                  helperText={
                    isSubmitted &&
                    !Boolean(integrationInputValue) && <Translations text="ERRORS.FEILD_REQUIRED" />
                  }
                />
              </FormControl>
              <Box mt={'3.5rem'}>
                <Stack direction={'row'} justifyContent={'flex-end'} gap={4}>
                  <Button variant="outlined" error onClick={handlePc24Close}>
                    <Translations text="COMMON.CANCEL" />
                  </Button>
                  <Button variant="contained" onClick={importBDCustomer}>
                    Importieren
                    {formLoading && (
                      <CircularProgress size={18} sx={{ color: '#fff', marginLeft: '10px' }} />
                    )}
                  </Button>
                </Stack>
              </Box>
            </Box>
          )}
        </Box>
      </Modal>
    </>
  );
};

export default CustomerList;

const headCells = [
  {
    id: 'customerId',
    numeric: false,
    sorting: false,
    disablePadding: false,
    label: 'Customer ID',
    width: '80px',
    position: {}
  },
  {
    id: 'firstName',
    numeric: false,
    sorting: false,
    disablePadding: false,
    label: ' Kunde',
    width: '150px',
    position: {}
  },
  {
    id: 'email',
    numeric: false,
    sorting: false,
    disablePadding: false,
    label: (
      <>
        <Translations text="COMMON.CONTACT" />
      </>
    ),
    width: '100px',
    position: {}
  },
  {
    id: '@type',
    numeric: false,
    sorting: false,
    disablePadding: false,
    label: <Translations text="COMMON.TYPE" />,
    width: '130px',
    position: {}
  },
  {
    id: 'address',
    numeric: false,
    sorting: false,
    disablePadding: false,
    label: <Translations text="COMMON.ADDRESS.ADDRESS" />,
    width: '180px',
    position: {}
  },
  {
    id: 'monthlyIncome',
    numeric: false,
    sorting: false,
    disablePadding: false,
    label: <Translations text="APPLICANT_FORM.MONTHLY_INCOME" />,
    width: '230px',
    position: {}
  },

  {
    id: 'mediator',
    numeric: false,
    sorting: false,
    disablePadding: false,
    label: <Translations text="CUSTOMERS.OVERVIEW.BROKER" />,
    width: '100px',
    position: {}
  },
  {
    id: 'updatedAt',
    numeric: false,
    sorting: false,
    disablePadding: false,
    label: <Translations text="COMMON.UPDATED_AT" />,
    width: '100px',
    position: {}
  },
  {
    id: 'action',
    numeric: false,
    sorting: false,
    disablePadding: false,
    label: <Translations text="COMMON.ACTION" />,
    width: '40px',
    position: {
      position: 'sticky',
      right: 0,
      top: 0,
      zIndex: 90
      // backgroundColor: '#fff'
    }
  }
];

function EnhancedTableHead(props) {
  const { onSelectAllClick, order, orderBy, numSelected, rowCount, onRequestSort } = props;
  const createSortHandler = (property) => (event) => {
    onRequestSort(event, property);
  };

  return (
    <TableHead>
      <TableRow>
        {headCells.map((headCell) => (
          <TableCell
            sx={{
              ...headCell.position,
              width: headCell.width,
              padding: '8px 12px',
              whiteSpace: 'nowrap'
            }}
            key={headCell.id}
            align={'left'}
            sortDirection={orderBy === headCell.id && headCell.sorting ? order : false}>
            {headCell.label}
          </TableCell>
        ))}
      </TableRow>
    </TableHead>
  );
}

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
        let match = partners.find((partner) => partner?.id === roleId);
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
                    filter === 'type' ? (
                      filters.type === 'GENERAL' ? (
                        <Translations text="CUSTOMERS.PRIVATE_CUSTOMER" />
                      ) : (
                        <Translations text="CUSTOMERS.BUSINSS_CUSTOMER" />
                      )
                    ) : filter === 'mediator' ? (
                      getAdvisorName(filters[filter])
                    ) : (
                      filters[filter]
                    )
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
                    {filter === 'type' ? (
                      filters.type === 'GENERAL' ? (
                        <Translations text="CUSTOMERS.PRIVATE_CUSTOMER" />
                      ) : (
                        <Translations text="CUSTOMERS.BUSINSS_CUSTOMER" />
                      )
                    ) : filter === 'mediator' ? (
                      getAdvisorName(filters[filter])
                    ) : (
                      filters[filter]
                    )}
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
                    filter === 'type' ? (
                      filters.type === 'GENERAL' ? (
                        <Translations text="CUSTOMERS.PRIVATE_CUSTOMER" />
                      ) : (
                        <Translations text="CUSTOMERS.BUSINSS_CUSTOMER" />
                      )
                    ) : filter === 'mediator' ? (
                      getAdvisorName(filters[filter])
                    ) : (
                      filters[filter]
                    )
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
                    {filter === 'type' ? (
                      filters.type === 'GENERAL' ? (
                        <Translations text="CUSTOMERS.PRIVATE_CUSTOMER" />
                      ) : (
                        <Translations text="CUSTOMERS.BUSINSS_CUSTOMER" />
                      )
                    ) : filter === 'mediator' ? (
                      getAdvisorName(filters[filter])
                    ) : (
                      filters[filter]
                    )}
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
