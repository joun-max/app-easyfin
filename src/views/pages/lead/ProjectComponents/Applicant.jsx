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
  const { personData = {}, livingSituation = {}, financialData = {}, contactInfo = {} } = data;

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
      {/* ================= Personal Data ================= */}
      <Typography variant="h6" gutterBottom>
        Persönliche Daten
      </Typography>

      <Grid container spacing={2}>
        <LabelValue label="Anrede" value={salutation(personData?.person?.gender)} />
        <LabelValue
          label="Titel"
          value={
            personData?.person?.title?.prof ? 'Prof.' : personData?.person?.title?.dr ? 'Dr.' : '-'
          }
        />
        <LabelValue label="Vorname" value={personData?.person?.firstName} />
        <LabelValue label="Nachname" value={personData?.person?.lastName} />
        <LabelValue label="Geburtsdatum" value={formatDate(personData?.dob)} />
        <LabelValue label="Geburtsort" value={personData?.birthPlace} />
        <LabelValue
          label="Familienstand"
          value={
            personData?.maritalStatus?.['@type']
              ? MarriageStatusName[personData?.maritalStatus?.['@type']]
              : ''
          }
        />
        <LabelValue
          label="Staatsangehörigkeit"
          value={personData?.nationality ? getCountryName(personData?.nationality, 2) : null}
        />
      </Grid>
      <Divider sx={{ my: 3 }} />
      {/* ================= Contact & Other ================= */}
      <Typography variant="h6" gutterBottom>
        Weitere Angaben
      </Typography>

      <Grid container spacing={2}>
        <LabelValue
          label="Telefon"
          value={`${contactInfo?.telephone?.phonePrefix} ${contactInfo?.telephone?.phoneNumber}`}
        />
        <LabelValue label="E-Mail" value={contactInfo?.email} />
        <LabelValue
          label="Sozialversicherungsnummer"
          value={financialData?.otherInfo?.socialSecurityNumber}
        />
        <LabelValue
          label="Einkommen Vorjahr"
          value={
            financialData?.otherInfo?.prevGrossAnnualIncome
              ? `${financialData?.otherInfo?.prevGrossAnnualIncome} €`
              : '-'
          }
        />
        <LabelValue
          label="Einkommen aktuelles Jahr"
          value={
            financialData?.otherInfo?.grossAnnualIncomeExpected
              ? `${financialData?.otherInfo?.grossAnnualIncomeExpected} €`
              : '-'
          }
        />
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

      <Divider sx={{ my: 3 }} />

      {/* ================= Aufenthalt ================= */}
      <Typography variant="h6" gutterBottom>
        Aufenthalt & Arbeitserlaubnis
      </Typography>

      <Grid container spacing={2}>
        <LabelValue
          label="In Deutschland seit"
          value={formatDate(personData?.notEUCitizen?.inGermanySince)}
        />
        <LabelValue
          label="Aufenthaltstitel"
          value={
            personData?.notEUCitizen?.residencePermit?.['@type']
              ? ResidencePermitName[personData?.notEUCitizen?.residencePermit?.['@type']]
              : null
          }
        />
        <LabelValue
          label="Aufenthalt befristet bis"
          value={formatDate(personData?.notEUCitizen?.residencePermit?.limitedTo)}
        />
        <LabelValue
          label="Arbeitserlaubnis"
          value={
            personData?.notEUCitizen?.residencePermit?.workPermit?.['@type'] ? (
              personData?.notEUCitizen?.residencePermit?.workPermit?.['@type'] ===
              'ARBEITSERLAUBNIS_VORHANDEN' ? (
                <Translations text="COMMON.YES" />
              ) : (
                <Translations text="COMMON.NO" />
              )
            ) : null
          }
        />
        <LabelValue
          label="Arbeitserlaubnis befristet bis"
          value={formatDate(personData?.notEUCitizen?.residencePermit?.workPermit?.limitedTo)}
        />
      </Grid>

      <Divider sx={{ my: 3 }} />

      {/* ================= Job & Income ================= */}
      <Typography variant="h6" gutterBottom>
        Beruf & Einkommen
      </Typography>

      <Grid container spacing={2}>
        <LabelValue
          label="Art der Beschäftigung"
          value={
            financialData?.occupation?.['@type']
              ? OccupationEnum[financialData?.occupation?.['@type']]
              : null
          }
        />
        <LabelValue label="Beruf" value={financialData?.occupation?.profession} />
        <LabelValue
          label="Tätigkeit"
          value={financialData?.occupation?.independentActivity?.jobTitle}
        />
        <LabelValue
          label="Arbeitgeber"
          value={financialData?.occupation?.independentActivity?.company}
        />
        <LabelValue
          label="Beschäftigt seit"
          value={formatDate(financialData?.occupation?.independentActivity?.workingSince)}
        />
        <LabelValue
          label="Monatliches Einkommen"
          value={
            financialData?.occupation?.monthlyIncome
              ? `${financialData.occupation.monthlyIncome} €`
              : '-'
          }
        />
        <LabelValue label="Steuer-ID" value={financialData?.taxId} />
      </Grid>

      <Divider sx={{ my: 3 }} />

      {/* ================= Retirement ================= */}
      <Typography variant="h6" gutterBottom>
        Situation nach Renteneintritt
      </Typography>

      <Grid container spacing={2}>
        <LabelValue
          label="Renteneintritt"
          value={formatDate(financialData?.occupation?.situationAfterRetirement?.retirementDate)}
        />
        <LabelValue
          label="Gesetzliche Rente"
          value={
            financialData?.occupation?.situationAfterRetirement?.statutoryPensionMonthly
              ? `${financialData?.occupation?.situationAfterRetirement?.statutoryPensionMonthly} €`
              : '-'
          }
        />
        <LabelValue
          label="Private Rente"
          value={
            financialData?.occupation?.situationAfterRetirement?.privatePensionMonthly
              ? `${financialData?.occupation?.situationAfterRetirement?.privatePensionMonthly} €`
              : '-'
          }
        />
        <LabelValue
          label="Sonstiges Einkommen"
          value={
            financialData?.occupation?.situationAfterRetirement?.otherIncomeMonthly
              ? `${financialData?.occupation?.situationAfterRetirement?.otherIncomeMonthly} €`
              : '-'
          }
        />
      </Grid>
    </Paper>
  );
}
