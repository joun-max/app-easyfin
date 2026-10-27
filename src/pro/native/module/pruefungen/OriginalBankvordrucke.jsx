// ─────────────────────────────────────────────────────────────────────────────
// Prüfungen-Block „Originalbankvordrucke automatisch befüllen".
//
// Erst die Bank wählen, dann erscheinen deren Original-Vordrucke:
//   · Sparkassen-Finanzgruppe — „Alle Sparkassen" zeigt die DSV-Vordrucke
//     (Selbstauskunft 194252000 + vier Anlagen, SparkassenSelbstauskunft.jsx),
//     die für JEDE Sparkasse gelten. Jede einzelne Sparkasse (Martin 02.10.2026:
//     „nicht differenziert auf die jeweiligen sparkassen, das bitte machen")
//     zeigt dieselben DSV-Vordrucke PLUS ihre eigenen Formulare — Naspa das
//     Mietenverzeichnis (NaspaVordrucke.jsx), die übrigen die beschreibbaren
//     Formulare aus der Bankbibliothek (KatalogVordrucke.jsx).
//   · Weitere Banken — BHW (BhwVordrucke.jsx) und alle Institute des Katalogs
//     (public/formulare/banken, /api/pro/bankformulare).
// Die Auswahl ist durchsuchbar und gruppiert; die Panels selbst bleiben
// unverändert.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useEffect, useMemo, useState } from 'react';
import { Autocomplete, Box, Stack, TextField, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import { FARBEN } from './rechtstexte';
import SparkassenSelbstauskunft from './SparkassenSelbstauskunft';
import BhwVordrucke from './BhwVordrucke';
import NaspaVordrucke from './NaspaVordrucke';
import VolksbankVordrucke from './VolksbankVordrucke';
import KatalogVordrucke from './KatalogVordrucke';

const GRUPPE_SPK = 'Sparkassen-Finanzgruppe';
const GRUPPE_WEITERE = 'Weitere Banken';

const DSV_UMFANG =
  'Selbstauskunft (DSV 194252000) + Mietaufstellung, Vermögensaufstellung, Bankenspiegel, Zusatzformular';

/** Sparkasse im engeren Sinn (nicht Bausparkasse/LBS). */
const istSparkasse = (name) => /sparkasse|naspa/i.test(name) && !/bausparkasse|^lbs\b/i.test(name);

/** Feste Einträge mit eigenem Teilpanel. */
const FEST = [
  {
    schluessel: 'sparkasse',
    name: 'Alle Sparkassen (DSV-Vordrucke)',
    gruppe: GRUPPE_SPK,
    dsv: true
  },
  {
    schluessel: 'naspa',
    name: 'Nassauische Sparkasse (Naspa)',
    gruppe: GRUPPE_SPK,
    dsv: true,
    eigenesPanel: 'naspa',
    umfang: 'Mietenverzeichnis (000713) — je vermietetem Objekt'
  },
  {
    schluessel: 'bhw',
    name: 'BHW Bausparkasse',
    gruppe: GRUPPE_WEITERE,
    eigenesPanel: 'bhw',
    umfang: 'Immobilienübersicht (927 500 805) + Selbstauskunft geschäftlich (927 330 102)'
  },
  {
    schluessel: 'volksbank-pur',
    name: 'Volksbank pur eG',
    gruppe: GRUPPE_WEITERE,
    eigenesPanel: 'volksbank-pur',
    umfang: 'Fragebogen Darlehensnehmer mit gewerblichen Einkünften (Stand 04.07.2024, 4 Seiten)'
  }
];

export default function OriginalBankvordrucke({ daten, kunde = {} }) {
  const [auswahl, setAuswahl] = useState('sparkasse');
  const [katalog, setKatalog] = useState([]);
  // Alle Sparkassen aus dem Bibi-Bankenkatalog — jede einzeln wählbar, auch
  // ohne eigene Formulare (dann gelten die DSV-Vordrucke).
  const [sparkassen, setSparkassen] = useState([]);

  useEffect(() => {
    let aktiv = true;
    fetch('/api/pro/bankformulare')
      .then((r) => (r.ok ? r.json() : { data: [] }))
      .then((d) => aktiv && setKatalog(Array.isArray(d?.data) ? d.data : []))
      .catch(() => {});

    fetch('/api/bibi/banken?kategorie=Sparkassen')
      .then((r) => (r.ok ? r.json() : { banken: [] }))
      .then(
        (d) =>
          aktiv &&
          setSparkassen(
            (Array.isArray(d?.banken) ? d.banken : []).map((x) => x?.name).filter(Boolean)
          )
      )
      .catch(() => {});

    return () => {
      aktiv = false;
    };
  }, []);

  // Alle wählbaren Institute: feste Einträge + Banken aus dem Katalog
  // (ein Formular kann für mehrere Banken gelten).
  const optionen = useMemo(() => {
    const je = new Map();
    katalog.forEach((f) => (f.banken ?? []).forEach((b) => je.set(b, [...(je.get(b) ?? []), f])));
    // Feste Einträge bekommen die Katalogformulare gleichen Namens dazu
    // (z. B. Volksbank pur eG: eigenes Panel + Bankenspiegel aus dem Katalog).
    const fest = FEST.map((f) => ({ ...f, formulare: je.get(f.name) ?? [] }));
    const ausKatalog = [...je.entries()]
      .filter(([name]) => !FEST.some((f) => f.name === name))
      .map(([name, formulare]) => ({
        schluessel: `katalog:${name}`,
        name,
        formulare,
        gruppe: istSparkasse(name) ? GRUPPE_SPK : GRUPPE_WEITERE,
        dsv: istSparkasse(name)
      }));
    const sortiert = (liste) => liste.sort((a, b) => a.name.localeCompare(b.name, 'de'));
    // Bibi-Sparkassen ohne eigenen Katalogeintrag (Dubletten über den
    // normalisierten Namen; „Nassauische Sparkasse" = Naspa-Eintrag).
    const norm = (n) =>
      String(n)
        .toLowerCase()
        .replace(/[^a-zäöüß]/g, '');
    const vorhanden = new Set([
      ...ausKatalog.map((o) => norm(o.name)),
      norm('Nassauische Sparkasse'),
      norm(FEST[1].name)
    ]);
    const ausBibi = [...new Set(sparkassen)]
      .filter((name) => istSparkasse(name) && !vorhanden.has(norm(name)))
      .map((name) => ({ schluessel: `spk:${name}`, name, gruppe: GRUPPE_SPK, dsv: true }));

    return [
      fest[0],
      ...sortiert([fest[1], ...ausKatalog.filter((o) => o.gruppe === GRUPPE_SPK), ...ausBibi]),
      ...sortiert([
        ...fest.filter((f) => f.gruppe === GRUPPE_WEITERE),
        ...ausKatalog.filter((o) => o.gruppe === GRUPPE_WEITERE)
      ])
    ];
  }, [katalog, sparkassen]);

  const gewaehlt = optionen.find((o) => o.schluessel === auswahl) ?? optionen[0];
  const umfang = [
    gewaehlt.dsv ? DSV_UMFANG : '',
    gewaehlt.umfang ?? '',
    ...(gewaehlt.formulare ?? []).map((f) => f.titel)
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <Box>
      <Stack direction="row" alignItems="center" gap={1.5} flexWrap="wrap" mb={1}>
        <Autocomplete
          size="small"
          disableClearable
          options={optionen}
          groupBy={(o) => o.gruppe}
          getOptionLabel={(o) => o.name}
          isOptionEqualToValue={(a, b) => a.schluessel === b.schluessel}
          value={gewaehlt}
          onChange={(_e, o) => o && setAuswahl(o.schluessel)}
          sx={{ minWidth: 320 }}
          ListboxProps={{ style: { maxHeight: 440 } }}
          renderOption={(props, o) => (
            <li {...props} key={o.schluessel} style={{ fontSize: 14 }}>
              {o.name}
              {o.formulare?.length ? (
                <Typography component="span" fontSize={11} color={FARBEN.g500} ml={0.75}>
                  ({o.formulare.length} {o.formulare.length === 1 ? 'Formular' : 'Formulare'})
                </Typography>
              ) : null}
            </li>
          )}
          renderInput={(params) => (
            <TextField
              {...params}
              label="Bank"
              placeholder="Bank oder Sparkasse suchen"
              InputProps={{
                ...params.InputProps,
                startAdornment: (
                  <Box component="span" display="inline-flex" ml={0.5} color={FARBEN.g500}>
                    <Icon icon="tabler:building-bank" width={16} />
                  </Box>
                )
              }}
            />
          )}
        />
        <Typography fontSize={12.5} color={FARBEN.g500} flex={1} minWidth={240}>
          {umfang}
        </Typography>
      </Stack>

      {/* DSV-Vordrucke gelten für jede Sparkasse — bei einer einzelnen
          Sparkasse stehen sie über deren eigenen Formularen. */}
      {gewaehlt.dsv && <SparkassenSelbstauskunft daten={daten} kunde={kunde} />}

      {gewaehlt.dsv && (gewaehlt.eigenesPanel || gewaehlt.formulare?.length) ? (
        <Box mt={3} pt={2.5} borderTop={`1px solid ${FARBEN.g200}`}>
          <Typography fontSize={13} fontWeight={700} color={FARBEN.g700} mb={1}>
            Eigene Vordrucke · {gewaehlt.name}
          </Typography>
        </Box>
      ) : null}

      {gewaehlt.eigenesPanel === 'naspa' && <NaspaVordrucke daten={daten} />}
      {gewaehlt.eigenesPanel === 'bhw' && <BhwVordrucke daten={daten} />}
      {gewaehlt.eigenesPanel === 'volksbank-pur' && <VolksbankVordrucke daten={daten} />}
      {gewaehlt.formulare?.length ? (
        <KatalogVordrucke daten={daten} formulare={gewaehlt.formulare} />
      ) : null}
    </Box>
  );
}
