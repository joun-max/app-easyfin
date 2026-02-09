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
  FormControl,
  Select
} from '@mui/material';
import CalculateIcon from '@mui/icons-material/Calculate';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import AutorenewIcon from '@mui/icons-material/Autorenew';
import { EuroField } from '@/views/components/atom/Fields';
import { getIn } from 'formik';

export default function Request({ formik }) {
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
          <FormControl>
            <FormLabel className="form-label">Kreditbetrag</FormLabel>
            <EuroField
              name={'financingRequirement.financingRequest.loanAmount'}
              value={getIn(formik.values, 'financingRequirement.financingRequest.loanAmount')}
              setFieldValue={formik.setFieldValue}
            />
          </FormControl>
        </Grid>

        <Grid item xs={12} md={2}>
          <FormControl>
            <FormLabel className="form-label">Vorgabe</FormLabel>
            <Select
              size="small"
              fullWidth
              name={'financingRequirement.financingRequest.paymentType'}
              value={getIn(formik.values, 'financingRequirement.financingRequest.paymentType')}
              onChange={formik.handleChange}>
              <MenuItem value="Rate">Rate</MenuItem>
              <MenuItem value="Betrag">Betrag</MenuItem>
            </Select>
          </FormControl>
        </Grid>

        <Grid item xs={12} md={2}>
          <FormControl>
            <FormLabel className="form-label" sx={{ opacity: 0 }}>
              NO_LABEL
            </FormLabel>
            {getIn(formik.values, 'financingRequirement.financingRequest.paymentType') ===
            'Rate' ? (
              <EuroField
                name={'financingRequirement.financingRequest.monthlyRate'}
                value={getIn(formik.values, 'financingRequirement.financingRequest.monthlyRate')}
                setFieldValue={formik.setFieldValue}
              />
            ) : (
              <TextField
                size="small"
                placeholder="Monate"
                name={'financingRequirement.financingRequest.termInMonths'}
                value={getIn(formik.values, 'financingRequirement.financingRequest.termInMonths')}
                onChange={formik.handleChange}
              />
            )}
          </FormControl>
        </Grid>

        <Grid item xs={12} md={2}>
          <FormControl>
            <FormLabel className="form-label">Einzugspräferenz</FormLabel>

            <Select
              size="small"
              fullWidth
              name={'financingRequirement.financingRequest.installmentPaymentDate'}
              value={getIn(
                formik.values,
                'financingRequirement.financingRequest.installmentPaymentDate'
              )}
              onChange={formik.handleChange}>
              <MenuItem value="MONATSMITTE">Monatsmitte</MenuItem>
              <MenuItem value="MONATSENDE">Monatsende</MenuItem>
            </Select>
          </FormControl>
        </Grid>

        <Grid item xs={12} md={2}>
          <FormControl>
            <FormLabel className="form-label">Ratenpause</FormLabel>

            <Select size="small" fullWidth>
              <MenuItem value="JANUARY">Januar</MenuItem>
              <MenuItem value="FEBRUARY">Februar</MenuItem>
              <MenuItem value="MARCH">März</MenuItem>
              <MenuItem value="APRIL">April</MenuItem>
              <MenuItem value="MAY">Mai</MenuItem>
              <MenuItem value="JUNE">Juni</MenuItem>
              <MenuItem value="JULY">Juli</MenuItem>
              <MenuItem value="AUGUST">August</MenuItem>
              <MenuItem value="SEPTEMBER">September</MenuItem>
              <MenuItem value="OCTOBER">Oktober</MenuItem>
              <MenuItem value="NOVEMBER">November</MenuItem>
              <MenuItem value="DECEMBER">Dezember</MenuItem>
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={12} md={2}>
          <FormControl>
            <FormLabel className="form-label">Provisionswunsch</FormLabel>
            <EuroField
              name={'financingRequirement.financingRequest.commissionRequestPercent'}
              value={getIn(
                formik.values,
                'financingRequirement.financingRequest.commissionRequestPercent'
              )}
              setFieldValue={formik.setFieldValue}
            />
          </FormControl>
        </Grid>
      </Grid>

      {/* Kontocheck Bar */}
      {/* <Box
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
            
            <Typography variant="body2" color="primary" sx={{ cursor: 'pointer' }}>
              Anleitung
            </Typography>
          </Stack>

          <Button variant="outlined" size="small" startIcon={<AutorenewIcon />} disabled>
            Kontocheck starten
          </Button>
        </Stack>
      </Box> */}
    </Stack>
  );
}
