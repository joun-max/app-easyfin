import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Icon } from '@iconify/react';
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
  Drawer
} from '@mui/material';
import LeadForm from '@/views/components/forms/LeadForm';
import Translations from '@/layouts/components/Translations';
import { customersListApi } from '@/services/api/private';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import { Tab } from 'react-bootstrap';
import moment from 'moment';
import { countries, dateFormat, formatAddress2, getCountryName } from '@/utils/hepler';

const CustomerList = () => {
  const theme = useTheme();
  const [rows, setRows] = useState([]);
  const [order, setOrder] = React.useState('desc');
  const [orderBy, setOrderBy] = React.useState('_id');
  const [selected, setSelected] = React.useState([]);
  const [loading, setLoading] = useState(true);
  const [totalRow, setTotalRow] = useState(0);
  const [lastpage, setLastPage] = useState(0);
  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(10);
  const [filters, setFilters] = useState({});
  const route = useRouter();
  const { q, limit, view } = route.query;
  const [reload, setReload] = useState(false);
  const [sideDrawer, setSideDrawer] = useState(false);
  const [anchorEl, setAnchorEl] = React.useState({});
  const [anchorElContact, setAnchorElContact] = React.useState({});
  const [savingLoading, setSavingLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const newApplicantForm = () => {
    setSideDrawer((prevState) => !prevState);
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
    getCustomers(newPage);
  };
  const handleRequestSort = (event, property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value));
    setPage(0);
    let path = route.pathname;
    let query = route.query;
    route.push(path, { query: { ...query, limit: parseInt(event.target.value) } });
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
    getCustomers(0);
  }, [reload]);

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

  return (
    <>
      <Stack direction="row" flexWrap={'wrap'} alignItems={'center'} mb={5}>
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
      <Paper sx={{ width: '100%', mb: 2, height: '60.5vh' }}>
        {/* <EnhancedTableToolbar numSelected={selected.length} /> */}
        <TableContainer sx={{ height: '60.5vh', overflowY: 'scroll' }}>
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
                          <Typography as="span" variant="label2">
                            {' '}
                            {row?.customerId}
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
                          {row?.profileId?.data?.firstName ? (
                            <Typography
                              as="span"
                              variant="label2"
                              sx={{ display: 'inline !important' }}>
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width={28}
                                height={28}
                                viewBox="0 0 24 24"
                                style={{ marginRight: '5px' }}>
                                <path
                                  fill="currentColor"
                                  fillRule="evenodd"
                                  d="M12 20a7.97 7.97 0 0 1-5.002-1.756l.002.001v-.683c0-1.794 1.492-3.25 3.333-3.25h3.334c1.84 0 3.333 1.456 3.333 3.25v.683A7.97 7.97 0 0 1 12 20M2 12C2 6.477 6.477 2 12 2s10 4.477 10 10c0 5.5-4.44 9.963-9.932 10h-.138C6.438 21.962 2 17.5 2 12m10-5c-1.84 0-3.333 1.455-3.333 3.25S10.159 13.5 12 13.5c1.84 0 3.333-1.455 3.333-3.25S13.841 7 12 7"
                                  clipRule="evenodd"></path>
                              </svg>
                              {row?.profileId?.data?.firstName +
                                ' ' +
                                row?.profileId?.data?.lastName}
                            </Typography>
                          ) : (
                            <Typography
                              as="span"
                              variant="label2"
                              sx={{ display: 'inline !important' }}>
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width={28}
                                height={28}
                                viewBox="0 0 56 56"
                                style={{ marginRight: '5px' }}>
                                <path
                                  fill="currentColor"
                                  d="M23.881 4q4.899 0 9.234 1.875a24.4 24.4 0 0 1 7.64 5.18a24.4 24.4 0 0 1 5.18 7.628q1.875 4.323 1.875 9.222t-1.875 9.222a24.4 24.4 0 0 1-5.18 7.629a24.4 24.4 0 0 1-7.628 5.179q-4.324 1.875-9.222 1.875q-4.899 0-9.222-1.875a24.4 24.4 0 0 1-7.629-5.18a24.4 24.4 0 0 1-5.18-7.628Q0 32.802 0 27.905q0-4.899 1.875-9.222a24.5 24.5 0 0 1 5.168-7.629a24.3 24.3 0 0 1 7.616-5.18Q18.983 4 23.881 4m3.422 13.241H11.577q-1.148 0-1.804.727q-.59.654-.65 1.687l-.006.235v21.374q2.719 3.023 6.538 4.792q3.82 1.77 8.25 1.77a20 20 0 0 0 5.302-.707l.557-.16v-27.07q0-1.195-.645-1.921q-.645-.727-1.816-.727m11.085 5.977h-6.796v23.084a19.77 19.77 0 0 0 8.942-7.424l.315-.497V25.866q0-1.219-.656-1.933q-.656-.715-1.805-.715m-21.21 16.03q.507 0 .558.456l.005.106v2.485q0 .506-.455.557l-.107.005h-2.555q-.485 0-.533-.455l-.006-.107V39.81q0-.506.437-.556l.102-.006zm7.032 0q.506 0 .556.456l.006.106v2.485q0 .506-.456.557l-.106.005h-2.555q-.485 0-.534-.455l-.005-.107V39.81q0-.506.437-.556l.102-.006zm13.1-1.43q.376 0 .417.37l.005.1v2.132q0 .375-.333.416l-.089.006h-2.203q-.416 0-.463-.334l-.005-.088v-2.133q0-.417.37-.463l.098-.006zm-20.13-4.523q.506 0 .557.456l.005.107v2.484q0 .506-.455.557l-.107.005h-2.555q-.485 0-.533-.455l-.006-.107v-2.484q0-.507.437-.557l.102-.006zm7.03 0q.507 0 .557.456l.006.107v2.484q0 .506-.456.557l-.106.005h-2.555a.5.5 0 0 1-.387-.164a.55.55 0 0 1-.146-.307l-.006-.091v-2.484q0-.507.437-.557l.102-.006zm13.101-.797q.376 0 .417.352l.005.094v2.086q0 .416-.333.462l-.089.006h-2.203q-.416 0-.463-.37l-.005-.098v-2.086q0-.395.37-.44l.098-.006zM17.18 27.342q.506 0 .557.475l.005.111v2.461q0 .506-.455.557l-.107.006h-2.555q-.485 0-.533-.456l-.006-.107v-2.46q0-.529.437-.58l.102-.007zm7.03 0q.507 0 .557.475l.006.111v2.461q0 .506-.456.557l-.106.006h-2.555q-.485 0-.534-.456l-.005-.107v-2.46q0-.259.152-.423a.5.5 0 0 1 .297-.157l.09-.007zm13.101-.21q.376 0 .417.351l.005.094v2.11q0 .415-.333.462l-.089.006h-2.203q-.416 0-.463-.37l-.005-.099v-2.11q0-.395.37-.439l.098-.005zM17.18 21.46q.506 0 .557.456l.005.106v2.485q0 .506-.455.557l-.107.005h-2.555q-.485 0-.533-.455l-.006-.107v-2.485q0-.506.437-.556l.102-.006zm7.03 0q.507 0 .557.456l.006.106v2.485q0 .506-.456.557l-.106.005h-2.555q-.485 0-.534-.455l-.005-.107v-2.485q0-.506.437-.556l.102-.006z"></path>
                              </svg>
                              {row?.profileId?.data?.company}
                            </Typography>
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
                            {checkContactType(row?.profileId?.data?.contacts, 'MOBILE') && (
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
                                      href={`tel:${checkContactType(row?.profileId?.data?.contacts, 'MOBILE')?.value}`}
                                      style={{ display: 'block' }}>
                                      <Icon
                                        icon="ant-design:mobile-outlined"
                                        width="18"
                                        height="18"
                                        style={{ marginRight: '5px' }}
                                      />

                                      {
                                        checkContactType(row?.profileId?.data?.contacts, 'MOBILE')
                                          ?.value
                                      }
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
                                      href={`tel:${checkContactType(row?.profileId?.data?.contacts, 'TELEPHONE')?.value}`}
                                      style={{ display: 'block' }}>
                                      <Icon
                                        icon="tabler:phone"
                                        width="18"
                                        height="18"
                                        style={{ marginRight: '5px' }}
                                      />

                                      {
                                        checkContactType(
                                          row?.profileId?.data?.contacts,
                                          'TELEPHONE'
                                        )?.value
                                      }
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
                                        icon={copiedPhone ? 'mdi:check' : 'mdi:content-copy'}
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
                                      style={{ display: 'block' }}>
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
                          {row?.profileId?.data?.['@type'] ? (
                            <Typography as="p" variant="label2">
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

                        <TableCell align="left" sx={{ padding: '8px 12px' }}>
                          {!row?.createdAt ? (
                            '-'
                          ) : (
                            <Tooltip
                              title={moment(row?.createdAt).format('DD.MM.YYYY HH:mm z')}
                              placement="top">
                              <Typography as="p" variant="label2" width={'fit-content'}>
                                {dateFormat(row?.createdAt)}{' '}
                              </Typography>
                            </Tooltip>
                          )}
                        </TableCell>
                        <TableCell align="left" sx={{ padding: '8px 12px' }}>
                          {!row?.updatedAt ? (
                            '-'
                          ) : (
                            <Tooltip
                              title={moment(row?.updatedAt).format('DD.MM.YYYY HH:mm z')}
                              placement="top">
                              <Typography as="p" variant="label2" width={'fit-content'}>
                                {dateFormat(row?.updatedAt)}{' '}
                              </Typography>
                            </Tooltip>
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
                            </Stack>
                          </>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                {emptyRows > 0 && (
                  <TableRow
                    style={{
                      height: 33 * emptyRows
                    }}>
                    <TableCell colSpan={10} />
                  </TableRow>
                )}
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
        <Backdrop open={savingLoading}>
          <CircularProgress />
        </Backdrop>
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
    label: 'Business / Kunde',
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
    label: 'Type',
    width: '120px',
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
    id: 'createdAt',
    numeric: false,
    sorting: false,
    disablePadding: false,
    label: <Translations text="COMMON.CREATED_AT" />,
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
