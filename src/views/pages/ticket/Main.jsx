import MuiDrawer from '@/views/components/Cards/MuiDrawer';
import ModalHeader from '@/views/components/molecules/ModalHeader';
import { Button, Stack, Typography, Box } from '@mui/material';
import React, { useState } from 'react';
import TicketForm from './TicketForm';

function Main() {
  const [ticketModal, setTicketModal] = useState(false);

  const openHandler = () => setTicketModal(true);
  const closeHandler = () => setTicketModal(false);

  return (
    <>
      <Stack direction={'row'} justifyContent={'space-between'} alignItems={'center'}>
        <Box>
          <Typography as="h1" variant="h4">
            Tickets
          </Typography>
        </Box>
        <Box>
          <Button variant="contained" onClick={openHandler}>
            Add New Ticket
          </Button>
        </Box>
      </Stack>

      <MuiDrawer open={ticketModal} onClose={closeHandler}>
        <Stack direction={'column'} height={'100%'}>
          <ModalHeader title="Add ticket" close={closeHandler} />
          <TicketForm />
        </Stack>
      </MuiDrawer>
    </>
  );
}

export default Main;
