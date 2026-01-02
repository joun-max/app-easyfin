import { Icon } from '@iconify/react';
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
  useTheme
} from '@mui/material';
import LoanListHeader from './LoanListHeader';
import { DataGrid } from '@mui/x-data-grid';
import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { dateFormat, finPurposeTypeMap } from '@/utils/hepler';
import CreateLoan from '@/views/components/forms/CreateLoan';
import {
  archiveLoanApp,
  deleteLoanApp,
  exportToEuropaceApi,
  loanApplicationApi,
  undoArchiveLoanApp
} from '@/services/api/private';
import { ToastContainer, toast } from 'react-toastify';
import Translations from '@/layouts/components/Translations';
import ExportToEuropace from '@/views/components/forms/ExportToEuropace';
import { useRouter } from 'next/router';
import { filter } from 'lodash';
import LocalServices from '@/services/LocalServices';
import ReAssignAgent from '@/views/components/forms/ReAssignAgent';
import SideBarHeader from '@/views/components/SideBarHeader';
import DialogAlert from '@/views/components/DialogAlert';
import { createCustomer } from '@/services/api/private/Customer';
import LeadForm from '@/views/components/forms/LeadForm';
import moment from '@/utils/momentWithLocale';

const LoanApplications = ({ customers, partners }) => {
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState([]);
  const [totalRow, setTotalRow] = useState(0);
  const [page, setPage] = useState(0);
  const [lastpage, setLastPage] = useState(0);
  const route = useRouter();
  const { q } = route.query;
  const [reload, setReload] = useState(false);
  const [sideDrawer, setSideDrawer] = useState(false);
  const [anchorEl, setAnchorEl] = React.useState({});
  const [activeRow, setActiveRow] = useState(null);
  const [exportSideBar, setExportSideBar] = useState(false);
  const [filters, setFilters] = useState({});
  const [reassignAgent, setReassignAgent] = useState(false);
  const [deleteConfermation, setDeleteConfermation] = useState(false);

  const handleActionClick = (id, event) => {
    setAnchorEl((prev) => ({ ...prev, [id]: event.currentTarget }));
  };
  const handleActionClose = (id) => {
    setAnchorEl((prev) => ({ ...prev, [id]: null }));
  };

  const handleOpenDeleteConfirmation = (v) => {
    setDeleteConfermation(v);
  };

  useEffect(() => {
    if (window.localStorage.getItem('LoanListFilters')) {
      let filter = JSON.parse(window.localStorage.getItem('LoanListFilters'));
      setFilters(filter);
    }
  }, [reload]);

  useEffect(() => {
    getApplications(page);
  }, [q, filters]);

  const getApplications = async (p) => {
    //mock.restore()
    setLoading(true);
    try {
      loanApplicationApi(p + 1, q, filters)
        .then((res) => {
          if (res && res.success) {
            setLoading(false);

            setRows(res?.data?.applications?.docs);
            setTotalRow(res?.data?.applications?.totalDocs);
          }
        })
        .catch(() => {
          setLoading(false);

          toast.error('Failed to fetch applications', {
            position: toast.POSITION.BOTTOM_LEFT
          });
        });
    } catch (error) {
      setLoading(false);
      toast.error('Somthing went wrong', {
        position: toast.POSITION.BOTTOM_LEFT
      });
    }
  };

  const fetchApplications = async (p) => {
    //mock.restore()
    setLoading(true);
    try {
      loanApplicationApi(p + 1, q, filter)
        .then((res) => {
          if (res && res.success) {
            setLoading(false);

            setRows((prevData) => [...prevData, ...res?.data?.applications?.docs]);
            setTotalRow(res?.data?.applications?.totalDocs);
          }
        })
        .catch(() => {
          setLoading(false);

          toast.error('Failed to fetch applications', {
            position: toast.POSITION.BOTTOM_LEFT
          });
        });
    } catch (error) {
      setLoading(false);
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
  const undoArchiveApp = async (id) => {
    setLoading(true);
    try {
      let res = await undoArchiveLoanApp(id);
      if (res && res.success) {
        setLoading(false);
        setReload(true);
        toast.success('Successfully restored  the loan application');
      } else {
        toast.error('Failed to restore loan application');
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

  const columns = [
    {
      field: 'caseId',
      headerName: 'case Id',
      width: 100,
      disableColumnMenu: true,
      sortable: false,
      renderCell: ({ row }) => (
        <Typography as="p" variant="label2" color={'primary.main'} sx={{ position: 'relative' }}>
          <Link href={`/partner/loan-application/${row.id}`}>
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
      )
    },
    {
      field: 'firstName',
      headerName: <Translations text="APPLICANT" />,
      width: 150,
      disableColumnMenu: true,
      sortable: false,
      renderCell: ({ row }) => {
        if (!row?.firstName) return '-';
        return (
          <Typography as="p" variant="label2">
            {row?.firstName + ' ' + row?.lastName}
          </Typography>
        );
      }
    },
    {
      field: 'email',
      headerName: <Translations text="COMMON.EMAIL" />,
      width: 250,
      disableColumnMenu: true,
      sortable: false,
      renderCell: ({ row }) => {
        if (!row?.email) return '-';
        return (
          <Typography as="p" variant="label2">
            {row?.email}{' '}
          </Typography>
        );
      }
    },
    {
      field: 'phone',
      width: 150,
      headerName: <Translations text="COMMON.PHONE" />,
      disableColumnMenu: true,
      sortable: false,
      renderCell: ({ row }) => {
        if (!row?.phone) return '-';
        return (
          <Typography as="p" variant="label2">
            {row?.phone}{' '}
          </Typography>
        );
      }
    },
    {
      field: 'purpose',
      headerName: <Translations text="COMMON.PURPOSE" />,
      width: 180,
      disableColumnMenu: true,
      sortable: false,
      renderCell: ({ row }) => {
        if (!row?.purpose) return '-';
        return (
          <Typography as="p" variant="label2">
            {finPurposeTypeMap(row?.purpose)}{' '}
          </Typography>
        );
      }
    },
    {
      field: 'advisorFirstName',
      headerName: <Translations text="APPLICANT_FORM.ADVISOR" />,
      width: 180,
      disableColumnMenu: true,
      sortable: false,
      renderCell: ({ row }) => {
        return (
          <Typography as="p" variant="label2">
            {row?.advisorFirstName ? row?.advisorFirstName : ''}{' '}
            {row?.advisorLastName ? row?.advisorLastName : ''}
          </Typography>
        );
      }
    },
    {
      field: 'address.plz',
      headerName: <Translations text="COMMON.ADDRESS.ZIP" />,
      width: 100,
      disableColumnMenu: true,
      sortable: false,
      renderCell: ({ row }) => {
        if (!row?.address?.plz) return '-';
        return (
          <Typography as="p" variant="label2">
            {row?.address?.plz}{' '}
          </Typography>
        );
      }
    },
    {
      field: 'address.ort',
      headerName: <Translations text="COMMON.ADDRESS.CITY" />,
      width: 150,
      disableColumnMenu: true,
      sortable: false,
      renderCell: ({ row }) => {
        if (!row?.address?.ort) return '-';
        return (
          <Typography as="p" variant="label2">
            {row?.address?.ort}{' '}
          </Typography>
        );
      }
    },
    {
      field: 'createdAt',
      headerName: <Translations text="COMMON.CREATED_AT" />,
      width: 150,
      disableColumnMenu: true,
      sortable: false,
      renderCell: ({ row }) => {
        if (!row?.createdAt) return '-';
        return (
          <Tooltip title={moment(row?.createdAt).format('DD.MM.YYYY')} placement="top" arrow>
            <Typography as="p" variant="label2">
              {dateFormat(row?.createdAt)}{' '}
            </Typography>
          </Tooltip>
        );
      }
    },
    {
      field: 'action',
      headerName: <Translations text="COMMON.ACTION" />,
      disableColumnMenu: true,
      sortable: false,
      renderCell: ({ row }) => {
        return (
          <>
            <Stack direction="row" alignItems="center">
              <Link href={`/partner/loan-application/${row.id}`} prefetch={true}>
                <IconButton>
                  <Icon icon="tabler:edit" />
                </IconButton>
              </Link>
              <Box>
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
                  {row?.role === 'CUSTOMER' && row?.profileId ? (
                    <Link
                      href={`/customers/${row?.profileId}/overview`}
                      style={{ display: 'block' }}>
                      <MenuItem
                        onClick={(e) => {
                          setActiveRow(row);
                          // setExportSideBar(true);
                          handleActionClose(row.id, e);
                        }}>
                        <Icon icon="carbon:view" style={{ marginRight: '8px' }} /> Ansehen
                      </MenuItem>
                    </Link>
                  ) : (
                    <MenuItem
                      onClick={(e) => {
                        setActiveRow(row);
                        createNewCustomer(row);
                        handleActionClose(row.id, e);
                      }}>
                      <Icon icon="carbon:view" style={{ marginRight: '8px' }} /> Ansehen
                    </MenuItem>
                  )}

                  <MenuItem
                    onClick={(e) => {
                      setActiveRow(row);
                      setExportSideBar(true);
                      handleActionClose(row.id, e);
                    }}>
                    <Icon icon="carbon:document-export" style={{ marginRight: '8px' }} /> Export to
                    europace
                  </MenuItem>
                  <Link
                    href={`/partner/loan-application/${row.id}/export/list`}
                    style={{ display: 'block' }}>
                    <MenuItem
                      onClick={(e) => {
                        handleActionClose(row.id, e);
                      }}>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="1.2em"
                        height="1.2em"
                        viewBox="0 0 24 24"
                        style={{ marginRight: '8px' }}>
                        <g
                          fill="none"
                          stroke="black"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.1}>
                          <path strokeDasharray={2} strokeDashoffset={2} d="M4 5h0.01">
                            <animate
                              fill="freeze"
                              attributeName="stroke-dashoffset"
                              dur="0.1s"
                              values="2;0"></animate>
                          </path>
                          <path strokeDasharray={14} strokeDashoffset={14} d="M8 5h12">
                            <animate
                              fill="freeze"
                              attributeName="stroke-dashoffset"
                              begin="0.1s"
                              dur="0.2s"
                              values="14;0"></animate>
                          </path>
                          <path strokeDasharray={2} strokeDashoffset={2} d="M4 10h0.01">
                            <animate
                              fill="freeze"
                              attributeName="stroke-dashoffset"
                              begin="0.3s"
                              dur="0.1s"
                              values="2;0"></animate>
                          </path>
                          <path strokeDasharray={14} strokeDashoffset={14} d="M8 10h12">
                            <animate
                              fill="freeze"
                              attributeName="stroke-dashoffset"
                              begin="0.4s"
                              dur="0.2s"
                              values="14;0"></animate>
                          </path>
                          <path strokeDasharray={2} strokeDashoffset={2} d="M4 15h0.01">
                            <animate
                              fill="freeze"
                              attributeName="stroke-dashoffset"
                              begin="0.6s"
                              dur="0.1s"
                              values="2;0"></animate>
                          </path>
                          <path strokeDasharray={14} strokeDashoffset={14} d="M8 15h12">
                            <animate
                              fill="freeze"
                              attributeName="stroke-dashoffset"
                              begin="0.7s"
                              dur="0.2s"
                              values="14;0"></animate>
                          </path>
                          <path strokeDasharray={2} strokeDashoffset={2} d="M4 20h0.01">
                            <animate
                              fill="freeze"
                              attributeName="stroke-dashoffset"
                              begin="0.9s"
                              dur="0.1s"
                              values="2;0"></animate>
                          </path>
                          <path strokeDasharray={14} strokeDashoffset={14} d="M8 20h12">
                            <animate
                              fill="freeze"
                              attributeName="stroke-dashoffset"
                              begin="1s"
                              dur="0.2s"
                              values="14;0"></animate>
                          </path>
                        </g>
                      </svg>{' '}
                      Export List
                    </MenuItem>
                  </Link>
                  <MenuItem
                    onClick={(e) => {
                      setActiveRow(row);
                      setReassignAgent(true);
                      handleActionClose(row.id, e);
                    }}>
                    <Icon icon="icon-park-outline:switch" style={{ marginRight: '8px' }} />
                    Bearbeiter neu zuordnen
                  </MenuItem>
                  <MenuItem
                    sx={{ color: '#f00' }}
                    onClick={(e) => {
                      setActiveRow(row);
                      archiveApp(row.id);
                      handleActionClose(row.id, e);
                    }}>
                    <Icon icon="tabler:archive" style={{ marginRight: '8px' }} /> Archive
                  </MenuItem>
                  <MenuItem
                    sx={{ color: '#f00' }}
                    onClick={(e) => {
                      setActiveRow(row);
                      handleOpenDeleteConfirmation(true);
                      handleActionClose(row.id, e);
                    }}>
                    <Icon icon="tabler:trash" style={{ marginRight: '8px' }} /> Delete
                  </MenuItem>
                </Menu>
              </Box>
            </Stack>
          </>
        );
      }
    }
  ];

  const newApplicantForm = useCallback(() => {
    setSideDrawer((prevState) => !prevState);
  });
  const closeExportSideBAr = () => {
    setExportSideBar((prevState) => !prevState);
    setActiveRow(null);
  };

  const handlePageChange = (params) => {
    setLoading(true);
    setPage(params);
    if (params > lastpage) {
      setLastPage(params);
      fetchApplications(params);
    }
    setLoading(false);
  };

  return (
    <>
      <Stack direction="row" justifyContent="space-between" mb={5}>
        <Box>
          <Typography as="h3" variant="h5">
            <Translations text="MENU.LOAN_APPLICATION" />
          </Typography>
        </Box>
        <Box>
          <Button variant="contained" onClick={newApplicantForm} sx={{ textTransform: 'initial' }}>
            <Icon icon="tdesign:plus" style={{ marginRight: '5px' }} width={28} />{' '}
            <Translations text="COMMON.ADD_NEW" />
          </Button>
        </Box>
      </Stack>
      <LoanListHeader
        setFilters={setFilters}
        filters={filters}
        reload={reload}
        setReload={setReload}
        loading={loading}
        setLoading={setLoading}
        customers={customers}
        partners={partners}
      />
      <Card>
        <CardContent sx={{ padding: 0, height: '650px' }}>
          <DataGrid
            loading={loading}
            getRowId={(row) => row.id}
            // autoHeight
            rowHeight={42}
            rows={rows}
            columns={columns}
            rowCount={totalRow}
            pagination
            onPageChange={handlePageChange}
            pageSize={25}
            disableSelectionOnClick
            rowsPerPageOptions={[25]}
            localeText={{
               noRowsLabel: <Translations text="COMMON.NO_ROWS" />,
              MuiTablePagination: {
                labelDisplayedRows: ({ from, to, count }) =>
                  `${from} - ${to} von ${count === -1 ? `more than ${to}` : count}`
              }
            }}
            initialState={{ pinnedColumns: { right: ['action'] } }}
            sx={{
              '& .MuiDataGrid-virtualScroller::-webkit-scrollbar': {
                height: '0.4em',
                width: '0.4em'
              }
            }}
          />
        </CardContent>
      </Card>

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
            <Typography as="h6" variant="body2" fontSize={'18px'}>
              <Translations text="COMMON.CREATE_LOAN_APPLICATION" />
            </Typography>
          </Box>
          <Box>
            <IconButton onClick={newApplicantForm}>
              <Icon icon="carbon:close" />
            </IconButton>
          </Box>
        </Stack>
        {customers && customers.length > 0 ? (
          <CreateLoan
            close={newApplicantForm}
            reload={setReload}
            customers={customers}
            partners={partners}
          />
        ) : (
          <LeadForm close={newApplicantForm} reload={setReload} />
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
    </>
  );
};

export default LoanApplications;
