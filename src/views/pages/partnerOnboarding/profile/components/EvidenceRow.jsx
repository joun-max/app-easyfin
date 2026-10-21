import { Add, CheckCircleOutline, Download, UploadFile } from "@mui/icons-material";
import { Box, Button, Chip, Stack, Typography } from "@mui/material";

function EvidenceRow({ item, evidence, onUpload, onMark }) {
  const inputId = `evidence-upload-${item.id}`;
  const status = evidence?.status || 'missing';

  const isComplete = status === 'uploaded' || status === 'marked';

  const statusLabel = {
    missing: 'Fehlt',
    uploaded: 'Datei liegt vor',
    marked: 'Vermerkt'
  }[status];

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        minHeight: 50,
        px: 0.75,
        py: 0.4,
        borderBottom: '1px solid #e0e0e0',
        borderLeft: item.required ? '3px solid #e5ad00' : '3px solid transparent',
        borderRadius: 0.5,
        bgcolor: item.required && !isComplete ? '#fffbec' : '#fff',
        flexWrap: { xs: 'wrap', md: 'nowrap' }
      }}>
      <Chip
        label={statusLabel}
        size="small"
        variant="outlined"
        color={isComplete ? 'success' : 'default'}
        icon={status === 'uploaded' ? <CheckCircleOutline /> : undefined}
        sx={{
          width: 103,
          minWidth: 103,
          height: 24,
          borderRadius: 5,
          fontSize: 11,
          fontWeight: 500,
          '& .MuiChip-label': {
            px: 0.75
          },
          '& .MuiChip-icon': {
            fontSize: 14
          }
        }}
      />

      <Box flex={1} minWidth={180}>
        <Typography fontSize={14} lineHeight={1.35} color="text.primary">
          {item.title}
        </Typography>

        <Typography fontSize={12} lineHeight={1.3} color="text.disabled" noWrap>
          {evidence?.note || 'kein Vermerk'}
        </Typography>

        {evidence?.file && (
          <Typography fontSize={10} color="success.main" sx={{ mt: 0.25 }}>
            {evidence.file.name}
          </Typography>
        )}
      </Box>

      <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap" useFlexGap>
        {item.template && (
          <Button
            variant="outlined"
            size="small"
            startIcon={<Download />}
            onClick={() => {
              // Replace with your real PDF template URL.
              console.log('Download template:', item.id);
            }}
            sx={actionButtonStyles}>
            Vorlage (PDF)
          </Button>
        )}

        <input
          id={inputId}
          type="file"
          hidden
          accept=".pdf,.png,.jpg,.jpeg"
          onChange={(event) => {
            onUpload(event.target.files?.[0]);
            event.target.value = '';
          }}
        />

        <Button
          component="label"
          htmlFor={inputId}
          variant="outlined"
          size="small"
          startIcon={<UploadFile />}
          sx={actionButtonStyles}>
          Hochladen
        </Button>

        <Button
          variant="contained"
          size="small"
          startIcon={<Add />}
          onClick={onMark}
          sx={{
            ...actionButtonStyles,
            bgcolor: '#1687c9',
            color: '#fff',
            '&:hover': {
              bgcolor: '#0875b4'
            }
          }}>
          Nachweis vermerken
        </Button>
      </Stack>
    </Box>
  );
}

const actionButtonStyles = {
  minHeight: 29,
  px: 1.25,
  borderRadius: 1,
  textTransform: 'none',
  fontSize: 11,
  fontWeight: 600,
  whiteSpace: 'nowrap'
};

export default EvidenceRow;
