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
import Translations from '@/layouts/components/Translations';
export default function Request({ formik }) {
  return (
    <Stack spacing={2} mt={5}>
      {/* Title */}
      <Typography fontWeight={600}>
        {' '}
        <Translations text="EASYCREDIT.FINANCING_PURPOSE_TITLE" />
      </Typography>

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

          <Typography variant="body2">
            <Translations text="EASYCREDIT.SUMMARY_OWING" />: -
          </Typography>

          <Typography variant="body2">
            <Translations text="EASYCREDIT.SUMMARY_TOTAL" />: <b>0,00 €</b>
          </Typography>

          <Typography variant="body2">
            <Translations text="EASYCREDIT.SUMMARY_NEEDED" />: <b>0,00 €</b>
          </Typography>
        </Stack>
      </Box>

      {/* Inputs */}
      <Grid container spacing={2}>
        <Grid item xs={12} md={2}>
          <FormControl>
            <FormLabel className="form-label">
              <Translations text="EASYCREDIT.LOAN_AMOUNT" />
            </FormLabel>
            <EuroField
              name={'financingRequirement.financingRequest.loanAmount'}
              value={getIn(formik.values, 'financingRequirement.financingRequest.loanAmount')}
              setFieldValue={formik.setFieldValue}
            />
          </FormControl>
        </Grid>

        <Grid item xs={12} md={2}>
          <FormControl>
            <FormLabel className="form-label">
              <Translations text="EASYCREDIT.PAYMENT_TYPE" />
            </FormLabel>
            <Select
              size="small"
              fullWidth
              name={'financingRequirement.financingRequest.paymentType'}
              value={getIn(formik.values, 'financingRequirement.financingRequest.paymentType')}
              onChange={formik.handleChange}>
              <MenuItem value="Rate">
                <Translations text="EASYCREDIT.MONTHLY_RATE" />
              </MenuItem>
              <MenuItem value="Betrag">
                {' '}
                <Translations text="EASYCREDIT.TERM_IN_MONTHS" />
              </MenuItem>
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
            <FormLabel className="form-label">
              {' '}
              <Translations text="EASYCREDIT.PAYMENT_PREFERENCE" />
            </FormLabel>

            <Select
              size="small"
              fullWidth
              name={'financingRequirement.financingRequest.installmentPaymentDate'}
              value={getIn(
                formik.values,
                'financingRequirement.financingRequest.installmentPaymentDate'
              )}
              onChange={formik.handleChange}>
              <MenuItem value="MONATSMITTE">
                <Translations text="EASYCREDIT.PAYMENT_MIDMONTH" />
              </MenuItem>
              <MenuItem value="MONATSENDE">
                <Translations text="EASYCREDIT.PAYMENT_ENDMONTH" />
              </MenuItem>
            </Select>
          </FormControl>
        </Grid>

        <Grid item xs={12} md={2}>
          <FormControl>
            <FormLabel className="form-label">
              {' '}
              <Translations text="EASYCREDIT.INSTALLMENT_PAUSE" />
            </FormLabel>

            <Select size="small" fullWidth>
              <MenuItem value="JANUARY">
                <Translations text="EASYCREDIT.JANUARY" />
              </MenuItem>
              <MenuItem value="FEBRUARY">
                <Translations text="EASYCREDIT.FEBRUARY" />
              </MenuItem>
              <MenuItem value="MARCH">
                <Translations text="EASYCREDIT.MARCH" />
              </MenuItem>
              <MenuItem value="APRIL">
                <Translations text="EASYCREDIT.APRIL" />
              </MenuItem>
              <MenuItem value="MAY">
                {' '}
                <Translations text="EASYCREDIT.MAY" />
              </MenuItem>
              <MenuItem value="JUNE">
                <Translations text="EASYCREDIT.JUNE" />
              </MenuItem>
              <MenuItem value="JULY">
                {' '}
                <Translations text="EASYCREDIT.JULY" />
              </MenuItem>
              <MenuItem value="AUGUST">
                <Translations text="EASYCREDIT.AUGUST" />
              </MenuItem>
              <MenuItem value="SEPTEMBER">
                <Translations text="EASYCREDIT.SEPTEMBER" />
              </MenuItem>
              <MenuItem value="OCTOBER">
                <Translations text="EASYCREDIT.OCTOBER" />
              </MenuItem>
              <MenuItem value="NOVEMBER">
                {' '}
                <Translations text="EASYCREDIT.NOVEMBER" />
              </MenuItem>
              <MenuItem value="DECEMBER">
                <Translations text="EASYCREDIT.DECEMBER" />
              </MenuItem>
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={12} md={2}>
          <FormControl>
            <FormLabel className="form-label">
              {' '}
              <Translations text="EASYCREDIT.COMMISSION_REQUEST" />
            </FormLabel>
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
