import { Icon } from '@iconify/react';
import { Box, Button, Card, Chip, Collapse, Link, Stack, Tooltip, Typography } from '@mui/material';
import NextLink from 'next/link';
import React, { useEffect, useMemo, useState } from 'react';

import { suiteAbruf } from '../../../moduleNativ/dashboard/suiteAbruf';

/**
 * ── Ertragspotenzial in der Kundenakte (Spec S7 § 1.11, 25.09.2026) ──────────
 *
 * Martin, 25.09.2026 (verbatim, Spec S7): „das Ertragspotential perfekt über
 * alle Module zentralisiert über die Kundenansicht ausgewertet".
 *
 * Quelle ist AUSSCHLIESSLICH die Ablage — `GET /api/ertragspotenzial/kunde`
 * liefert die fertig gerechneten Chancen des Kunden über alle Orgs der Sitzung
 * (Engine, KI-Kacheln, Bestand-Chancen, Bestandssignale). Der Browser rechnet
 * nichts: dieselben Zahlen wie im Kachelbrett, weil dieselbe Ablage.
 *
 * Aufbau (Muster VermoegensKarte): Summe in Grün wie im Dashboard, darunter
 * „N Chancen · Stand", dann je Kachel eine Zeile (Titel, Anzahl, Ertrag). Die
 * Einzelchancen je Kachel sind aufklappbar; der Klappzustand liegt im
 * localStorage und überlebt den Seitenwechsel. Chancen mit Fallbezug verlinken
 * die Fallakte (`href` aus der Route), Bestandssignale hängen am Kundenstamm
 * und tragen keinen Link — die Akte ist bereits offen.
 *
 * ⚑ ERTRAG NULL BLEIBT NULL (Spec § 1.5): Versicherungssignale und
 *   Bestand-Chancen haben keine Ertragsformel (Courtage-Liste angefragt;
 *   Zinsvorteil rechnet €/Monat). Sie zählen als Chance, zeigen „Ertrag folgt"
 *   und fehlen bewusst in der Summe — der Chip „ohne Ertragsformel" macht das
 *   sichtbar, wie im Kopf des Kachelbretts.
 *
 * Ohne Ablage-Dokument oder ohne Chancen bleibt die Karte weg (Konvention der
 * Kundenakte: lieber nichts als eine Nullkarte). Ein Ladefehler wird dagegen
 * gezeigt, nie verschluckt (Spec § 1.12 „Veraltet sichtbar").
 *
 * Feste deutsche Texte — die Vorserie läuft ohne Translations.
 */

const SPEICHER = 'ef-ertrag-offen';

/** Grün der Ertragssumme, identisch zum Kachelbrett (KachelBrett.jsx). */
const GRUEN = '#0b6b4f';

/** Kantig wie die übrigen Karten der Akte (KundenNotizen, EasyAppPanel). */
const KANTIG = { borderRadius: '4px' };

const euro = (n) =>
  `${new Intl.NumberFormat('de-DE', { maximumFractionDigits: 0 }).format(
    Math.round(Number(n) || 0)
  )} €`;

