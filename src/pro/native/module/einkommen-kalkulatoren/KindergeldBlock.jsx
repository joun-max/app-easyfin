// ─────────────────────────────────────────────────────────────────────────────
// KindergeldBlock — Nativ-Port von calcKindergeldHaushalt / getKgBeschaeft /
// renderKgBeschaeftHinweis / renderKinderListe / updateKgGesamt /
// kindergeldAbgleich.
// Baut auf der bestehenden Kinderliste der Suite auf
// (households.0.childCapture.children) und ergänzt je Kind index-parallel
// die Pro-Zusatzangaben unter proAnalyse.einkommen.kinderZusatz[i]:
//   { kindergeld, wohnhaft, erwartet, termin }
// KEINE Änderung an ChildrenBlock.jsx — nur lesender Zugriff.
//
// EasyFin-Design (Martin 30.09.2026: „das auch im easyfin design"):
// AbschnittKarte statt Überschrift mit grünem Pill-Chip, Familienkassen-/
// Bezüge-Hinweis als ruhige HinweisBox, Kurzgutachten als ruhige Karte
// (Paper outlined, Titelzeile 15 px, Primärblau als Akzent) statt hellblauer/
// lila Fläche. Schrift ≥ 14 px. Wortlaut der Kurzgutachten (familienGutachten.js,
// Freigabevorbehalt) und alle Datenpfade unverändert.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useState } from 'react';
import {
  Box,
  Button,
  Checkbox,
  CircularProgress,
  FormControlLabel,
  Grid,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import { InfoTip } from '../../InfoTip';
import AbschnittKarte, { EF_BLAU, HinweisBox, KopfInfoTip } from '../../AbschnittKarte';
import { liesPfad } from '../../feldWerkzeuge';
import {
  BESCHAEFTIGUNG_OPTIONEN_ERWEITERT,
  EK,
  KG_BEAMTER,
  KG_BEAMTER_HINWEIS,
  KG_IN_BEZUEGEN_HINWEIS,
  KG_STANDARD,
  KG_STANDARD_HINWEIS,
  alterAusGeb,
  calcKindergeldHaushalt,
  euroDe2,
  gebAnzeige,
  istBeamtenKindergeld,
  kinderVollListe,
  riesterZulage
} from './einkommenRechnen';
// Kurzgutachten „Kinder" und „Familienleistungen" — reine Textlogik,
// abgesichert über npm run test:familiengutachten.
import { familienleistungenGutachten, kinderGutachten } from './familienGutachten';
import { zusatzSchalter } from './kindErfassung';

// Erklärtexte 1:1 aus dem Prototyp (Infobutton-Sweep 03.08., Gruppe A9).
const INFO_BLOCK =
  'Kindergeld steht dem Elternteil zu, der die Kinder betreut. Anspruch bis 18 Jahre, bis 25 Jahre bei Ausbildung/Studium. Beamte erhalten keinen Kindergeldbescheid – stattdessen Familienzuschlag in den Bezügen. Wichtig: Es kann nur einer der beiden Elternteile Kindergeld beziehen (Berechtigter). Bei Trennung derjenige, in dessen Haushalt das Kind lebt.';
const INFO_BERECHTIGTER =
  'Der Kindergeldberechtigte ist die Person, die den Kindergeldbescheid erhält und ausgezahlt bekommt. Das ist in der Regel der Elternteil, in dessen Haushalt das Kind hauptsächlich lebt. Nur einer der beiden Elternteile kann Kindergeld beziehen.';
const INFO_BESCHAEFTIGUNG =
  'Die Beschäftigung des Kindergeldberechtigten bestimmt die Art der Auszahlung: Privatangestellte / Freiberufler / Selbstständige → Kindergeld über Familienkasse der Agentur für Arbeit. Beamte / Soldaten / Richter → kein Kindergeld, stattdessen Familienzuschlag über Dienstherrn (§ 40 BBesG).';
const INFO_ERWARTET =
  'Für Kinder, die noch nicht geboren sind: errechneter Geburtstermin erfassen. Kindergeld entsteht erst ab Geburt; der Termin fließt in die Elterngeld-Planung ein.';
const INFO_KG_ANSPRUCH =
  'Kindergeld steht zu: bis 18 Jahre. Bis 25 Jahre wenn in Ausbildung/Studium. Bei Behinderung unbegrenzt. KEINE separate Zahlung für Beamte – diese erhalten Familienzuschlag über Bezüge.';
const INFO_RIESTER_ZULAGE =
  'Kinderzulage für Riester 2024: 300 € pro Jahr für Kinder die ab 2008 geboren sind, 185 € für ältere Kinder. Nur wenn ein Elternteil einen förderfähigen Riestervertrag hat.';

const KINDER_PFAD = 'households.0.childCapture.children';
const ZUSATZ_PFAD = `${EK}.kinderZusatz`;
const KG_PFAD = `${EK}.kindergeld`;

/**
 * @param {object} props
 *   kinderZeilen — false blendet die Kinderkarten aus. In der Pro-Akte steht
 *     direkt darüber der Kinder-Block mit derselben Liste; die Kindergeld- und
 *     Haushalts-Schalter sitzen dort in der Kinderzeile (Martin 06.08.2026:
 *     „diese kinderansicht ist immer noch doppelt führe sie zusammen"). Wo der
 *     Block ALLEIN steht, bleiben die Karten sichtbar — sonst ließen sich die
 *     Schalter nirgends mehr setzen.
 */
export default function KindergeldBlock({ daten, aendere, kinderZeilen = true }) {
  const [laedt, setLaedt] = useState(false);
  const [fehler, setFehler] = useState(null);

  const kinder = liesPfad(daten, KINDER_PFAD) ?? [];
  const zusatzRoh = liesPfad(daten, ZUSATZ_PFAD);
  const zusatz = Array.isArray(zusatzRoh) ? zusatzRoh : [];
  const kg = liesPfad(daten, KG_PFAD) ?? {};

  // Zusammengeführte Kinderliste — EINE Quelle (kinderVollListe in
  // einkommenRechnen.js), dieselbe Liste nutzen haushaltsEinkommen.js, die
  // Haushalts-Einkommensübersicht und die Vermögensbilanz.
  const kinderVoll = kinderVollListe(kinder, zusatz);

  // zusatzSchalter (kindErfassung.js) hält die übrigen Zusatzfelder je Kind
  // (vorname, nachname, kindId aus der Kind-Erfassung) — vorher wurden sie
  // beim Umschalten auf die vier Schalterfelder gekürzt.
  const setzeZusatz = (index, teil) => {
    aendere(ZUSATZ_PFAD, zusatzSchalter(zusatz, kinderVoll, index, teil));
  };

  const berechtigterBeschaeft = kg.beschaeftigung ?? '';
  const beamter = istBeamtenKindergeld(berechtigterBeschaeft);
  // Beamten-Gate (Martin 04.08.: „Kindergeld scheint immer gleich zu bleiben
  // auch bei beamten"): der Familienzuschlag steckt bereits in den Bezügen und
  // darf in der Haushaltsrechnung nicht zusätzlich angesetzt werden.
  // Quelle des Schalters: proAnalyse.einkommen.kindergeld.inBezuegenEnthalten.
  const inBezuegen = kg.inBezuegenEnthalten === true;
  const summe = calcKindergeldHaushalt(kinderVoll, berechtigterBeschaeft, {
    inBezuegenEnthalten: inBezuegen
  });

  // ── Live-Abgleich amtlicher Werte (Server-Endpunkt mit web_search) ────────
  const abgleichStarten = async () => {
    setLaedt(true);
    setFehler(null);
    try {
      const antwort = await fetch('/api/pro/einkommen-kalkulatoren/kindergeld-abgleich', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const json = await antwort.json().catch(() => null);
      if (!antwort.ok || !json?.abgleich) {
        throw new Error(json?.error || `Abgleich fehlgeschlagen (HTTP ${antwort.status})`);
      }
      aendere(KG_PFAD, {
        ...kg,
        abgleich: { ...json.abgleich, geprueftAm: new Date().toISOString() }
      });
    } catch (e) {
      setFehler(e?.message || 'Abgleich nicht möglich.');
    } finally {
      setLaedt(false);
    }
  };

  const a = kg.abgleich;
  // Toleranz 1 € gegenüber der hinterlegten Konstante.
  const abweichungStandard =
    a?.betragProKind != null ? Math.abs(Number(a.betragProKind) - KG_STANDARD) > 1 : null;

  // Zusammenfassung — vorher grüner Pill-Chip, jetzt Untertitel im Kartenkopf.
  const zusammenfassung = `${euroDe2(summe.bruttoTotal)} / Monat · ${summe.anzahl} ${summe.anzahl === 1 ? 'Kind' : 'Kinder'}${summe.beamter ? ' · Beamtenrecht' : ''}${
    summe.inBezuegenEnthalten ? ' · in Bezügen enthalten (0 € Ansatz)' : ''
  }`;

  return (
    <AbschnittKarte
      icon="tabler:coin-euro"
      titel={
        <>
          Kindergeld / Familienleistungen
          <KopfInfoTip text={INFO_BLOCK} />
        </>
      }
      untertitel={zusammenfassung}>
      <Stack direction="row" alignItems="center" gap={1.5} mb={2} flexWrap="wrap">
        <Box flex={1} />
        <Button
          variant="outlined"
          sx={{ textTransform: 'none', fontSize: 14 }}
          disabled={laedt}
          startIcon={laedt ? <CircularProgress size={16} /> : <Icon icon="tabler:refresh" />}
          onClick={abgleichStarten}>
          Amtliche Werte abgleichen
        </Button>
      </Stack>

      {/* Kindergeldberechtigter */}
      <Grid container spacing={2} mb={2}>
        <Grid item xs={12} sm={5}>
          <TextField
            select
            size="small"
            fullWidth
            label={
              <Box component="span">
                Kindergeldberechtigter
                <InfoTip text={INFO_BERECHTIGTER} />
              </Box>
            }
            value={kg.berechtigter ?? ''}
            onChange={(e) => {
              const wert = e.target.value;
              // Martins Vorgabe 30.07.: Ist beim gewählten Antragsteller schon
              // eine Beschäftigung erfasst, wird sie automatisch übernommen
              // (gleiche EP2-Enum-Werte). Danach bleibt das Feld manuell
              // änderbar; bei „extern" wird nichts angefasst.
              const atBasis =
                wert === 'at1'
                  ? 'households.0.applicants.firstApplicant'
                  : wert === 'at2'
                    ? 'households.0.applicants.secondApplicant'
                    : null;
              const atBeschaeft = atBasis
                ? String(liesPfad(daten, `${atBasis}.financialData.occupation.@type`) ?? '')
                : '';
              aendere(KG_PFAD, {
                ...kg,
                berechtigter: wert,
                ...(atBeschaeft ? { beschaeftigung: atBeschaeft } : {})
              });
            }}>
            <MenuItem value="at1">Antragsteller 1</MenuItem>
            <MenuItem value="at2">Antragsteller 2</MenuItem>
            <MenuItem value="extern">Andere Person (außerhalb des Haushalts)</MenuItem>
          </TextField>
        </Grid>
        <Grid item xs={12} sm={5}>
          <TextField
            select
            size="small"
            fullWidth
            label={
              <Box component="span">
                Beschäftigung des Berechtigten
                <InfoTip text={INFO_BESCHAEFTIGUNG} />
              </Box>
            }
            value={berechtigterBeschaeft}
            onChange={(e) => {
              const wert = e.target.value;
              // Default AN bei Beamten-/Soldaten-Auswahl (Martins Regel 04.08.):
              // der Familienzuschlag läuft über die Bezüge. Beim Wechsel zurück
              // auf eine Familienkassen-Beschäftigung fällt das Gate wieder weg.
              aendere(KG_PFAD, {
                ...kg,
                beschaeftigung: wert,
                inBezuegenEnthalten: istBeamtenKindergeld(wert)
              });
            }}>
            <MenuItem value="">
              <em>—</em>
            </MenuItem>
            {BESCHAEFTIGUNG_OPTIONEN_ERWEITERT.map((o) => (
              <MenuItem key={o.wert} value={o.wert}>
                {o.label}
              </MenuItem>
            ))}
          </TextField>
        </Grid>
      </Grid>

      <HinweisBox ton={beamter ? 'warnung' : 'info'} mb={2}>
        <Typography fontSize={14} color="inherit">
          {beamter ? KG_BEAMTER_HINWEIS : KG_STANDARD_HINWEIS}
          {beamter
            ? ` Rangstaffel: ${KG_BEAMTER.kind1.toLocaleString('de-DE', { minimumFractionDigits: 2 })} € (Kind 1) · ${KG_BEAMTER.kind2.toLocaleString('de-DE', { minimumFractionDigits: 2 })} € (Kind 2) · ${KG_BEAMTER.kindAb3.toLocaleString('de-DE', { minimumFractionDigits: 2 })} € (ab Kind 3).`
            : ` ${KG_STANDARD} € je Kind (§ 66 EStG, ab 01.01.2026).`}
        </Typography>
        {/* Beamten-Gate: EINE Quelle für alle Rechenwege
            (proAnalyse.einkommen.kindergeld.inBezuegenEnthalten → Rechenkern
            einkommenRechnen.calcKindergeldHaushalt → Haushaltsrechnung/Bilanz). */}
        <FormControlLabel
          sx={{ mt: 0.75, ml: '-6px' }}
          control={
            <Checkbox
              checked={inBezuegen}
              onChange={(e) => aendere(KG_PFAD, { ...kg, inBezuegenEnthalten: e.target.checked })}
            />
          }
          label={
            <Typography fontSize={14} color="var(--ef-tinte)">
              Im Nettoeinkommen bereits enthalten (Bezüge) — nicht zusätzlich ansetzen
              <InfoTip text={KG_IN_BEZUEGEN_HINWEIS} />
            </Typography>
          }
        />
        {beamter && (
          <Typography fontSize={14} fontWeight={700} color="inherit" mt={0.5}>
            {KG_IN_BEZUEGEN_HINWEIS}
          </Typography>
        )}
      </HinweisBox>

      {/* Kinderkarten — bewusst OHNE Stammdaten-Wiederholung: Name, Geburtsdatum
          und Kindergeld-Grundangabe werden EINMAL im Block „Kinder" erfasst
          (ChildrenBlock). Hier stehen nur Rang, Kurzreferenz (Name · Alter) und
          die Kindergeld-Zusatzangaben. */}
      {kinderZeilen && kinderVoll.length > 0 ? (
        <Typography fontSize={14} color="var(--ef-text-leise)" mb={1}>
          Stammdaten der Kinder stehen im Block „Kinder&ldquo; — hier nur die Kindergeld-Angaben.
        </Typography>
      ) : null}
      {!kinderZeilen ? null : kinderVoll.length === 0 ? (
        <Typography fontSize={14} color="var(--ef-text-leise)">
          Noch keine Kinder erfasst — Erfassung im Block „Kinder&ldquo;.
        </Typography>
      ) : (
        kinderVoll.map((k) => {
          const detail = summe.detail.find((d) => d.index === k.index);
          const alter = alterAusGeb(k.geb);
          return (
            <Stack
              key={k.index}
              direction="row"
              alignItems="center"
              gap={1.5}
              border="1px solid var(--ef-rahmen)"
              borderRadius="6px"
              bgcolor="var(--ef-karte)"
              px={2}
              py={1.25}
              mb={1}
              flexWrap="wrap">
              <Box
                width={30}
                height={30}
                borderRadius="4px"
                bgcolor="var(--ef-flaeche-stark)"
                color={detail ? EF_BLAU : 'var(--ef-text-leise)'}
                display="flex"
                alignItems="center"
                justifyContent="center"
                fontSize={14}
                fontWeight={800}
                flexShrink={0}>
                {detail?.rang ?? '–'}
              </Box>
              {/* Kurzreferenz statt Stammdaten-Wiederholung: Name + Alter. Das
                  Geburtsdatum selbst steht im Block „Kinder". */}
              <Typography fontSize={14} fontWeight={600} minWidth={120}>
                {k.name}
                {alter != null ? (
                  <Box component="span" color="text.secondary" fontWeight={400}>
                    {` · ${alter} J.`}
                  </Box>
                ) : null}
              </Typography>
              {!k.geb ? (
                <StatusText icon="tabler:alert-triangle" farbe="#b45309">
                  Geburtsdatum fehlt
                </StatusText>
              ) : null}
              {k.erwartet && (
                <>
                  <StatusText icon="tabler:calendar-heart" farbe={EF_BLAU}>
                    {`erwartet ${k.termin ? gebAnzeige(k.termin) : ''}`.trim()}
                  </StatusText>
                  {/* ⓘ neben dem Chip statt im Chip-Label: der Tooltip braucht ein
                      eigenes Element, im Chip-Label würde er mit der Ellipsis
                      kollidieren. Erfasst wird erwartet/termin im Block „Kinder". */}
                  <InfoTip text={INFO_ERWARTET} />
                </>
              )}
              {!k.wohnhaft && (
                <StatusText icon="tabler:alert-triangle" farbe="#b45309">
                  Nicht im Haushalt
                </StatusText>
              )}
              <FormControlLabel
                sx={{ mr: 0 }}
                control={
                  <Checkbox
                    checked={!!k.kindergeld}
                    onChange={(e) => setzeZusatz(k.index, { kindergeld: e.target.checked })}
                  />
                }
                label={
                  <Typography fontSize={14}>
                    Kindergeld
                    <InfoTip text={INFO_KG_ANSPRUCH} />
                  </Typography>
                }
              />
              <FormControlLabel
                sx={{ mr: 0 }}
                control={
                  <Checkbox
                    checked={!!k.wohnhaft}
                    onChange={(e) => setzeZusatz(k.index, { wohnhaft: e.target.checked })}
                  />
                }
                label={<Typography fontSize={14}>im Haushalt</Typography>}
              />
              <Typography
                fontSize={14}
                fontWeight={700}
                color={detail ? EF_BLAU : 'var(--ef-text-leise)'}>
                {detail
                  ? `${euroDe2(detail.betrag)} — ${detail.typ}${
                      summe.inBezuegenEnthalten ? ' (in Bezügen)' : ''
                    }`
                  : 'kein Anspruch'}
              </Typography>
              <Typography fontSize={14} color="var(--ef-text-leise)">
                Riester-Kinderzulage {riesterZulage(alter)} €
                <InfoTip text={INFO_RIESTER_ZULAGE} />
              </Typography>
            </Stack>
          );
        })
      )}

      {/* Ergebnis des amtlichen Abgleichs */}
      {fehler && (
        <HinweisBox ton="fehler" mt={1} mb={0}>
          {fehler}
        </HinweisBox>
      )}
      {a && (
        <HinweisBox ton={abweichungStandard ? 'warnung' : 'ok'} mt={1.5} mb={0}>
          <Typography fontSize={14} fontWeight={700} color="inherit">
            {abweichungStandard
              ? `Amtlicher Wert ${a.betragProKind} € weicht von der hinterlegten Konstante (${KG_STANDARD} €) ab — Konstante aktualisieren.`
              : `Hinterlegter Kindergeldbetrag stimmt mit dem amtlichen Wert überein (${a.betragProKind} €).`}
          </Typography>
          <Typography fontSize={14} color="var(--ef-text-leise)" mt={0.5}>
            Gültig ab {a.gueltigAb ?? '—'} · Altersgrenze {a.altersgrenzeJahre ?? '—'} J.
            (Ausbildung bis {a.ausbildungBisJahre ?? '—'} J.) · Quelle: {a.quelleName ?? '—'}{' '}
            {a.quelleUrl ?? ''}
          </Typography>
          {a.beamtenFamilienzuschlag && (
            <Typography fontSize={14} color="var(--ef-text-leise)">
              Familienzuschlag: {a.beamtenFamilienzuschlag.kind1} /{' '}
              {a.beamtenFamilienzuschlag.kind2} / {a.beamtenFamilienzuschlag.kindAb3} € (
              {a.beamtenFamilienzuschlag.rechtsgrundlage})
            </Typography>
          )}
        </HinweisBox>
      )}

      {/* Kurzgutachten — Martin 06.08.2026: „eine erzeugung eines kurzen
          Gutachtens jeweils immer zur Kinder und Familienleistungen ist
          wichtig". Beide Texte entstehen aus denselben Daten, die oben schon
          gerechnet werden; die Logik liegt in familienGutachten.js und ist
          über npm run test:familiengutachten abgesichert. */}
      <GutachtenKarte gutachten={kinderGutachten(kinderVoll)} />
      <GutachtenKarte
        gutachten={familienleistungenGutachten({
          kinder: kinderVoll,
          kindergeldMonatlich: summe.bruttoTotal,
          beamter,
          inBezuegenEnthalten: inBezuegen
        })}
      />
    </AbschnittKarte>
  );
}

/** Statusangabe in der Kinderzeile: Icon + Text statt Pastell-Chip. */
function StatusText({ icon, farbe, children }) {
  return (
    <Stack direction="row" alignItems="center" gap={0.5} flexShrink={0}>
      <Icon icon={icon} width={18} color={farbe} />
      <Typography fontSize={14} color="var(--ef-tinte)">
        {children}
      </Typography>
    </Stack>
  );
}

/**
 * Anzeige eines Kurzgutachtens: Befundsätze, Prüfpunkte, Freigabevermerk.
 * Bewusst ohne Eingabefelder — der Text ist Beratungshilfe, keine Erfassung.
 * EasyFin-Design 30.09.2026: ruhige Karte (Paper outlined), Titelzeile 15 px
 * fett, Primärblau nur als Akzent (Icon, Aufklapp-Schalter) — keine hellblaue/
 * lila Fläche mehr. Die Texte kommen unverändert aus familienGutachten.js.
 */
function GutachtenKarte({ gutachten }) {
  // Default ZU (Martin 18.08.2026: „total unübersichtlich") — die beiden
  // Gutachtenboxen dominierten sonst das Kinder-Modul; Titelzeile bleibt
  // sichtbar, Inhalt auf Klick.
  const [offen, setOffen] = useState(false);
  if (!gutachten) return null;

  return (
    <Paper
      variant="outlined"
      sx={{ mt: 2, borderRadius: '6px', borderColor: 'var(--ef-rahmen)', overflow: 'hidden' }}>
      <Stack
        direction="row"
        alignItems="center"
        gap={1.25}
        px={2}
        py={1.5}
        role="button"
        tabIndex={0}
        aria-expanded={offen}
        sx={{ cursor: 'pointer', userSelect: 'none' }}
        onClick={() => setOffen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setOffen((o) => !o);
          }
        }}>
        <Icon icon="tabler:file-description" width={20} color={EF_BLAU} />
        <Typography fontSize={15} fontWeight={700} color="var(--ef-tinte)" flex={1}>
          {`Kurzgutachten ${gutachten.titel}`}
        </Typography>
        <Stack direction="row" alignItems="center" gap={0.5} color={EF_BLAU}>
          <Typography fontSize={14} fontWeight={600} color="inherit">
            {offen ? 'einklappen' : 'ausklappen'}
          </Typography>
          <Icon icon={offen ? 'tabler:chevron-up' : 'tabler:chevron-down'} width={18} />
        </Stack>
      </Stack>

      {offen && (
        <Box px={2} pb={2} pt={1.5} borderTop="1px solid var(--ef-rahmen)">
          {gutachten.saetze.map((satz, i) => (
            <Typography
              key={i}
              fontSize={14}
              lineHeight={1.6}
              color="var(--ef-tinte)"
              mt={i === 0 ? 0 : 0.75}>
              {satz}
            </Typography>
          ))}

          {gutachten.pruefpunkte?.length > 0 && (
            <>
              <Stack direction="row" alignItems="center" gap={0.75} mt={2} mb={0.5}>
                <Icon icon="tabler:list-check" width={18} color={EF_BLAU} />
                <Typography fontSize={14} fontWeight={700} color="var(--ef-tinte)">
                  Zu prüfen
                </Typography>
              </Stack>
              <Box component="ul" sx={{ m: 0, pl: 3.5 }}>
                {gutachten.pruefpunkte.map((punkt, i) => (
                  <Typography
                    component="li"
                    key={i}
                    fontSize={14}
                    lineHeight={1.6}
                    color="var(--ef-tinte)">
                    {punkt}
                  </Typography>
                ))}
              </Box>
            </>
          )}

          <Typography fontSize={14} color="var(--ef-text-leise)" mt={2} fontStyle="italic">
            {gutachten.hinweis}
          </Typography>
        </Box>
      )}
    </Paper>
  );
}
