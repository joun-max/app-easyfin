import { Icon } from '@iconify/react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  CardHeader,
  Stack,
  IconButton,
  Backdrop,
  Chip,
  CircularProgress,
  Tooltip,
  InputAdornment,
  Button,
  TextField,
  Select,
  FormControl,
  FormHelperText,
  useMediaQuery
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import React, { useEffect, useState } from 'react';
// import { toast } from 'react-hot-toast';
import Link from 'next/link';
import { useRouter } from 'next/router';
import * as yup from 'yup';
import { useFormik } from 'formik';

import { partnerRequestApi } from '@/services/api/private';
import Translations from '@/layouts/components/Translations';
import MuiDrawer from '@/views/components/Cards/MuiDrawer';

const RequestList = () => {
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([]);
  const [totalRow, setTotalRow] = useState(0);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(10);
  const [lastpage, setLastPage] = useState(0);
  const router = useRouter();
  const { q, limit } = router.query;
  const [searchQuery, setSearchQuery] = useState('');
  const [clearSearch, setClearSearch] = useState(false);
  const [filters, setFilters] = useState({});
  const [filterSideBar, setFilterSideBar] = useState(false);
  const [reload, setReload] = useState(false);
  const mediaBTWSmMd = useMediaQuery((theme) => theme.breakpoints.between('sm', 'md'));
  const mediaDownXS = useMediaQuery((theme) => theme.breakpoints.down('sm'));
  const mediaDownMD = useMediaQuery((theme) => theme.breakpoints.down('lg'));
  const mediaUpLG = useMediaQuery((theme) => theme.breakpoints.up('lg'));
  const [anchorElContact, setAnchorElContact] = React.useState({});
  const handleSearchFilter = (e) => {
    let val = e.target.value;
    if (val) {
      setSearchQuery(val);
      setClearSearch(false);
      searchGlobal(val);
    } else {
      setSearchQuery(val);
      setClearSearch(false);
      removeSearchParam();
    }
  };

  const searchGlobal = (val) => {
    if (searchQuery.length >= 3 || val.length >= 3) {
      const updatedQuery = { ...router.query, q: val || searchQuery }; // Keep existing queries and add/update `q`

      router.push({
        pathname: router.pathname, // Keep the current page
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
    router.push({
      pathname: router.pathname,
      query: Object.keys(remainingQuery).length ? remainingQuery : undefined // Pass remaining params
    });
  };

  const openFilterSideBar = () => {
    setFilterSideBar(true);
  };
  const closeFilterSideBAr = () => {
    setFilterSideBar(false);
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
      window.localStorage.setItem('partnerRequestFilters', JSON.stringify(thisIsObject));
    }
  };

  useEffect(() => {
    if (window.localStorage.getItem('partnerRequestFilters')) {
      let filter = JSON.parse(window.localStorage.getItem('partnerRequestFilters'));
      setFilters((prev) => ({ ...prev, ...filter }));
    }
  }, [reload]);

  useEffect(() => {
    if (q) setSearchQuery(q);
    if (q) setClearSearch(true);
    if (limit) setRowsPerPage(limit);
    getRequestList(page, q ? q : '', limit);
  }, [router.query, filters, reload]);

  // useEffect(() => {
  //   getRequestList();
  // }, []);

  const getRequestList = (p, q, limit) => {
    setLoading(true);
    partnerRequestApi(p + 1, q, filters, limit ?? rowsPerPage)
      .then((res) => {
        if (res && res.success) {
          setRows(res.data.partnerRequests.docs);
          setTotalRow(res?.data?.partnerRequests?.totalDocs);
          setLoading(false);
        } else {
          setLoading(false);
          toast.error('Failed to show data', {
            position: toast.POSITION.BOTTOM_LEFT
          });
        }
      })
      .catch(() => setLoading(false));
  };
  const fetchRequestList = (p, q, limit) => {
    setLoading(true);
    partnerRequestApi(p + 1, q, filters, limit ?? rowsPerPage)
      .then((res) => {
        if (res && res.success) {
          setRows(res.data.partnerRequests.docs);
          setTotalRow(res?.data?.partnerRequests?.totalDocs);
          setLoading(false);
        } else {
          setLoading(false);
          toast.error('Failed to show data', {
            position: toast.POSITION.BOTTOM_LEFT
          });
        }
      })
      .catch(() => setLoading(false));
  };

  const handleRowChange = (e) => {
    if (e) {
      setRowsPerPage(e);
      setPage(0);
      let path = router.pathname;
      let query = router.query;
      router.push(path, { query: { ...query, limit: parseInt(e) } });
    } else {
      setRowsPerPage(10);
    }
  };

  const columns = [
    {
      field: 'id',
      headerName: 'S.No',
      width: 80,
      disableColumnMenu: true,
      sortable: false,
      renderCell: (params) => {
        const p = page; // current page (0-based)
        const pageSize = rowsPerPage;

        return p * pageSize + params.api.getRowIndex(params.id) + 1;
      }
    },
    {
      field: 'name',
      headerName: 'Partner name',
      width: 200,
      disableColumnMenu: true,
      sortable: false,
      renderCell: ({ row }) => (
        <Tooltip placement="top" title={row?.name}>
          <Typography
            as="span"
            color={'primary.main'}
            sx={{
              position: 'relative'
            }}>
            <Link
              href={`/partner/${row.id}/request`}
              style={{
                maxWidth: '150px',
                width: 'fit-content',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }}>
              {row?.name}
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
        </Tooltip>
      )
    },
    {
      field: 'email',
      headerName: 'E-mail',
      width: 200,
      renderCell: ({ row }) => {
        return (
          <Tooltip placement="top" title={row?.email}>
            <Typography
              fontWeight={600}
              as="span"
              sx={{
                maxWidth: '200px',
                width: 'fit-content',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }}>
              {row?.email}
            </Typography>
          </Tooltip>
        );
      },
      disableColumnMenu: true,
      sortable: false
    },
    {
      field: 'phoneNumber',
      headerName: 'Phone number',
      width: 200,
      disableColumnMenu: true,
      sortable: false
    },
    {
      field: 'haveCompany',
      headerName: 'Have company',
      disableColumnMenu: true,
      sortable: false,
      width: 200,
      renderCell: ({ row }) => {
        return (
          <>
            {row.haveCompany ? (
              <Translations text="COMMON.YES" />
            ) : (
              <Translations text="COMMON.NO" />
            )}
          </>
        );
      }
    },
    {
      field: 'requested',
      headerName: 'Request/Revision',
      disableColumnMenu: true,
      sortable: false,
      width: 200,
      renderCell: ({ row }) => {
        return (
          <>
            {row.revision === true ? (
              <Chip label="Revision" color="warning" />
            ) : row.request === true ? (
              <Chip label="Angefordert" color="info" />
            ) : row.rejected === true ? (
              <Chip label="Abgelehnt" color="error" />
            ) : null}
          </>
        );
      }
    },

    {
      field: 'active',
      headerName: 'Status',
      width: 150,
      disableColumnMenu: true,
      sortable: false,
      renderCell: ({ row }) => {
        return (
          <>
            {row.active ? (
              <Chip label="Active" color="success" />
            ) : (
              <Chip label="Non-active" color="primary" />
            )}
          </>
        );
      }
    },
    {
      field: 'action',
      headerName: 'Action',
      width: 200,
      disableColumnMenu: true,
      sortable: false,
      renderCell: ({ row }) => {
        return (
          <Stack direction="row" alignItems="center">
            <Link href={`/partner/${row.id}/request`}>
              <IconButton>
                <Icon icon="tabler:eye" />
              </IconButton>
            </Link>
          </Stack>
        );
      }
    }
  ];

  const handlePageChange = (params) => {
    setPage(params);
    // if (params > lastpage) {
    setLastPage(params);
    setRows([]);
    fetchRequestList(params, q, rowsPerPage);
    // }
  };

  const refeshList = () => {
    getRequestList(0, q ? q : '', rowsPerPage);
  };

  return (
    <>
      <Stack direction="row" justifyContent="space-between" mb={5}>
        <Box>
          <Typography as="h3" variant="h5">
            <Translations text="ACTIVELIST.REQUESTED" />
          </Typography>
        </Box>
      </Stack>
      <Stack
        direction="row"
        alignItems="center"
        gap={4}
        mb={5}
        sx={{ flexDirection: { xs: 'column', sm: 'row', md: 'row' } }}>
        {/* <Box>
          <TextField
            fullWidth
            size="small"
            placeholder="Search"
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
        </Box> */}
        <Box ml="auto">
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
            Filters {Object.values(filters).length > 0 ? `(${Object.values(filters).length})` : ''}
          </Button>
        </Box>
      </Stack>
      <Card>
        <CardContent sx={{ padding: 0 }}>
          <DataGrid
            getRowId={(row) => row.id}
            sx={{ height: 640 }}
            rowHeight={52}
            rows={rows}
            columns={columns}
            rowCount={totalRow}
            pagination
            paginationMode="server"
            onPageChange={handlePageChange}
            pageSize={parseInt(rowsPerPage)}
            disableSelectionOnClick
            loading={loading}
            rowsPerPageOptions={[10, 25, 50]}
            onPageSizeChange={handleRowChange}
            localeText={{
              noRowsLabel: <Translations text="COMMON.NO_ROWS" />,
              MuiTablePagination: {
                labelDisplayedRows: ({ from, to, count }) =>
                  `${from} - ${to} von ${count === -1 ? `more than ${to}` : count}`
              }
            }}
          />
        </CardContent>
      </Card>

      <MuiDrawer open={filterSideBar} onClose={closeFilterSideBAr}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb="2rem">
          <Box sx={{ display: 'flex', flexDirection: 'row', gap: '5px' }}>
            <Box>
              <Icon icon="cil:filter" style={{ fontSize: '18px' }} />
            </Box>
            <Box>
              <Typography variant="h5">Filter</Typography>
            </Box>
          </Box>
          <Box>
            <IconButton size="small" onClick={closeFilterSideBAr}>
              <Icon icon="ic:round-close" />
            </IconButton>
          </Box>
        </Stack>
        <RefquestFilter
          setFilters={setFilters}
          close={closeFilterSideBAr}
          filters={filters}
          setFilterSideBar={setFilterSideBar}
        />
      </MuiDrawer>
      {/* <Backdrop open={loading} sx={{ zIndex: 9999 }}>
        <CircularProgress />
      </Backdrop> */}
    </>
  );
};

export default RequestList;

const RefquestFilter = ({ setFilters, close, filters, setFilterSideBar }) => {
  const schema = yup.object().shape({
    applicationStatus: yup.string().required(<Translations text="ERRORS.REQUIRED_FIELD" />)
  });
  const initalValues = {
    applicationStatus: 'all'
  };
  const formik = useFormik({
    initialValues: initalValues,
    validationSchema: schema,
    onSubmit: (values) => {
      const filteredValues = Object.fromEntries(
        Object.entries(values).filter(([_, value]) => value !== '' && value.length !== 0) // Exclude empty values
      );
      setFilters(filteredValues);
      window.localStorage.setItem('partnerRequestFilters', JSON.stringify(filteredValues));
      close();
    }
  });

  useEffect(() => {
    // if (defaultAdvisor) setFilters((prev) => ({ ...prev, advisor: formik.advisor }));

    if (Object.values(filters)) {
      formik.setFieldValue('applicationStatus', filters.requested || '');
    }
  }, []);

  const clearFilter = (key = undefined) => {
    if (!key) {
      window.localStorage.removeItem('partnerRequestFilters');
      setFilters({});
      formik.resetForm();
      setFilterSideBar(false);
    }
  };

  return (
    <form onSubmit={formik.handleSubmit}>
      <Typography as="p" variant="body1" mb={1}>
        Anwendungsstatus
      </Typography>
      <FormControl
        fullWidth
        error={formik.touched.applicationStatus && Boolean(formik.errors.applicationStatus)}>
        <Select
          native
          size="small"
          fullWidth
          value={formik.values.applicationStatus}
          name="applicationStatus"
          onChange={formik.handleChange}>
          <option value="all">Alle</option>

          <option value="revision">Überprüfung</option>
          <option value="declined">Abgelehnt</option>
        </Select>
        <FormHelperText error>
          {formik.touched.applicationStatus && formik.errors.applicationStatus}
        </FormHelperText>
      </FormControl>

      <Box mt={5}>
        <Stack direction="row" justifyContent="space-between" textAlign="right" mt={8}>
          <Button variant="contained" type="submit">
            <Translations text="COMMON.SUBMIT" />
          </Button>
          <Button variant="outlined" onClick={() => clearFilter()}>
            Alle löschen
          </Button>
        </Stack>
      </Box>
    </form>
  );
};

const ShowFilters = ({ filters, finPurposeTypeMap, removeFilter, show, mb = 0, popup = false }) => {
  const [iteration, setIteration] = useState(show);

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
                    filter === 'applicationStatus'
                      ? filters.applicationStatus === 'all'
                        ? 'All'
                        : filters.applicationStatus === 'revision'
                          ? 'Überprüfung'
                          : filters.applicationStatus === 'declined'
                            ? 'Abgelehnt'
                            : filters[filter]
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
                    {filter === 'applicationStatus'
                      ? filters.applicationStatus === 'all'
                        ? 'All'
                        : filters.applicationStatus === 'revision'
                          ? 'Überprüfung'
                          : filters.applicationStatus === 'declined'
                            ? 'Abgelehnt'
                            : filters[filter]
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
                    filter === 'applicationStatus'
                      ? filters.applicationStatus === 'all'
                        ? 'All'
                        : filters.applicationStatus === 'revision'
                          ? 'Überprüfung'
                          : filters.applicationStatus === 'declined'
                            ? 'Abgelehnt'
                            : filters[filter]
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
                    {filter === 'applicationStatus'
                      ? filters.applicationStatus === 'all'
                        ? 'All'
                        : filters.applicationStatus === 'revision'
                          ? 'Überprüfung'
                          : filters.applicationStatus === 'declined'
                            ? 'Abgelehnt'
                            : filters[filter]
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
