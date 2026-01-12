import Translations from '@/layouts/components/Translations';
import MuiDrawer from '@/views/components/Cards/MuiDrawer';
import ModalHeader from '@/views/components/molecules/ModalHeader';
import {
  Box,
  Button,
  FormControl,
  FormControlLabel,
  FormLabel,
  Radio,
  RadioGroup,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import React from 'react';

function Kinder() {
  const [openDrawer, setOpenDrawer] = React.useState(false);
  const handleDrawerOpen = () => {
    setOpenDrawer(true);
  };
  const handleDrawerClose = () => {
    setOpenDrawer(false);
  };
  return (
    <>
      <Box sx={{ background: '#f5f5f5', p: 3 }}>
        <Typography variant="h6" mb={4}>
          Kinder
        </Typography>
        <Typography mb={3}>Leben Kinder im Haushalt?</Typography>
        <Stack direction={'row'} gap={4}>
          <Box>
            <Button variant="contained" size="small" onClick={handleDrawerOpen}>
              Kind erfassen
            </Button>
          </Box>
          <Box>
            <Button variant="text" size="small">
              Keine Kinder vorhanden
            </Button>
          </Box>
        </Stack>
      </Box>
      <MuiDrawer open={openDrawer} onClose={handleDrawerClose}>
        <ModalHeader title="Kinder" close={handleDrawerClose} />
        <KinderForm />
      </MuiDrawer>
    </>
  );
}

export default Kinder;

const KinderForm = () => {
  return (
    <form>
      <FormControl fullWidth sx={{ marginBottom: 3 }}>
        <FormLabel>Name</FormLabel>
        <TextField fullWidth size="small" />
      </FormControl>
      <FormControl fullWidth mb={3}>
        <FormLabel id="Kindergeld">Kindergeld?</FormLabel>
        <RadioGroup row aria-labelledby="Kindergeld" name="childBenefit">
          <FormControlLabel
            value={true}
            control={<Radio />}
            label={<Translations text="COMMON.YES" />}
          />
          <FormControlLabel
            value={false}
            control={<Radio />}
            label={<Translations text="COMMON.NO" />}
          />
        </RadioGroup>
      </FormControl>
      <FormControl fullWidth mb={3}>
        <FormLabel id="Kindergeld">Betrag?</FormLabel>
      </FormControl>
    </form>
  );
};
