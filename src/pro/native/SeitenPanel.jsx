// ─────────────────────────────────────────────────────────────────────────────
// SeitenPanel — rechte Spalte der Pro-Fallakte:
//  1. Vollständigkeitsanalyse je Bereich (AT1/AT2/Immobilie/Vorhaben/Bilanz)
//     mit fehlenden Feldern im Klartext.
//  2. EP2-Rückmeldung: Machbarkeit + Vollständigkeitsstatus je Bankangebot
//     aus der bereits geladenen Europace-Ergebnisliste (Status-Flags;
//     Detail-Meldungstexte folgen über den Ergebnis-Detailabruf).
//  2b. Rückfragen (Martin 01./02.10.2026): „immer einen Reiter an der Seite …
//     Rückfragenliste zu dem aktuellen Stand des Vorgangs per PDF" — Karte
//     module/rueckfragen/RueckfragenKarte.jsx, Rechnung rueckfragenRechnen.js,
//     Ablage proAnalyse.rueckfragen, Abgleich mit den EasyDocs-Fächern.
//  3. Kreditvotum JE ANGEBOT (Martin 01.10.2026): Angebotsauswahl → Votum aus
//     Bankannahmebedingungen, Europace-Angebot und Gesamtfall (serverseitig,
//     /api/pro/kreditvotum über suiteAbruf). Ablage proAnalyse.kreditvoten +
//     proAnalyse.kreditvotum (zuletzt) — Zustand in useKreditvotum.js, Karte
//     module/pruefungen/KreditvotumKarte.jsx (dieselbe wie im Prüfungen-Reiter).
// ─────────────────────────────────────────────────────────────────────────────
import React, { useState } from 'react';
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  LinearProgress,
  Stack,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import { useAuth } from '@/hooks/useAuth';
import { ExportImportPools, getEp2EventLogApi } from '@/services/api/private/Intigrations';
import { liesPfad, schreibePfad } from './feldWerkzeuge';
import { computeHaushaltBilanz, vereinigeBestandsObjekte } from './proAnalyseRechnen';
import { fallVollstaendigkeit } from './vollstaendigkeitRechnen';
import SeitenModul from './SeitenModul';
import KreditvotumKarte from './module/pruefungen/KreditvotumKarte';
import useKreditvotum from './module/pruefungen/useKreditvotum';
import RueckfragenKarte from './module/rueckfragen/RueckfragenKarte';
import { bankZeilen, nachforderungen } from './module/angebote/angebotsAnforderungen';
import useAngebotsScoring from './module/angebote/useAngebotsScoring';

const AT1 = 'households.0.applicants.firstApplicant';
const AT2 = 'households.0.applicants.secondApplicant';

const AMPEL_FARBEN = {
  GRUEN: {
    bg: 'var(--ef-ton-gruen)',
    border: '#86efac',
    text: 'var(--ef-ton-text-gruen)',
    label: 'GRÜN'
  },
  GELB: {
    bg: 'var(--ef-ton-gelb)',
    border: '#fde68a',
    text: 'var(--ef-ton-text-gelb)',
    label: 'GELB'
  },
  ROT: { bg: 'var(--ef-ton-rot)', border: '#fca5a5', text: 'var(--ef-ton-text-rot)', label: 'ROT' }
};

