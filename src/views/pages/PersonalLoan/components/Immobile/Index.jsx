import { childrenBelongTo } from '@/utils/LoanAppEnums';
import DatePickerField from '@/views/components/atom/DatePickerField';
import { AreaField, EuroField } from '@/views/components/atom/Fields';
import MuiToggleButton from '@/views/components/atom/MuiToggleButton';
import {
  Box,
  Button,
  FormControl,
  FormControlLabel,
  FormLabel,
  Link,
  MenuItem,
  RadioGroup,
  Select,
  Stack,
  TextField,
  Tooltip,
  Typography,
  IconButton,
  Radio
} from '@mui/material';
import React from 'react';

function Immobile() {
  return (
    <Box>
      <Box
        sx={{
          backgroundColor: '#e9e9e9',
          p: 2,
          borderRadius: 0.5
        }}>
        <Stack spacing={1.5}>
          <Typography fontWeight={600} variant="h6">
            Immobilienvermögen
          </Typography>

          <Typography variant="body1">Sind eigene Immobilien vorhanden?</Typography>

          <Stack direction="row" spacing={2} alignItems="center">
            <Button variant="contained" size="small">
              Immobilie erfassen
            </Button>

            <Link
              component="button"
              underline="none"
              sx={{
                fontSize: 14,
                color: 'primary.main'
              }}>
              Keine Immobilien vorhanden
            </Link>
          </Stack>
        </Stack>
      </Box>

      <Box mt={3}>
        <Box>
          <Property />
          <Box
            sx={{
              backgroundColor: '#e9e9e9',
              p: 2,
              borderRadius: 0.5
            }}>
            <Stack spacing={1.5}>
              <Typography fontWeight={600} variant="h6">
                Darlehen
              </Typography>

              <Typography variant="body1">Existieren Immobilienfinanzierungen?</Typography>

              <Stack direction="row" spacing={2} alignItems="center">
                <Button variant="contained" size="small">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width={20}
                    height={20}
                    viewBox="0 0 24 24"
                    style={{ marginRight: '10px' }}>
                    <path
                      fill="currentColor"
                      d="M18 12.998h-5v5a1 1 0 0 1-2 0v-5H6a1 1 0 0 1 0-2h5v-5a1 1 0 0 1 2 0v5h5a1 1 0 0 1 0 2"></path>
                  </svg>
                  Darlehen
                </Button>

                <Link
                  component="button"
                  underline="none"
                  sx={{
                    fontSize: 14,
                    color: 'primary.main'
                  }}>
                  Keine Darlehen vorhanden
                </Link>
              </Stack>
            </Stack>
          </Box>
          <Loan />
        </Box>
      </Box>
    </Box>
  );
}

export default Immobile;

