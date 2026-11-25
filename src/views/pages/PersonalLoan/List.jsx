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
  visibilityLoanApp,
  easyCreditListApi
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
// import LoanListHeader from './LoanListHeader';
// import KanbanBoard from '../../kanban/KanbanBoard';
import StageChange from '@/views/components/forms/StageChange';
import { financinfNeedEnumName, LoanAppStagesEnum } from '@/utils/LoanAppEnums';
import configs from '@/configs/config';
import CreateEasyCredit from '@/views/components/forms/CreateEasyCredit';
import FilterHeader from './FilterHeader';
import { CustomeToolTip } from '@/@core/components/styledComponents';
import DateTimelineTooltip from '@/views/components/molecules/DateTimelineTooltip';
import MuiDrawer from '@/views/components/Cards/MuiDrawer';
import DuplicateCase from '../easybaufi/DuplicateCase';
import CreditToBaufi from './CreditToBaufi';
import ModulKopf from '@/moduleNativ/gemeinsam/ModulKopf';

const List = ({ customers, partners, setRefetchCustomer }) => {
  const theme = useTheme();
  const [loading, setLoading] = useState(true);
  const [appLoading, setAppLoading] = useState(true);
  const [viewLoading, setViewLoading] = useState(false);
  const [totalRow, setTotalRow] = useState(0);
  const route = useRouter();
  const { q, limit, view, add } = route.query;
  const [reload, setReload] = useState(false);
  const [sideDrawer, setSideDrawer] = useState(false);
  const [anchorEl, setAnchorEl] = React.useState({});
  const [anchorElContact, setAnchorElContact] = React.useState({});
  const [activeRow, setActiveRow] = useState(null);
  const [exportSideBar, setExportSideBar] = useState(false);
  const [easyCreditfilters, setEasyCreditFilters] = useState({});
  const [reassignAgent, setReassignAgent] = useState(false);
  const [stageChange, setStageChange] = useState(false);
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
  const [duplicateSideBar, setDuplicateSideBar] = useState(false);
  const [moveCreditToBaufiSideBar, setMoveCreditToBaufiSideBar] = useState(false);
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

  const handleMoveCreditToBaufiSideBarClose = (v) => {
    setActiveRow(null);
    setMoveCreditToBaufiSideBar(false);
  };

  const handleOpenDeleteConfirmation = (v) => {
    setDeleteConfermation(v);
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
    const newLimit = parseInt(event.target.value, 10);

    setRowsPerPage(newLimit);
    setPage(0);
    setCachedPages({});

    route.push({
      pathname: route.pathname,
      query: {
        ...route.query,
        limit: newLimit
      }
    });
  };

  // Avoid a layout jump when reaching the last page with empty rows.
  const emptyRows = page > 0 ? Math.max(0, (1 + page) * rowsPerPage - rows.length) : 0;

  const getApplications = async (p) => {
    //mock.restore()
    // setLoading(true);
    setAppLoading(true);
    try {
      const sentFilters =
        Object.keys(easyCreditfilters).length > 0
          ? Object.entries(easyCreditfilters).reduce((acc, [key, value]) => {
              if (key === 'advisor' && value?.includes?.('All')) {
                acc[key] = [];
              } else {
                acc[key] = value;
              }
              return acc;
            }, {})
          : {};

      easyCreditListApi(p + 1, q, sentFilters, limit ?? rowsPerPage)
        .then((res) => {
          if (res && res.success) {
            setRows(res?.data?.applications?.docs);
            setTotalRow(res?.data?.applications?.totalDocs);
            setCachedPages((prevCache) => ({ ...prevCache, [p]: res?.data?.applications?.docs }));
            setViewLoading(false);
            setAppLoading(false);
          }
        })
        .catch(() => {
          setViewLoading(false);

          setAppLoading(false);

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

  const newApplicantForm = () => {
    setSideDrawer((prev) => !prev);
  };
  const closeExportSideBAr = () => {
    setExportSideBar((prevState) => !prevState);
    setActiveRow(null);
  };

  const handleDuplicateSideBarClose = (v) => {
    setActiveRow(null);
    setDuplicateSideBar(false);
  };
  const debouncedGetApplications = useMemo(() => debounce(getApplications, 300), [getApplications]);
  const memoizedFilters = useMemo(() => easyCreditfilters, [easyCreditfilters]);

  useEffect(() => {
    if (window.localStorage.getItem('EasyCreditListFilters')) {
      let filter = JSON.parse(window.localStorage.getItem('EasyCreditListFilters'));
      setEasyCreditFilters((prev) => {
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
  }, [q, memoizedFilters, limit, route.query, alignment, reload]);

  const archiveApp = async (id) => {
    setLoading(true);
    try {
      let res = await archiveLoanApp(id);
      if (res && res.success) {
        setLoading(false);
        setReload((prev) => !prev);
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
        setReload((prev) => !prev);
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

  return (
    <Box sx={{ width: '100%' }}>
      {/* <Stack direction="row" justifyContent="start" gap={5} mb={5} flexWrap="wrap">
        <Box>
          <Typography as="h3" variant="h5">
            <Translations text="MENU.PERSONAL_LOAN" />
          </Typography>
        </Box>

        <Box ml="auto">
          <Button variant="contained" onClick={newApplicantForm} sx={{ textTransform: 'initial' }}>
            <Icon icon="tdesign:plus" style={{ marginRight: '5px' }} width={28} />{' '}
            <Translations text="COMMON.ADD_NEW" />
          </Button>
        </Box>
      </Stack>
      <FilterHeader
        setEasyCreditFilters={setEasyCreditFilters}
        filters={easyCreditfilters}
        reload={reload}
        setReload={setReload}
        loading={loading}
        setLoading={setLoading}
        customers={customers}
        partners={partners}
        setCachedPages={setCachedPages}
        setPage={setPage}
      /> */}
      {/* <LoanListHeader
        setEasyCreditFilters={setEasyCreditFilters}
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
        modul="easykredit"
        titel="EasyKredit"
        untertitel="Ratenkredite, Umschuldung und Sofortzusagen"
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
          <Box sx={{ flex: 1, minWidth: 320 }}>
            <FilterHeader
              setEasyCreditFilters={setEasyCreditFilters}
              filters={easyCreditfilters}
              reload={reload}
              setReload={setReload}
              loading={loading}
              setLoading={setLoading}
              customers={customers}
              partners={partners}
              setCachedPages={setCachedPages}
              setPage={setPage}
            />
          </Box>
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
                {loading ? (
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
                            <Link href={`/easykredit/${row.id}`}>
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
                            <Tooltip title={financinfNeedEnumName[row?.purpose]} placement="top">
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
                                {financinfNeedEnumName[row?.purpose]}
                              </Typography>
                            </Tooltip>
                          )}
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
                              href={`/partner/${row?.roleId}/details`}
                              target="_blank"
                              rel="noopener noreferrer"
                              sx={{ '&:hover': { textDecoration: 'underline' } }}>
                              <Typography as="p" variant="label2" color="primary">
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
                              {/* <Tooltip
                                title={moment(row?.createdAt).format('LLLL')}
                                placement="top"> */}
                              <Typography as="p" variant="label2">
                                {dateFormat(row?.createdAt)}{' '}
                              </Typography>
                              {/* </Tooltip> */}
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
                              <Link href={`/easykredit/${row.id}`} prefetch={true}>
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
                                      setMoveCreditToBaufiSideBar(true);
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

                                    <Translations text="EXPORT_TO_EASYBAUFI" />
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
                                  <Link
                                    href={`/easykredit/${row.id}/export/list`}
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
        <KanbanBoard q={q} filters={easyCreditfilters} rowsPerPage={rowsPerPage} />
      )}

      <MuiDrawer open={duplicateSideBar} onClose={handleDuplicateSideBarClose}>
        <DuplicateCase
          application={activeRow}
          close={handleDuplicateSideBarClose}
          reload={setReload}
          serviceType="EASYCREDIT"
        />
      </MuiDrawer>

      <MuiDrawer open={moveCreditToBaufiSideBar} onClose={handleMoveCreditToBaufiSideBarClose}>
        <CreditToBaufi application={activeRow} close={handleMoveCreditToBaufiSideBarClose} />
      </MuiDrawer>

      {/* New application  */}

      <Drawer
        anchor="right"
        open={sideDrawer}
        onClose={newApplicantForm}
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
              <Translations text="COMMON.CREATE_EASY_KREDIT" />
            </Typography>
          </Box>
          <Box>
            <IconButton onClick={newApplicantForm}>
              <Icon icon="carbon:close" />
            </IconButton>
          </Box>
        </Stack>
        {customers && customers.length > 0 ? (
          <CreateEasyCredit
            close={newApplicantForm}
            reload={setReload}
            customers={customers}
            partners={partners}
            tree={buildTree(partners)}
          />
        ) : (
          <LeadForm close={newApplicantForm} reload={setRefetchCustomer} />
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
        <ExportToEuropace
          application={activeRow}
          close={closeExportSideBAr}
          seriveType="KREDIT_SMART"
        />
      </Drawer>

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

export default List;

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
    id: 'updatedAt',
    numeric: false,
    sorting: false,
    disablePadding: false,
    label: <Translations text="COMMON.UPDATED_AT" />,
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
    }
  }
];

function EnhancedTableHead(props) {
  const { order, orderBy, onRequestSort } = props;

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
