import { Icon } from '@iconify/react';
import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Drawer,
  Stack,
  IconButton,
  Typography,
  Backdrop,
  Chip,
  CircularProgress,
  TextField,
  MenuItem,
  Menu,
  InputAdornment,
  FormControl,
  useTheme,
  Tooltip
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import dayjs from 'dayjs';
import {
  deleteInvitesApi,
  partnerInvitesApi,
  reSendPartnerInviteApi,
  sendPartnerInviteApi
} from '@/services/api/private';
import { toast, ToastContainer } from 'react-toastify';

import { useFormik } from 'formik';
import * as yup from 'yup';
import { useRouter } from 'next/router';
import configs from '@/configs/config';
import Translations from '@/layouts/components/Translations';
import { dateFormat, formatPhoneNumber } from '@/utils/hepler';
import InvitePartner from '@/views/components/forms/InvitePartner';
import { UserRoleEnum } from '@/utils/userRoleEnum';
import moment from 'moment';
import MuiDrawer from '@/views/components/Cards/MuiDrawer';
import ModalHeader from '@/views/components/molecules/ModalHeader';
import EditInvitePartner from '@/views/components/forms/EditInvitePartner';
import { CustomeToolTip } from '@/@core/components/styledComponents';
import DateTimelineTooltip from '@/views/components/molecules/DateTimelineTooltip';
import UserJourney from '@/views/components/UserJourney';

