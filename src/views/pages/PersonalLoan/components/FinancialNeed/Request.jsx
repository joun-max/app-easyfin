import {
  Box,
  Stack,
  Typography,
  Grid,
  TextField,
  MenuItem,
  Divider,
  Button,
  IconButton,
  FormLabel,
  FormControl
} from '@mui/material';
import CalculateIcon from '@mui/icons-material/Calculate';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import AutorenewIcon from '@mui/icons-material/Autorenew';
import { EuroField } from '@/views/components/atom/Fields';

export default function Request() {
  return (
    <Stack spacing={2} mt={5}>
      {/* Title */}
      <Typography fontWeight={600}>Finanzierungswunsch</Typography>

      {/* Summary Bar */}
      <Box
        sx={{
          backgroundColor: '#f5f5f5',
          px: 2,
          py: 1.5,
          borderRadius: 0.5
        }}>
        <Stack
          direction="row"
          alignItems="center"
          spacing={2}
          py={4}
          px={2}
          divider={<Divider orientation="vertical" flexItem />}>
          {/* <CalculateIcon color="error" /> */}

          <Typography variant="body2">Ablösender Gesamtbetrag: –</Typography>

          <Typography variant="body2">
            Gesamtbedarf: <b>0,00 €</b>
          </Typography>

          <Typography variant="body2">
            Noch benötigtes Kapital: <b>0,00 €</b>
          </Typography>
        </Stack>
      </Box>

      {/* Inputs */}
      <Grid container spacing={2}>
        <Grid item xs={12} md={2}>
          <FormLabel className="form-label">Kreditbetrag</FormLabel>
          <EuroField />
        </Grid>

        <Grid item xs={12} md={2}>
          <FormLabel className="form-label">Vorgabe</FormLabel>
          <TextField select label="" size="small" fullWidth defaultValue="Rate">
            <MenuItem value="Rate">Rate</MenuItem>
            <MenuItem value="Betrag">Betrag</MenuItem>
          </TextField>
        </Grid>

        <Grid item xs={12} md={2}>
          <FormLabel className="form-label" sx={{ opacity: 0 }}>
            sdfasdasd
          </FormLabel>

          <EuroField />
        </Grid>

        <Grid item xs={12} md={3}>
          <FormLabel className="form-label">Einzugspräferenz</FormLabel>

          <TextField select label="" size="small" fullWidth defaultValue="Monatsmitte">
            <MenuItem value="Monatsanfang">Monatsanfang</MenuItem>
            <MenuItem value="Monatsmitte">Monatsmitte</MenuItem>
            <MenuItem value="Monatsende">Monatsende</MenuItem>
          </TextField>
        </Grid>

        <Grid item xs={12} md={3}>
          <Stack direction="row" spacing={0.5} alignItems="center">
            <FormControl>
              <FormLabel className="form-label">Ratenpause</FormLabel>

              <TextField select label="" size="small" fullWidth defaultValue="Januar">
                <MenuItem value="Januar">Januar</MenuItem>
                <MenuItem value="Februar">Februar</MenuItem>
                <MenuItem value="März">März</MenuItem>
              </TextField>
            </FormControl>
          </Stack>
        </Grid>
      </Grid>

      {/* Kontocheck Bar */}
      <Box
        sx={{
          backgroundColor: '#f5f4f2',
          px: 2,
          py: 1.5,
          borderRadius: 0.5
        }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Stack direction="row" spacing={1} alignItems="center">
            <Typography fontWeight={600}>Kontocheck für schnellere Kreditentscheidungen</Typography>

            <InfoOutlinedIcon fontSize="small" color="info" />
            {/* 
            <Typography variant="body2" color="primary" sx={{ cursor: 'pointer' }}>
              Anleitung
            </Typography> */}
          </Stack>

          <Button variant="outlined" size="small" startIcon={<AutorenewIcon />} disabled>
            Kontocheck starten
          </Button>
        </Stack>
      </Box>
    </Stack>
  );
}