/** ISO → „dd.mm.yyyy"; unlesbar → ''. */
function datumKurz(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';

  return d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

/** Schlüssel der Kachelgruppe „nicht im Brett" (Chancen ohne Kachel). */
const NICHT_IM_BRETT = '';

/**
 * Regel-Kennung einer Engine-Chance für die Dubletten-Regel. Die Route liefert
 * `daten` nicht mit (Rohobjekte, pro Kunde einige KB); die Engine-Id ist aber
 * 'engine:<ruleId>-<caseId>-<entityId>' (opportunityEngine.js), die Regel
 * steht also vorn in der Id. Trägt die Chance `ruleId` direkt, gilt das.
 */
function engineRegel(c) {
  if (c.ruleId) return String(c.ruleId);
  const id = String(c.id || '');

  return id.startsWith('engine:') ? id.slice('engine:'.length).split('-')[0] : '';
}

/**
 * Kachelzeilen aus `chancen[]` mit DERSELBEN Dubletten-Regel wie summeJeKachel
 * (ablageForm.js): je Kunde zählt eine Engine-Regel mit demselben gerundeten
 * Ertrag nur einmal (dieselbe Immobilie in zwei Vorgängen) — die Dublette
 * bleibt als „· 2 Fälle" an der ersten Zeile sichtbar. So meinen Chip-Anzahl
 * und aufgeklappte Liste dieselbe Menge; `summe.jeKachel` der Ablage behält
 * für Anzahl/Ertrag trotzdem den Vorrang (sie ist die gespeicherte Wahrheit).
 *
 * Chancen ohne Kachel (Engine-Kategorien, die keine Kachel mehr führt, z. B.
 * 'prol') zählen weder im Chip noch in der Summe — das Brett zeigt sie
 * nirgends, und die Akte darf keinen Ertrag nennen, den das Brett nicht
 * ausweist. Sie laufen gedämpft als eigene Gruppe „nicht im Brett" unten.
 *
 * Reihenfolge: Ertrag absteigend, Kacheln ohne Ertragsformel danach, zuletzt
 * nach Anzahl — die wertvollste Chance steht oben; „nicht im Brett" am Ende.
 */
function kachelZeilen(summe, chancen) {
  const jeKachel = new Map();
  const gesehen = new Map();
  for (const c of chancen) {
    if (c.quelle === 'engine') {
      const dublette = `${engineRegel(c)}::${Math.round(Number(c.ertrag) || 0)}`;
      const erste = gesehen.get(dublette);
      if (erste) {
        erste.faelle += 1;
        continue;
      }
    }
    const eintrag = { ...c, faelle: 1 };
    if (c.quelle === 'engine') {
      gesehen.set(`${engineRegel(c)}::${Math.round(Number(c.ertrag) || 0)}`, eintrag);
    }
    const key = c.kachel || NICHT_IM_BRETT;
    const zeile = jeKachel.get(key) ?? {
      key,
      titel: key ? c.kachelTitel || key : 'Nicht im Brett',
      imBrett: Boolean(key),
      anzahl: 0,
      ertrag: null,
      chancen: []
    };
    zeile.chancen.push(eintrag);
    zeile.anzahl += 1;
    if (c.ertrag !== null && c.ertrag !== undefined) zeile.ertrag = (zeile.ertrag ?? 0) + c.ertrag;
    jeKachel.set(key, zeile);
  }
  // Anzahl/Ertrag der Ablage-Summe haben Vorrang (gespeicherte Wahrheit).
  for (const s of Array.isArray(summe?.jeKachel) ? summe.jeKachel : []) {
    const zeile = jeKachel.get(String(s?.key ?? ''));
    if (!zeile || !zeile.imBrett) continue;
    zeile.anzahl = Number(s.anzahl) || zeile.anzahl;
    zeile.ertrag = s.ertrag === null || s.ertrag === undefined ? zeile.ertrag : Number(s.ertrag);
  }

  return [...jeKachel.values()].sort((a, b) => {
    if (a.imBrett !== b.imBrett) return a.imBrett ? -1 : 1;
    const ea = a.ertrag === null ? -1 : a.ertrag;
    const eb = b.ertrag === null ? -1 : b.ertrag;
    if (eb !== ea) return eb - ea;

    return b.anzahl - a.anzahl;
  });
}

function ErtragText({ ertrag, klein }) {
  const groesse = klein ? '0.8rem' : '0.9rem';
  if (ertrag === null || ertrag === undefined) {
    return (
      <Typography
        as="span"
        sx={{ fontSize: groesse, color: 'text.disabled', whiteSpace: 'nowrap' }}
      >
        Ertrag folgt
      </Typography>
    );
  }

  return (
    <Typography
      as="span"
      sx={{
        fontSize: groesse,
        fontWeight: 600,
        color: GRUEN,
        whiteSpace: 'nowrap',
        fontVariantNumeric: 'tabular-nums'
      }}
    >
      {euro(ertrag)}
    </Typography>
  );
}

/**
 * Eine Einzelchance: Titel (verlinkt, wenn die Route ein Ziel kennt), Hinweis,
 * Ertrag. `faelle` > 1 markiert die Fall-Dublette (kachelZeilen), damit
 * sichtbar bleibt, dass dieselbe Chance in mehreren Vorgängen liegt.
 */
function ChanceZeile({ chance }) {
  const titel = chance.titel || chance.kachelTitel || chance.id;
  const dublette = chance.faelle > 1 ? ` · ${chance.faelle} Fälle` : '';

  return (
    <Stack direction="row" alignItems="baseline" gap={1} flexWrap="wrap">
      <Box sx={{ minWidth: 0, flex: 1 }}>
        {chance.href ? (
          <Link
            component={NextLink}
            href={chance.href}
            underline="hover"
            sx={{ fontSize: '0.875rem', fontWeight: 500 }}
          >
            {titel}
          </Link>
        ) : (
          <Typography as="span" variant="body2" sx={{ fontWeight: 500 }}>
            {titel}
          </Typography>
        )}
        {dublette ? (
          <Typography as="span" variant="body2" color="text.secondary">
            {dublette}
          </Typography>
        ) : null}
        {chance.hinweis ? (
          <Typography as="p" variant="body2" color="text.secondary">
            {chance.hinweis}
          </Typography>
        ) : null}
      </Box>
      <ErtragText ertrag={chance.ertrag} klein />
    </Stack>
  );
}

export default function ErtragsKarte({ kundeId }) {
  const [daten, setDaten] = useState(null);
  const [laden, setLaden] = useState(true);
  const [fehler, setFehler] = useState('');
  // Einzelchancen standardmäßig zu: die Kachelzeilen tragen die Zahlen, die
  // Liste dahinter ist Detail auf Wunsch.
  const [offen, setOffen] = useState(false);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(SPEICHER) === '1') setOffen(true);
    } catch {
      /* Standard bleibt zu */
    }
  }, []);

  const klappen = () =>
    setOffen((o) => {
      try {
        window.localStorage.setItem(SPEICHER, o ? '0' : '1');
      } catch {
        /* Merken ist Komfort, kein Muss */
      }

      return !o;
    });

  useEffect(() => {
    if (!kundeId) return;
    let abgebrochen = false;
    setLaden(true);
    setFehler('');
    // suiteAbruf: Bearer + Cookie-Sitzung mitschicken, 401 einmal über die
    // Sitzung erneuern — ein nacktes fetch() läuft bei sitzung() in den 401.
    suiteAbruf(`/api/ertragspotenzial/kunde?externeKundeId=${encodeURIComponent(kundeId)}`)
      .then((j) => {
        if (!abgebrochen) setDaten(j ?? null);
      })
      .catch((e) => {
        if (!abgebrochen) setFehler(e?.message || 'Ertragspotenzial nicht ermittelbar');
      })
      .finally(() => {
        if (!abgebrochen) setLaden(false);
      });

    return () => {
      abgebrochen = true;
    };
  }, [kundeId]);

  const chancen = useMemo(
    () => (Array.isArray(daten?.chancen) ? daten.chancen.filter(Boolean) : []),
    [daten]
  );
  const zeilen = useMemo(() => kachelZeilen(daten?.summe, chancen), [daten, chancen]);

  // Kein Dokument oder keine Chance → keine Karte (lieber nichts als eine Nullkarte).
  if (laden) return null;
  if (!fehler && (!daten?.vorhanden || !chancen.length)) return null;

  const summe = daten?.summe ?? {};
  // Kopfzahlen nur über Chancen im Brett — „nicht im Brett" bleibt außen vor,
  // wie in summeJeKachel (chancen/ertragGesamt zählen sie nicht).
  const imBrett = zeilen.filter((z) => z.imBrett);
  const anzahl = Number.isFinite(Number(summe.chancen))
    ? Number(summe.chancen)
    : imBrett.reduce((s, z) => s + z.anzahl, 0);
  const ohneFormel = imBrett
    .flatMap((z) => z.chancen)
    .filter((c) => c.ertrag === null || c.ertrag === undefined).length;
  const stand = datumKurz(daten?.stand);

  return (
    <Card sx={{ p: 2.5, mb: 3, ...KANTIG }}>
      <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap">
        <Icon icon="tabler:coins" width={20} />
        <Typography as="p" variant="label1" sx={{ textTransform: 'uppercase' }}>
          Ertragspotenzial
        </Typography>
        {ohneFormel > 0 ? (
          <Tooltip title="Ohne Ertragsformel: Versicherungssignale (Courtage-Liste angefragt) und Bestand-Chancen (der Zinsvorteil rechnet in €/Monat, eine andere Einheit) — sie fehlen bewusst in der Summe.">
            <Chip
              size="small"
              variant="outlined"
              icon={<Icon icon="tabler:clock-question" width={14} />}
              label={`ohne Ertragsformel: ${ohneFormel}`}
              sx={KANTIG}
            />
          </Tooltip>
        ) : null}
        <Box flex={1} />
        {!fehler ? (
          <Button size="small" onClick={klappen}>
            {offen ? 'Chancen ausblenden' : 'Chancen einblenden'}
          </Button>
        ) : null}
      </Stack>

      {fehler ? (
        <Typography as="p" variant="body2" color="error" mt={1}>
          {fehler}
        </Typography>
      ) : (
        <>
          <Typography
            as="p"
            mt={1}
            sx={{
              fontSize: '1.9rem',
              fontWeight: 600,
              color: GRUEN,
              lineHeight: 1.1,
              fontVariantNumeric: 'tabular-nums'
            }}
          >
            {euro(summe.ertragGesamt)}
          </Typography>
          <Typography as="p" variant="body2" color="text.secondary" mt={0.5} mb={1.5}>
            {anzahl} {anzahl === 1 ? 'Chance' : 'Chancen'}
            {stand ? ` · Stand ${stand}` : ''}
          </Typography>

          <Box>
            {zeilen.map((z) => (
              <Box
                key={z.key || 'nicht-im-brett'}
                sx={{
                  py: 1,
                  borderTop: '1px solid var(--ef-rahmen)',
                  // Gedämpft: diese Chancen zählen weder im Brett noch in der Summe.
                  ...(z.imBrett ? {} : { opacity: 0.6 })
                }}
              >
                <Stack direction="row" alignItems="center" gap={1} flexWrap="wrap">
                  <Typography as="span" variant="label1" sx={{ minWidth: 0 }}>
                    {z.titel}
                  </Typography>
                  <Chip size="small" variant="outlined" label={`${z.anzahl}×`} sx={KANTIG} />
                  {z.imBrett ? null : (
                    <Tooltip title="Keine Kachel des Bretts führt diese Chancen (z. B. Prolongation läuft über die Zinsanalyse). Sie zählen nicht in Summe und Anzahl.">
                      <Typography as="span" variant="body2" color="text.secondary">
                        nicht in der Summe
                      </Typography>
                    </Tooltip>
                  )}
                  <Box flex={1} />
                  {z.imBrett ? <ErtragText ertrag={z.ertrag} /> : null}
                </Stack>
                <Collapse in={offen}>
                  <Stack gap={0.75} mt={0.75} ml={2}>
                    {z.chancen.map((c, i) => (
                      <ChanceZeile key={`${c.id || z.key}_${i}`} chance={c} />
                    ))}
                  </Stack>
                </Collapse>
              </Box>
            ))}
          </Box>
        </>
      )}
    </Card>
  );
}
