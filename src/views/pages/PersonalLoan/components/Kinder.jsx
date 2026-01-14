import Translations from '@/layouts/components/Translations';
import MuiToggleButton from '@/views/components/atom/MuiToggleButton';
import MuiDrawer from '@/views/components/Cards/MuiDrawer';
import ModalHeader from '@/views/components/molecules/ModalHeader';
import {
  Box,
  Button,
  FormControl,
  FormControlLabel,
  FormLabel,
  InputAdornment,
  MenuItem,
  Radio,
  RadioGroup,
  Select,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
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
      <FormControl fullWidth sx={{ marginBottom: 5 }}>
        <FormLabel className="form-label">Name</FormLabel>
        <TextField fullWidth size="small" />
      </FormControl>
      <FormControl fullWidth sx={{ marginBottom: 5 }}>
        <FormLabel className="form-label" id="Kindergeld">Kindergeld?</FormLabel>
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

      <FormControl fullWidth sx={{ marginBottom: 5 }}>
        <FormLabel className="form-label" id="allowance">Betrag</FormLabel>
        <Select fullWidth size="small" defaultValue="">
          <MenuItem value="ERSTES_ODER_ZWEITES_KIND">259 € (1./2. Kind)</MenuItem>
          <MenuItem value="DRITTES_KIND">259 € (3. Kind)</MenuItem>
          <MenuItem value="AB_VIERTEM_KIND">259 € (ab 4. Kind)</MenuItem>
        </Select>
      </FormControl>

      <FormControl fullWidth sx={{ marginBottom: 5 }}>
        <FormLabel className="form-label" id="childBenifit">Unterhaltseinnahmen??</FormLabel>
        <RadioGroup row aria-labelledby="childBenifit" name="childBenefit">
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

      <FormControl fullWidth sx={{ marginBottom: 5 }}>
        <FormLabel className="form-label" id="benifit">Betrag</FormLabel>
        <TextField
          fullWidth
          placeholder="monatlich"
          size="small"
          InputProps={{
            endAdornment: <InputAdornment position="end">€</InputAdornment>
          }}
        />
      </FormControl>
      <FormControl fullWidth sx={{ marginBottom: 5 }}>
        <FormLabel className="form-label" id="Antragsteller">Antragsteller</FormLabel>
        <MuiToggleButton
          options={[
            { value: '1', label: '1' },
            { value: '2', label: '2' },
            { value: 'both', label: 'Beide' }
          ]}
        />
      </FormControl>
      <Box mt={5}>
        <Button variant="contained">
          <Translations text="COMMON.SAVE" />
        </Button>
      </Box>
    </form>
  );
};
