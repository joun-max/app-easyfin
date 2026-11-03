// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Feed — Lern-Prüfliste des Chats.
//
// Zeigt die offenen Vermittlermeldungen aus `bibichatmeldungs` (was Vermittler
// Bibi im Chat über Banken mitgeteilt haben) und lässt sie übernehmen oder
// verwerfen. ERST die Übernahme schreibt über wissenSpeichern() in die
// firmenweite Wissensdatenbank — deshalb steht die Liste hier im Feed („was
// Bibi lernen soll") und nicht im Chat selbst.
//
// Datenweg: GET/POST /api/bibi/meldungen (Auth wie der Chat, mandantenscharf).
// Token-Beschaffung identisch zu ../avatar/datenquelle.js.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';

import { Icon } from '@iconify/react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

/** Farben wie im übrigen Feed (FeedBereich.jsx). */
const RAHMEN = '#e1e5ea';
const LEISE = '#5a6a7a';
const MARKE_DUNKEL = '#016192';

const EINSTUFUNG_ANZEIGE = {
  ergaenzend: { label: 'Ergänzung', farbe: '#0177b3' },
  widerspruch: { label: 'Widerspricht Bestand', farbe: 'var(--ef-ton-text-orange)' }
};

/** Bearer-Token des eingeloggten Suite-Nutzers (Muster: avatar/datenquelle.js). */
function suiteToken() {
  if (typeof window === 'undefined') return '';
  try {
    const roh = window.localStorage.getItem('accessToken');
    if (!roh || roh === 'undefined' || roh === 'null') return '';
    try {
      return JSON.parse(roh);
    } catch {
      return roh;
    }
  } catch {
    return '';
  }
}

async function ruf(methode, koerper) {
  const token = suiteToken();
  const antwort = await fetch('/api/bibi/meldungen?status=offen', {
    method: methode,
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    ...(koerper ? { body: JSON.stringify(koerper) } : {})
  });
  const daten = await antwort.json().catch(() => ({}));

  return { ok: antwort.ok, daten };
}

export default function LernPruefliste() {
  const [meldungen, setMeldungen] = React.useState([]);
  const [laedt, setLaedt] = React.useState(false);
  const [fehler, setFehler] = React.useState('');
  const [inArbeit, setInArbeit] = React.useState('');

  const laden = React.useCallback(() => {
    setLaedt(true);
    setFehler('');
    ruf('GET')
      .then(({ ok, daten }) => {
        if (!ok) throw new Error(daten?.error || 'Prüfliste nicht ladbar');
        setMeldungen(Array.isArray(daten?.meldungen) ? daten.meldungen : []);
      })
      .catch((e) => setFehler(e?.message || 'Prüfliste nicht ladbar'))
      .finally(() => setLaedt(false));
  }, []);

  React.useEffect(() => {
    laden();
  }, [laden]);

  const entscheiden = async (meldungId, aktion) => {
    setInArbeit(meldungId);
    setFehler('');
    try {
      const { ok, daten } = await ruf('POST', { meldungId, aktion });
      if (!ok) throw new Error(daten?.error || 'Entscheidung fehlgeschlagen');
      setMeldungen((liste) => liste.filter((m) => String(m._id) !== String(meldungId)));
    } catch (e) {
      setFehler(e?.message || 'Entscheidung fehlgeschlagen');
    } finally {
      setInArbeit('');
    }
  };

  // Ohne offene Meldungen bleibt der Feed unverändert — kein leerer Kasten.
  if (!meldungen.length && !fehler && !laedt) return null;

  return (
    <Box sx={{ border: `0.5px solid ${RAHMEN}`, borderRadius: 1.5, p: 2, mb: 2 }}>
      <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
        <Icon icon="tabler:school" width={19} color={MARKE_DUNKEL} />
        <Typography sx={{ fontSize: 14, fontWeight: 700 }}>
          {`Lern-Prüfliste aus dem Chat (${meldungen.length} offen)`}
        </Typography>
        <Box sx={{ flex: 1 }} />
        <Button size="small" onClick={laden} disabled={laedt} sx={{ textTransform: 'none' }}>
          Aktualisieren
        </Button>
      </Stack>

      <Typography sx={{ fontSize: 12.5, color: LEISE, mb: 1.5 }}>
        {`Von Vermittlern im Bibi-Chat gemeldete Bankinformationen. Erst „Übernehmen" schreibt den
        Eintrag in die firmenweite Wissensdatenbank (Kennzeichnung als Vermittlermeldung, Konfidenz
        0,6); „Verwerfen" verwirft nur den Vorschlag.`}
      </Typography>

      {fehler ? (
        <Typography sx={{ fontSize: 13.5, color: 'var(--ef-ton-text-rot)', mb: 1 }}>{fehler}</Typography>
      ) : null}

      {meldungen.map((m) => {
        const anzeige = EINSTUFUNG_ANZEIGE[m.einstufung] ?? EINSTUFUNG_ANZEIGE.ergaenzend;
        const beschaeftigt = inArbeit === String(m._id);

        return (
          <Box
            key={m._id}
            sx={{ border: `0.5px solid ${RAHMEN}`, borderRadius: 1, p: 1.25, mb: 1 }}
          >
            <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap">
              <Typography sx={{ fontSize: 14, fontWeight: 700 }}>{m.institut}</Typography>
              <Chip
                size="small"
                label={anzeige.label}
                sx={{ height: 24, fontSize: 12, color: '#fff', bgcolor: anzeige.farbe }}
              />
              <Chip size="small" label={m.typ} sx={{ height: 24, fontSize: 12 }} />
              <Typography sx={{ fontSize: 12.5, color: LEISE }}>
                {[m.melderName || m.melderEmail, (m.createdAt || '').slice(0, 10)]
                  .filter(Boolean)
                  .join(' · ')}
              </Typography>
            </Stack>

            <Typography sx={{ fontSize: 14, mt: 0.75, whiteSpace: 'pre-wrap' }}>
              {m.aussage}
            </Typography>

            {m.begruendung ? (
              <Typography sx={{ fontSize: 12.5, color: LEISE, mt: 0.5 }}>
                {`Einschätzung: ${m.begruendung}`}
              </Typography>
            ) : null}

            <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
              <Button
                size="small"
                variant="contained"
                disabled={beschaeftigt}
                onClick={() => entscheiden(String(m._id), 'uebernehmen')}
                startIcon={<Icon icon="tabler:check" width={15} />}
                sx={{ textTransform: 'none', bgcolor: MARKE_DUNKEL }}
              >
                Übernehmen
              </Button>
              <Button
                size="small"
                variant="outlined"
                color="inherit"
                disabled={beschaeftigt}
                onClick={() => entscheiden(String(m._id), 'verwerfen')}
                startIcon={<Icon icon="tabler:x" width={15} />}
                sx={{ textTransform: 'none', color: LEISE }}
              >
                Verwerfen
              </Button>
            </Stack>
          </Box>
        );
      })}
    </Box>
  );
}
