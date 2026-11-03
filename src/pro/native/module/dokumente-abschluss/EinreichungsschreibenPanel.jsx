// ─────────────────────────────────────────────────────────────────────────────
// UI zum Einreichungsschreiben — Nativ-Port von esRefreshHinweis / esKopieren
// (easybaufi-workflow.html 25874–25946).
//
// Persistenz: Das editierte Schreiben liegt am Fall unter
// proAnalyse.einreichungsschreiben (Text + Zeitstempel) und überlebt damit
// Re-Renders UND den Seitenwechsel — im Original hing es nur an window.__esText.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useEffect, useState } from 'react';
import { Box, Button, Stack, TextField, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import { liesPfad } from '../../feldWerkzeuge';
import {
  esEmpfehlung,
  esHinweisText,
  generiereEinreichungsschreiben
} from './einreichungsschreiben';

const PFAD = 'proAnalyse.einreichungsschreiben';

export default function EinreichungsschreibenPanel({ daten, aendere }) {
  const gespeichert = liesPfad(daten, `${PFAD}.text`) ?? '';
  const [text, setText] = useState(gespeichert);
  const [kopiert, setKopiert] = useState(false);
  const emp = esEmpfehlung(daten);

  // Nach Fallwechsel/Reload den gespeicherten Stand übernehmen.
  useEffect(() => {
    setText(gespeichert);
  }, [gespeichert]);

  const speichern = (neu) => {
    aendere(PFAD, { text: neu, geaendertAm: new Date().toISOString() });
  };

  const generieren = () => {
    const neu = generiereEinreichungsschreiben(daten);
    setText(neu);
    speichern(neu);
  };

  const kopieren = async () => {
    try {
      await navigator.clipboard?.writeText(text);
      setKopiert(true);
      setTimeout(() => setKopiert(false), 2500);
    } catch {
      setKopiert(false);
    }
  };

  return (
    <Box bgcolor="var(--ef-karte)" border={1} borderColor="divider" borderRadius="10px" p={2}>
      <Stack direction="row" alignItems="center" gap={1} mb={1.5} flexWrap="wrap">
        <Typography fontSize={14} fontWeight={800}>
          ✉ Einreichungsschreiben an die Bank
        </Typography>
        <Box ml="auto" />
        <Button
          size="small"
          variant="contained"
          onClick={generieren}
          startIcon={<Icon icon="tabler:file-text" />}
          sx={{ textTransform: 'none', bgcolor: '#0177b3', '&:hover': { bgcolor: '#016192' } }}
        >
          {text ? 'Neu generieren' : 'Schreiben generieren'}
        </Button>
      </Stack>

      {emp && (
        <Box
          mb={1.5}
          p="10px 12px"
          borderRadius="7px"
          bgcolor="var(--ef-ton-blau)"
          border="1px solid #bfdbfe"
          fontSize={13.5}
          color="var(--ef-ton-text-blau)"
        >
          {esHinweisText(emp)}
        </Box>
      )}

      {text ? (
        <>
          <TextField
            multiline
            minRows={14}
            fullWidth
            value={text}
            onChange={(e) => setText(e.target.value)}
            onBlur={() => {
              if (text !== gespeichert) speichern(text);
            }}
            inputProps={{ style: { fontSize: 14, lineHeight: 1.7 } }}
          />
          <Stack direction="row" gap={1} mt={1.5} flexWrap="wrap">
            <Button
              size="small"
              variant="outlined"
              onClick={kopieren}
              startIcon={<Icon icon="tabler:copy" />}
              sx={{ textTransform: 'none' }}
            >
              {kopiert ? 'Kopiert ✓' : 'Kopieren'}
            </Button>
            <Typography fontSize={12.5} color="text.secondary" alignSelf="center">
              Änderungen werden am Fall gespeichert (Autosave beim Verlassen des Feldes).
            </Typography>
          </Stack>
        </>
      ) : (
        <Typography fontSize={13.5} color="text.secondary">
          Erzeugt das Anschreiben aus den Eckdaten des Vorgangs (Objekt, Kaufpreis, Darlehen,
          Eigenkapital, Beleihungsauslauf). Liegt eine EasyTax-Empfehlung am Fall, wird der Absatz
          „Steuerliche Strukturierung" automatisch ergänzt.
        </Typography>
      )}
    </Box>
  );
}
