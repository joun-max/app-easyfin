import React, { useEffect, useState } from 'react';
import {
  Button,
  Card,
  Stack,
  Typography,
  Drawer,
  IconButton,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper
} from '@mui/material';
import CustomerLayout from '@/views/layouts/CustomerLayout';
import Documnet from '@/views/pages/customers/Documnet';
import AlertDialog from '@/views/components/AlertDialog';
import { Icon } from '@iconify/react';
import AddNewProject from '@/views/components/forms/AddNewProject';
import { ListProjects, RemoveProject } from '@/services/api/private/Customer';
import { formatAddress, propertyTypeMap } from '@/utils/hepler';
import moment from '@/utils/momentWithLocale';
import { toast, ToastContainer } from 'react-toastify';
import Translations from '@/layouts/components/Translations';
import Image from 'next/image';

function createData(address, type, date) {
  return { address, type, date };
}

const rows = [
  createData('von-Martels-Straße, 48683 Ahaus Deutschland', 'Doppelhaushälfte', '30.04.2024 09:56'),
  createData('von-Martels-Straße, 48683 Ahaus Deutschland', 'Einfamilienhaus', '25.04.2024 16:44')
];

function Projects(props) {
  const [sideDrawer, setSideDrawer] = useState(false);
  const [loading, setLoading] = useState(false);
  const [projects, setProjects] = useState([]);
  const [reload, setReload] = useState(false);
  const [deleteAlert, setDeleteAlert] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState(null);
  const [customerNotFound, setCustomerNotFound] = useState(false);

  const openDeleteAlert = (project) => {
    setProjectToDelete(project);
    setDeleteAlert(true);
  };
  const closeDeleteAlert = () => {
    setProjectToDelete(null);
    setDeleteAlert(false);
  };

  useEffect(() => {
    if (props.id) {
      getProjects();
    }
  }, [reload]);

  const getProjects = async () => {
    setLoading(true);
    try {
      let res = await ListProjects(props.id);
      if (res && res.success) {
        setProjects(res.data.projects);
        setLoading(false);
      } else {
        if (profile.status === 409) {
          setCustomerNotFound(true);
        }
        setLoading(false);
      }
    } catch (error) {}
  };

  const handleClose = () => {
    setSideDrawer(false);
  };
  const handleOpen = () => {
    setSideDrawer(true);
  };

  const removeProject = async () => {
    setLoading(true);
    try {
      let res = await RemoveProject(props.id, projectToDelete._id);
      if (res && res.success) {
        setLoading(false);
        closeDeleteAlert();
        setProjects((prev) => prev.filter((add) => projectToDelete._id !== add._id));
      } else {
        toast.error('Failed to delete project');
      }
    } catch (error) {
      setLoading(false);

      toast.error(error);
    }
  };

  if (customerNotFound) {
    return (
      <Stack
        direction="column"
        sx={{ height: '80vh' }}
        justifyContent={'center'}
        alignItems="center"
        gap={4}>
        <Box>
          <Image src={NoRecord} alt="no-record" width="200" height="200" />
        </Box>
        <Typography variant="h6">
          <Translations text="CUSTOMERS.CUSTOMER_NOT_FOUND" />
        </Typography>
      </Stack>
    );
  }

  return (
    <>
      <CustomerLayout id={props.id}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography as="h5" variant="h5">
            <Translations text="CUSTOMERS.PROJECTS.TITLE" />
          </Typography>
          <Button variant="contained" onClick={handleOpen}>
            <Icon icon="ic:round-plus" width={25} />
            <Translations text="CUSTOMERS.PROJECTS.NEW_PROJECT" />
          </Button>
        </Stack>
        <TableContainer component={Paper} sx={{ marginTop: '2rem' }}>
          <Table sx={{ minWidth: 650 }} aria-label="simple table">
            <TableHead>
              <TableRow>
                <TableCell>
                  {' '}
                  <Translations text="CUSTOMERS.PROJECTS.ADDRESSES" />
                </TableCell>
                <TableCell>
                  <Translations text="CUSTOMERS.PROJECTS.PROPERTY_TYPE" />
                </TableCell>
                <TableCell>
                  {' '}
                  <Translations text="CUSTOMERS.PROJECTS.CREATED_AT" />
                </TableCell>
                <TableCell>&nbsp;</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {projects &&
                projects.map((row) => (
                  <TableRow
                    key={row.DATUM}
                    sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                    <TableCell component="th" scope="row">
                      {formatAddress(row)}
                    </TableCell>
                    <TableCell>{propertyTypeMap(row['@type'])}</TableCell>
                    <TableCell>{moment(row.createdAt).format('DD.MM.YYYY')}</TableCell>
                    <TableCell>
                      <IconButton onClick={() => openDeleteAlert(row)}>
                        <Icon icon="tabler:trash" style={{ color: '#f00' }} />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Address add/edit component */}
        <Drawer
          anchor="right"
          open={sideDrawer}
          onClose={handleClose}
          sx={{
            '& .MuiDrawer-paper': { width: { xs: 350, sm: 450 }, padding: '1rem 1rem 2rem 1rem' }
          }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" mb={6}>
            <Typography variant="h6" fontWeight={600}>
              <Translations text="CUSTOMERS.PROJECTS.NEW_PROJECT" />
            </Typography>
            <IconButton size="small" onClick={handleClose}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="1.5em"
                height="1.5em"
                viewBox="0 0 32 32">
                <path
                  fill="currentColor"
                  d="M17.414 16L24 9.414L22.586 8L16 14.586L9.414 8L8 9.414L14.586 16L8 22.586L9.414 24L16 17.414L22.586 24L24 22.586z"></path>
              </svg>
            </IconButton>
          </Stack>
          <AddNewProject id={props.id} setReload={setReload} close={handleClose} />
        </Drawer>
      </CustomerLayout>
      <AlertDialog
        save={removeProject}
        open={deleteAlert}
        close={closeDeleteAlert}
        title={<Translations text="CUSTOMERS.PROJECTS.DELETE_CONFIRM_TITLE" />}
        content={<Translations text="CUSTOMERS.PROJECTS.DELETE_CONFIRM_CONTENT" />}
      />
      {/* <Documnet /> */}
      <ToastContainer position="bottom-left" autoClose={5000} />
    </>
  );
}

export default Projects;

export async function getServerSideProps(context) {
  return { props: { id: context.query.id } };
}