function Bereich({ name, status }) {
  return (
    <Box mb={1.25}>
      <Stack direction="row" justifyContent="space-between" mb={0.25}>
        <Typography fontSize={13.5} fontWeight={600}>
          {name}
        </Typography>
        <Typography
          fontSize={13.5}
          fontWeight={700}
          color={status.prozent >= 80 ? 'var(--ef-ton-text-gruen)' : 'var(--ef-ton-text-gelb)'}>
          {status.prozent} %
        </Typography>
      </Stack>
      <LinearProgress
        variant="determinate"
        value={status.prozent}
        sx={{ height: 6, borderRadius: 3, mb: 0.25 }}
      />
      {status.fehlt.length > 0 && (
        <Typography fontSize={12} color="text.secondary">
          Fehlt: {status.fehlt.slice(0, 3).join(', ')}
          {status.fehlt.length > 3 ? ` +${status.fehlt.length - 3} weitere` : ''}
        </Typography>
      )}
      {status.geschaetzt?.length > 0 && (
        <Typography fontSize={12} sx={{ color: 'var(--ef-ton-text-gelb)' }}>
          Geschätzt – bitte bestätigen: {status.geschaetzt.slice(0, 3).join(', ')}
          {status.geschaetzt.length > 3 ? ` +${status.geschaetzt.length - 3} weitere` : ''}
        </Typography>
      )}
    </Box>
  );
}

