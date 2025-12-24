import { Grid, Typography, Box, Divider } from '@mui/material';
import dayjs from 'dayjs';

const formatDate = (date) => (date ? dayjs(date).format('DD.MM.YYYY') : '-');

const YesNo = ({ value }) => (
  <Typography variant="body2">{value === true ? 'Ja' : value === false ? 'Nein' : '-'}</Typography>
);

const LabelValue = ({ value }) => <Typography variant="body2">{value || '-'}</Typography>;

export default function Kinder({ data = [] }) {
  if (!data.length) {
    return <Typography>- Keine Kinder angegeben</Typography>;
  }

  return (
    <Box mt={4}>
      <Typography variant="h6" gutterBottom>
        Kinder
      </Typography>

      {/* Header */}
      <Grid container spacing={2} sx={{ fontWeight: 600 }}>
        <Grid item xs={3}>
          Name
        </Grid>
        <Grid item xs={2}>
          Geburtsdatum
        </Grid>
        <Grid item xs={2}>
          Kindergeld
        </Grid>
        <Grid item xs={3}>
          Unterhaltseinnahmen
        </Grid>
        <Grid item xs={2}>
          Betrag
        </Grid>
      </Grid>

      <Divider sx={{ my: 1 }} />

      {/* Rows */}
      {data.map((child, index) => (
        <Box key={index} sx={{ py: 1 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={3}>
              <LabelValue value={child.name} />
            </Grid>

            <Grid item xs={2}>
              <LabelValue value={formatDate(child.dateOfBirth)} />
            </Grid>

            <Grid item xs={2}>
              <YesNo value={child.childBenefit} />
            </Grid>

            <Grid item xs={3}>
              <Typography variant="body2">
                {child.maintenance ? 'Ja' : child.maintenance === false ? 'keine' : '-'}
              </Typography>
            </Grid>

            <Grid item xs={2}>
              <Typography variant="body2">{child.maintenance ? `${child.maintenance} €` : '-'}</Typography>
            </Grid>
          </Grid>

          <Divider sx={{ mt: 1 }} />
        </Box>
      ))}
    </Box>
  );
}