const List = () => {
  const theme = useTheme();
  const route = useRouter();
  const { q, limit, view, invite } = route.query;
  const [loading, setLoading] = useState(true);
  const [bloading, setBloading] = useState(false);
  const [rows, setRows] = useState([]);
  const [reload, setReload] = useState(false);
  const [page, setPage] = useState(0);
  const [sideDrawer, setSideDrawer] = useState(false);
  const [totalRow, setTotalRow] = useState(0);
  const [lastpage, setLastPage] = useState(0);
  const [anchorEl, setAnchorEl] = React.useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [clearSearch, setClearSearch] = useState(false);
  const [rowsPerPage, setRowsPerPage] = React.useState(10);
  const [showCopyIcon, setShowCopyIcon] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [anchorElContact, setAnchorElContact] = React.useState({});
  const [editSideBar, setEditSideBar] = useState(null);
  const [activeRow, setActiveRow] = useState(null);
  const [openJourney, setOpenJourney] = useState(false);

  const handleActionClick = (id, event) => {
    setAnchorEl((prev) => ({ ...prev, [id]: event.currentTarget }));
  };
  const handleActionClose = (id) => {
    setAnchorEl((prev) => ({ ...prev, [id]: null }));
  };

  const newPartner = () => {
    setSideDrawer((prevState) => {
      if (!prevState) {
        route.push('/partner/invites?invite=partner', undefined, {
          shallow: true
        });
      } else {
        route.push('/partner/invites', undefined, {
          shallow: true
        });
      }

      return !prevState;
    });
    // setReload((prev) => !prev);
  };
  useEffect(() => {
    if (invite === 'partner') setSideDrawer(true);
    if (q) setSearchQuery(q);
    if (q) setClearSearch(true);
    if (limit) setRowsPerPage(parseInt(limit));
    getInvitesListList(page, q ? q : '', limit);
  }, [reload, route.query]);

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

  const getInvitesListList = (p) => {
    setLoading(true);
    partnerInvitesApi(p + 1, q, limit ?? rowsPerPage)
      .then((res) => {
        if (res && res.success) {
          setTotalRow(res?.data?.invitedPartners?.totalDocs);
          setRows(res.data.invitedPartners.docs);
          setLoading(false);
        } else {
          setLoading(false);
        }
      })
      .catch(() => {
        setLoading(false);
      });
  };
  const fetchInvitesListList = (p) => {
    setLoading(true);
    partnerInvitesApi(p, q, limit ?? rowsPerPage)
      .then((res) => {
        if (res && res.success) {
          setTotalRow(res?.data?.invitedPartners?.totalDocs);
          setRows((prevData) => [...prevData, ...res.data.invitedPartners.docs]);
          setLoading(false);
        } else {
          setLoading(false);
        }
      })
      .catch(() => {
        setLoading(false);
      });
  };

  const Schema = yup.object({
    partnerEmail: yup
      .string()
      .email(<Translations text="ERRORS.INVALID_EMAIL" />)
      .required(<Translations text="ERRORS.FEILD_REQUIRED" />)
      .typeError(<Translations text="ERRORS.INVALID_EMAIL" />),
    partnerPhoneNumber: yup
      .string()
      .min(9, 'muss mindestens 9 Zeichen lang sein')
      .max(11, 'darf höchstens 11 Zeichen lang sein')
  });

  const formik = useFormik({
    initialValues: { partnerEmail: '', partnerPhoneNumber: '' },
    validationSchema: Schema,
    onSubmit: (values) => {
      sendInvite(values);
    }
  });

  const sendInvite = (data) => {
    const email = data?.partnerEmail;
    const phone = data?.partnerPhoneNumber;
    setBloading(true);
    sendPartnerInviteApi({ email, phone })
      .then((res) => {
        if (res && res.success) {
          toast.success('Invite been sent successfully', {
            position: toast.POSITION.BOTTOM_LEFT
          });
          setBloading(false);
          formik.resetForm();
          setSideDrawer(false);
          setReload((prev) => !prev);
        } else if (res && res?.data?.error?.code === 'ALREADY_INVITED') {
          setBloading(false);

          toast.error(res?.data?.error?.message, {
            position: toast.POSITION.BOTTOM_LEFT
          });
        } else {
          setBloading(false);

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

  const removeInvites = (r) => {
    const id = r.id;
    setBloading(true);

    deleteInvitesApi(id)
      .then((res) => {
        if (res && res.success) {
          setBloading(false);

          toast.success('Invite deleted successfully');
          setReload((prev) => !prev);
        } else {
          setBloading(false);
          toast.error('Invite deleted failed');
        }
      })
      .catch(() => {
        setBloading(false);

        toast.error('Invite deleted failed');
      });
  };

  const reSendInvite = async (r) => {
    try {
      setBloading(true);

      let res = await reSendPartnerInviteApi(r.id);
      if (res && res.success) {
        setBloading(false);

        toast.success('Successfully re-sends invite');
        setReload((prev) => !prev);
      } else {
        setBloading(false);

        toast.error('Failed to re-send invite');
      }
    } catch (error) {
      setBloading(false);

      toast.error('Somthing went wrong');
      console.error(error);
    }
  };

  const handleCopy = (row) => {
    if (row?.inviteKey) {
      navigator.clipboard.writeText(`${configs.publicURL}/accept-invite/${row?.inviteKey}`);
      setCopied(true);
      setTimeout(() => {
        setCopied(false);
      }, 1500);
    }
  };

  const handleCopyPhone = (row, type) => {
    if (row?.phone && type === 'phone') {
      navigator.clipboard.writeText(row?.phone);
      setCopiedPhone(true);
      setTimeout(() => {
        setCopiedPhone(false);
      }, 1500);
    }
  };

  const handleContactClick = (id, event) => {
    setAnchorElContact((prev) => ({ ...prev, [id]: event.currentTarget }));
  };
  const handleContactClose = (id) => {
    setAnchorElContact((prev) => ({ ...prev, [id]: null }));
  };

  const handleEditClick = (row) => {
    setActiveRow(row);
    setEditSideBar(true);
  };

  const openJourneyHandler = (row) => {
    setActiveRow(row);
    setOpenJourney(true);
  };

  const columns = [
    {
      field: 'id',
      headerName: 'S.No',
      disableColumnMenu: true,
      sortable: false,
      width: 80,
      renderCell: (params) => {
        const p = page; // current page (0-based)
        const pageSize = rowsPerPage;

        return p * pageSize + params.api.getRowIndex(params.id) + 1;
      }
    },
    {
      field: 'email',
      headerName: 'E-mail',
      disableColumnMenu: true,
      sortable: false,
      width: 300
    },
    {
      field: 'phone',
      headerName: <Translations text="COMMON.CONTACT" />,
      disableColumnMenu: true,
      sortable: false,
      width: 150,
      renderCell: ({ row }) => {
        return (
          <>
            <Stack
              onClick={(e) => handleContactClick(row._id, e)}
              direction={'row'}
              alignItems={'center'}
              gap={2}
              sx={{
                cursor: 'pointer',
                '&:hover': { color: theme.palette.primary.main }
              }}>
              {row?.phone && (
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
            {row?.phone && (
              <Box>
                <Menu
                  id={`b-${row._id}`}
                  anchorEl={anchorElContact[row._id]}
                  open={Boolean(anchorElContact[row._id])}
                  onClose={(e) => handleContactClose(row._id, e)}
                  MenuListProps={{
                    'aria-labelledby': 'basic-button'
                  }}>
                  {row?.phone && (
                    <MenuItem
                      sx={{ display: 'flex', justifyContent: 'space-between' }}
                      onClick={(e) => {
                        handleActionClose(row._id, e);
                      }}>
                      <Link href={`tel:${row.phone}`} style={{ display: 'block' }}>
                        <Icon
                          icon="line-md:phone"
                          width="18"
                          height="18"
                          style={{ marginRight: '5px' }}
                        />
                        {formatPhoneNumber(row?.phone)}
                      </Link>
                      <IconButton
                        onClick={() => handleCopyPhone(row, 'phone')}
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
          </>
        );
      }
    },
    {
      field: 'invitedBy',
      headerName: <Translations text="COMMON.INVITED_BY" />,
      disableColumnMenu: true,
      sortable: false,
      width: 200
    },
    {
      field: 'Role',
      headerName: 'Role',
      disableColumnMenu: true,
      sortable: false,
      width: 200,
      renderCell: ({ row }) => {
        if (row?.role === UserRoleEnum.MANAGEMENT) {
          return <Typography>Management</Typography>;
        } else if (row?.role === UserRoleEnum.TIPGIVER) {
          return (
            <Typography>
              <Translations text="APPLICANT_FORM.TIPGIVER" />
            </Typography>
          );
        } else {
          return (
            <Typography>
              <Translations text="ACTIVELIST.OVERVIEW.COMPANY.FINANCIAL_BROKER" />{' '}
            </Typography>
          );
        }
      }
    },
    {
      field: 'active',
      headerName: 'Status',
      disableColumnMenu: true,
      sortable: false,
      width: 150,
      renderCell: ({ row }) => {
        return (
          <>
            {row.accepted && (
              <Chip
                label={<Translations text="INVITES.ACCEPTED" />}
                color="success"
                sx={{ borderRadius: '6px' }}
              />
            )}
            {!row.accepted && (
              <Chip
                label={<Translations text="INVITES.PENDING" />}
                color="warning"
                sx={{ borderRadius: '6px' }}
              />
            )}
            {row.declined && (
              <Chip
                label={<Translations text="INVITES.DECLINED" />}
                color="error"
                sx={{ borderRadius: '6px' }}
              />
            )}
          </>
        );
      }
    },
    {
      field: 'skipOnboarding',
      headerName: 'Onboarding',
      disableColumnMenu: true,
      sortable: false,
      width: 150,
      renderCell: ({ row }) => {
        return (
          <>
            {row?.skipOnboarding !== null || row?.skipOnboarding !== undefined ? (
              row?.skipOnboarding === false ? (
                <Chip
                  label={<Translations text="COMMON.DETAILED" />}
                  color="success"
                  sx={{ borderRadius: '6px' }}
                />
              ) : row.skipOnboarding === true ? (
                <Chip
                  label={<Translations text="COMMON.SHORT" />}
                  color="warning"
                  sx={{ borderRadius: '6px' }}
                />
              ) : (
                '-'
              )
            ) : (
              '-'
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
          <CustomeToolTip
            title={<DateTimelineTooltip createdAt={row?.createdAt} updatedAt={row?.updatedAt} />}
            placement="top">
            <Typography as="span">{dateFormat(row.createdAt)}</Typography>
          </CustomeToolTip>
        );
      }
    },
    {
      field: 'action',
      headerName: <Translations text="COMMON.ACTION" />,
      width: 200,
      disableColumnMenu: true,
      sortable: false,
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
              {!row?.accepted && (
                <MenuItem
                  onClick={(e) => {
                    handleEditClick(row);
                    handleActionClose(row.id, e);
                  }}>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="1em"
                    height="1em"
                    viewBox="0 0 24 24"
                    style={{ marginRight: '8px' }}>
                    <path d="M0 0h24v24H0z" fill="none" />
                    <g
                      fill="none"
                      stroke="currentColor"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2">
                      <path d="M7 7H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-1" />
                      <path d="M20.385 6.585a2.1 2.1 0 0 0-2.97-2.97L9 12v3h3zM16 5l3 3" />
                    </g>
                  </svg>
                  <Translations text="INVITES.EDIT" />
                </MenuItem>
              )}
              <MenuItem
                onClick={(e) => {
                  openJourneyHandler(row);
                  handleActionClose(row.id, e);
                }}>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="1em"
                  height="1em"
                  viewBox="0 0 512 512"
                  style={{ marginRight: '8px' }}>
                  <path d="M0 0h512v512H0z" fill="none" />
                  <path
                    fill="currentColor"
                    d="M424.188 85.594c.33.05-.86.094-3.313.094c-18.512 0-35.78 20.06-35.78 47.5c0 13.83 4.712 26.208 11.624 34.78l10.217 12.626l-16.062 2.47c-10.56 1.617-17.663 6.432-23.625 14.342s-10.344 19.18-13.25 32.344c-5.186 23.492-5.59 52.425-5.625 78.156h30.438l.593 8.72l7.094 106.593h65.813l8.03-106.69l.657-8.624h32c-.24-25.383-1.62-53.933-7.344-77.25c-3.213-13.086-7.783-24.354-13.687-32.375c-5.905-8.02-12.7-12.85-22.064-14.593l-15.72-2.937l10.283-12.25c7.228-8.623 12.186-21.138 12.186-35.313c0-25.74-15.5-45.406-32.28-47.562l-.188-.03zm-244.75 3.375c-45.9.006-99.844 5.373-161.625 17.905V126c268.018-37.648 341.545 38.15 226.25 79.344c-117.327 41.92-210.503 252.258 159.406 270.594c4.362.438 8.85.687 13.436.687c22.28 0 42.34-5.452 56.125-13.594c13.787-8.14 20.595-18.14 20.595-27.905s-6.808-19.764-20.594-27.906c-.23-.138-.482-.272-.717-.408l-2 26.47l-.657 8.656H369l-.563-8.75l-3.28-49.5c-128.194 2.8-163.256-100.51-80.094-130.47c20.385-7.344 37.086-15.836 50.187-25.03c.17-.822.32-1.655.5-2.47c3.262-14.774 8.256-28.498 16.594-39.562c4.946-6.563 11.24-12.07 18.72-15.97c-3.124-42.547-68.335-81.236-191.627-81.217z"
                  />
                </svg>
                <Translations text="PARTNER_JOURNEY.JOURNEY" />
              </MenuItem>
              <MenuItem
                onClick={(e) => {
                  removeInvites(row);
                  handleActionClose(row.id, e);
                }}>
                <Icon icon="tabler:trash" style={{ marginRight: '8px', color: '#f00' }} />{' '}
                <Translations text="INVITES.DELETE" />
              </MenuItem>
              {!row.accepted && (
                <MenuItem
                  onClick={(e) => {
                    reSendInvite(row);
                    handleActionClose(row.id, e);
                  }}>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={18}
                    height={18}
                    viewBox="0 0 24 24"
                    style={{ marginRight: '8px' }}>
                    <path
                      fill="currentColor"
                      d="M3 4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h10.5a6.5 6.5 0 0 1-.5-2H3V8l8 5l8-5v3a7 7 0 0 1 .5 0a6.5 6.5 0 0 1 1.5.18V6c0-1.1-.9-2-2-2zm0 2h16l-8 5zm16 6l-2.25 2.25L19 16.5V15a2.5 2.5 0 0 1 2.5 2.5c0 .4-.09.78-.26 1.12l1.09 1.09c.42-.63.67-1.39.67-2.21c0-2.21-1.79-4-4-4zm-3.33 3.29c-.42.63-.67 1.39-.67 2.21c0 2.21 1.79 4 4 4V23l2.25-2.25L19 18.5V20a2.5 2.5 0 0 1-2.5-2.5c0-.4.09-.78.26-1.12z"></path>
                  </svg>{' '}
                  <Translations text="INVITES.RE_SEND" />
                </MenuItem>
              )}
              {!row.accepted && (
                <MenuItem
                  title="Click to copy"
                  onClick={(e) => {
                    handleCopy(row);
                    handleActionClose(row.id, e);
                  }}
                  onMouseEnter={() => setShowCopyIcon(true)}
                  onMouseLeave={() => setShowCopyIcon(false)}>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={18}
                    height={18}
                    style={{ marginRight: '8px' }}
                    viewBox="0 0 24 24">
                    <path
                      fill="none"
                      stroke="currentColor"
                      strokeDasharray={28}
                      strokeDashoffset={28}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 6l2 -2c1 -1 3 -1 4 0l1 1c1 1 1 3 0 4l-5 5c-1 1 -3 1 -4 0M11 18l-2 2c-1 1 -3 1 -4 0l-1 -1c-1 -1 -1 -3 0 -4l5 -5c1 -1 3 -1 4 0">
                      <animate
                        fill="freeze"
                        attributeName="stroke-dashoffset"
                        dur="0.6s"
                        values="28;0"></animate>
                    </path>
                  </svg>
                  <Translations text="INVITES.INVITE_LINK" />
                  <Typography
                    as="span"
                    style={
                      !showCopyIcon
                        ? { opacity: 0, marginLeft: '8px' }
                        : { opacity: 1, marginLeft: '8px' }
                    }>
                    <Icon icon={copied ? 'mdi:check' : 'mdi:content-copy'} width="18" height="18" />
                  </Typography>
                </MenuItem>
              )}
            </Menu>
          </>
        );
      }
    }
  ];

  const handlePageChange = (params) => {
    setPage(params);
    // if (params > lastpage) {
    setRows([]);
    setLastPage(params);
    fetchInvitesListList(params + 1);
    // }
  };

  const handleRowChange = (e) => {
    if (e) {
      setRowsPerPage(e);
      setPage(0);
      let path = route.pathname;
      let query = route.query;
      route.push(path, { query: { ...query, limit: parseInt(e) } });
    } else {
      setRowsPerPage(10);
    }
  };

  const refeshList = () => {
    getInvitesListList(0, q ? q : '', rowsPerPage);
  };

  return (
    <>
      <Stack direction="row" justifyContent="space-between" mb={5}>
        <Box>
          <Typography as="h3" variant="h5">
            <Translations text="COMMON.INVITES" />
          </Typography>
        </Box>
        <Box>
          <Button variant="contained" onClick={newPartner} sx={{ textTransform: 'initial' }}>
            <Translations text="COMMON.INVITE" /> <Translations text="COMMON.NEW" /> partner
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
            placeholder="Suchen"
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
      </Stack>
      <Card sx={{ padding: 0 }}>
        <CardContent sx={{ padding: 0 }}>
          <DataGrid
            getRowId={(row) => row.id}
            sx={{ height: 640 }}
            rowHeight={62}
            rows={rows}
            columns={columns}
            rowCount={totalRow}
            pagination
            paginationMode="server"
            onPageChange={handlePageChange}
            pageSize={rowsPerPage}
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
      <Drawer
        anchor="right"
        open={sideDrawer}
        onClose={newPartner}
        sx={{
          '& .MuiDrawer-paper': { width: { xs: 350, sm: 450 }, padding: '1rem 1rem 2rem 1rem' }
        }}>
        <InvitePartner close={newPartner} reload={setReload} />
      </Drawer>
      <MuiDrawer open={editSideBar} onClose={() => setEditSideBar(false)}>
        <ModalHeader
          title={
            <>
              <Translations text="INVITES.EDIT" /> <Translations text="COMMON.INVITE" />
            </>
          }
          close={() => setEditSideBar(false)}
        />
        <EditInvitePartner
          close={() => setEditSideBar(false)}
          reload={setReload}
          activeRow={activeRow}
        />
      </MuiDrawer>
      <MuiDrawer open={openJourney} onClose={() => setOpenJourney(false)}>
        <ModalHeader
          title={<Translations text="PARTNER_JOURNEY.JOURNEY" />}
          close={() => {
            setActiveRow(null);
            setOpenJourney(false);
          }}
        />

        <UserJourney id={activeRow?._id} />
      </MuiDrawer>
      <Backdrop open={bloading} sx={{ zIndex: 9999 }}>
        <CircularProgress />
      </Backdrop>
      <ToastContainer
        position="bottom-left"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
    </>
  );
};

export default List;
