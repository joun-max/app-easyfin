import { propertyTypeMap } from '@/utils/hepler';
import { Grid, Typography, Paper, Divider, Box } from '@mui/material';

const LabelValue = ({ label, value, unit }) => (
  <Grid item xs={12} sm={6} md={3}>
    <Typography variant="caption" color="text.secondary">
      {label}
    </Typography>
    <Typography variant="body1">{value ? `${value}${unit ? ` ${unit}` : ''}` : '-'}</Typography>
  </Grid>
);

export default function Object({ data = {} }) {
  return (
    <Box mt={4}>
      <Typography variant="h6" gutterBottom mb={1}>
        Immobilie
      </Typography>

      <Paper sx={{ p: 3 }}>
        <Grid container spacing={2}>
          <LabelValue label="Straße" value={data?.address?.street} />
          <LabelValue label="Hausnummer" value={data?.address?.houseNo} />
          <LabelValue label="Postleitzahl" value={data?.address?.plz} />
          <LabelValue label="Ort" value={data?.address?.ort} />
          <Grid item xs={12}>
            <Divider sx={{ my: 1 }} />
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Typography variant="caption" color="text.secondary">
              Art der Immobilie
            </Typography>

            <Typography variant="body1">
              {data?.typ?.['@type'] ? propertyTypeMap(data?.typ?.['@type']) : null}
            </Typography>
          </Grid>
          <LabelValue label="Grundstücksgröße" value={data?.typ?.plotSize} unit="m²" />
        </Grid>
      </Paper>
    </Box>
  );
}
