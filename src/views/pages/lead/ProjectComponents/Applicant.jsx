import Translations from '@/layouts/components/Translations';
import { getCountryName } from '@/utils/hepler';
import { MarriageStatusName, OccupationEnum, ResidencePermitName } from '@/utils/LoanAppEnums';
import { Grid, Typography, Divider, Paper } from '@mui/material';
import dayjs from 'dayjs';

const formatDate = (date) => (date ? dayjs(date).format('DD.MM.YYYY') : '-');

const LabelValue = ({ label, value }) => (
  <Grid item xs={12} sm={6} md={4}>
    <Typography variant="caption" color="text.secondary">
      {label}
    </Typography>
    <Typography variant="body1">{value || '-'}</Typography>
  </Grid>
);

export default function Applicant({ data = {} }) {
  const { personData = {}, contactInfo = {}, financialData = {}, livingSituation = {} } = data;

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

  return (
    <Paper sx={{ p: 3 }}>
      {console.log('DATA', data)}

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
        <LabelValue label="Telefon privat" value={`${contactInfo?.telephone?.phoneNumber}`} />
        <LabelValue label="E-Mail" value={contactInfo?.email} />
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
