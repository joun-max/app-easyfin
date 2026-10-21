import {
  Box,
  Paper,
  Typography,
  Stack,
  Chip,
  Button,
  LinearProgress,
  Divider,
  Link
} from '@mui/material';

const ERLAUBNIS_LABELS = {
  '34c_nr1': 'Immobilienvermittlung',
  '34c_nr2': 'Darlehensvermittlung (Gewerbe & Verbraucher)',
  '34c_nr3a': 'Bauträger',
  '34c_nr3b': 'Baubetreuer',
  '34d': 'Versicherungsvermittlung',
  '34f': 'Finanzanlagenvermittlung',
  '34i': 'Immobiliardarlehensvermittlung'
};

const formatCycle = (fenster) => {
  if (fenster?.cycle) return fenster.cycle;
  if (fenster?.zyklus) return fenster.zyklus;

  const fromYear = fenster?.fromYear ?? fenster?.vonJahr;
  const toYear = fenster?.toYear ?? fenster?.bisJahr;

  if (fromYear == null || toYear == null) return '';

  return Number(fromYear) === Number(toYear) ? String(fromYear) : `${fromYear}-${toYear}`;
};

const formatDate = (date) => {
  if (!date) return '';

  const value = String(date).slice(0, 10);
  const parsed = new Date(`${value}T00:00:00`);

  return Number.isNaN(parsed.getTime()) ? value : parsed.toLocaleDateString('de-DE');
};

export default function EducationCycleCard({ permit, fenster, onBookProof, disableEdit }) {
  if (!permit || !fenster) return null;

  const permitKey = permit.permitKey ?? permit.erlaubnisKey ?? '';
  const title =
    ERLAUBNIS_LABELS[permitKey] || permit.continuingEducationScope || permit.scope || permitKey;

  const requiredHours = Number(
    fenster.requiredHours ?? fenster.soll ?? permit.continuingEducationHours ?? 0
  );

  const records = Array.isArray(fenster.nachweise) ? fenster.nachweise : [];

  const completedHours = Number(
    fenster.completedHours ??
      fenster.ist ??
      records.reduce((total, record) => total + Number(record.hours ?? record.stunden ?? 0), 0)
  );

  const fulfilled =
    fenster.fulfilled ?? fenster.erfuellt ?? (requiredHours > 0 && completedHours >= requiredHours);

  const currentYear = new Date().getFullYear();
  const fromYear = Number(fenster.fromYear ?? fenster.vonJahr);
  const toYear = Number(fenster.toYear ?? fenster.bisJahr);

  const ongoing = fenster.laufend ?? (currentYear >= fromYear && currentYear <= toYear);

  const future = fenster.zukuenftig ?? fromYear > currentYear;

  // const progress = requiredHours > 0 ? Math.min((completedHours / requiredHours) * 100, 100) : 0;
  const progress = Math.min(
    100,
    Math.round((Number(fenster.ist || 0) / Number(fenster.soll || 1)) * 100)
  );

  return (
    <>
      <Box
        // elevation={1}
        sx={{
          py: 2,
          px: 4
          // borderRadius: 2,
          // boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
        }}>
        <Stack spacing={1.5}>
          {/* Permit heading */}
          {/* <Box>
          <Typography fontSize={14} fontWeight={700}>
            § {permit.paragraph || permitKey} · {title}
          </Typography>

          <Typography fontSize={13} color="text.secondary">
            {requiredHours} Stunden je{' '}
            {Number(permit.continuingEducationCycleYears || 1) === 1
              ? 'Kalenderjahr'
              : `${permit.continuingEducationCycleYears} Kalenderjahre`}
          </Typography>
        </Box> */}

          {/* <Divider /> */}

          {/* Cycle and status */}
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            alignItems={{ xs: 'stretch', sm: 'center' }}
            spacing={1}>
            <Typography fontSize={14} fontWeight={600} sx={{ minWidth: 100 }}>
              {formatCycle(fenster)}
            </Typography>

            {ongoing && (
              <Chip
                label="Laufend"
                size="small"
                sx={{
                  alignSelf: { xs: 'flex-start', sm: 'center' },
                  bgcolor: '#00a6b7',
                  color: '#fff',
                  fontWeight: 600
                }}
              />
            )}

            {future && (
              <Chip
                label="Zukünftig"
                variant="outlined"
                size="small"
                sx={{ alignSelf: { xs: 'flex-start', sm: 'center' } }}
              />
            )}

            <Chip
              label={`${completedHours} / ${requiredHours} h`}
              size="small"
              sx={{
                alignSelf: { xs: 'flex-start', sm: 'center' },
                bgcolor: fulfilled ? '#2e7d32' : '#ed8b23',
                color: '#fff',
                fontWeight: 700
              }}
            />

            <Box sx={{ flex: 1, minWidth: 40 }}>
              <LinearProgress
                variant="determinate"
                value={progress}
                sx={{
                  height: 6,
                  borderRadius: 4,
                  bgcolor: '#eee',
                  '& .MuiLinearProgress-bar': {
                    bgcolor: fulfilled ? '#2e7d32' : '#ed8b23'
                  }
                }}
              />
            </Box>
            {!disableEdit && (
              <Button
                size="small"
                onClick={() => onBookProof?.(permit, fenster)}
                sx={{
                  textTransform: 'none',
                  whiteSpace: 'nowrap',
                  alignSelf: { xs: 'flex-start', sm: 'center' }
                }}>
                Nachweis buchen
              </Button>
            )}
          </Stack>

          {/* Evidence */}
          {records.length > 0 ? (
            <Stack spacing={0.5} sx={{ pl: 0.5 }}>
              {records.map((record, index) => {
                const date = record.date ?? record.datum;
                const recordTitle = record.title ?? record.titel ?? 'Weiterbildungsnachweis';
                const hours = Number(record.hours ?? record.stunden ?? 0);
                const provider = record.provider ?? record.anbieter;

                return (
                  <Typography
                    key={record._id ?? `${date}-${index}`}
                    fontSize={13}
                    color="text.secondary"
                    sx={{ lineHeight: 1.5, overflowWrap: 'anywhere' }}>
                    {date ? `${formatDate(date)} · ` : ''}
                    {recordTitle} · {hours} h{provider ? ` · ${provider}` : ''}{' '}
                    {record?.s3Key ? (
                      <Link href={record?.s3Key} target="_blank">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="15px"
                          height="15px"
                          viewBox="0 0 24 24">
                          <path d="M0 0h24v24H0z" fill="none" />
                          <path
                            fill="none"
                            stroke="currentColor"
                            stroke-width="2"
                            d="m22 12l-9 9c-6 6-15-3-9-9l9-9c4-4 10 2 6 6l-9 9c-2 2-5-1-3-3l9-9"
                          />
                        </svg>
                      </Link>
                    ) : (
                      ''
                    )}
                  </Typography>
                );
              })}
            </Stack>
          ) : (
            <Typography fontSize={13} color="text.disabled">
              Kein Nachweis auf dieses Fenster gebucht.
            </Typography>
          )}
        </Stack>
      </Box>
      <Divider />
    </>
  );
}