export default function SeitenPanel({ ep2Angebote, gemerkteAngebote, fallId: fallIdProp }) {
  const { applicantData, setApplicantData, setFormDirty } = useAuth();

  // ── EP2-Ereignishistorie, wählbar nach Pool (Martin 06.08.2026: „hier bitte
  //    die Ereignishistorie zeigen auswählbar nach pool") ────────────────────
  // Quelle ist dieselbe Ereignisse-API, die der Angebote-Dialog für sein
  // Antrags-Hinweisband nutzt (ApplicationOffers.ladeAntragsEreignisse).
  // ANZEIGEN, NICHT INTERPRETIEREN: der Lesescope `baufinanzierung:antrag:lesen`
  // liegt nicht vor — es wird nichts gerechnet und nichts übernommen.
  // Fall-Id kommt von der Fallseite (router.query.id) — applicantData trägt auf
  // der Pro-Akte keine _id (Befund 01.10.2026: Votum meldete „Kein Vorgang
  // geladen"); der alte Lesepfad bleibt als Rückfall.
  const fallId = String(fallIdProp ?? applicantData?._id ?? applicantData?.id ?? '');
  const [pools, setPools] = useState([]);
  const [poolWahl, setPoolWahl] = useState('');
  const [ereignisse, setEreignisse] = useState([]);
  const [ereignisLaedt, setEreignisLaedt] = useState(false);
  const [ereignisFehler, setEreignisFehler] = useState('');

  React.useEffect(() => {
    if (!fallId) return undefined;
    let abgebrochen = false;
    ExportImportPools(fallId)
      .then((antwort) => {
        if (abgebrochen) return;
        const liste = antwort?.success ? (antwort.data?.pools ?? []) : [];
        setPools(liste);
        setPoolWahl((bisher) => bisher || String(liste[0]?._id ?? ''));
      })
      .catch(() => {
        // Ohne Pools bleibt der Block ohne Historie — kein Fehlerbanner in der
        // Seitenspalte.
      });

    return () => {
      abgebrochen = true;
    };
  }, [fallId]);

  React.useEffect(() => {
    const pool = pools.find((p) => String(p?._id) === String(poolWahl));
    if (!pool) {
      setEreignisse([]);

      return undefined;
    }
    let abgebrochen = false;
    setEreignisLaedt(true);
    setEreignisFehler('');
    getEp2EventLogApi(pool?.intigrationId?._id, pool?.caseId)
      .then((antwort) => {
        if (abgebrochen) return;
        const logs = antwort?.success ? (antwort.data?.logs ?? []) : [];
        if (!antwort?.success) setEreignisFehler('Ereignisse konnten nicht geladen werden.');
        setEreignisse(
          [...(Array.isArray(logs) ? logs : [])].sort(
            (a, b) => new Date(b?.zeitpunkt) - new Date(a?.zeitpunkt)
          )
        );
      })
      .catch(() => {
        if (!abgebrochen) setEreignisFehler('Ereignisse konnten nicht geladen werden.');
      })
      .finally(() => {
        if (!abgebrochen) setEreignisLaedt(false);
      });

    return () => {
      abgebrochen = true;
    };
  }, [poolWahl, pools]);

  const aendere = (pfad, wert) => {
    setApplicantData((prev) => schreibePfad(prev, pfad, wert));
    setFormDirty(true);
  };

  // ── Bibi-Annahmescoring der gemerkten Banken ──────────────────────────────
  // Martin 30.08.2026: „die vervollständigungsanalyse muss anhand der
  // Angebotsmerkung funktionieren und dem Bibi annahmescoring". Grundlage sind
  // die GEMERKTEN Angebote; ohne eigene Merkliste fällt der Block auf die
  // geladene Ergebnisliste zurück, damit die Analyse auch vor dem ersten
  // Merken schon etwas zeigt. Der Beschaffungsweg ist derselbe wie in der
  // Klassik-Kachel (useAngebotsScoring) — sonst liefen die Werte auseinander.
  const merkListe = React.useMemo(
    () =>
      Array.isArray(gemerkteAngebote) && gemerkteAngebote.length
        ? gemerkteAngebote
        : Array.isArray(ep2Angebote)
          ? ep2Angebote
          : [],
    [gemerkteAngebote, ep2Angebote]
  );
  const { scoring: bankScoring, fehler: scoringFehler } = useAngebotsScoring(
    applicantData,
    merkListe
  );

  // ── Vollständigkeit: EINE Rechenquelle für Pro UND Klassik ────────────────
  // (vollstaendigkeitRechnen.js — kennt seit 18.08.2026 die HAUSHALTE inkl.
  // Zusatzhaushalte; die flache `bereiche`-Liste hält den Kreditvotum-Payload
  // unverändert. Seit 30.08.2026 zählt zusätzlich der Bereich
  // „Bankanforderungen" aus dem Bibi-Annahmescoring mit.)
  const P = 'proAnalyse';
  const at2Vorhanden = !!liesPfad(applicantData, `${AT2}.personData`);
  const vollst = fallVollstaendigkeit(applicantData, { bankScoring });
  const bankListe = bankZeilen(bankScoring);
  const offeneFelder = nachforderungen(bankScoring);
  const bereiche = [
    ...vollst.haushalte.flatMap((h) =>
      h.antragsteller.map((a) => ({
        name: h.index === 0 ? a.name : `${h.name} · ${a.name}`,
        status: a.status
      }))
    ),
    ...vollst.fallBereiche
  ];

  // ── EP2-Rückmeldung aus der geladenen Ergebnisliste ───────────────────────
  const angebote = Array.isArray(ep2Angebote) ? ep2Angebote : [];
  const ep2Zeilen = angebote.slice(0, 6).map((a, i) => ({
    name:
      a?.darlehen?.[0]?.produktAnbieter?.name ??
      a?.bausparAngebote?.[0]?.bausparkasse?.name ??
      a?.kennung ??
      `Angebot ${i + 1}`,
    machbar: a?.machbarkeit,
    vollstaendig: a?.vollstaendigkeitsStatus
  }));

  // ── Kreditvotum je Angebot (Zustand + Abruf: useKreditvotum.js) ──────────
  // Merkliste zuerst, dann die Ergebnisliste — das Votum-Feld fragt vor dem
  // Erzeugen, für welches Angebot das Votum entstehen soll.
  const kv = useKreditvotum({
    daten: applicantData,
    aendere,
    fallId,
    angebote: ep2Angebote,
    gemerkte: gemerkteAngebote
  });

  return (
    <Box>
      {/* Vollständigkeitsanalyse — die Gesamtsumme steht HIER neben dem Titel
          statt als Chip in der Bereichsleiste (Martin 07.08.2026: „bringe
          dieses Vollständigkeitsbild als vollständigkeitssumme direkt neben den
          Begriff vollständigkeitsanalyse …, dann überschneidet es sich nicht
          mehr grafisch" — der Leisten-Chip kollidierte mit den Reitern). */}
      <SeitenModul
        id="vollstaendigkeit"
        titel="📋 Vollständigkeitsanalyse"
        rechts={
          <Chip
            size="small"
            variant="outlined"
            color={vollst.gesamt >= 80 ? 'success' : vollst.gesamt >= 40 ? 'warning' : 'default'}
            label={`${vollst.gesamt} %`}
          />
        }>
        {/* Haushalte zuerst (Martin 18.08.: Haushaltsvollständigkeit) — je
            Haushalt der Sammelwert, darunter eingerückt die Antragsteller. */}
        {vollst.haushalte.map((h) => (
          <Box key={h.name} mb={1.25}>
            <Stack direction="row" justifyContent="space-between" alignItems="baseline">
              <Typography fontSize={14} fontWeight={800} noWrap title={h.personen}>
                {h.name}
                {h.personen ? ` · ${h.personen}` : ''}
              </Typography>
              <Typography
                fontSize={13.5}
                fontWeight={700}
                color={h.prozent >= 80 ? 'var(--ef-ton-text-gruen)' : 'var(--ef-ton-text-gelb)'}>
                {h.prozent} %
              </Typography>
            </Stack>
            <Box pl={1.25} mt={0.5} borderLeft="2px solid var(--ef-rahmen)">
              {h.antragsteller.map((a) => (
                <Bereich key={`${h.name}-${a.name}`} name={a.name} status={a.status} />
              ))}
            </Box>
          </Box>
        ))}
        {vollst.fallBereiche.map((x) => (
          <Bereich key={x.name} name={x.name} status={x.status} />
        ))}
      </SeitenModul>

      {/* Rückfragen — was zum aktuellen Stand noch fehlt (PDF, EasyDocs, Kunde) */}
      <RueckfragenKarte daten={applicantData} aendere={aendere} fallId={fallId} />

      {/* ── Bibi-Annahmescoring der gemerkten Banken ──────────────────────────
          Martin 30.08.2026: die Angebotseingabe soll sich nach dem Scoring
          richten. Je gemerkter Bank Ampel + Erfüllungsgrad, darunter die
          Nachforderungsliste — ein Feldpfad nur EINMAL, mit allen Banken, die
          ihn brauchen. */}
      {bankListe.length > 0 || scoringFehler ? (
        <SeitenModul
          id="bankanforderungen"
          titel="🎯 Bankanforderungen (Bibi-Annahmescoring)"
          rechts={
            vollst.bankAnforderungen ? (
              <Chip
                size="small"
                variant="outlined"
                color={
                  vollst.bankAnforderungen.prozent >= 80
                    ? 'success'
                    : vollst.bankAnforderungen.prozent >= 40
                      ? 'warning'
                      : 'default'
                }
                label={`${vollst.bankAnforderungen.prozent} %`}
              />
            ) : null
          }>
          {scoringFehler ? (
            <Typography fontSize={12.5} color="var(--ef-ton-text-rot)" mb={1}>
              {scoringFehler}
            </Typography>
          ) : null}

          {bankListe.map((b) => {
            const farbe =
              b.ampel === 'rot'
                ? AMPEL_FARBEN.ROT
                : b.ampel === 'gruen'
                  ? AMPEL_FARBEN.GRUEN
                  : AMPEL_FARBEN.GELB;

            return (
              <Box key={b.bankId || b.bankName} mb={1.25}>
                <Stack direction="row" alignItems="center" gap={0.75} flexWrap="wrap">
                  <Typography
                    fontSize={13.5}
                    fontWeight={700}
                    sx={{ flex: 1, minWidth: 90 }}
                    noWrap
                    title={b.bankName}>
                    {b.bankName}
                  </Typography>
                  <Box
                    sx={{
                      fontSize: 12,
                      fontWeight: 800,
                      px: 0.75,
                      borderRadius: '99px',
                      bgcolor: farbe.bg,
                      border: `1px solid ${farbe.border}`,
                      color: farbe.text
                    }}>
                    {b.koGesperrt ? 'K.O.' : `Score ${b.score}`}
                  </Box>
                  <Typography fontSize={12.5} fontWeight={700}>
                    {`${b.erfuellung} %`}
                  </Typography>
                </Stack>
                <LinearProgress
                  variant="determinate"
                  value={b.erfuellung}
                  sx={{ height: 4, borderRadius: 2, mt: 0.4 }}
                />
                {/* Ehrlich bleiben: ohne gepflegte Annahme-Regeln ist die 0 %
                    keine Datenlücke des Kunden, sondern eine Wissenslücke. */}
                {b.regelAnzahl === 0 ? (
                  <Typography fontSize={12} color="text.secondary" mt={0.4}>
                    Noch keine Annahme-Regeln für diese Bank gepflegt — Bibi-Bankprofil ergänzen.
                  </Typography>
                ) : null}
              </Box>
            );
          })}

          {offeneFelder.length > 0 ? (
            <>
              <Typography fontSize={12.5} fontWeight={800} mt={1.5} mb={0.5}>
                {`Nachzutragen für die Angebotseingabe (${offeneFelder.length})`}
              </Typography>
              {offeneFelder.slice(0, 10).map((f) => (
                <Typography
                  key={f.feldPfad}
                  fontSize={12.5}
                  color="text.secondary"
                  mb={0.4}
                  title={`${f.feldPfad} · benötigt von: ${f.banken.join(', ')}`}>
                  {`• ${f.kriterien[0] ?? 'Angabe'} — ${f.banken.length} Bank(en)`}
                </Typography>
              ))}
              {offeneFelder.length > 10 ? (
                <Typography fontSize={12} color="text.secondary">
                  {`… +${offeneFelder.length - 10} weitere`}
                </Typography>
              ) : null}
            </>
          ) : null}

          {bankScoring?.nichtAufgeloest?.length ? (
            <Typography fontSize={12} color="var(--ef-ton-text-gelb)" mt={1}>
              {`Ohne Bibi-Bankprofil und deshalb unbewertet: ${bankScoring.nichtAufgeloest.join(', ')}`}
            </Typography>
          ) : null}
          {bankScoring?.hinweis ? (
            <Typography fontSize={12} color="text.secondary" mt={0.75}>
              {bankScoring.hinweis}
            </Typography>
          ) : null}
        </SeitenModul>
      ) : null}

      {/* EP2-Rückmeldung */}
      {ep2Zeilen.length > 0 && (
        <SeitenModul
          id="europace"
          titel="🏦 Europace-Rückmeldung"
          rechts={
            <Typography fontSize={12.5} color="text.secondary">
              {ep2Zeilen.length}
            </Typography>
          }>
          {ep2Zeilen.map((z, i) => (
            <Stack key={i} direction="row" alignItems="center" gap={0.5} mb={0.75} flexWrap="wrap">
              <Typography fontSize={12.5} sx={{ flex: 1, minWidth: 90 }} noWrap title={z.name}>
                {z.name}
              </Typography>
              {z.machbar && (
                <Chip
                  size="small"
                  label={z.machbar === 'MACHBAR' ? 'machbar' : 'nicht machbar'}
                  sx={{
                    fontSize: 12,
                    height: 20,
                    color:
                      z.machbar === 'MACHBAR'
                        ? 'var(--ef-ton-text-gruen)'
                        : 'var(--ef-ton-text-rot)',
                    bgcolor: z.machbar === 'MACHBAR' ? '#f0fdf4' : '#fef2f2'
                  }}
                />
              )}
              {z.vollstaendig && (
                <Chip
                  size="small"
                  label={z.vollstaendig === 'VOLLSTAENDIG' ? 'vollständig' : 'unvollständig'}
                  sx={{
                    fontSize: 12,
                    height: 20,
                    color:
                      z.vollstaendig === 'VOLLSTAENDIG'
                        ? 'var(--ef-ton-text-gruen)'
                        : 'var(--ef-ton-text-gelb)',
                    bgcolor: z.vollstaendig === 'VOLLSTAENDIG' ? '#f0fdf4' : '#fff7ed'
                  }}
                />
              )}
            </Stack>
          ))}
          <Typography fontSize={12} color="text.secondary">
            Status aus der Ergebnisliste — Detail-Meldungen der Banken folgen im Antragsturbo.
          </Typography>

          {/* Ereignishistorie je Pool: welche Meldungen EP2 zum Vorgang führt.
              Bei mehreren Plaketten ist die Auswahl entscheidend — jeder Pool
              hat seine eigene EP2-Vorgangsnummer und damit eigene Ereignisse. */}
          {pools.length > 0 && (
            <Box mt={1.5} pt={1.25} borderTop={1} borderColor="divider">
              <Typography fontSize={12.5} fontWeight={700} mb={0.75}>
                Ereignishistorie
              </Typography>
              <Stack direction="row" gap={0.5} flexWrap="wrap" mb={1}>
                {pools.map((pool) => {
                  const aktiv = String(pool?._id) === String(poolWahl);
                  const plakette = pool?.intigrationId?.settings?.partnerId;

                  return (
                    <Chip
                      key={String(pool?._id)}
                      size="small"
                      clickable
                      onClick={() => setPoolWahl(String(pool?._id))}
                      label={`${pool?.intigrationId?.settings?.label || 'Pool'} · ${
                        pool?.caseId || ''
                      }`}
                      title={plakette ? `Plakette ${plakette}` : undefined}
                      sx={{
                        height: 20,
                        fontSize: 12,
                        bgcolor: aktiv ? '#0177b3' : 'var(--ef-karte)',
                        color: aktiv ? '#fff' : '#374151',
                        border: `1px solid ${aktiv ? '#0177b3' : '#e5e7eb'}`
                      }}
                    />
                  );
                })}
              </Stack>

              {ereignisLaedt ? (
                <Stack direction="row" alignItems="center" gap={0.75}>
                  <CircularProgress size={12} />
                  <Typography fontSize={12} color="text.secondary">
                    Ereignisse werden geladen …
                  </Typography>
                </Stack>
              ) : ereignisFehler ? (
                <Typography fontSize={12} color="var(--ef-ton-text-gelb)">
                  {ereignisFehler}
                </Typography>
              ) : ereignisse.length === 0 ? (
                <Typography fontSize={12} color="text.secondary">
                  Für diesen Pool liegen keine Ereignisse vor.
                </Typography>
              ) : (
                <Box maxHeight={220} overflow="auto" pr={0.5}>
                  {ereignisse.map((e, i) => (
                    <Box
                      key={`${e?.zeitpunkt ?? i}-${i}`}
                      mb={0.75}
                      pl={0.75}
                      borderLeft="2px solid var(--ef-rahmen)">
                      <Typography fontSize={12} color="text.secondary">
                        {e?.zeitpunkt
                          ? new Date(e.zeitpunkt).toLocaleString('de-DE', {
                              dateStyle: 'short',
                              timeStyle: 'short'
                            })
                          : '—'}
                        {e?.aktivitaet ? ` · ${e.aktivitaet}` : ''}
                      </Typography>
                      {e?.meldung ? (
                        <Typography fontSize={12.5} color="var(--ef-text-leise)" lineHeight={1.45}>
                          {e.meldung}
                        </Typography>
                      ) : null}
                    </Box>
                  ))}
                </Box>
              )}
            </Box>
          )}
        </SeitenModul>
      )}

      {/* Kreditvotum je Angebot — dieselbe Karte wie im Prüfungen-Reiter */}
      <KreditvotumKarte
        kompakt
        einklappbar
        fallId={fallId}
        auswahl={kv.auswahl}
        gewaehlt={kv.gewaehlt}
        setGewaehlt={kv.setGewaehlt}
        votum={kv.votum}
        voten={kv.voten}
        laedt={kv.laedt}
        fehler={kv.fehler}
        onErstellen={() => kv.erstellen()}
      />
    </Box>
  );
}
