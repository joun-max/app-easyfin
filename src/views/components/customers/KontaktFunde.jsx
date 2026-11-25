import { Icon } from '@iconify/react';
import {
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  Collapse,
  Stack,
  Tooltip,
  Typography
} from '@mui/material';
import React, { useEffect, useState } from 'react';

import { AddContacts } from '@/services/api/private/Customer';

/**
 * ── Kommunikationsdaten aus den Fallwelten (Martin 21.08.2026) ───────────────
 *
 * Zeigt Telefonnummern und E-Mail-Adressen, die in den EasyBaufi- und
 * EasyKredit-Vorgängen des Kunden stehen, aber NICHT im Kundenstamm — je Wert
 * mit allen Fundstellen. Übernahme in den Stamm nur auf Klick, je Eintrag oder
 * für alle zusammen; geschrieben wird über die bestehende Kunden-API.
 *
 * Bewusst KEIN Autolauf beim Öffnen: die Übernahme verändert Live-Kundendaten.
 * Ohne Funde bleibt die Karte unsichtbar, damit die Übersicht nicht wächst.
 */

/** Suite-Token aus dem Browser-Speicher (identisch zu vertraege/datenquelle.js). */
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

const KANAL = {
  EMAIL: { label: 'E-Mail', icon: 'tabler:mail' },
  TELEPHONE: { label: 'Telefon', icon: 'tabler:phone' },
  MOBILE: { label: 'Mobil', icon: 'tabler:device-mobile' }
};

function FundZeile({ fund, uebernehmen, laeuft, erledigt }) {
  const [offen, setOffen] = useState(false);
  const k = KANAL[fund.kanal] ?? { label: fund.kanal, icon: 'tabler:address-book' };

  return (
    <Box sx={{ py: 1.25, borderTop: '1px solid var(--ef-rahmen)' }}>
      <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap">
        <Icon icon={k.icon} width={18} />
        <Typography as="span" variant="label1" sx={{ minWidth: 0 }}>
          {fund.wert}
        </Typography>
        <Chip size="small" variant="outlined" label={k.label} />
        <Tooltip title="In wie vielen Vorgängen dieser Wert steht">
          <Chip
            size="small"
            variant="outlined"
            icon={<Icon icon="tabler:folders" width={14} />}
            label={`${fund.fundorte.length}×`}
            onClick={() => setOffen((o) => !o)}
          />
        </Tooltip>
        <Box flex={1} />
        {erledigt ? (
          <Chip
            size="small"
            color="success"
            variant="outlined"
            icon={<Icon icon="tabler:check" width={14} />}
            label="übernommen"
          />
        ) : (
          <Button
            size="small"
            variant="outlined"
            disabled={laeuft}
            startIcon={
              laeuft ? <CircularProgress size={12} /> : <Icon icon="tabler:user-plus" width={15} />
            }
            onClick={() => uebernehmen(fund)}>
            Übernehmen
          </Button>
        )}
      </Stack>

      <Collapse in={offen}>
        <Stack gap={0.5} mt={1} ml={3.5}>
          {fund.fundorte.map((h, i) => (
            <Typography key={i} as="p" variant="body2" color="text.secondary">
              {[
                h.modul,
                h.caseId ? `Vorgang ${h.caseId}` : '',
                h.antragsteller,
                h.stand ? String(h.stand).slice(0, 10) : ''
              ]
                .filter(Boolean)
                .join(' · ')}
            </Typography>
          ))}
        </Stack>
      </Collapse>
    </Box>
  );
}

