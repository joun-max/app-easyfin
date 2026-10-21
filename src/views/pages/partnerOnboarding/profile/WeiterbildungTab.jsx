import { useState } from 'react';
import {
  Box,
  Paper,
  Stack,
  Typography,
  Button,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';

import { Add, InfoOutlined } from '@mui/icons-material';
import { addPartnerPermit, updatePartnerPermit } from '@/services/api/private/profile';
import EducationCycleCard from './components/EducationCycleCard';
import AmlTrainingForm from './components/AmlTrainingForm';
import RecordEvidenceDialog from './components/RecordEvidenceDialog';
import NoTrainingRecords from './components/NoTrainingRecords';
import { buildPermitEducationWindows } from '@/utils/weiterbildung';
import { ERLAUBNIS_KATALOG } from '@/utils/erlaubnisKatalog';

const initialAmlForm = {
  year: '2026',
  carriedOut: false,
  date: '',
  provider: '',
  certificate: null
};

export default function WeiterbildungTab({
  roleId,
  profileData,
  getProfileData,
  profileId,
  disableEdit = false
}) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [amlForm, setAmlForm] = useState(initialAmlForm);
  const [records, setRecords] = useState([]);
  const [savedAml, setSavedAml] = useState(null);
  const [bookProofOpen, setBookProofOpen] = useState(false);
  const [selectedPermit, setSelectedPermit] = useState(null);
  const [selectedCycle, setSelectedCycle] = useState(null);
  const updateAmlField = (name, value) => {
    setAmlForm((prev) => ({ ...prev, [name]: value }));
  };

  const permits = Array.isArray(profileData?.permits)
    ? profileData.permits.filter((permit) => permit.active !== false)
    : [];

  const educationGroups = permits.map((permit) => ({
    permit,
    windows: buildPermitEducationWindows(permit, new Date().getFullYear(), profileData)
  }));

  const handleCapture = async (form) => {
    const permit = selectedPermit;

    if (!permit?._id) {
      throw new Error('Bitte wählen Sie eine Erlaubnis aus.');
    }

    // if (form.certificate) {
    //   certificate = await uploadWeiterbildungCertificate({
    //     file: form.certificate,
    //     permit
    //   });
    // }

    const year = new Date(form.date).getFullYear();

    const evidence = {
      title: form.title.trim(),
      date: form.date,
      hours: Number(form.hours),
      provider: form.provider?.trim() || '',
      permitKey: permit.permitKey || '',
      cycle: selectedCycle?.label || '',
      mediaId: form?.certificate?.id,
      s3Key: form?.certificate?.viewUrl
    };

    const payload = {
      year,
      permitKey: permit.permitKey || '',
      evidence: [evidence]
    };

    // Replace with your compliance API function.
    const response = await updatePartnerPermit(roleId, selectedPermit?._id, payload);

    if (response?.code >= 400) {
      throw new Error(response.message || 'Speichern fehlgeschlagen.');
    }

    getProfileData((prev) => !prev);
    setDialogOpen(false);
  };

  const handleSaveAml = () => {
    if (amlForm.carriedOut && !amlForm.date) {
      alert('Bitte geben Sie das Schulungsdatum ein.');
      return;
    }

    // Bestehende Speicherlogik unverändert.
    setSavedAml({ ...amlForm });
    console.log('AML training:', amlForm);
  };

  const ERLAUBNIS_LABELS = {
    '34c_nr1': 'Immobilienvermittlung',
    '34c_nr2': 'Darlehensvermittlung (Gewerbe & Verbraucher)',
    '34c_nr3a': 'Bauträger',
    '34c_nr3b': 'Baubetreuer',
    '34d': 'Versicherungsvermittlung',
    '34f': 'Finanzanlagenvermittlung',
    '34i': 'Immobiliardarlehensvermittlung'
  };

  return (
    <Box sx={{ width: '100%', bgcolor: '#fff' }}>

      {educationGroups.length > 0 ? (
        <Stack spacing={3}>
          {educationGroups.map(({ permit, windows }) => {
            const permitKey = permit.permitKey ?? permit.erlaubnisKey ?? '';
            const title =
              ERLAUBNIS_KATALOG[permitKey].label ||
              permit.continuingEducationScope ||
              permit.scope ||
              permitKey;
            //  const requiredHours = Number(
            //    fenster.requiredHours ?? fenster.soll ?? permit.continuingEducationHours ?? 0
            //  );
            return (
              <Box key={permit._id} component={Paper}>
                <Box p={4}>
                  <Typography fontSize={15} fontWeight={700}>
                    § {permit.paragraph || permitKey} · {title}
                  </Typography>

                  {/* <Typography fontSize={13} color="text.secondary">
                    {requiredHours} Stunden je{' '}
                    {Number(permit.continuingEducationCycleYears || 1) === 1
                      ? 'Kalenderjahr'
                      : `${permit.continuingEducationCycleYears} Kalenderjahre`}
                  </Typography> */}
                </Box>
                {windows.reverse().map((fenster) => (
                  <EducationCycleCard
                    key={`${permit._id}-${fenster.zyklus}`}
                    permit={permit}
                    fenster={fenster}
                    disableEdit={disableEdit}
                    onBookProof={(selectedPermit, selectedFenster) => {
                      setSelectedPermit(selectedPermit);
                      setSelectedCycle(selectedFenster);
                      setDialogOpen(true);
                    }}
                  />
                ))}
              </Box>
            );
          })}
        </Stack>
      ) : (
        <NoTrainingRecords />
      )}

      {/*<AmlTrainingForm
        form={amlForm}
        updateField={updateAmlField}
        onSave={handleSaveAml}
        saved={Boolean(savedAml)}
      />*/}

      {records.length > 0 && (
        <Paper
          elevation={1}
          sx={{
            p: 1.5,
            mt: 1.5,
            borderRadius: 1.5,
            boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
          }}>
          <Typography fontSize={13} fontWeight={700} mb={1}>
            Erfasste Weiterbildungsnachweise
          </Typography>

          {records.map((record) => (
            <Box key={record.id} sx={{ py: 1 }}>
              <Typography fontSize={13} fontWeight={600}>
                {record.title}
              </Typography>

              <Typography fontSize={12} color="text.secondary">
                {record.date} · {record.hours} Stunden
                {record.provider ? ` · ${record.provider}` : ''}
              </Typography>

              <Typography fontSize={11} color="text.secondary">
                Zugeordnet zu: {record.creditsTo}
                {record.cycle ? ` · Zeitraum: ${record.cycle}` : ''}
              </Typography>

              <Divider sx={{ mt: 1 }} />
            </Box>
          ))}
        </Paper>
      )}

      <Stack direction="row" spacing={0.5} sx={{ mt: 1.5 }}>
        <InfoOutlined sx={{ fontSize: 15, color: '#9e9e9e', mt: 0.1, flexShrink: 0 }} />

        <Typography fontSize={12} color="text.disabled" lineHeight={1.25}>
          Zyklen, Sollstunden und Rechtsgrundlagen sind aus dem easyhypo-Bestand gespiegelt und
          stehen bis zur juristischen Freigabe unter Vorbehalt. Ein erfasster Nachweis kann nicht
          gelöscht werden (Aufbewahrungspflicht) – eine Korrektur erfolgt durch einen Gegennachweis.
        </Typography>
      </Stack>

      <RecordEvidenceDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onCapture={handleCapture}
        permit={selectedPermit}
        cycle={selectedCycle}
        profileId={profileId}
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
  boxShadow: 'none',
  '&:hover': {
    bgcolor: '#0875b4',
    boxShadow: 'none'
  }
};

function BookProofDialog({ open, onClose }) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ fontSize: 17, fontWeight: 700 }}>Nachweis buchen</DialogTitle>

      <DialogContent>
        <Typography fontSize={13} color="text.secondary">
          Wählen Sie einen Weiterbildungsnachweis aus, um ihn dem passenden Weiterbildungszeitraum
          zuzuordnen.
        </Typography>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Abbrechen</Button>
      </DialogActions>
    </Dialog>
  );
}
