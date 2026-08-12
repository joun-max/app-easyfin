import Translations from '@/layouts/components/Translations';
import { getCountryName } from '@/utils/hepler';
import { MarriageStatusName, OccupationEnum, ResidencePermitName } from '@/utils/LoanAppEnums';
import { Grid, Typography, Divider, Paper } from '@mui/material';
// import dayjs from 'dayjs';
import moment from '@/utils/momentWithLocale';

const formatDate = (date) => (date ? moment(date,'DD/MM/YYYY').format('DD.MM.YYYY') : '-');

const LabelValue = ({ label, value }) => (
  <Grid item xs={12} sm={6} md={4}>
    {label === 'Telefon geschäftlich'
      ? console.log('Telefon geschäftlich', value, typeof value, value !== 'undefined')
      : ''}
    <Typography variant="caption" color="text.secondary">
      {label}
    </Typography>
    <Typography variant="body1">{value || '-'}</Typography>
  </Grid>
);

export default function Applicant({ data = {} }) {
  const { personalData = {}, livingSituation = {} } = data;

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
      {console.log('personal', personalData)}
      {/* ================= Personal Data ================= */}
      <Typography variant="h6" gutterBottom>
        Persönliche Daten
      </Typography>
      <Grid container spacing={2}>
        <LabelValue label="Anrede" value={salutation(personalData?.salutation)} />
        <Grid item xs={12} sm={6} md={4}>
          <Typography variant="caption" color="text.secondary">
            Titel
          </Typography>

          {personalData?.titles && Array.isArray(personalData?.titles) && (
            <Typography variant="body1">
              {personalData?.titles
                .map((item) => {
                  if (item === 'DOKTOR') return 'Dr.';
                  if (item === 'PROFESSOR') return 'Prof.';
                })
                .join(', ')}
            </Typography>
          )}
        </Grid>
        {console.log(
          'personalData?.birthDate',
          personalData?.birthDate,
          typeof personalData?.birthDate
        )}
        {/* <LabelValue label="Titel" value={personalData?.titles} /> */}
        <LabelValue label="Vorname" value={personalData?.firstName} />
        <LabelValue label="Nachname" value={personalData?.lastName} />
        <LabelValue label="Geburtsdatum" value={formatDate(personalData?.birthDate)} />
        <LabelValue label="Geburtsort" value={personalData?.birthPlace} />
        <LabelValue
          label="Familienstand"
          value={personalData?.maritalStatus ? MarriageStatusName[personalData?.maritalStatus] : ''}
        />
        <LabelValue
          label="Geburtsland"
          value={personalData?.birthCountry ? getCountryName(personalData?.birthCountry, 2) : null}
        />
      </Grid>
      <Divider sx={{ my: 3 }} />
      {/* ================= Contact & Other ================= */}
      <Typography variant="h6" gutterBottom>
        Weitere Angaben
      </Typography>
      <Grid container spacing={2}>
        <LabelValue label="Telefon privat" value={personalData?.phonePrivate} />
        <LabelValue label="Telefon geschäftlich" value={personalData?.phoneBusiness} />
        <LabelValue label="E-Mail" value={personalData?.email} />
      </Grid>
      <Divider sx={{ my: 3 }} />
      {/* ================= Address ================= */}
      <Typography variant="h6" gutterBottom>
        Adresse
      </Typography>
      <Grid container spacing={2}>
        <LabelValue label="Straße" value={livingSituation?.currentAddress?.street} />
        <LabelValue label="Nr." value={livingSituation?.currentAddress?.houseNumber} />
        <LabelValue label="PLZ" value={livingSituation?.currentAddress?.plz} />
        <LabelValue label="Ort" value={livingSituation?.currentAddress?.city} />
        <LabelValue
          label="Wohnhaft seit"
          value={formatDate(livingSituation?.currentAddress?.livingSince)}
        />
      </Grid>
    </Paper>
  );
}
