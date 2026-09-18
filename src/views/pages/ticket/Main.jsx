import MuiDrawer from '@/views/components/Cards/MuiDrawer';
import ModalHeader from '@/views/components/molecules/ModalHeader';
import { Button, Stack, Typography, Box } from '@mui/material';
import React, { useState } from 'react';
import TicketForm from './TicketForm';
import List from './List';
import { ToastContainer } from 'react-toastify';
import Translations from '@/layouts/components/Translations';

function Main() {
  const [ticketModal, setTicketModal] = useState(false);
  const [reload, setReload] = useState(false);

  const [selectedTicket, setSelectedTicket] = useState(null);
  const openCreate = () => {
    setSelectedTicket(null);
    setTicketModal(true);
  };

  const openEdit = (ticket) => {
    setSelectedTicket(ticket);
    setTicketModal(true);
  };

  const closeHandler = () => {
    setSelectedTicket(null);
    setTicketModal(false);
  };

  const onSuccess = () => {
    setReload((prev) => !prev);
    closeHandler();
  };

  return (
    <>
      <Stack direction={'row'} justifyContent={'space-between'} alignItems={'center'}>
        <Box>
          <Typography as="h1" variant="h4">
            Tickets
          </Typography>
        </Box>
        <Box>
          <Button variant="contained" onClick={openCreate}>
            <Translations text="TICKET.ADD_NEW_TICKET" />
          </Button>
        </Box>
      </Stack>

      <Box mt={5}>
        <List reload={reload} onEdit={openEdit} />
      </Box>

      <MuiDrawer open={ticketModal} onClose={closeHandler}>
        <Stack direction={'column'} height={'100%'}>
          <ModalHeader title={<Translations text="TICKET.ADD_TICKET" />} close={closeHandler} />
          <TicketForm ticket={selectedTicket} close={closeHandler} reload={onSuccess} />
        </Stack>
      </MuiDrawer>
      <ToastContainer position="bottom-left" />
    </>
  );
}

export default Main;
