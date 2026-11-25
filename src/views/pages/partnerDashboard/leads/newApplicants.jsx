import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { Icon } from '@iconify/react';
import { debounce } from 'lodash';
import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Drawer,
  FormControl,
  IconButton,
  InputLabel,
  Menu,
  MenuItem,
  Select,
  Stack,
  Tooltip,
  Typography,
  useTheme,
  ToggleButton,
  ToggleButtonGroup,
  CircularProgress,
  Backdrop,
  Skeleton
} from '@mui/material';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import TableSortLabel from '@mui/material/TableSortLabel';
import Toolbar from '@mui/material/Toolbar';
import Paper from '@mui/material/Paper';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
// import Switch from '@mui/material/Switch';

import { visuallyHidden } from '@mui/utils';
import Translations from '@/layouts/components/Translations';
import {
  buildTree,
  colorCode,
  dateFormat,
  finPurposeTypeMap,
  formatPhoneNumber,
  getContrastColor
} from '@/utils/hepler';
import CreateLoan from '@/views/components/forms/CreateLoan';
import {
  archiveLoanApp,
  deleteLoanApp,
  exportToEuropaceApi,
  loanApplicationApi,
  undoArchiveLoanApp,
  loanApplicationKanbanViewApi,
  visibilityLoanApp
} from '@/services/api/private';
import { ToastContainer, toast } from 'react-toastify';
import ExportToEuropace from '@/views/components/forms/ExportToEuropace';
import { useRouter } from 'next/router';
import { filter, over } from 'lodash';
import LocalServices from '@/services/LocalServices';
import ReAssignAgent from '@/views/components/forms/ReAssignAgent';
import SideBarHeader from '@/views/components/SideBarHeader';
import DialogAlert from '@/views/components/DialogAlert';
import { createCustomer } from '@/services/api/private/Customer';
import LeadForm from '@/views/components/forms/LeadForm';
import moment from '@/utils/momentWithLocale';
import LoanListHeader from './LoanListHeader';
import KanbanBoard from '../../kanban/KanbanBoard';
import StageChange from '@/views/components/forms/StageChange';
import { LoanAppStagesEnum } from '@/utils/LoanAppEnums';
import configs from '@/configs/config';
import DateTimelineTooltip from '@/views/components/molecules/DateTimelineTooltip';
import { CustomeToolTip } from '@/@core/components/styledComponents';
import MuiDrawer from '@/views/components/Cards/MuiDrawer';
import ExportToProhyp from '@/views/components/Intigrations/prohyp/export/ExportToProhyp';
import DuplicateCase from '../../easybaufi/DuplicateCase';
import BaufiToCredit from '../../easybaufi/BaufiToCredit';
import ModulKopf from '@/moduleNativ/gemeinsam/ModulKopf';

