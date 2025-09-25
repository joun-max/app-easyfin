import { Icon } from '@iconify/react';
import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Drawer,
  IconButton,
  Menu,
  MenuItem,
  Stack,
  TextField,
  Typography,
  InputAdornment,
  Tooltip,
  Chip,
  Backdrop,
  CircularProgress,
  useMediaQuery,
  useTheme,
  FormControl
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { countries, dateFormat, formatAddress, formatPhoneNumber } from '../../../../utils/hepler';
import { useFormik } from 'formik';
import * as yup from 'yup';
import {
  partnerActiveApi,
  partnerArchive,
  partnerChangeStatusApi,
  sendPartnerInviteApi,
  switchUser
} from '@/services/api/private';
import { toast, ToastContainer } from 'react-toastify';
import { useRouter } from 'next/router';
import { useAuth } from '@/hooks/useAuth';
import Translations from '@/layouts/components/Translations';
import moment from '@/utils/momentWithLocale';
import PartnerFilter from '@/views/components/PartnerFilter';
import LocalServices from '@/services/LocalServices';
import DialogAlert from '@/views/components/DialogAlert';
import { UserProfileStatusEnum } from '@/utils/LoanAppEnums';

const AllPartners = () => {
  const [actionLoading, setActionLoading] = useState(false);
  const { setUser, setImpersonated } = useAuth();
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([]);
  const [anchorEl, setAnchorEl] = React.useState({});
  const [activeRow, setActiveRow] = useState(null);
  const [sideDrawer, setSideDrawer] = useState(false);
  const [page, setPage] = useState(0);
  const [totalRow, setTotalRow] = useState(0);
  const [lastpage, setLastPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(10);
  const router = useRouter();
  const { q, limit } = router.query;
  const [searchQuery, setSearchQuery] = useState('');
  const [clearSearch, setClearSearch] = useState(false);
  const [filters, setFilters] = useState({});
  const [reload, setReload] = useState(false);
  const [filterSideBar, setFilterSideBar] = useState(false);
  const mediaBTWSmMd = useMediaQuery((theme) => theme.breakpoints.between('sm', 'md'));
  const mediaDownXS = useMediaQuery((theme) => theme.breakpoints.down('sm'));
  const mediaDownMD = useMediaQuery((theme) => theme.breakpoints.down('lg'));
  const mediaUpLG = useMediaQuery((theme) => theme.breakpoints.up('lg'));
  const [anchorElContact, setAnchorElContact] = React.useState({});
  const [copied, setCopied] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [copiedFax, setCopiedFax] = useState(false);
  const theme = useTheme();
  const [deleteConfermation, setDeleteConfermation] = useState(false);

  const handleOpenDeleteConfirmation = (v) => {
    setDeleteConfermation(v);
  };

  const handleCopy = (row, type) => {
    if (row?.email && type === 'email') {
      navigator.clipboard.writeText(row?.email);
      setCopied(true);
      setTimeout(() => {
        setCopied(false);
      }, 1500);
    }
    if (row?.phoneNumber && type === 'phone') {
      navigator.clipboard.writeText(row?.phoneNumber);
      setCopiedPhone(true);
      setTimeout(() => {
        setCopiedPhone(false);
      }, 1500);
    }
    if (row?.fax && type === 'fax') {
      navigator.clipboard.writeText(row?.fax);
      setCopiedFax(true);
      setTimeout(() => {
        setCopiedFax(false);
      }, 1500);
    }
  };

  const handleContactClick = (id, event) => {
    setAnchorElContact((prev) => ({ ...prev, [id]: event.currentTarget }));
  };
  const handleContactClose = (id) => {
    setAnchorElContact((prev) => ({ ...prev, [id]: null }));
  };
  const closeFilterSideBAr = () => {
    setFilterSideBar(false);
  };

  const openFilterSideBar = () => {
    setFilterSideBar(true);
  };
  // useEffect(() => {
  //   getActiveList(0);
  // }, []);

  useEffect(() => {
    if (window.localStorage.getItem('partnerListFilters')) {
      let filter = JSON.parse(window.localStorage.getItem('partnerListFilters'));
      setFilters((prev) => ({ ...prev, ...filter }));
    }
  }, [reload]);

  useEffect(() => {
    if (q) setSearchQuery(q);
    if (q) setClearSearch(true);
    if (limit) setRowsPerPage(limit);
    getActiveList(0, q ? q : '', rowsPerPage);
  }, [router.query, filters, reload]);

  const handleActionClose = (id) => {
    setAnchorEl((prev) => ({ ...prev, [id]: null }));
  };
  const handleActionClick = (id, event) => {
    setAnchorEl((prev) => ({ ...prev, [id]: event.currentTarget }));
  };

  const getActiveList = (p, q, limit) => {
    setLoading(true);
    partnerActiveApi(p + 1, q, filters, limit)
      .then((res) => {
        if (res && res.success) {
          setRows((prevData) => [...res.data.partners.docs]);
          setTotalRow(res?.data?.partners?.totalDocs);
          setLoading(false);
        } else {
          setLoading(false);

          toast.error('Failed to fetch data', {
            position: toast.POSITION.BOTTOM_LEFT
          });
        }
      })
      .catch(() => setLoading(false));
  };
  const fetchNextActiveList = (p, q, limit) => {
    setLoading(true);
    partnerActiveApi(p + 1, q, filters, limit)
      .then((res) => {
        if (res && res.success) {
          setRows((prevData) => [...prevData, ...res.data.partners.docs]);
          setTotalRow(res?.data?.partners?.totalDocs);
          setLoading(false);
        } else {
          setLoading(false);

          toast.error('Failed to fetch data', {
            position: toast.POSITION.BOTTOM_LEFT
          });
        }
      })
      .catch(() => setLoading(false));
  };

  const archivePartner = async (id) => {
    try {
      let res = await partnerArchive(id);
      if (res && res.success) {
        handleOpenDeleteConfirmation(false);
        setReload((prev) => !prev);
        toast.success('Partner successfully removed from active list.');
      } else {
        toast.error('Failed to archive the partner');
      }
    } catch (error) {
      toast.error(error);
    }
  };

  const Schema = yup.object({
    partnerEmail: yup
      .string()
      .email('Invalid email')
      .required('Feild is required')
      .typeError('Invalid email'),
    partnerPhone: yup.number().typeError('Invalid phone')
  });

  const formik = useFormik({
    initialValues: { partnerEmail: '', partnerPhone: '' },
    validationSchema: Schema,
    onSubmit: (values) => {
      sendInvite(values);
      // setApplicantData({
      //   ...applicantData,
      //   houseHold: {
      //     ...applicantData.houseHold,
      //     ["applicant1"]: { ...values },
      //   },
      // });
    }
  });

  const sendInvite = (data) => {
    const email = data.partnerEmail;
    const phone = data.partnerPhone;

    sendPartnerInviteApi({ email, phone })
      .then((res) => {
        if (res && res.success) {
          toast.success('Invite been sent successfully', {
            position: toast.POSITION.BOTTOM_LEFT
          });
        } else if (res && res?.data?.error?.code === 'ALREADY_INVITED') {
          toast.error(res?.data?.error?.message, {
            position: toast.POSITION.BOTTOM_LEFT
          });
        } else {
          toast.error('Send invite failed! Try again', {
            position: toast.POSITION.BOTTOM_LEFT
          });
        }
      })
      .catch(() => {
        toast.error('Send invite failed! Try again', {
          position: toast.POSITION.BOTTOM_LEFT
        });
      });
  };

  const switchAccount = async (roleId, userId) => {
    setActionLoading(true);
    try {
      let res = await switchUser(roleId, userId);
      if (res && res.success) {
        let ownerData = localStorage.getItem('userData');
        let ownerToken = localStorage.getItem('accessToken');
        localStorage.setItem('userParentData', ownerData);
        localStorage.setItem('userParentToken', ownerToken);
        localStorage.setItem('userData', JSON.stringify(res.data.user));

        localStorage.setItem('accessToken', JSON.stringify(res.data.accessToken));
        setImpersonated(true);
        setUser({
          ...res.data.user,
          accessToken: res.data.accessToken,
          role: 'admin'
        });

        window.location.replace('/');
      } else {
        setActionLoading(false);
        toast.error('Failed to switch account');
      }
    } catch (error) {
      setActionLoading(false);

      toast.error('Failed to switch account');
    }
  };

  const handleChangeRowsPerPage = (newPageSize) => {
    setRowsPerPage(parseInt(newPageSize));
    setPage(0);
    let path = router.pathname;
    let query = router.query;
    router.push(path, { query: { ...query, limit: parseInt(newPageSize) } });
  };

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

  const changePartnerStatus = async (id, status) => {
    try {
      setActionLoading(true);
      let res = await partnerChangeStatusApi(id, { status });
      if (res && res.success) {
        toast.success(<Translations text="TOAST_MSG.PARTNER_STATUS_SUCCESS" />, {
          position: toast.POSITION.BOTTOM_LEFT
        });
      } else {
        toast.error(<Translations text="TOAST_MSG.PARTNER_STATUS_FAILED" />, {
          position: toast.POSITION.BOTTOM_LEFT
        });
      }
    } catch (error) {
      console.log('CATCH ERROR CHANGE PARTNER STATUS', error);
    } finally {
      setActionLoading(false);
    }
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
      window.localStorage.setItem('partnerListFilters', JSON.stringify(thisIsObject));
    }
  };

  const columns = [
    {
      field: 'id',
      headerName: 'Partner ID',
      width: 120,
      disableColumnMenu: true,
      sortable: false,
      renderCell: ({ row }) => (
        <Typography
          as="span"
          color={'primary.main'}
          sx={{ position: 'relative', width: 'fit-content' }}>
          <Link href={`/partner/${row.id}/details`}>
            {row?.partnerId}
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
      )
    },
    {
      field: 'name',
      headerName: 'Name',
      width: 200,
      disableColumnMenu: true,
      sortable: false,
      renderCell: ({ row }) => {
        return <Typography as="span">{row?.name}</Typography>;
      }
    },

    {
      field: 'email',
      headerName: <Translations text="COMMON.CONTACT" />,
      width: 130,
      disableColumnMenu: true,
      sortable: false,
      renderCell: ({ row }) => {
        return (
          <>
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
              {row?.phoneNumber && row?.phoneNumber.trim() !== '' && (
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
              {row?.fax && (
                <Typography
                  as="p"
                  // href={`tel:${row.phone}`}
                  variant="label2"
                  sx={{
                    cursor: 'pointer',
                    color: 'inherit'
                    // '&:hover': { color: theme.palette.primary.main }
                  }}>
                  <Icon icon="cil:fax" width="22" height="22" />
                </Typography>
              )}
            </Stack>
            {(row?.email || row?.phoneNumber) && (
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
                  {row?.phoneNumber && row?.phoneNumber.trim() !== '' && (
                    <MenuItem
                      sx={{ display: 'flex', justifyContent: 'space-between' }}
                      onClick={(e) => {
                        handleActionClose(row.id, e);
                      }}>
                      <Link href={`tel:${row.phoneNumber}`} style={{ display: 'block' }}>
                        <Icon
                          icon="line-md:phone"
                          width="18"
                          height="18"
                          style={{ marginRight: '5px' }}
                        />
                        {row?.phoneNumber ? formatPhoneNumber(row?.phoneNumber) : ''}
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
                  {row?.fax && (
                    <MenuItem
                      sx={{ display: 'flex', justifyContent: 'space-between' }}
                      onClick={(e) => {
                        handleActionClose(row.id, e);
                      }}>
                      <Box>
                        <Icon
                          icon="cil:fax"
                          width="18"
                          height="18"
                          style={{ marginRight: '5px' }}
                        />

                        {row?.fax}
                      </Box>

                      <IconButton
                        onClick={() => handleCopy(row, 'fax')}
                        size="small"
                        style={{ marginLeft: '15px' }}>
                        <Icon
                          icon={copiedFax ? 'mdi:check' : 'mdi:content-copy'}
                          width="18"
                          height="18"
                        />
                      </IconButton>
                    </MenuItem>
                  )}
                </Menu>
              </Box>
            )}
          </>
        );
      }
    },
    {
      field: 'dob',
      headerName: <Translations text="COMMON.DOB" />,
      width: 150,
      disableColumnMenu: true,
      sortable: false,
      renderCell: ({ row }) => {
        return (
          <Typography as="span">
            {row?.dob ? moment(row?.dob).format('MMM DD, YYYY') : '-'}
          </Typography>
        );
      }
    },
    {
      field: 'address',
      headerName: <Translations text="COMMON.ADDRESS.ADDRESS" />,
      width: 250,
      disableColumnMenu: true,
      sortable: false,
      renderCell: ({ row }) => {
        return (
          <>
            {row?.address ? (
              <Tooltip title={formatAddress(row?.address)} placement="top">
                <Typography as="span" sx={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {row?.address ? formatAddress(row?.address) : '-'}
                  {/* {row?.address?.zipCode}, {row?.address?.city},{' '}
              {countries.find((item) => item.code3 === row?.address?.country)?.label} */}
                </Typography>
              </Tooltip>
            ) : (
              '-'
            )}
          </>
        );
      }
    },
    {
      field: '@type',
      headerName: 'Role',
      width: 180,
      disableColumnMenu: true,
      sortable: false,
      renderCell: ({ row }) => {
        if (row?.role === 'MANAGEMENT') {
          return <Typography>Management</Typography>;
        } else {
          return <Typography>Makler</Typography>;
        }
      }
    },
    {
      field: 'active',
      headerName: 'Status',
      width: 180,
      disableColumnMenu: true,
      sortable: false,
      renderCell: ({ row }) => {
        return (
          <>
            {row?.active &&
            !['PENDING_FOR_CLEARANCE', 'CLEARANCE_APPROVED', 'CLEARANCE_DECLINED'].includes(
              row?.status
            ) ? (
              <Chip label="Active" color="success" />
            ) : ['PENDING_FOR_CLEARANCE', 'CLEARANCE_APPROVED', 'CLEARANCE_DECLINED'].includes(
                row?.status
              ) ? (
              <Chip
                label={
                  row?.status === 'PENDING_FOR_CLEARANCE'
                    ? 'Pending clearance'
                    : row?.status === UserProfileStatusEnum.CLEARANCE_DECLINED
                      ? 'Clearance declined'
                      : 'Clearance approved'
                }
                color={
                  row?.status === 'PENDING_FOR_CLEARANCE'
                    ? 'warning'
                    : row?.status === UserProfileStatusEnum.CLEARANCE_DECLINED
                      ? 'error'
                      : 'info'
                }
              />
            ) : (
              <Chip label="Non-active" color="primary" />
            )}
          </>
        );
      }
    },
    {
      field: 'haveCompany',
      headerName: 'Have company',
      disableColumnMenu: true,
      sortable: false,
      width: 150,
      renderCell: ({ row }) => {
        return (
          <>
            {row?.haveCompany ? (
              <Chip label={<Translations text="COMMON.YES" />} color="primary" />
            ) : (
              <Chip label={<Translations text="COMMON.NO" />} color="error" />
            )}
          </>
        );
      }
    },
    {
      field: 'crdeatedAt',
      headerName: <Translations text="COMMON.CREATED_AT" />,
      disableColumnMenu: true,
      sortable: false,
      width: 150,
      renderCell: ({ row }) => {
        return (
          <Tooltip title={moment(row?.createdAt).format('LLLL')} placement="top">
            <Typography as="span">{dateFormat(row.createdAt)}</Typography>
          </Tooltip>
        );
      }
    },
    {
      field: 'updatedAt',
      headerName: <Translations text="COMMON.UPDATED_AT" />,
      disableColumnMenu: true,
      sortable: false,
      width: 150,
      renderCell: ({ row }) => {
        return (
          <Tooltip title={moment(row?.updatedAt).format('DD.MM.YYYY HH:mm z')} placement="top">
            <Typography as="span">{dateFormat(row.updatedAt)}</Typography>
          </Tooltip>
        );
      }
    },
    {
      field: 'action',
      headerName: <Translations text="COMMON.ACTION" />,
      disableColumnMenu: true,
      sortable: false,
      width: 120,
      renderCell: ({ row }) => {
        return (
          <>
            <IconButton id="basic-button" onClick={(e) => handleActionClick(row.id, e)}>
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
              <Link href={`/partner/${row.id}/details`} style={{ display: 'block' }}>
                <MenuItem
                  sx={{ margin: '0rem 0.2rem 0rem', padding: '0.4375rem .541rem' }}
                  onClick={(e) => {
                    setActiveRow(row);
                    // setExportSideBar(true);
                    handleActionClose(row.id, e);
                  }}>
                  <Typography>
                    {' '}
                    <Icon icon="tabler:eye" style={{ marginRight: '5px' }} width="22" /> Ansehen
                  </Typography>
                </MenuItem>
              </Link>
              <MenuItem
                sx={{ margin: '0rem 0.2rem 0rem', padding: '0.4375rem .541rem' }}
                onClick={(e) => {
                  setActiveRow(row);
                  switchAccount(row.id, row.userId);
                  handleActionClose(row.id, e);
                }}>
                <Typography>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={25}
                    height={25}
                    style={{ marginRight: '8px' }}
                    viewBox="0 0 256 256">
                    <path
                      fill="currentColor"
                      d="m252.24 132.24l-24 24a6 6 0 0 1-8.48 0l-24-24a6 6 0 1 1 8.48-8.48L218 137.51V128A90 90 0 0 0 54.87 75.5a6 6 0 1 1-9.74-7A102 102 0 0 1 230 128v9.51l13.76-13.75a6 6 0 1 1 8.48 8.48m-41.39 55.26A102 102 0 0 1 26 128v-9.51l-13.76 13.75a6 6 0 0 1-8.48-8.48l24-24a6 6 0 0 1 8.48 0l24 24a6 6 0 1 1-8.48 8.48L38 118.49V128a89.65 89.65 0 0 0 24.49 61.64a77.53 77.53 0 0 1 40-31.38a46 46 0 1 1 51 0a77.5 77.5 0 0 1 40 31.41a89 89 0 0 0 7.58-9.17a6 6 0 1 1 9.74 7ZM128 154a34 34 0 1 0-34-34a34 34 0 0 0 34 34m0 64a90.24 90.24 0 0 0 56.57-20a66 66 0 0 0-113.13 0A89.58 89.58 0 0 0 128 218"></path>
                  </svg>
                  Switch account
                </Typography>
              </MenuItem>
              <MenuItem sx={{ margin: '0rem 0.2rem 0rem', padding: '0.4375rem .541rem' }}>
                {row?.active ? (
                  <Typography
                    color="error"
                    onClick={(e) => {
                      changePartnerStatus(row.id, false);
                      handleActionClose(row.id, e);
                    }}>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width={22}
                      height={22}
                      viewBox="0 0 24 24"
                      style={{ marginRight: '5px' }}>
                      <path
                        fill="#f00"
                        fillRule="evenodd"
                        d="M12 23c6.075 0 11-4.925 11-11S18.075 1 12 1S1 5.925 1 12s4.925 11 11 11m-1.414-11l-3.293 3.293l1.414 1.414L12 13.414l3.293 3.293l1.414-1.414L13.414 12l3.293-3.293l-1.414-1.414L12 10.586L8.707 7.293L7.293 8.707z"
                        clipRule="evenodd"></path>
                    </svg>
                    <Translations text="COMMON.DE_ACTIVATE" /> partner
                  </Typography>
                ) : (
                  <Typography
                    onClick={(e) => {
                      changePartnerStatus(row.id, true);
                      handleActionClose(row.id, e);
                    }}>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width={22}
                      height={22}
                      viewBox="0 0 24 24"
                      style={{ marginRight: '5px' }}>
                      <path
                        fill="currentColor"
                        d="M23 12c0 6.075-4.925 11-11 11S1 18.075 1 12S5.925 1 12 1s11 4.925 11 11M9.305 18.11l9.402-9.403l-1.414-1.414l-7.883 7.883l-2.476-3.01l-1.511 1.31l3.882 4.633z"></path>
                    </svg>
                    <Translations text="COMMON.ACTIVATE" /> partner
                  </Typography>
                )}
              </MenuItem>
              <Link
                href={`/settings/activity?partner=${row.id}`}
                style={{ display: 'block' }}
                prefetch={false}>
                <MenuItem
                  sx={{ margin: '0rem 0.2rem 0rem', padding: '0.4375rem .541rem' }}
                  onClick={(e) => {
                    setActiveRow(row);
                    handleActionClose(row.id, e);
                  }}>
                  <Typography>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width={22}
                      height={22}
                      style={{ marginRight: '8px' }}
                      viewBox="0 0 24 24">
                      <g
                        fill="none"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        color="currentColor">
                        <path d="M4.318 19.682C3 18.364 3 16.242 3 12s0-6.364 1.318-7.682S7.758 3 12 3s6.364 0 7.682 1.318S21 7.758 21 12s0 6.364-1.318 7.682S16.242 21 12 21s-6.364 0-7.682-1.318"></path>
                        <path d="M6 12h2.5l2-4l3 8l2-4H18"></path>
                      </g>
                    </svg>
                    Activity
                  </Typography>
                </MenuItem>
              </Link>
              <Link
                href={`/partner/${row.id}/approved`}
                style={{ display: 'block' }}
                prefetch={false}>
                <MenuItem
                  sx={{ margin: '0rem 0.2rem 0rem', padding: '0.4375rem .541rem' }}
                  onClick={(e) => {
                    setActiveRow(row);
                    handleActionClose(row.id, e);
                  }}>
                  <Typography>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width={22}
                      height={22}
                      style={{ marginRight: '8px' }}
                      viewBox="0 0 24 24">
                      <path
                        fill="#28C76F"
                        fillRule="evenodd"
                        d="M10.586 2.1a2 2 0 0 1 2.7-.116l.128.117L15.314 4H18a2 2 0 0 1 1.994 1.85L20 6v2.686l1.9 1.9a2 2 0 0 1 .116 2.701l-.117.127l-1.9 1.9V18a2 2 0 0 1-1.85 1.995L18 20h-2.685l-1.9 1.9a2 2 0 0 1-2.701.116l-.127-.116l-1.9-1.9H6a2 2 0 0 1-1.995-1.85L4 18v-2.686l-1.9-1.9a2 2 0 0 1-.116-2.701l.116-.127l1.9-1.9V6a2 2 0 0 1 1.85-1.994L6 4h2.686z"
                        className="duoicon-secondary-layer"
                        opacity={0.3}></path>
                      <path
                        fill="#3fe35b"
                        fillRule="evenodd"
                        d="m15.079 8.983l-4.244 4.244l-1.768-1.768a1 1 0 1 0-1.414 1.415l2.404 2.404a1.1 1.1 0 0 0 1.556 0l4.88-4.881a1 1 0 0 0-1.414-1.414"
                        className="duoicon-primary-layer"></path>
                    </svg>
                    Approved profile
                  </Typography>
                </MenuItem>
              </Link>
              {!row?.archived && (
                <MenuItem
                  color="#f00"
                  sx={{ margin: '0rem 0.2rem 0rem', padding: '0.4375rem .541rem' }}
                  onClick={(e) => {
                    setActiveRow(row);
                    handleOpenDeleteConfirmation(true);
                    handleActionClose(row.id, e);
                  }}>
                  <Icon
                    icon="tabler:archive"
                    width="22px"
                    height="22px"
                    color="#f00"
                    style={{ marginRight: '8px' }}
                  />{' '}
                  <Typography as="span" color="#f00">
                    {' '}
                    Archive
                  </Typography>
                </MenuItem>
              )}
              {row?.archived && (
                <MenuItem
                  sx={{ margin: '0rem 0.2rem 0rem', padding: '0.4375rem .541rem' }}
                  onClick={(e) => {
                    setActiveRow(row);
                    handleActionClose(row.id, e);
                  }}>
                  <Icon
                    icon="tabler:archive"
                    width="18px"
                    height="18px"
                    color="#f00"
                    style={{ marginRight: '8px' }}
                  />{' '}
                  Restore
                </MenuItem>
              )}
            </Menu>
          </>
        );
      }
    }
  ];

  const newPartner = (event) => {
    if (event.type === 'keydown' && (event.key === 'Tab' || event.key === 'Shift')) {
      return;
    }

    setSideDrawer((prevState) => !prevState);
  };

  const handlePageChange = (params) => {
    setPage(params);
    // if (params > lastpage) {
    setLastPage(params);
    fetchNextActiveList(params, q, rowsPerPage);
    // }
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

  return (
    <>
      <Stack direction="row" mb={5} gap={4}>
        <Box>
          <Typography as="h3" variant="h5">
            Partners
          </Typography>
        </Box>
        <Box ml="auto">
          {LocalServices.getServices('user')?.roleData?.role === 'OWNER' && (
            <Link href="/partner/new">
              <Button variant="contained" sx={{ textTransform: 'initial' }}>
                Add new partner
              </Button>
            </Link>
          )}
        </Box>
        <Box>
          <Button variant="contained" onClick={newPartner} sx={{ textTransform: 'initial' }}>
            Invite new partner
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
        </Box>
        <Box ml="auto">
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
            <Icon icon="clarity:filter-line" style={{ marginRight: '8px' }} />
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
            onPageChange={handlePageChange}
            pageSize={parseInt(rowsPerPage)}
            disableSelectionOnClick
            loading={loading}
            rowsPerPageOptions={[10, 25, 50]}
            onPageSizeChange={handleRowChange}
            localeText={{
              MuiTablePagination: {
                labelDisplayedRows: ({ from, to, count }) =>
                  `${from} - ${to} von ${count === -1 ? `more than ${to}` : count}`
              }
            }}
            // onPageSizeChange={handleChangeRowsPerPage}
          />
        </CardContent>
      </Card>

      <DialogAlert
        title="Sind Sie sicher, dass Sie dies löschen wollen?"
        subtitle={
          'Dies ist eine irreversible Aktion, wenn Sie diese löschen, können Sie sie nicht wiederherstellen.'
        }
        open={deleteConfermation}
        close={() => handleOpenDeleteConfirmation(false)}
        primaryBtnText={'WEITER'}
        action={() => archivePartner(activeRow.id)}
      />
      <Drawer
        anchor="right"
        open={filterSideBar}
        onClose={closeFilterSideBAr}
        sx={{
          '& .MuiDrawer-paper': {
            width: { xs: '90%', sm: 450 },
            padding: '1rem .71rem 2rem 1rem'
          }
        }}>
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
        <PartnerFilter
          setFilters={setFilters}
          close={closeFilterSideBAr}
          filters={filters}
          setFilterSideBar={setFilterSideBar}
        />
      </Drawer>

      <Drawer
        anchor="right"
        open={sideDrawer}
        onClose={newPartner}
        sx={{
          '& .MuiDrawer-paper': { width: { xs: 350, sm: 450 }, padding: '1rem 1rem 2rem 1rem' }
        }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography as="h6" variant="h6">
            Invite partner
          </Typography>
          <IconButton onClick={newPartner}>
            <Icon icon="carbon:close" width="24" />
          </IconButton>
        </Stack>

        <Box mt={'1.5rem'}>
          <form onSubmit={formik.handleSubmit}>
            <FormControl fullWidth sx={{ marginBottom: '1.5rem' }}>
              <Typography as="label" variant="label1" mb={1}>
                Partner E-Mail
              </Typography>

              <TextField
                name="partnerEmail"
                type="email"
                fullWidth
                size="small"
                onChange={formik.handleChange}
                error={formik.touched.partnerEmail && Boolean(formik.errors.partnerEmail)}
                helperText={formik.touched.partnerEmail && formik.errors.partnerEmail}
              />
            </FormControl>
            <FormControl fullWidth sx={{ marginBottom: '2rem' }}>
              <Typography as="label" variant="label1" mb={1}>
                Partner <Translations text="COMMON.PHONE" />
              </Typography>

              <TextField
                name="partnerPhone"
                type="number"
                fullWidth
                size="small"
                onChange={formik.handleChange}
                error={formik.touched.partnerPhone && Boolean(formik.errors.partnerPhone)}
                helperText={formik.touched.partnerPhone && formik.errors.partnerPhone}
              />
            </FormControl>
            <Box textAlign="right" mt={'2rem'}>
              <Button variant="contained" type="submit">
                Senden <Icon icon="carbon:send-alt" style={{ marginLeft: '10px' }} />
              </Button>
            </Box>
          </form>
        </Box>
      </Drawer>
      <Backdrop open={actionLoading}>
        <CircularProgress />
      </Backdrop>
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
    </>
  );
};

export default AllPartners;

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
                    filter === 'status' ? (
                      filters.status === 'active' ? (
                        'Active'
                      ) : (
                        'Inactive'
                      )
                    ) : filter === 'company' ? (
                      filters.company === 'haveCompany' ? (
                        <>
                          <Translations text="COMMON.YES" />{' '}
                          <Translations text="HOUSEHOLD.COMPANY" />
                        </>
                      ) : (
                        <>
                          <Translations text="COMMON.NO" />{' '}
                          <Translations text="HOUSEHOLD.COMPANY" />
                        </>
                      )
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
                    {filter === 'status' ? (
                      filters.status === 'active' ? (
                        'Active'
                      ) : (
                        'Inactive'
                      )
                    ) : filter === 'company' ? (
                      filters.company === 'haveCompany' ? (
                        <>
                          <Translations text="COMMON.YES" />{' '}
                          <Translations text="HOUSEHOLD.COMPANY" />
                        </>
                      ) : (
                        <>
                          <Translations text="COMMON.NO" />{' '}
                          <Translations text="HOUSEHOLD.COMPANY" />
                        </>
                      )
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
                    filter === 'status' ? (
                      filters.status === 'active' ? (
                        'Active'
                      ) : (
                        'Inactive'
                      )
                    ) : filter === 'company' ? (
                      filters.company === 'haveCompany' ? (
                        <>
                          <Translations text="COMMON.YES" />{' '}
                          <Translations text="HOUSEHOLD.COMPANY" />
                        </>
                      ) : (
                        <>
                          <Translations text="COMMON.NO" />{' '}
                          <Translations text="HOUSEHOLD.COMPANY" />
                        </>
                      )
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
                    {filter === 'status' ? (
                      filters.status === 'active' ? (
                        'Active'
                      ) : (
                        'Inactive'
                      )
                    ) : filter === 'company' ? (
                      filters.company === 'haveCompany' ? (
                        <>
                          <Translations text="COMMON.YES" />{' '}
                          <Translations text="HOUSEHOLD.COMPANY" />
                        </>
                      ) : (
                        <>
                          <Translations text="COMMON.NO" />{' '}
                          <Translations text="HOUSEHOLD.COMPANY" />
                        </>
                      )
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