export default function KontaktFunde({ kundeId, onUebernommen }) {
  const [funde, setFunde] = useState([]);
  const [kennzahlen, setKennzahlen] = useState(null);
  const [laden, setLaden] = useState(true);
  const [fehler, setFehler] = useState('');
  const [laeuft, setLaeuft] = useState('');
  const [erledigt, setErledigt] = useState([]);
  const [offen, setOffen] = useState(true);

  useEffect(() => {
    if (!kundeId) return;
    let abgebrochen = false;
    setLaden(true);
    // Bearer + sessionId müssen mitlaufen: die Route reicht die Sitzung an die
    // EasyFin-API durch (Muster vertraege/datenquelle.js `ruf`). Ein nacktes
    // fetch scheiterte im Klicktest mit „Kein Bearer-Token übergeben".
    fetch(`/api/kunden/kontakt-quellen?externeKundeId=${encodeURIComponent(kundeId)}`, {
      credentials: 'include',
      headers: suiteToken() ? { Authorization: `Bearer ${suiteToken()}` } : {}
    })
      .then(async (r) => {
        const j = await r.json().catch(() => ({}));
        if (abgebrochen) return;
        if (!r.ok) {
          setFehler(j?.error || `HTTP ${r.status}`);

          return;
        }
        setFunde(Array.isArray(j?.funde) ? j.funde : []);
        setKennzahlen(j?.kennzahlen ?? null);
      })
      .catch((e) => {
        if (!abgebrochen) setFehler(e?.message || 'Suche fehlgeschlagen');
      })
      .finally(() => {
        if (!abgebrochen) setLaden(false);
      });

    return () => {
      abgebrochen = true;
    };
  }, [kundeId]);

  const uebernehmen = async (fund) => {
    setLaeuft(fund.key);
    setFehler('');
    try {
      const r = await AddContacts(kundeId, { '@type': fund.kanal, value: fund.wert });
      if (r?.success) {
        setErledigt((l) => [...l, fund.key]);
        onUebernommen?.();
      } else {
        setFehler(r?.response?.data?.error?.message || 'Übernahme fehlgeschlagen');
      }
    } catch (e) {
      setFehler(e?.message || 'Übernahme fehlgeschlagen');
    } finally {
      setLaeuft('');
    }
  };

  const alleUebernehmen = async () => {
    for (const f of funde) {
      if (!erledigt.includes(f.key)) await uebernehmen(f);
    }
  };

  // Nichts gefunden (oder noch am Laden ohne Ergebnis) → Karte bleibt weg.
  if (laden) return null;
  if (!funde.length && !fehler) return null;

  const offeneAnzahl = funde.filter((f) => !erledigt.includes(f.key)).length;

  return (
    <Card sx={{ p: 2.5, mb: 3 }}>
      <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap">
        <Icon icon="tabler:address-book" width={20} />
        <Typography as="p" variant="label1" sx={{ textTransform: 'uppercase' }}>
          Kommunikationsdaten aus den Vorgängen
        </Typography>
        <Chip size="small" color="warning" variant="outlined" label={`${offeneAnzahl} neu`} />
        <Box flex={1} />
        {offeneAnzahl > 1 && (
          <Button
            size="small"
            variant="contained"
            disabled={Boolean(laeuft)}
            onClick={alleUebernehmen}>
            Alle übernehmen
          </Button>
        )}
        <Button size="small" onClick={() => setOffen((o) => !o)}>
          {offen ? 'Einklappen' : 'Ausklappen'}
        </Button>
      </Stack>

      <Typography as="p" variant="body2" color="text.secondary" mt={0.5}>
        Diese Werte stehen in den EasyBaufi-/EasyKredit-Vorgängen dieses Kunden, aber nicht in
        seinen Kontaktdaten.
        {kennzahlen
          ? ` ${kennzahlen.faelle} Vorgang/Vorgänge durchsucht, ${kennzahlen.imStamm} Wert(e) bereits im Stamm.`
          : ''}
      </Typography>

      {fehler && (
        <Typography as="p" variant="body2" color="error" mt={1}>
          {fehler}
        </Typography>
      )}

      <Collapse in={offen}>
        <Box mt={1}>
          {funde.map((f) => (
            <FundZeile
              key={f.key}
              fund={f}
              laeuft={laeuft === f.key}
              erledigt={erledigt.includes(f.key)}
              uebernehmen={uebernehmen}
            />
          ))}
        </Box>
      </Collapse>
    </Card>
  );
}
