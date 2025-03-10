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
            setRows(res.data.customers.docs);
            setTotalRow(res?.data?.customers?.totalDocs);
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
      <Paper sx={{ width: '100%', mb: 2, height: '65vh' }}>
        {/* <EnhancedTableToolbar numSelected={selected.length} /> */}
        <TableContainer sx={{ height: '65vh', overflowY: 'scroll' }}>
          <Table stickyHeader sx={{ minWidth: 750 }} aria-labelledby="tableTitle" size="small">
            <EnhancedTableHead
              numSelected={selected.length}
              order={order}
              orderBy={orderBy}
              onSelectAllClick={handleSelectAllClick}
              onRequestSort={handleRequestSort}
              rowCount={rows.length}
            />
            {!loading && (
              <TableBody>
                {rows.map((row, index) => {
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
                        {page * rowsPerPage + index + 1}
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
                            {row?.profileId?.data?.firstName + ' ' + row?.profileId?.data?.lastName}
                          </Typography>
                        ) : (
                          <Typography
                            as="span"
                            variant="label2"
                            sx={{ display: 'inline !important' }}>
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
                                      icon="line-md:email"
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
                                      icon="line-md:phone"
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
                        {row?.profileId?.data?.nationality ? (
                          <Typography
                            as="p"
                            variant="label2"
                            sx={{
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              width: '100px'
                            }}>
                            {getCountryName(row?.profileId?.data?.nationality, 2)}
                          </Typography>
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
                            <Link href={`/customers/${row?.profileId?._id}/overview`}>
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
    id: '_id',
    numeric: false,
    sorting: false,
    disablePadding: false,
    label: 'S.No',
    width: '50px',
    position: {}
  },
  {
    id: 'firstName',
    numeric: false,
    sorting: false,
    disablePadding: false,
    label: 'Name',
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
    id: 'natinality',
    numeric: false,
    sorting: false,
    disablePadding: false,
    label: <Translations text="COMMON.ADDRESS.NATIONALITY" />,
    width: '100px',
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