const Property = () => {
  return (
    <Stack direction={'column'} gap={3} sx={{ background: '#f5f5f5', p: 3, mb: 3 }}>
      <Box>
        <Stack direction={'row'} justifyContent={'space-between'}>
          <Box>
            <Typography variant="label1">Immobile</Typography>
          </Box>
          <Box>
            <IconButton size="small">
              <svg xmlns="http://www.w3.org/2000/svg" width={20} height={20} viewBox="0 0 24 24">
                <path
                  fill="none"
                  stroke="#f00"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 7h16m-10 4v6m4-6v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"></path>
              </svg>
            </IconButton>
          </Box>
        </Stack>
      </Box>
      <Box>
        <Stack direction="row" gap={2}>
          <Box>
            <FormControl>
              <FormLabel className="form-label">Art der Immobilie</FormLabel>
              <Select size="small">
                <MenuItem value="EIGENTUMSWOHNUNG">Eigentumswohnung</MenuItem>
                <MenuItem value="EINFAMILIENHAUS">Einfamilienhaus</MenuItem>
                <MenuItem value="MEHRFAMILIENHAUS">Mehrfamilienhaus</MenuItem>
                <MenuItem value="BUEROGEBAEUDE">Bürogebäude</MenuItem>
              </Select>
            </FormControl>
          </Box>
          <Box>
            <FormControl>
              <FormLabel className="form-label">
                Bezeichnung zur Identifikation (z.B. Straße)
              </FormLabel>
              <TextField size="small" />
            </FormControl>
          </Box>
          <Box>
            <FormControl>
              <FormLabel className="form-label">Wert der Immobilie</FormLabel>
              <EuroField />
            </FormControl>
          </Box>
          <Box sx={{ marginLeft: 'auto' }}>
            <FormControl>
              <FormLabel className="form-label">Antragsteller</FormLabel>
              <MuiToggleButton
                options={[
                  { value: childrenBelongTo?.FIRST_APPLICANT?.value, label: '1' },
                  { value: childrenBelongTo?.SECOND_APPLICANT?.value, label: '2' },
                  { value: childrenBelongTo?.BOTH?.value, label: 'Beide' }
                ]}
              />
            </FormControl>
          </Box>
        </Stack>
      </Box>
      <Box>
        <Stack direction="row" gap={2}>
          <Box>
            <FormControl>
              <FormLabel className="form-label">Nebenkosten</FormLabel>
              <EuroField />
            </FormControl>
          </Box>
          <Box>
            <FormControl>
              <FormLabel className="form-label">Gesamte Wohnfläche</FormLabel>
              <AreaField />
            </FormControl>
          </Box>
          <Box>
            <FormControl>
              <FormLabel className="form-label">Wie wird die Immobilie genutzt?</FormLabel>
              <RadioGroup
                row
                aria-labelledby="demo-radio-buttons-group-label"
                defaultValue="female"
                name="radio-buttons-group">
                <FormControlLabel value="EIGENGENUTZT" control={<Radio />} label=" Eigengenutzt " />
                <FormControlLabel value="VERMIETET" control={<Radio />} label=" Vermietet " />
                <FormControlLabel
                  value="EIGENGENUTZT_UND_VERMIETET"
                  control={<Radio />}
                  label="Beides"
                />
              </RadioGroup>
            </FormControl>
          </Box>
          <Box ml={'auto'}>
            <FormControl>
              <FormLabel className="form-label">Mieteinnahmen (kalt)</FormLabel>
              <EuroField />
            </FormControl>
          </Box>
          <Box>
            <FormControl>
              <Tooltip title="Bezeichnet die Mieteinnahmen laut Mietvertrag">
                <FormLabel className="form-label">Gesamtmieteinnahmen </FormLabel>
              </Tooltip>
              <EuroField />
            </FormControl>
          </Box>
          <Box>
            <FormControl>
              <FormLabel className="form-label">Vermietete Wohnfläche</FormLabel>
              <AreaField />
            </FormControl>
          </Box>
        </Stack>
      </Box>
    </Stack>
  );
};

const Loan = () => {
  return (
    <Stack direction={'column'} gap={3} sx={{ background: '#f5f5f5', p: 3, mb: 3 }}>
      <Box>
        <Stack direction={'row'} justifyContent={'space-between'}>
          <Box>
            <Typography variant="label1">Darlehen 1</Typography>
          </Box>
          <Box>
            <IconButton size="small">
              <svg xmlns="http://www.w3.org/2000/svg" width={20} height={20} viewBox="0 0 24 24">
                <path
                  fill="none"
                  stroke="#f00"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 7h16m-10 4v6m4-6v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"></path>
              </svg>
            </IconButton>
          </Box>
        </Stack>
      </Box>
      <Box>
        <Stack direction={'row'} gap={2}>
          <Box>
            <FormControl>
              <FormLabel className="form-label">Rate</FormLabel>
              <EuroField />
            </FormControl>
          </Box>
          <Box>
            <FormControl>
              <FormLabel className="form-label">Restschuld</FormLabel>
              <EuroField />
            </FormControl>
          </Box>
          <Box>
            <FormControl>
              <FormLabel className="form-label">Zinsbindung bis</FormLabel>
              <DatePickerField />
            </FormControl>
          </Box>
        </Stack>
      </Box>
    </Stack>
  );
};
