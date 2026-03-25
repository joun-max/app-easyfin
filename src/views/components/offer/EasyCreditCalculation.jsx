import { Skeleton, Stack, Box, Grid, Typography, Divider } from '@mui/material';
import React, { useEffect, useState, useRef } from 'react';
import AccordianComp from '@/views/components/AccordianComp';
import ErrorBoundary from '@/services/ErrorBoundary';
import Image from 'next/image';
import { FormatNumber } from '@/utils/Formator';

function EasyCreditCalculation({ offer }) {
  const [expanded, setExpanded] = React.useState('Produktdetails');
  const handleChange = (panel) => (event, newExpanded) => {
    setExpanded(newExpanded ? panel : false);
  };
  return (
    <>
      <AccordianComp
        expanded={expanded}
        handleChange={handleChange}
        id="Produktdetails"
        header="Produktdetails">
        <ErrorBoundary>
          <Box
            sx={{
              width: '100%',
              p: 4,
              borderRadius: 2,
              backgroundColor: '#f7f7f7'
            }}>
            {/* Header */}
            <Grid container alignItems="center" spacing={1} sx={{ mb: 3 }}>
              <Grid item>
                <Image
                  src={offer?.ratenkredit?.produktanbieter?.logo?.svg}
                  width={40}
                  height={40}
                  alt={offer?.ratenkredit?.produktanbieter?.name}
                />
              </Grid>
              <Grid item>
                <Typography variant="body2" fontWeight={600}>
                  {offer?.ratenkredit?.produktanbieter?.name}
                </Typography>
              </Grid>
            </Grid>

            {/* Data Rows */}
            <Row
              label="2/3-Sollzins (Zinsspanne)"
              value={`${offer?.gesamtkonditionen?.sollzins} % (${offer?.gesamtkonditionen?.konditionsspanne?.minimum?.sollzins}% - ${offer?.gesamtkonditionen?.konditionsspanne?.maximum?.sollzins})`}
            />
            <Row
              label="2/3-Effektivzins (Zinsspanne)"
              value={`${offer?.gesamtkonditionen?.effektivzins} % (${offer?.gesamtkonditionen?.konditionsspanne?.minimum?.effektivzins}% - ${offer?.gesamtkonditionen?.konditionsspanne?.maximum?.effektivzins})`}
            />
            <Row
              label="Monatliche Gesamtrate"
              value={`${offer?.gesamtkonditionen?.rateMonatlich} €`}
            />
            <Row
              label="Gesamtlaufzeit"
              value={`${offer?.gesamtkonditionen?.laufzeitInMonaten} Monate`}
            />
            <Row
              label="Auszahlungsbetrag"
              value={`${FormatNumber(offer?.gesamtkonditionen?.auszahlungsbetrag)} €`}
            />
            <Row
              label="Nettokreditbetrag"
              value={`${FormatNumber(offer?.gesamtkonditionen?.nettokreditbetrag)} €`}
            />
            <Row
              label="Gesamtbetrag"
              value={`${FormatNumber(offer?.gesamtkonditionen?.gesamtkreditbetrag)} € (Nettokreditbetrag + Zinsen)`}
            />
            <Row label="Schlussrate" value={`${FormatNumber(offer?.ratenkredit?.schlussrate)} €`} />
          </Box>
        </ErrorBoundary>
      </AccordianComp>
      <AccordianComp
        expanded={expanded}
        handleChange={handleChange}
        id="FinancialStatement"
        header="Haushaltsrechnung">
        <ErrorBoundary>
          <Box
            sx={{
              width: '100%',
              p: 3,
              mb: 4,
              borderRadius: 2,
              backgroundColor: '#f5f5f5'
            }}>
            {/* Einnahmen */}
            <SectionTitle title="Einnahmen" />
            {offer?.bonitaetsrechnung?.einnahmen &&
              Array.isArray(offer?.bonitaetsrechnung?.einnahmen?.positions) &&
              offer?.bonitaetsrechnung?.einnahmen?.positions.map((item, value) => {
                return <Row label={item?.label} value={`${FormatNumber(item?.value)} €`} />;
              })}

            <HighlightRow
              label="Summe Einnahmen"
              value={`${FormatNumber(offer?.bonitaetsrechnung?.einnahmen?.total)} €`}
            />
          </Box>
          <Box
            sx={{
              width: '100%',
              p: 3,
              borderRadius: 2,
              backgroundColor: '#f5f5f5'
            }}>
            {/* Ausgaben */}
            <SectionTitle title="Ausgaben" />
            {offer?.bonitaetsrechnung?.ausgaben &&
              Array.isArray(offer?.bonitaetsrechnung?.ausgaben?.positions) &&
              offer?.bonitaetsrechnung?.ausgaben?.positions.map((item, value) => {
                return <Row label={item?.label} value={`${FormatNumber(item?.value)} €`} />;
              })}

            <HighlightRow
              label="Summe Ausgaben"
              value={`${FormatNumber(offer?.bonitaetsrechnung?.ausgaben?.total)} €`}
            />

            {/* Überschuss */}
            <Divider sx={{ my: 1.5 }} />

            <SectionTitle title="Überschuss / Fehlbetrag" />
            <HighlightRow
              label="Überschuss"
              value={`${FormatNumber(offer?.bonitaetsrechnung?.einnahmen?.total - offer?.bonitaetsrechnung?.ausgaben?.total)} €`}
            />
          </Box>
        </ErrorBoundary>
      </AccordianComp>
    </>
  );
}

export default EasyCreditCalculation;

const Row = ({ label, value }) => (
  <Grid container spacing={1} sx={{ mb: 0.5 }}>
    <Grid item xs={7}>
      <Typography variant="label4" color="text.secondary">
        {label}
      </Typography>
    </Grid>
    <Grid item xs={5}>
      <Typography variant="label4" fontWeight={500} textAlign="right">
        {value}
      </Typography>
    </Grid>
  </Grid>
);

const SectionTitle = ({ title }) => (
  <Typography variant="body2" fontWeight={700} sx={{ mt: 1.5, mb: 0.5 }}>
    {title}
  </Typography>
);

const HighlightRow = ({ label, value }) => (
  <Box
    sx={{
      backgroundColor: '#e0e0e0',
      px: 1,
      py: 0.5,
      borderRadius: 1,
      mt: 0.5
    }}>
    <Row label={label} value={value} bold />
  </Box>
);