const NewApplicants = ({ customers, partners, setRefetchCustomer }) => {
  const theme = useTheme();
  const [loading, setLoading] = useState(true);
  const [appLoading, setAppLoading] = useState(true);
  const [viewLoading, setViewLoading] = useState(false);
  const [totalRow, setTotalRow] = useState(0);
  const route = useRouter();
  const { q, limit, view, add } = route.query;
  const [reload, setReload] = useState(false);
  // const [sideDrawer, setSideDrawer] = useState(false);
  const [anchorEl, setAnchorEl] = React.useState({});
  const [anchorElContact, setAnchorElContact] = React.useState({});
  const [activeRow, setActiveRow] = useState(null);
  const [exportSideBar, setExportSideBar] = useState(false);
  const [prohypExportSideBar, setProhypExportSideBar] = useState(false);
  const [filters, setFilters] = useState({});
  const [reassignAgent, setReassignAgent] = useState(false);
  const [stageChange, setStageChange] = useState(false);
  const [duplicateSideBar, setDuplicateSideBar] = useState(false);
  const [moveToEasyCreditSideBar, setMoveToEasyCreditSideBar] = useState(false);
  const [deleteConfermation, setDeleteConfermation] = useState(false);
  const [order, setOrder] = React.useState('desc');
  const [orderBy, setOrderBy] = React.useState('caseId');
  const [selected, setSelected] = React.useState([]);
  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(25);
  const [rows, setRows] = React.useState([]);
  const [alignment, setAlignment] = React.useState('listView');
  const [savingLoading, setSavingLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const tableRef = useRef(null);
  const [cachedPages, setCachedPages] = useState({}); // Cache fetched pages
  const sideDrawer = add === 'application';

  const handleCopy = (row, type) => {
    if (row?.email && type === 'email') {
      navigator.clipboard.writeText(row?.email);
      setCopied(true);
      setTimeout(() => {
        setCopied(false);
      }, 1500);
    }
    if (row?.phone && type === 'phone') {
      navigator.clipboard.writeText(row?.phone);
      setCopiedPhone(true);
      setTimeout(() => {
        setCopiedPhone(false);
      }, 1500);
    }
  };

  const handleChange = (event, newAlignment) => {
    setAlignment(newAlignment);
    if (newAlignment === 'listView') {
      route.push('/easybaufi?view=list');
    } else {
      route.push('/easybaufi?view=board');
    }
    setViewLoading(true);
  };

  const handleActionClick = (id, event) => {
    setAnchorEl((prev) => ({ ...prev, [id]: event.currentTarget }));
  };
  const handleActionClose = (id) => {
    setAnchorEl((prev) => ({ ...prev, [id]: null }));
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
  const handleDuplicateSideBarClose = (v) => {
    setActiveRow(null);
    setDuplicateSideBar(false);
  };
  const handleMoveToEasyCreditSideBarClose = (v) => {
    setActiveRow(null);
    setMoveToEasyCreditSideBar(false);
  };

  const handleRequestSort = (event, property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const handleSelectAllClick = (event) => {
    if (event.target.checked) {
      const newSelected = rows.map((n) => n.id);
      setSelected(newSelected);
      return;
    }
    setSelected([]);
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
    if (cachedPages[newPage]) {
      // If data for the page exists, use it instead of fetching
      setRows(cachedPages[newPage]);
    } else {
      getApplications(newPage);
    }
    if (tableRef.current) {
      tableRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value));
    setPage(0);
    setCachedPages({});
    let path = route.pathname;
    let query = route.query;
    // route.push(path, { query: { ...query, limit: parseInt(event.target.value) } });
    route.push({
      pathname: route.pathname,
      query: {
        ...route.query,
        limit: parseInt(event.target.value)
      }
    });
  };

  // Avoid a layout jump when reaching the last page with empty rows.
  const emptyRows = page > 0 ? Math.max(0, (1 + page) * rowsPerPage - rows.length) : 0;

  const getApplications = async (p) => {
    setAppLoading(true);

    try {
      const sentFilters =
        Object.keys(filters).length > 0
          ? Object.entries(filters).reduce((acc, [key, value]) => {
              if (key === 'advisor' && value?.includes?.('All')) {
                acc[key] = [];
              } else {
                acc[key] = value;
              }
              return acc;
            }, {})
          : {};

      loanApplicationApi(p + 1, q, sentFilters, limit ?? rowsPerPage)
        .then((res) => {
          if (res && res.success) {
            setRows(res?.data?.applications?.docs);
            setTotalRow(res?.data?.applications?.totalDocs);
            setCachedPages((prevCache) => ({ ...prevCache, [p]: res?.data?.applications?.docs }));
            setTimeout(() => {
              setViewLoading(false);
              setAppLoading(false);
            }, 500);
          }
        })
        .catch(() => {
          toast.error('Failed to fetch applications', {
            position: toast.POSITION.BOTTOM_LEFT
          });
        });
    } catch (error) {
      setViewLoading(false);
      console.log(error);
      setAppLoading(false);
      toast.error('Somthing went wrong', {
        position: toast.POSITION.BOTTOM_LEFT
      });
    }
  };

  const archiveApp = async (id) => {
    setLoading(true);
    try {
      let res = await archiveLoanApp(id);
      if (res && res.success) {
        setLoading(false);
        setReload(true);
        toast.success('Successfully archive the loan application');
      } else {
        toast.error('Failed to archive loan application');
      }
    } catch (error) {
      toast.error(error);
    }
  };

  const deleteApp = async (id) => {
    setLoading(true);
    try {
      let res = await deleteLoanApp(id);
      if (res && res.success) {
        setDeleteConfermation(false);
        setLoading(false);
        setReload(true);
        toast.success('Successfully deleted the loan application');
      } else {
        setLoading(false);

        toast.error('Failed to delete loan application');
      }
    } catch (error) {
      setLoading(false);
      toast.error(error);
    }
  };

  const createNewCustomer = async (row) => {
    let customer = {
      firstName: row?.firstName,
      lastName: row?.lastName,
      addresses: [
        {
          type: 'FERIENHAUS',
          address1: row?.address?.houseNo,
          street: row?.address?.street,
          city: row?.address?.ort,
          zipCode: row?.address?.plz,
          country: row?.address?.country,
          isMain: true
        }
      ]
    };
    setLoading(true);
    try {
      let res = await createCustomer({ customer, appId: row?.id });

      if (res && res.success) {
        route.push(`/customers/${res?.data?.customer?._id}/overview`);
        setLoading(false);
      } else {
        toast.error('Failed to create customer');
      }
    } catch (error) {
      setLoading(false);
      toast.error('Somthing went wrong');
    }
  };

  // const newApplicantForm = useCallback(() => {
  //   const nextState = !sideDrawer;
  //   route.push(
  //     {
  //       pathname: '/easybaufi',
  //       query: nextState ? { add: 'application' } : {}
  //     },
  //     undefined,
  //     { shallow: true }
  //   );
  //   setSideDrawer(nextState);
  // }, [sideDrawer, route.query]);

  const openDrawer = () => {
    route.push(
      {
        pathname: route.pathname,
        query: {
          ...route.query,
          add: 'application'
        }
      },
      undefined,
      { shallow: true }
    );
  };

  const closeDrawer = () => {
    const { add, ...rest } = route.query;

    route.push(
      {
        pathname: route.pathname,
        query: rest
      },
      undefined,
      { shallow: true }
    );
  };

  const closeExportSideBAr = () => {
    setExportSideBar((prevState) => !prevState);
  
    setActiveRow(null);
  };
  const closeProhypExportSideBAr = () => {
    setProhypExportSideBar((prev) => !prev);
    setActiveRow(null);
  };

  const handleVisibility = async (row) => {
    try {
      let visibility = row?.visibility === false ? true : false;
      setSavingLoading(true);
      let res = await visibilityLoanApp(row._id, { visibility });
      if (res && res.success) {
        setReload((prev) => !prev);
        toast.success('Visibility status changes successfully');
      } else {
        toast.error('Failed to update');
      }
    } catch (error) {
      console.error(error);
    } finally {
      setSavingLoading(false);
    }
  };

  const debouncedGetApplications = useMemo(() => debounce(getApplications, 300), [getApplications]);
  const memoizedFilters = useMemo(() => filters, [filters]);

  useEffect(() => {
    if (window.localStorage.getItem('LoanListFilters')) {
      let filter = JSON.parse(window.localStorage.getItem('LoanListFilters'));
      setFilters((prev) => {
        // Prevent unnecessary updates
        return JSON.stringify(prev) === JSON.stringify(filter) ? prev : { ...prev, ...filter };
      });
    }
  }, [reload]);

  useEffect(() => {
    if (limit) setRowsPerPage(limit);
    if (alignment === 'listView') {
      debouncedGetApplications(page);
      // getApplications(page);
    } else {
      setViewLoading(false);
      // getApplicationsKanbanView(page);
    }
    return () => {
      debouncedGetApplications.cancel();
    };
  }, [q, memoizedFilters, limit, alignment, reload]);

  useEffect(() => {
    if (view === 'list') {
      setAlignment('listView');
    } else if (view === 'board') {
      setAlignment('boardView');
    } else {
      setAlignment('listView');
    }
  }, [route]);

    const geladeneFaelle = useMemo(
      () => [...rows, ...Object.values(cachedPages).flat()],
      [rows, cachedPages]
    );

  return (
    <Box sx={{ width: '100%' }}>
      {/* <Stack direction="row" justifyContent="start" gap={5} mb={5} flexWrap="wrap">
        <Box>
          <Typography as="h3" variant="h5">
            <Translations text="MENU.LOAN_APPLICATION" />
          </Typography>
        </Box>
        <Box>
          <ToggleButtonGroup
            color="primary"
            value={alignment}
            exclusive
            onChange={handleChange}
            aria-label="listView">
            <ToggleButton
              value="listView"
              sx={
                alignment === 'listView'
                  ? {
                      padding: '3px 10px',
                      textTransform: 'initial',
                      background: '#1A83CB !important',
                      color: '#fff !important',
                      border: '1px solid rgb(34 34 34 / 37%)'
                    }
                  : {
                      padding: '3px 10px',
                      textTransform: 'initial',
                      border: '1px solid rgb(34 34 34 / 37%)'
                    }
              }>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width={18}
                height={18}
                style={{ marginRight: '8px' }}
                viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  fillRule="evenodd"
                  d="M20 4H4a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1M4 2a3 3 0 0 0-3 3v14a3 3 0 0 0 3 3h16a3 3 0 0 0 3-3V5a3 3 0 0 0-3-3zm2 5h2v2H6zm5 0a1 1 0 1 0 0 2h6a1 1 0 1 0 0-2zm-3 4H6v2h2zm2 1a1 1 0 0 1 1-1h6a1 1 0 1 1 0 2h-6a1 1 0 0 1-1-1m-2 3H6v2h2zm2 1a1 1 0 0 1 1-1h6a1 1 0 1 1 0 2h-6a1 1 0 0 1-1-1"
                  clipRule="evenodd"></path>
              </svg>
              List
            </ToggleButton>
            <ToggleButton
              value="boardView"
              sx={
                alignment === 'boardView'
                  ? {
                      padding: '3px 10px',
                      textTransform: 'initial',
                      background: '#1A83CB !important',
                      color: '#fff !important',
                      border: '1px solid rgb(34 34 34 / 37%)'
                    }
                  : {
                      padding: '3px 10px',
                      textTransform: 'initial',
                      border: '1px solid rgb(34 34 34 / 37%)'
                    }
              }>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width={18}
                height={18}
                style={{ marginRight: '8px' }}
                viewBox="0 0 16 16">
                <g fill="currentColor">
                  <path d="M13.5 1a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1zm-11-1a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V2a2 2 0 0 0-2-2z"></path>
                  <path d="M6.5 3a1 1 0 0 1 1-1h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1zm-4 0a1 1 0 0 1 1-1h1a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1zm8 0a1 1 0 0 1 1-1h1a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1z"></path>
                </g>
              </svg>
              Pipeline
            </ToggleButton>
          </ToggleButtonGroup>
        </Box>
        <Box ml="auto">
          <Button variant="contained" onClick={openDrawer} sx={{ textTransform: 'initial' }}>
            <Icon icon="tdesign:plus" style={{ marginRight: '5px' }} width={28} />{' '}
            <Translations text="COMMON.ADD_NEW" />
          </Button>
        </Box>
      </Stack> */}
      {/* <LoanListHeader
        setFilters={setFilters}
        filters={filters}
        reload={reload}
        setReload={setReload}
        loading={loading}
        setLoading={setLoading}
        customers={customers}
        partners={partners}
        setCachedPages={setCachedPages}
        setPage={setPage}
      /> */}
      <ModulKopf
        modul="easybaufi"
        titel="EasyBaufi"
        untertitel="Baufinanzierungs-Vorgänge, Pipeline und Europace-Abgleich"
        aktionen={
          <>
            {/* <Button
              size="small"
              variant="outlined"
              onClick={() => setEp2Abgleich(true)}
              title="Stage-Vorschläge aus den Europace-Ereignissen — Vorschau, Übernahme erst auf Klick"
              sx={{ textTransform: 'initial', mr: 0 }}>
              <Icon icon="tabler:refresh-dot" style={{ marginRight: '6px' }} width={20} />
              Mit Europace abgleichen
            </Button> */}
            {/* Einmaliger Nachziehlauf über den Altbestand (Martin 17.08.2026).
              Getrennt vom Abgleich oben, weil er eine andere Größenordnung hat:
              der Abgleich prüft die 40 jüngsten Fälle in einem Zug, dieser Lauf
              geht in Runden durch den gesamten Bestand und ist unterbrechbar. */}
            {/* <Button
              size="small"
              variant="text"
              onClick={() => setEp2Nachzieher(true)}
              title="Status aller Altfälle aus den Europace-Ereignissen nachziehen — in Runden, unterbrechbar"
              sx={{ textTransform: 'initial', mr: 0 }}>
              <Icon icon="tabler:history" style={{ marginRight: '6px' }} width={20} />
              Altbestand nachziehen
            </Button> */}
            <Button variant="contained" onClick={openDrawer} sx={{ textTransform: 'initial' }}>
              <Icon icon="tdesign:plus" style={{ marginRight: '5px' }} width={28} />{' '}
              <Translations text="COMMON.ADD_NEW" />
            </Button>
          </>
        }
        werkzeuge={
          <>
            <ToggleButtonGroup
              color="primary"
              value={alignment}
              exclusive
              onChange={handleChange}
              aria-label="listView">
              <ToggleButton value="listView" sx={{ textTransform: 'initial' }}>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width={18}
                  height={18}
                  style={{ marginRight: '8px' }}
                  viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    fillRule="evenodd"
                    d="M20 4H4a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1M4 2a3 3 0 0 0-3 3v14a3 3 0 0 0 3 3h16a3 3 0 0 0 3-3V5a3 3 0 0 0-3-3zm2 5h2v2H6zm5 0a1 1 0 1 0 0 2h6a1 1 0 1 0 0-2zm-3 4H6v2h2zm2 1a1 1 0 0 1 1-1h6a1 1 0 1 1 0 2h-6a1 1 0 0 1-1-1m-2 3H6v2h2zm2 1a1 1 0 0 1 1-1h6a1 1 0 1 1 0 2h-6a1 1 0 0 1-1-1"
                    clipRule="evenodd"></path>
                </svg>
                List
              </ToggleButton>
              {/* „Pipeline" trägt die FEINE Phasenlogik aus EasyBaufi Pro:
                Spalten sind die Stage-Gruppen der zentralen Registry, je Karte
                die Meilenstein-Quote (src/utils/meilensteinKatalog.js).
                Der frühere zweite Reiter „Phasen" zeigte dasselbe und ist
                deshalb entfallen. */}
              <ToggleButton
                value="pipelineView"
                title="Pipeline — Prozessphasen mit Meilenstein-Quote je Vorgang"
                sx={{ textTransform: 'initial' }}>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width={18}
                  height={18}
                  style={{ marginRight: '8px' }}
                  viewBox="0 0 16 16">
                  <g fill="currentColor">
                    <path d="M13.5 1a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1zm-11-1a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V2a2 2 0 0 0-2-2z"></path>
                    <path d="M6.5 3a1 1 0 0 1 1-1h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1zm-4 0a1 1 0 0 1 1-1h1a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1zm8 0a1 1 0 0 1 1-1h1a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1z"></path>
                  </g>
                </svg>
                Pipeline
              </ToggleButton>
              {/* „Relevant" — nur die Vorgänge, bei denen der Broker heute etwas
                tun muss (src/utils/fallRelevanz.js: ablaufende Fristen, offene
                Leads, liegengebliebene Vorgänge). Abgeschlossenes und
                Verlorenes bleibt draußen. Martin 06.08.2026: „nur die Fälle
                angezeigt die aktuell für den Broker von relevanz sind". */}
              {/* <ToggleButton
                value="relevantView"
                title="Aktive relevante Fälle — Fristen, offene Leads, liegengebliebene Vorgänge"
                sx={{ textTransform: 'initial' }}>
                <Icon icon="tabler:filter-check" width={18} style={{ marginRight: '8px' }} />
                Relevant
              </ToggleButton> */}
            </ToggleButtonGroup>
            <Box sx={{ flex: 1, minWidth: 320 }}>
              <LoanListHeader
                setFilters={setFilters}
                filters={filters}
                reload={reload}
                setReload={setReload}
                loading={loading}
                setLoading={setLoading}
                customers={customers}
                partners={partners}
                faelle={geladeneFaelle}
                setCachedPages={setCachedPages}
                setPage={setPage}
              />
            </Box>
          </>
        }
      />
      {viewLoading && (
        <Stack direction="column" height={'60vh'} justifyContent={'center'} alignItems={'center'}>
          <CircularProgress />
        </Stack>
      )}
      {!viewLoading && alignment === 'listView' && (
        <Paper sx={{ width: '100%', mb: 2, height: '65vh' }}>
          {/* <EnhancedTableToolbar numSelected={selected.length} /> */}
          <TableContainer ref={tableRef} sx={{ height: '65vh', overflowY: 'scroll' }}>
            <Table
              stickyHeader
              sx={{ minWidth: 750, tableLayout: { md: 'auto', lg: 'fixed' } }}
              aria-labelledby="tableTitle"
              size="small">
              <EnhancedTableHead
                numSelected={selected.length}
                order={order}
                orderBy={orderBy}
                onSelectAllClick={handleSelectAllClick}
                onRequestSort={handleRequestSort}
                rowCount={rows.length}
              />
              <TableBody>
                {appLoading ? (
                  <TableSkeleton />
                ) : (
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

                        <TableCell align="left" sx={{ padding: '8px 12px' }}>
                          <Typography
                            as="p"
                            variant="label2"
                            color={'primary.main'}
                            sx={{ position: 'relative', width: 'fit-content' }}>
                            <Link href={`/easybaufi/${row.id}`}>
                              {row.caseId}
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
                          {/* <Box sx={{ width: '200px', overflow: 'hidden' }}> */}
                          {/* <Box> */}
                          <Tooltip
                            title={
                              <Box>
                                <Typography color={'#fff'} as="p" variant="label3">
                                  1<sup>st</sup> <Translations text="APPLICANT" /> :{' '}
                                  {row?.firstName && (
                                    <Typography
                                      color={'#fff'}
                                      as="span"
                                      variant="label3"
                                      sx={{ display: 'inline !important' }}>
                                      {row?.firstName + ' ' + row?.lastName}
                                    </Typography>
                                  )}
                                </Typography>
                                {row?.secondApplicant.trim() && (
                                  <>
                                    <Typography color="#fff" as="p" variant="label3" mt={2}>
                                      2<sup>st</sup> <Translations text="APPLICANT" /> :
                                      {row?.secondApplicant.trim() && (
                                        <Typography
                                          color={'#fff'}
                                          as="span"
                                          variant="label3"
                                          sx={{ display: 'inline !important' }}>
                                          <Typography
                                            as="span"
                                            variant="label3"
                                            sx={{
                                              display: 'inline !important',
                                              fontWeight: 600,
                                              margin: '0 5px 0 0'
                                            }}></Typography>
                                          {row?.secondApplicant}
                                        </Typography>
                                      )}
                                    </Typography>
                                  </>
                                )}
                              </Box>
                            }
                            placement="top">
                            {row?.firstName && (
                              <Typography
                                as="span"
                                variant="label2"
                                sx={{ display: 'inline !important' }}>
                                {row?.firstName + ' ' + row?.lastName}
                              </Typography>
                            )}
                            {/* </Box>
                          <Box> */}
                            {row?.secondApplicant.trim() && (
                              <Typography
                                as="span"
                                variant="label2"
                                sx={{ display: 'inline !important' }}>
                                <Typography
                                  as="span"
                                  variant="label2"
                                  sx={{
                                    display: 'inline !important',
                                    fontWeight: 600,
                                    margin: '0 5px 0 0'
                                  }}>
                                  ,
                                </Typography>
                                {row?.secondApplicant}
                              </Typography>
                            )}
                            {/* </Box> */}
                            {/* </Box> */}
                          </Tooltip>
                        </TableCell>
                        <TableCell align="left" sx={{ padding: '8px 12px' }}>
                          <Stack
                            onClick={(e) => handleContactClick(row.id, e)}
                            direction={'row'}
                            alignItems={'center'}
                            gap={2}
                            sx={{
                              cursor: 'pointer',
                              '&:hover': { color: theme.palette.primary.main }
                            }}>
                            {row?.email && (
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
                            {row?.phone && row?.phone.trim() !== '' && (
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
                          {(row?.email || row?.phone) && (
                            <Box>
                              <Menu
                                id={`b-${row.id}`}
                                anchorEl={anchorElContact[row.id]}
                                open={Boolean(anchorElContact[row.id])}
                                onClose={(e) => handleContactClose(row.id, e)}
                                MenuListProps={{
                                  'aria-labelledby': 'basic-button'
                                }}>
                                {row?.email && (
                                  <MenuItem
                                    sx={{ display: 'flex', justifyContent: 'space-between' }}
                                    onClick={(e) => {
                                      handleActionClose(row.id, e);
                                    }}>
                                    <Link href={`mailto:${row.email}`} style={{ display: 'block' }}>
                                      <Icon
                                        icon="line-md:email"
                                        width="18"
                                        height="18"
                                        style={{ marginRight: '5px' }}
                                      />
                                      {row?.email}
                                    </Link>
                                    <IconButton
                                      onClick={() => handleCopy(row, 'email')}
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
                                {row?.phone && row?.phone.trim() !== '' && (
                                  <MenuItem
                                    sx={{ display: 'flex', justifyContent: 'space-between' }}
                                    onClick={(e) => {
                                      handleActionClose(row.id, e);
                                    }}>
                                    <Link href={`tel:${row.phone}`} style={{ display: 'block' }}>
                                      <Icon
                                        icon="line-md:phone"
                                        width="18"
                                        height="18"
                                        style={{ marginRight: '5px' }}
                                      />
                                      {row?.phone ? formatPhoneNumber(row?.phone) : ''}
                                    </Link>
                                    <IconButton
                                      onClick={() => handleCopy(row, 'phone')}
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
                              </Menu>
                            </Box>
                          )}
                        </TableCell>

                        <TableCell align="left" sx={{ padding: '8px 12px' }}>
                          {!row?.purpose ? (
                            '-'
                          ) : (
                            <Tooltip title={finPurposeTypeMap(row?.purpose)} placement="top">
                              <Typography
                                as="p"
                                variant="label2"
                                sx={{
                                  width: 'fit-content',
                                  maxWidth: '150px',
                                  whiteSpace: 'nowrap',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis'
                                }}>
                                {finPurposeTypeMap(row?.purpose)}{' '}
                              </Typography>
                            </Tooltip>
                          )}
                        </TableCell>
                        <TableCell align="left" sx={{ padding: '8px 12px' }}>
                          <Typography
                            as="p"
                            variant="label2"
                            textTransform={'capitalize'}
                            sx={{
                              background: `rgba(${colorCode[row?.stage]},.1)`,
                              color: `rgb(${colorCode[row?.stage]})`,
                              padding: '6px 8px',
                              borderRadius: '8px',
                              width: 'min-content',
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis'
                            }}>
                            {row?.stage ? LoanAppStagesEnum[row?.stage] : '-'}
                          </Typography>
                        </TableCell>
                        <TableCell align="left" sx={{ padding: '8px 12px' }}>
                          {row?.advId === LocalServices.getServices('user').id ? (
                            <Link href="/profile" target="_blank" rel="noopener noreferrer">
                              <Typography
                                as="p"
                                variant="label2"
                                color={'primary'}
                                sx={{ '&:hover': { textDecoration: 'underline' } }}>
                                {row?.advisorFirstName ? row?.advisorFirstName : ''}{' '}
                                {row?.advisorLastName ? row?.advisorLastName : ''}
                              </Typography>
                            </Link>
                          ) : (
                            <Link
                              href={`/partner/${row?.advisorId}/details`}
                              target="_blank"
                              rel="noopener noreferrer">
                              <Typography
                                as="p"
                                variant="label2"
                                color="primary"
                                sx={{ '&:hover': { textDecoration: 'underline' } }}>
                                {row?.advisorFirstName ? row?.advisorFirstName : ''}{' '}
                                {row?.advisorLastName ? row?.advisorLastName : ''}
                              </Typography>
                            </Link>
                          )}
                        </TableCell>
                        <TableCell align="left" sx={{ padding: '8px 12px' }}>
                          <Stack direction="row" alignItems={'center'} gap={1}>
                            {!row?.address?.plz ? (
                              '-'
                            ) : (
                              <Typography as="p" variant="label2">
                                {row?.address?.plz}
                              </Typography>
                            )}
                            {row?.address?.ort && (
                              <Tooltip title={row?.address?.ort} placement="top">
                                <Typography
                                  as="p"
                                  variant="label2"
                                  sx={{
                                    maxWidth: '100px',
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis'
                                  }}>
                                  , {row?.address?.ort}
                                </Typography>
                              </Tooltip>
                            )}
                          </Stack>
                        </TableCell>

                        <TableCell align="left" sx={{ padding: '8px 12px' }}>
                          {!row?.createdAt ? (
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
                              <Typography as="p" variant="label2">
                                {dateFormat(row?.createdAt)}{' '}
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
                              <Link href={`/easybaufi/${row.id}`} prefetch={true}>
                                <IconButton>
                                  <Icon icon="tabler:edit" />
                                </IconButton>
                              </Link>
                              <Box>
                                <IconButton
                                  id="basic-button"
                                  onClick={(e) => handleActionClick(row.id, e)}>
                                  <Icon icon="bi:three-dots-vertical" />
                                </IconButton>
                                <Menu
                                  id={`b-${row.id}`}
                                  anchorEl={anchorEl[row.id]}
                                  open={Boolean(anchorEl[row.id])}
                                  onClose={(e) => handleActionClose(row.id, e)}
                                  MenuListProps={{
                                    'aria-labelledby': 'basic-button'
                                  }}>
                                  {row?.role === 'CUSTOMER' && row?.profileId ? (
                                    <Link
                                      href={`/customers/${row?.profileId}/overview`}
                                      style={{ display: 'block' }}>
                                      <MenuItem
                                        sx={{ paddingLeft: '0.6rem' }}
                                        onClick={(e) => {
                                          setActiveRow(row);
                                          // setExportSideBar(true);
                                          handleActionClose(row.id, e);
                                        }}>
                                        <Icon icon="carbon:view" style={{ marginRight: '8px' }} />{' '}
                                        Ansehen
                                      </MenuItem>
                                    </Link>
                                  ) : (
                                    <MenuItem
                                      sx={{ paddingLeft: '0.6rem' }}
                                      onClick={(e) => {
                                        setActiveRow(row);
                                        createNewCustomer(row);
                                        handleActionClose(row.id, e);
                                      }}>
                                      <Icon
                                        icon="carbon:view"
                                        width="26px"
                                        height="26px"
                                        style={{ marginRight: '8px' }}
                                      />{' '}
                                      Ansehen
                                    </MenuItem>
                                  )}

                                  <MenuItem
                                    sx={{ paddingLeft: '0.6rem' }}
                                    onClick={(e) => {
                                      setActiveRow(row);
                                      setMoveToEasyCreditSideBar(true);
                                      handleActionClose(row.id, e);
                                    }}>
                                    <svg
                                      xmlns="http://www.w3.org/2000/svg"
                                      width="22px"
                                      height="22px"
                                      viewBox="0 0 24 24"
                                      style={{ marginRight: '8px' }}>
                                      <path d="M0 0h24v24H0z" fill="none" />
                                      <path
                                        fill="currentColor"
                                        d="M19.924 10.383a1 1 0 0 0-.217-1.09l-5-5l-1.414 1.414L16.586 9H4v2h15a1 1 0 0 0 .924-.617M4.076 13.617a1 1 0 0 0 .217 1.09l5 5l1.414-1.414L7.414 15H20v-2H5a1 1 0 0 0-.924.617"
                                      />
                                    </svg>

                                    <Translations text="EXPORT_TO_EASYCREDIT" />
                                  </MenuItem>
                                  <MenuItem
                                    sx={{ paddingLeft: '0.6rem' }}
                                    onClick={(e) => {
                                      setActiveRow(row);
                                      setDuplicateSideBar(true);
                                      handleActionClose(row.id, e);
                                    }}>
                                    <svg
                                      xmlns="http://www.w3.org/2000/svg"
                                      width="22px"
                                      height="22px"
                                      viewBox="0 0 24 24"
                                      style={{ marginRight: '8px' }}>
                                      <path d="M0 0h24v24H0z" fill="none" />
                                      <g
                                        fill="none"
                                        stroke="currentColor"
                                        stroke-linecap="round"
                                        stroke-linejoin="round"
                                        stroke-width="2">
                                        <path d="M8 4v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7.242a2 2 0 0 0-.602-1.43L16.083 2.57A2 2 0 0 0 14.685 2H10a2 2 0 0 0-2 2" />
                                        <path d="M16 18v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h2" />
                                      </g>
                                    </svg>

                                    <Translations text="EASYBAUFI.DUPLICATE_ENTRY" />
                                  </MenuItem>
                                  <MenuItem
                                    sx={{ paddingLeft: '0.6rem' }}
                                    onClick={(e) => {
                                      setActiveRow(row);
                                      setExportSideBar(true);
                                      handleActionClose(row.id, e);
                                    }}>
                                    <Icon
                                      width="22px"
                                      height="22px"
                                      icon="carbon:document-export"
                                      style={{ marginRight: '8px' }}
                                    />{' '}
                                    Export to europace
                                  </MenuItem>
                                  <MenuItem
                                    sx={{ paddingLeft: '0.6rem' }}
                                    onClick={(e) => {
                                      setActiveRow(row);
                                      setProhypExportSideBar(true);
                                      handleActionClose(row.id, e);
                                    }}>
                                    <Icon
                                      width="22px"
                                      height="22px"
                                      icon="carbon:document-export"
                                      style={{ marginRight: '8px' }}
                                    />{' '}
                                    Export to Prohyp
                                  </MenuItem>
                                  <Link
                                    href={`/easybaufi/${row.id}/export/list`}
                                    style={{ display: 'block' }}>
                                    <MenuItem
                                      sx={{ paddingLeft: '0.6rem' }}
                                      onClick={(e) => {
                                        handleActionClose(row.id, e);
                                      }}>
                                      <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        width="22"
                                        height="22"
                                        viewBox="0 0 24 24"
                                        style={{ marginRight: '8px' }}>
                                        <g
                                          fill="none"
                                          stroke="black"
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          strokeWidth={1.1}>
                                          <path
                                            strokeDasharray={2}
                                            strokeDashoffset={2}
                                            d="M4 5h0.01">
                                            <animate
                                              fill="freeze"
                                              attributeName="stroke-dashoffset"
                                              dur="0.1s"
                                              values="2;0"></animate>
                                          </path>
                                          <path
                                            strokeDasharray={14}
                                            strokeDashoffset={14}
                                            d="M8 5h12">
                                            <animate
                                              fill="freeze"
                                              attributeName="stroke-dashoffset"
                                              begin="0.1s"
                                              dur="0.2s"
                                              values="14;0"></animate>
                                          </path>
                                          <path
                                            strokeDasharray={2}
                                            strokeDashoffset={2}
                                            d="M4 10h0.01">
                                            <animate
                                              fill="freeze"
                                              attributeName="stroke-dashoffset"
                                              begin="0.3s"
                                              dur="0.1s"
                                              values="2;0"></animate>
                                          </path>
                                          <path
                                            strokeDasharray={14}
                                            strokeDashoffset={14}
                                            d="M8 10h12">
                                            <animate
                                              fill="freeze"
                                              attributeName="stroke-dashoffset"
                                              begin="0.4s"
                                              dur="0.2s"
                                              values="14;0"></animate>
                                          </path>
                                          <path
                                            strokeDasharray={2}
                                            strokeDashoffset={2}
                                            d="M4 15h0.01">
                                            <animate
                                              fill="freeze"
                                              attributeName="stroke-dashoffset"
                                              begin="0.6s"
                                              dur="0.1s"
                                              values="2;0"></animate>
                                          </path>
                                          <path
                                            strokeDasharray={14}
                                            strokeDashoffset={14}
                                            d="M8 15h12">
                                            <animate
                                              fill="freeze"
                                              attributeName="stroke-dashoffset"
                                              begin="0.7s"
                                              dur="0.2s"
                                              values="14;0"></animate>
                                          </path>
                                          <path
                                            strokeDasharray={2}
                                            strokeDashoffset={2}
                                            d="M4 20h0.01">
                                            <animate
                                              fill="freeze"
                                              attributeName="stroke-dashoffset"
                                              begin="0.9s"
                                              dur="0.1s"
                                              values="2;0"></animate>
                                          </path>
                                          <path
                                            strokeDasharray={14}
                                            strokeDashoffset={14}
                                            d="M8 20h12">
                                            <animate
                                              fill="freeze"
                                              attributeName="stroke-dashoffset"
                                              begin="1s"
                                              dur="0.2s"
                                              values="14;0"></animate>
                                          </path>
                                        </g>
                                      </svg>{' '}
                                      <Translations text="EXPORT_LIST" />
                                    </MenuItem>
                                  </Link>
                                  <MenuItem
                                    sx={{ paddingLeft: '0.6rem' }}
                                    onClick={(e) => {
                                      setActiveRow(row);
                                      handleVisibility(row);
                                      handleActionClose(row.id, e);
                                    }}>
                                    {row?.visibility === false ? (
                                      <Icon
                                        icon="tabler:eye"
                                        width="22"
                                        height="22"
                                        style={{ marginRight: '8px' }}
                                      />
                                    ) : (
                                      <Icon
                                        icon="tabler:eye-off"
                                        width="22"
                                        height="22"
                                        style={{ marginRight: '8px' }}
                                      />
                                    )}
                                    {row?.visibility === false ? 'Show' : 'Hide'}
                                  </MenuItem>
                                  <MenuItem
                                    sx={{ paddingLeft: '0.6rem' }}
                                    onClick={(e) => {
                                      setActiveRow(row);
                                      setReassignAgent(true);
                                      handleActionClose(row.id, e);
                                    }}>
                                    <Icon
                                      icon="hugeicons:user-switch"
                                      width="22px"
                                      height="22px"
                                      style={{ marginRight: '8px' }}
                                    />
                                    <Translations text="REASSIGN_ADVISOR" />
                                  </MenuItem>
                                  <MenuItem
                                    sx={{ paddingLeft: '0.6rem' }}
                                    onClick={(e) => {
                                      setActiveRow(row);
                                      setStageChange(true);
                                      handleActionClose(row.id, e);
                                    }}>
                                    <Icon
                                      icon="icon-park-outline:switch"
                                      style={{ marginRight: '8px' }}
                                    />
                                    <Translations text="CHANGE_STAGE" />
                                  </MenuItem>
                                  <Link
                                    href={`${configs.api}/customers/${row?.id}/generate-pdf`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={{ display: 'block' }}>
                                    <MenuItem
                                      sx={{ paddingLeft: '0.6rem' }}
                                      onClick={(e) => {
                                        setActiveRow(row);

                                        handleActionClose(row.id, e);
                                      }}>
                                      <Icon
                                        icon="teenyicons:pdf-outline"
                                        width="18px"
                                        height="18px"
                                        style={{ marginRight: '8px' }}
                                      />
                                      Neue Selbstauskunft
                                    </MenuItem>
                                  </Link>
                                  <Link
                                    href={`/easydocs/${row?.id}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={{ display: 'block' }}>
                                    <MenuItem
                                      sx={{ paddingLeft: '0.6rem' }}
                                      onClick={(e) => {
                                        setActiveRow(row);

                                        handleActionClose(row.id, e);
                                      }}>
                                      <Icon
                                        icon="fluent-mdl2:clipboard-list"
                                        width="18px"
                                        height="18px"
                                        style={{ marginRight: '8px' }}
                                      />{' '}
                                      Unterlagenliste
                                    </MenuItem>
                                  </Link>

                                  <MenuItem
                                    sx={{ color: '#f00', paddingLeft: '0.6rem' }}
                                    onClick={(e) => {
                                      setActiveRow(row);
                                      archiveApp(row.id);
                                      handleActionClose(row.id, e);
                                    }}>
                                    <Icon
                                      icon="tabler:archive"
                                      width="18px"
                                      height="18px"
                                      style={{ marginRight: '8px' }}
                                    />{' '}
                                    <Translations text="ARCHIVE" />
                                  </MenuItem>
                                  <MenuItem
                                    sx={{ color: '#f00', paddingLeft: '0.6rem' }}
                                    onClick={(e) => {
                                      setActiveRow(row);
                                      handleOpenDeleteConfirmation(true);
                                      handleActionClose(row.id, e);
                                    }}>
                                    <Icon
                                      icon="tabler:trash"
                                      width="18px"
                                      height="18px"
                                      style={{ marginRight: '8px' }}
                                    />{' '}
                                    <Translations text="DELETE" />
                                  </MenuItem>
                                </Menu>
                              </Box>
                            </Stack>
                          </>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}

                {/* {emptyRows > 0 && (
                  <TableRow
                    style={{
                      height: 33 * emptyRows
                    }}>
                    <TableCell colSpan={10} />
                  </TableRow>
                )} */}
              </TableBody>
            </Table>
          </TableContainer>
          <Backdrop open={savingLoading} sx={{ zIndex: 9999 }}>
            <CircularProgress />
          </Backdrop>

          <TablePagination
            labelRowsPerPage={<Translations text="COMMON.ROW_PER_PAGE" />}
            labelDisplayedRows={({ from, to, count }) =>
              `${from} - ${to} von ${count === -1 ? `more than ${to}` : count}`
            }
            rowsPerPageOptions={[25, 50, 75, 100]}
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
      )}

      {!viewLoading && alignment === 'boardView' && (
        <KanbanBoard q={q} filters={filters} rowsPerPage={rowsPerPage} />
      )}

      {/* New application  */}

      <Drawer
        anchor="right"
        open={sideDrawer}
        onClose={(event, reason) => {
          if (reason === 'backdropClick' || reason === 'escapeKeyDown') {
            return;
          }

          setSideDrawer(false);
        }}
        sx={{
          '& .MuiDrawer-paper': { width: { xs: '90%', sm: 600 }, padding: '1rem 1rem 2rem 1rem' }
        }}>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          marginBottom="1rem">
          <Box>
            <Typography as="h4" variant="body2" fontSize={'18px'}>
              <Translations text="COMMON.CREATE_LOAN_APPLICATION" />
            </Typography>
          </Box>
          <Box>
            <IconButton onClick={closeDrawer}>
              <Icon icon="carbon:close" />
            </IconButton>
          </Box>
        </Stack>
        {customers && customers.length > 0 ? (
          <CreateLoan
            close={closeDrawer}
            reload={setReload}
            customers={customers}
            partners={partners}
            tree={buildTree(partners)}
          />
        ) : (
          <LeadForm close={closeDrawer} reload={setRefetchCustomer} />
        )}
      </Drawer>

      {/* Export to europase */}
      <Drawer
        anchor="right"
        open={exportSideBar}
        onClose={closeExportSideBAr}
        sx={{
          '& .MuiDrawer-paper': { width: { xs: '90%', sm: 600 }, padding: '1rem 1rem 2rem 2rem' }
        }}>
        <ExportToEuropace application={activeRow} close={closeExportSideBAr} />
      </Drawer>
      <MuiDrawer open={duplicateSideBar} onClose={handleDuplicateSideBarClose}>
        <DuplicateCase
          application={activeRow}
          close={handleDuplicateSideBarClose}
          reload={setReload}
          serviceType="EASYBAUFI"
        />
      </MuiDrawer>
      <MuiDrawer open={moveToEasyCreditSideBar} onClose={handleMoveToEasyCreditSideBarClose}>
        <BaufiToCredit application={activeRow} close={handleMoveToEasyCreditSideBarClose} />
      </MuiDrawer>

      <MuiDrawer open={prohypExportSideBar} onClose={closeProhypExportSideBAr}>
        <ExportToProhyp application={activeRow} close={closeProhypExportSideBAr} />
      </MuiDrawer>

      {/* Reassign agent */}
      <Drawer
        anchor="right"
        open={reassignAgent}
        onClose={() => setReassignAgent(false)}
        sx={{
          '& .MuiDrawer-paper': { width: { xs: '90%', sm: 400 }, padding: '1rem 1rem 2rem 1rem' }
        }}>
        <SideBarHeader title="Bearbeiter neu zuordnen" close={() => setReassignAgent(false)} />
        <ReAssignAgent
          application={activeRow}
          close={() => setReassignAgent(false)}
          reload={setReload}
          partners={partners}
        />
      </Drawer>

      {/* Stage change  */}
      <Drawer
        anchor="right"
        open={stageChange}
        onClose={() => setStageChange(false)}
        sx={{
          '& .MuiDrawer-paper': { width: { xs: '90%', sm: 400 }, padding: '1rem 1rem 2rem 1rem' }
        }}>
        <SideBarHeader title="Stage change" close={() => setStageChange(false)} />
        <StageChange
          application={activeRow}
          close={() => setStageChange(false)}
          reload={setReload}
        />
      </Drawer>
      <DialogAlert
        title="Sind Sie sicher, dass Sie dies löschen wollen?"
        subtitle={
          'Dies ist eine irreversible Aktion, wenn Sie diese löschen, können Sie sie nicht wiederherstellen.'
        }
        open={deleteConfermation}
        close={() => handleOpenDeleteConfirmation(false)}
        primaryBtnText={'WEITER'}
        action={() => deleteApp(activeRow.id)}
      />
      <ToastContainer
        position="bottom-left"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick={false}
        rtl={false}
        pauseOnFocusLoss
        pauseOnHover
      />
    </Box>
  );
};

export default NewApplicants;

const headCells = [
  {
    id: 'caseId',
    numeric: true,
    disablePadding: true,
    sorting: false,
    label: 'case Id',
    width: '110px',
    position: {}
  },
  {
    id: 'firstName',
    numeric: false,
    sorting: false,
    disablePadding: false,
    label: <Translations text="APPLICANT" />,
    width: '200px',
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
    id: 'purpose',
    numeric: false,
    disablePadding: false,
    sorting: false,
    label: <Translations text="COMMON.PURPOSE" />,
    width: '150px',
    position: {}
  },
  {
    id: 'stage',
    numeric: false,
    disablePadding: false,
    sorting: false,
    label: 'Stage',
    width: '200px',
    position: {}
  },
  {
    id: 'advisorFirstName',
    numeric: false,
    disablePadding: false,
    sorting: false,
    label: <Translations text="APPLICANT_FORM.ADVISOR" />,
    width: '150px',
    position: {}
  },

  {
    id: 'address.plz',
    numeric: false,
    sorting: false,
    disablePadding: false,
    label: <Translations text="COMMON.ADDRESS.ADDRESS" />,
    width: '100px',
    position: {}
  },
  {
    id: 'createdAt',
    numeric: false,
    sorting: false,
    disablePadding: false,
    label: <Translations text="COMMON.CREATED_AT" />,
    width: '150px',
    position: {}
  },
  {
    id: 'action',
    numeric: false,
    sorting: false,
    disablePadding: false,
    label: <Translations text="COMMON.ACTION" />,
    width: '80px',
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
        {/* <TableCell padding="checkbox">
          <Checkbox
            color="primary"
            indeterminate={numSelected > 0 && numSelected < rowCount}
            checked={rowCount > 0 && numSelected === rowCount}
            onChange={onSelectAllClick}
            inputProps={{
              'aria-label': 'select all desserts'
            }}
          />
        </TableCell> */}
        {headCells.map((headCell) => (
          <TableCell
            sx={{
              ...headCell.position,
              // minWidth: headCell.width,
              // maxWidth: headCell.width,
              width: headCell.width,
              padding: '8px 12px',
              whiteSpace: 'nowrap'
            }}
            key={headCell.id}
            align={'left'}
            // padding={headCell.disablePadding ? 'none' : 'normal'}
            sortDirection={orderBy === headCell.id && headCell.sorting ? order : false}>
            {headCell.label}
            {/* <TableSortLabel
              active={orderBy === headCell.id && headCell.sorting}
              direction={orderBy === headCell.id ? order : 'asc'}
              onClick={createSortHandler(headCell.id)}>
              {orderBy === headCell.id && headCell.sorting ? (
                <Box component="span" sx={visuallyHidden}>
                  {order === 'desc' ? 'sorted descending' : 'sorted ascending'}
                </Box>
              ) : null}
            </TableSortLabel> */}
          </TableCell>
        ))}
      </TableRow>
    </TableHead>
  );
}

// function EnhancedTableToolbar(props) {
//   const { numSelected } = props;
//   return (
//     <Toolbar
//       sx={[
//         {
//           pl: { sm: 2 },
//           pr: { xs: 1, sm: 1 }
//         },
//         numSelected > 0 && {
//           bgcolor: (theme) =>
//             alpha(theme.palette.primary.main, theme.palette.action.activatedOpacity)
//         }
//       ]}>
//       {numSelected > 0 ? (
//         <Typography sx={{ flex: '1 1 100%' }} color="inherit" variant="subtitle1" component="div">
//           {numSelected} selected
//         </Typography>
//       ) : (
//         <Typography sx={{ flex: '1 1 100%' }} variant="h6" id="tableTitle" component="div">
//           Nutrition
//         </Typography>
//       )}
//       {numSelected > 0 ? (
//         <Tooltip title="Delete">
//           <IconButton>
//             <DeleteIcon />
//           </IconButton>
//         </Tooltip>
//       ) : (
//         <Tooltip title="Filter list">
//           <IconButton>
//             <FilterListIcon />
//           </IconButton>
//         </Tooltip>
//       )}
//     </Toolbar>
//   );
// }

function descendingComparator(a, b, orderBy) {
  if (b[orderBy] < a[orderBy]) {
    return -1;
  }
  if (b[orderBy] > a[orderBy]) {
    return 1;
  }
  return 0;
}

function getComparator(order, orderBy) {
  return order === 'desc'
    ? (a, b) => descendingComparator(a, b, orderBy)
    : (a, b) => -descendingComparator(a, b, orderBy);
}

const Loader = ({ index }) => {
  return (
    <TableRow>
      <TableCell colSpan={8}>
        <Box
          sx={{
            height: '600px', // control vertical space
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
          <CircularProgress size={40} />
        </Box>
      </TableCell>
    </TableRow>
  );
};

const TableSkeleton = ({ rows = 15 }) => {
  return (
    <>
      {Array.from({ length: rows }).map((_, index) => (
        <TableRow key={index}>
          <TableCell sx={{ padding: '8px 12px' }}>
            <Skeleton animation="wave" variant="text" width={70} height={24} />
          </TableCell>

          <TableCell sx={{ padding: '8px 12px' }}>
            <Skeleton animation="wave" variant="text" width={180} height={24} />
          </TableCell>

          <TableCell sx={{ padding: '8px 12px' }}>
            <Box display="flex" gap={1}>
              <Skeleton animation="wave" variant="circular" width={28} height={28} />
              <Skeleton animation="wave" variant="circular" width={28} height={28} />
            </Box>
          </TableCell>

          <TableCell sx={{ padding: '8px 12px' }}>
            <Skeleton animation="wave" variant="text" width={140} height={24} />
          </TableCell>

          <TableCell sx={{ padding: '8px 12px' }}>
            <Skeleton
              animation="wave"
              variant="rounded"
              width={110}
              height={32}
              sx={{ borderRadius: '8px' }}
            />
          </TableCell>

          <TableCell sx={{ padding: '8px 12px' }}>
            <Skeleton animation="wave" variant="text" width={130} height={24} />
          </TableCell>

          <TableCell sx={{ padding: '8px 12px' }}>
            <Skeleton animation="wave" variant="text" width={90} height={24} />
          </TableCell>

          <TableCell sx={{ padding: '8px 12px' }}>
            <Skeleton animation="wave" variant="text" width={100} height={24} />
          </TableCell>

          <TableCell sx={{ padding: '8px 12px' }}>
            <Box display="flex" justifyContent="flex-end" gap={1}>
              <Skeleton animation="wave" variant="circular" width={32} height={32} />
              <Skeleton animation="wave" variant="circular" width={32} height={32} />
            </Box>
          </TableCell>
        </TableRow>
      ))}
    </>
  );
};
