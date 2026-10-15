import { useState } from 'react';
import {
  Box,
  Paper,
  Stack,
  Typography,
  Button,
  TextField,
  MenuItem,
  Switch,
  FormControlLabel,
  LinearProgress,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Divider
} from '@mui/material';

import { Add, UploadFile, SaveOutlined, InfoOutlined, Close } from '@mui/icons-material';

import EducationCycleCard from './components/EducationCycleCard';
import AmlTrainingForm from './components/AmlTrainingForm';
import RecordEvidenceDialog from './components/RecordEvidenceDialog';

const initialAmlForm = {
  year: '2026',
  carriedOut: false,
  date: '',
  provider: '',
  certificate: null
};

export default function WeiterbildungTab() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [amlForm, setAmlForm] = useState(initialAmlForm);
  const [records, setRecords] = useState([]);
  const [savedAml, setSavedAml] = useState(null);
  const [bookProofOpen, setBookProofOpen] = useState(false);

  const updateAmlField = (name, value) => {
    setAmlForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCapture = (record) => {
    setRecords((prev) => [...prev, { ...record, id: Date.now() }]);
    setDialogOpen(false);
  };

  const handleSaveAml = () => {
    if (amlForm.carriedOut && !amlForm.date) {
      alert('Please enter the AML training date.');
      return;
    }

    // Replace with your API call.
    setSavedAml({ ...amlForm });
    console.log('AML training:', amlForm);
  };

  return (
    <Box sx={{ width: '100%', bgcolor: '#fff' }}>
      <Stack direction="row" justifyContent="flex-end" sx={{ mb: 1 }}>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setDialogOpen(true)}
          sx={primaryButtonSx}>
          Record evidence
        </Button>
      </Stack>

      <EducationCycleCard records={records} onBookProof={() => setBookProofOpen(true)} />

      <AmlTrainingForm
        form={amlForm}
        updateField={updateAmlField}
        onSave={handleSaveAml}
        saved={Boolean(savedAml)}
      />

      {records.length > 0 && (
        <Paper elevation={1} sx={{ p: 1.5, mt: 1.5 }}>
          <Typography fontSize={13} fontWeight={700} mb={1}>
            Recorded continuing education certificates
          </Typography>

          {records.map((record) => (
            <Box key={record.id} sx={{ py: 1 }}>
              <Typography fontSize={13} fontWeight={600}>
                {record.title}
              </Typography>
              <Typography fontSize={12} color="text.secondary">
                {record.date} · {record.hours} hours
                {record.provider ? ` · ${record.provider}` : ''}
              </Typography>
              <Typography fontSize={11} color="text.secondary">
                Credits to: {record.creditsTo}
                {record.cycle ? ` · Cycle: ${record.cycle}` : ''}
              </Typography>
              <Divider sx={{ mt: 1 }} />
            </Box>
          ))}
        </Paper>
      )}

      <Stack direction="row" spacing={0.5} sx={{ mt: 1.5 }}>
        <InfoOutlined sx={{ fontSize: 15, color: '#9e9e9e', mt: 0.1 }} />
        <Typography fontSize={12} color="text.disabled" lineHeight={1.25}>
          Cycles, target hours, and legal bases are mirrored from the easyhypo database and are
          subject to change pending legal approval. Recorded documentation cannot be deleted (due to
          retention requirements) — corrections are made by providing counter-documentation.
        </Typography>
      </Stack>

      <RecordEvidenceDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onCapture={handleCapture}
      />

      <BookProofDialog open={bookProofOpen} onClose={() => setBookProofOpen(false)} />
    </Box>
  );
}

const primaryButtonSx = {
  textTransform: 'none',
  fontSize: 12,
  fontWeight: 700,
  borderRadius: 1,
  px: 2,
  minHeight: 38,
  bgcolor: '#1986c9',
  '&:hover': { bgcolor: '#0875b4' }
};

function BookProofDialog({ open, onClose }) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ fontSize: 17, fontWeight: 700 }}>Book proof</DialogTitle>
      <DialogContent>
        <Typography fontSize={13} color="text.secondary">
          Select a continuing education certificate to allocate it to the applicable training cycle.
        </Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
      </DialogActions>
    </Dialog>
  );
}
