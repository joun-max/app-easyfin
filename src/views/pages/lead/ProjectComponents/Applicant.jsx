import Translations from '@/layouts/components/Translations';
import { getCountryName } from '@/utils/hepler';
import { MarriageStatusName, OccupationEnum, ResidencePermitName } from '@/utils/LoanAppEnums';
import {
  Grid,
  Typography,
  Divider,
  Paper,
  Box,
  Stack,
  IconButton,
  Button,
  TextField,
  FormControl
} from '@mui/material';
// import dayjs from 'dayjs';
import { useState } from 'react';
import moment from '@/utils/momentWithLocale';

const formatDate = (date) => (date ? moment(date).format('DD.MM.YYYY') : '-');

const LabelValue = ({ label, value }) => (
  <Grid item xs={12} sm={6} md={4}>
    <Typography variant="caption" color="text.secondary">
      {label}
    </Typography>
    <Typography variant="body1">{value || '-'}</Typography>
  </Grid>
);

export default function Applicant({
  data = {},
  editField,
  setEditField,
  isSecondApplicant,
  isEditable,
  setRawData,
  firstAppEmail
}) {
  const { personData = {}, contactInfo = {}, financialData = {}, livingSituation = {} } = data;

  const [email, setEmail] = useState(contactInfo?.email);
  const [isSame, setIsSame] = useState(false);
  const firstApplicantEmail = firstAppEmail;
  function salutation(item) {
    switch (item) {
      case 'FRAU':
        return 'Frau';
        break;
      case 'HERR':
        return 'Herr';
        break;
      case 'DIVERS':
        return 'Divers';
        break;

      default:
        return '';
        break;
    }
  }

  const handleEmailChnage = () => {
    if (firstApplicantEmail === email) {
      setIsSame(true);
      return false;
    }
    setIsSame(false);
    setRawData((prevState) => ({
      ...prevState,
      households: prevState.households.map((household) => ({
        ...household,
        applicants: {
          ...household.applicants,
          secondApplicant: {
            ...household.applicants.secondApplicant,
            contactInfo: {
              ...household.applicants.secondApplicant.contactInfo,
              email: email
            }
          }
        }
      }))
    }));
    setEditField(false);
  };

  return (
    <Paper sx={{ p: 3 }}>
      {/* ================= Personal Data ================= */}
      <Typography variant="h6" gutterBottom>
        Persönliche Daten
      </Typography>
      <Grid container spacing={2}>
        <LabelValue label="Anrede" value={salutation(personData?.person?.gender)} />
        {/* <LabelValue label="Titel" value={personData?.titles} /> */}
        <LabelValue label="Vorname" value={personData?.person?.firstName} />
        <LabelValue label="Nachname" value={personData?.person?.lastName} />
        <LabelValue label="Geburtsdatum" value={formatDate(personData?.dob)} />
        <LabelValue label="Geburtsort" value={personData?.birthPlace} />
        <LabelValue
          label="Familienstand"
          value={
            personData?.maritalStatus
              ? MarriageStatusName[personData?.maritalStatus?.['@type']]
              : ''
          }
        />
        <LabelValue
          label="Geburtsland"
          value={personData?.nationality ? getCountryName(personData?.nationality, 2) : null}
        />
      </Grid>
      <Divider sx={{ my: 3 }} />
      {/* ================= Contact & Other ================= */}
      <Typography variant="h6" gutterBottom>
        Weitere Angaben
      </Typography>
      <Grid container spacing={2}>
        <LabelValue label="Telefon privat" value={contactInfo?.telephone?.phoneNumber} />
        <Grid item xs={12} sm={8}>
          {editField && isSecondApplicant ? (
            <FormControl fullWidth>
              <Stack direction={'row'} gap={1}>
                <Box>
                  <TextField
                    fullWidth
                    size="small"
                    value={email || ''}
                    onChange={(e) => {
                      setIsSame(false);
                      setEmail(e.target.value);
                    }}
                    error={isSame}
                    helperText={
                      isSame &&
                      'Die E-Mail-Adresse darf nicht mit der des ersten Bewerbers übereinstimmen.'
                    }
                  />
                </Box>
                <Box>
                  <Stack
                    direction={'row'}
                    justifyContent={'space-between'}
                    alignItems={'center'}
                    gap={2}>
                    <Button
                      variant="contained"
                      color="success"
                      // sx={{ fontSize: '11px', padding: '3px 0px' }}
                      onClick={() => handleEmailChnage()}>
                      Save
                    </Button>
                    <Button
                      variant="contained"
                      color="error"
                      // sx={{ fontSize: '11px', padding: '3px 0px' }}
                      onClick={() => setEditField(false)}>
                      Cancel
                    </Button>
                  </Stack>
                </Box>
              </Stack>
            </FormControl>
          ) : (
            <Box>
              <Stack direction={'row'} alignItems={'center'} gap={2}>
                <Typography variant="caption" color="text.secondary">
                  E-Mail
                </Typography>
                {isEditable && isSecondApplicant && (
                  <IconButton size="small" color="primary" onClick={() => setEditField(true)}>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="1em"
                      height="1em"
                      viewBox="0 0 24 24">
                      <path d="M0 0h24v24H0z" fill="none" />
                      <g
                        fill="none"
                        stroke="currentColor"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2">
                        <path d="M7 7H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-1" />
                        <path d="M20.385 6.585a2.1 2.1 0 0 0-2.97-2.97L9 12v3h3zM16 5l3 3" />
                      </g>
                    </svg>
                  </IconButton>
                )}
              </Stack>
              <Typography variant="body1">{contactInfo?.email || '-'}</Typography>
            </Box>
          )}
        </Grid>
      </Grid>
      <Divider sx={{ my: 3 }} />
      {/* ================= Address ================= */}
      <Typography variant="h6" gutterBottom>
        Adresse
      </Typography>
      <Grid container spacing={2}>
        <LabelValue label="Straße" value={livingSituation?.address?.street} />
        <LabelValue label="Nr." value={livingSituation?.address?.houseNo} />
        <LabelValue label="PLZ" value={livingSituation?.address?.plz} />
        <LabelValue label="Ort" value={livingSituation?.address?.ort} />
        <LabelValue label="Wohnhaft seit" value={formatDate(livingSituation?.residenseSince)} />
      </Grid>
    </Paper>
  );
}
