// ─────────────────────────────────────────────────────────────────────────────
// EasyImmo (nativ) — Objekt-Detail (view-obj im Original).
// Kopf (Breadcrumb, Titel, Adresse, Statuspille, Exposé/Finanzierung) und die
// acht Tabs: Stammdaten · Kalkulation · Texte & Ausstattung* · Marketing &
// Exposé · Interessenten* · Finanzierung · Alle Felder* · Historie*
// (* = nur im Profi-Modus).
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import {
  Box,
  Button,
  Chip,
  Link,
  MenuItem,
  Paper,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import { FARBE, GREST, TEXTE } from './konstanten';
import {
  Banner,
  EnergieBadge,
  Karte,
  KartenRaster,
  KVZeile,
  Platzhalter,
  RecoBox,
  ScoreBalken,
  StatusPille,
  TextBlock
} from './bausteine';
import ReservierungsCockpit from './ReservierungsCockpit';
import {
  adressZeile,
  alleKeysSortiert,
  alleLabel,
  alleWert,
  angebotsBadge,
  dash,
  fD,
  fE,
  fP,
  fPct2,
  istLangtext,
  kalkBerechnen,
  kalkVorbelegung,
  komplexZaehler,
  kp,
  marktwertAbweichung,
  objektTitel,
  preisProM2,
  provBetragNetto,
  provMax
} from './rechnen';

const TABS = [
  { id: 't-stamm', label: 'Stammdaten' },
  { id: 't-kalk', label: 'Kalkulation' },
  { id: 't-texte', label: 'Texte & Ausstattung', pro: true },
  { id: 't-mkt', label: 'Marketing & Exposé' },
  { id: 't-int', label: 'Interessenten', pro: true, zaehler: true },
  { id: 't-fin', label: 'Finanzierung', chip: 'EasyFin' },
  { id: 't-alle', label: 'Alle Felder', pro: true },
  { id: 't-hist', label: 'Historie', pro: true }
];

/** Provisions-Empfehlungsbox (provRecoHtml im Original). */
function ProvisionsEmpfehlung({ objekt }) {
  const p = provMax(objekt);
  const warn = !p.konform;
  return (
    <RecoBox
      warn={warn}
      titel={warn ? '⚠ Provision prüfen' : '✓ Provisions-Empfehlung'}
      fuss={TEXTE.provRecoFuss}
    >
      <Typography fontSize={14}>
        Empfohlene{' '}
        <b>
          Höchst-Käuferprovision:{' '}
          <Box component="span" sx={{ fontSize: 15 }}>
            {fPct2(p.empfMaxKaeufer)} %
          </Box>
        </b>{' '}
        inkl. MwSt.
        {p.inScope ? ' — Halbteilungsgrundsatz' : ' — marktüblich'}
      </Typography>
      {warn ? (
        <Typography fontSize={14} mt={0.5}>
          Aktuell <b>{fPct2(p.buyer)} % Käufer</b> über <b>{fPct2(p.seller)} % Verkäufer</b> —{' '}
          {TEXTE.provUnzulaessig}
        </Typography>
      ) : null}
      <Typography fontSize={12.5} color={FARBE.soft} mt={0.75} sx={{ lineHeight: 1.55 }}>
        {p.inScope ? TEXTE.provTipInScope : TEXTE.provTipAusserhalb}
      </Typography>
    </RecoBox>
  );
}

/** Tab „Kalkulation" — Eingaben links, Ergebnisse rechts, live gerechnet. */
function KalkulationTab({ objekt }) {
  const [e, setE] = React.useState(() => kalkVorbelegung(objekt));
  React.useEffect(() => setE(kalkVorbelegung(objekt)), [objekt?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const r = kalkBerechnen(e);
  const feld = (k, label, step) => (
    <TextField
      key={k}
      size="small"
      fullWidth
      type="number"
      label={label}
      value={e[k]}
      inputProps={step ? { step } : undefined}
      onChange={(ev) => setE({ ...e, [k]: ev.target.value })}
      sx={{ mb: 1.5 }}
    />
  );

  const Zeile = ({ l, v, tot }) => (
    <Stack
      direction="row"
      justifyContent="space-between"
      sx={{
        py: 0.9,
        borderBottom: `1px dashed ${FARBE.linie}`,
        bgcolor: tot ? FARBE.bg2 : 'transparent',
        px: tot ? 1 : 0,
        borderRadius: tot ? 1 : 0
      }}
    >
      <Typography fontSize={14} color={tot ? FARBE.tinte : FARBE.soft} fontWeight={tot ? 700 : 400}>
        {l}
      </Typography>
      <Typography fontSize={13.5} fontWeight={tot ? 800 : 600}>
        {v}
      </Typography>
    </Stack>
  );

  return (
    <KartenRaster>
      <Karte titel="Eingaben" icon="tabler:calculator">
        {feld('kp', 'Kaufpreis (€)')}
        <TextField
          select
          size="small"
          fullWidth
          label="Bundesland"
          value={e.bl}
          onChange={(ev) => setE({ ...e, bl: ev.target.value })}
          sx={{ mb: 1.5 }}
        >
          {Object.keys(GREST).map((b) => (
            <MenuItem key={b} value={b}>
              {b}
            </MenuItem>
          ))}
        </TextField>
        {feld('notar', 'Notar + Grundbuch (%)', '0.1')}
        {feld('prov', 'Käuferprovision (%)', '0.01')}
        {feld('ek', 'Eigenkapital (€)')}
        {feld('zins', 'Sollzins p.a. (%)', '0.1')}
        {feld('tilg', 'Anf. Tilgung (%)', '0.1')}
        {feld('miete', 'Jahresnettokaltmiete (€)')}
      </Karte>
      <Karte
        titel="Kaufnebenkosten, Finanzierung & Rendite"
        icon="tabler:coin-euro"
        breit
        banner={TEXTE.kalkBanner}
      >
        <Zeile l={`Grunderwerbsteuer (${r.gPct.toLocaleString('de-DE')} %)`} v={fE(r.grest)} />
        <Zeile l="Notar + Grundbuch" v={fE(r.notar)} />
        <Zeile l="Käuferprovision" v={fE(r.prov)} />
        <Zeile l="Kaufnebenkosten gesamt" v={fE(r.nk)} />
        <Zeile l="Gesamtinvestition" v={fE(r.gesamt)} tot />
        <Zeile l="Eigenkapital" v={fE(r.ek)} />
        <Zeile l="Darlehensbetrag" v={fE(r.darlehen)} tot />
        <Zeile l="Monatsrate (Zins + Tilgung)" v={fE(r.rate)} tot />
        {r.miete ? (
          <>
            <Zeile l="Bruttomietrendite" v={`${r.rend.toFixed(2).replace('.', ',')} %`} />
            <Zeile l="Cashflow mtl. (vor Steuer)" v={fE(r.cash)} tot />
          </>
        ) : null}
      </Karte>
    </KartenRaster>
  );
}

/** Tab „Alle Felder" — alphabetisch nach deutschem Label. */
function AlleFelderTab({ objekt, aufBearbeiten }) {
  const keys = alleKeysSortiert(objekt);
  const kurz = keys.filter((k) => !istLangtext(objekt, k));
  const lang = keys.filter((k) => istLangtext(objekt, k));
  const komplex = komplexZaehler(objekt);

  return (
    <Karte
      titel="Alle Datenfelder"
      icon="tabler:list-details"
      aufBearbeiten={aufBearbeiten}
      banner={TEXTE.alleFelderBanner}
    >
      <Box
        sx={{
          display: 'grid',
          gap: { xs: 0, md: '0 24px' },
          gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0,1fr))' }
        }}
      >
        {kurz.map((k) => (
          <KVZeile key={k} label={alleLabel(k)} wert={alleWert(objekt[k])} />
        ))}
      </Box>
      {lang.map((k) => (
        <TextBlock key={k} label={alleLabel(k)} wert={objekt[k]} />
      ))}
      <Typography fontSize={13.5} color={FARBE.soft} mt={1.5}>
        {keys.length} Einzelfelder
        {komplex.length
          ? ' · Listenfelder (klassisch, unverändert erhalten): ' + komplex.join(' · ')
          : ''}
      </Typography>
    </Karte>
  );
}

export default function ObjektDetail({
  objekt,
  modus,
  demo,
  aufZurueck,
  aufKarteBearbeiten,
  aufAlleFelderBearbeiten,
  aufFinanzierungAnstossen,
  aufWorkflow,
  aufEigentuemerVerknuepfen,
  aufBestandsimmobilie,
  aufInteressentAusKunde,
  aufNeuerKunde,
  aufExposeOeffnen,
  aufExposeLinkKopieren,
  aufExposePdf,
  aufKiBild,
  aufKiTexte,
  aufHausbank24,
  aufKredithaus24,
  aufMeldung,
  kiTexteLaeuft
}) {
  const [tab, setTab] = React.useState('t-stamm');
  const profi = modus === 'pro';

  React.useEffect(() => {
    const def = TABS.find((t) => t.id === tab);
    if (!profi && def?.pro) setTab('t-stamm');
  }, [profi, tab]);

  React.useEffect(() => setTab('t-stamm'), [objekt?.id]);

  if (!objekt) return null;
  const o = objekt;
  const sichtbareTabs = TABS.filter((t) => profi || !t.pro);
  const k = kp(o);
  const ppm = preisProM2(o);
  const diff = marktwertAbweichung(o);
  const ints = o.interessenten || [];
  const rf = o.reservationFlow;

  return (
    <Box>
      {/* ── Breadcrumb + Kopf ── */}
      <Typography fontSize={14} color={FARBE.soft} mb={1}>
        <Link component="button" underline="hover" onClick={aufZurueck} sx={{ fontSize: 14 }}>
          Objekte
        </Link>{' '}
        / {o.immoNr || '–'}
      </Typography>

      <Stack direction="row" alignItems="flex-start" flexWrap="wrap" gap={1.5} mb={2}>
        <Box sx={{ flex: '1 1 320px' }}>
          <Typography fontSize={21} fontWeight={800}>
            {o.immoNr || '–'} · {o.typ || o.objektart || 'Objekt'}{' '}
            <Box component="span" sx={{ color: FARBE.soft, fontWeight: 500 }}>
              ({o.vermarktungsart || '–'})
            </Box>
          </Typography>
          <Typography fontSize={14} color={FARBE.soft}>
            {adressZeile(o) || 'Adresse fehlt'}
          </Typography>
        </Box>
        <StatusPille status={o.status} />
        <Stack direction="row" spacing={1}>
          <Button
            variant="outlined"
            startIcon={<Icon icon="tabler:photo" />}
            onClick={() => setTab('t-mkt')}
            sx={{ textTransform: 'none' }}
          >
            Exposé
          </Button>
          <Button
            variant="contained"
            startIcon={<Icon icon="tabler:check" />}
            onClick={aufFinanzierungAnstossen}
            sx={{
              textTransform: 'none',
              bgcolor: FARBE.primaer,
              '&:hover': { bgcolor: FARBE.dunkel }
            }}
          >
            Finanzierung anstoßen
          </Button>
        </Stack>
      </Stack>

      {/* ── Tabs ── */}
      <Tabs
        value={tab}
        onChange={(_e, v) => setTab(v)}
        variant="scrollable"
        scrollButtons="auto"
        sx={{ borderBottom: `1px solid ${FARBE.linie}`, mb: 2, minHeight: 42 }}
      >
        {sichtbareTabs.map((t) => (
          <Tab
            key={t.id}
            value={t.id}
            sx={{ textTransform: 'none', minHeight: 42, fontSize: 13.5 }}
            label={
              <Stack direction="row" alignItems="center" spacing={0.75}>
                <span>{t.label}</span>
                {t.zaehler ? (
                  <Chip size="small" label={ints.length} sx={{ height: 24, fontSize: 12.5 }} />
                ) : null}
                {t.chip ? (
                  <Chip
                    size="small"
                    label={t.chip}
                    sx={{ height: 24, fontSize: 12.5, bgcolor: 'var(--ef-ton-blau)', color: FARBE.dunkel }}
                  />
                ) : null}
              </Stack>
            }
          />
        ))}
      </Tabs>

      {/* ═══ Tab: Stammdaten ═══ */}
      {tab === 't-stamm' ? (
        <KartenRaster>
          <Karte
            titel="Objekttyp"
            icon="tabler:building"
            aufBearbeiten={() => aufKarteBearbeiten('objekttyp')}
          >
            <KVZeile label="Haupttyp" wert={dash(o.objektart)} />
            <KVZeile label="Untertyp" wert={dash(o.typ)} />
            <KVZeile label="Nutzungsart" wert={dash(o.nutzungsart)} verstecken={!profi} />
            <KVZeile
              label="Teileinheiten aktiviert"
              wert={o.teileinheiten ? 'Ja' : 'Nein'}
              verstecken={!profi}
            />
            <KVZeile label="Stammobjekt" wert={o.stamm ? 'Ja' : 'Nein'} verstecken={!profi} />
          </Karte>

          <Karte
            titel="Lage"
            icon="tabler:map-pin"
            aufBearbeiten={() => aufKarteBearbeiten('lage')}
          >
            <KVZeile label="Land / Region" wert={dash(o.land) + (o.bl ? ', ' + o.bl : '')} />
            <KVZeile
              label="PLZ / Ort"
              wert={`${o.plz || '—'} ${o.stt || ''}`.trim() + (o.ortsteil ? ', ' + o.ortsteil : '')}
            />
            <KVZeile
              label="Straße / Nr."
              wert={`${o.str || ''}${o.hausnr ? ' ' + o.hausnr : ''}`.trim() || '—'}
            />
          </Karte>

          <Karte
            titel="Marktwert & Lage"
            icon="tabler:chart-line"
            akzent="neu"
            banner={profi ? TEXTE.marktwertBanner : null}
          >
            <KVZeile label="Sprengnetter-Marktwert" wert={o._mw ? fE(o._mw) : '—'} gross />
            <KVZeile
              label="Angebotspreis vs. Marktwert"
              wert={
                diff === null ? (
                  '—'
                ) : (
                  <Box component="span" sx={{ color: diff <= 0 ? FARBE.ok : FARBE.warn }}>
                    {diff > 0 ? '+' : ''}
                    {diff.toFixed(1).replace('.', ',')} % {Math.abs(diff) < 5 ? '(fair)' : ''}
                  </Box>
                )
              }
            />
            <KVZeile
              label="Lage-Score (Schule/Kita/ÖPNV)"
              wert={o._score ? `${o._score} / 100` : '—'}
            />
            <ScoreBalken score={o._score} />
          </Karte>

          <Karte
            titel="Kosten & Preis"
            icon="tabler:coin-euro"
            breit
            aufBearbeiten={() => aufKarteBearbeiten('kosten')}
          >
            <Box
              sx={{
                display: 'grid',
                gap: { xs: 0, md: '0 24px' },
                gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0,1fr))' }
              }}
            >
              <KVZeile label="Vertragsart" wert={dash(o.vermarktungsart)} verstecken={!profi} />
              <KVZeile label="Kaufpreis" wert={fE(k)} gross />
              <KVZeile label="Preis / m²" wert={ppm ? fE(ppm) : '—'} />
              <KVZeile
                label="davon Stellplätze"
                wert={o.kpS ? fE(o.kpS) : '—'}
                verstecken={!profi}
              />
              <KVZeile
                label="Provision Käufer"
                wert={
                  o.aussenProv ? fP(o.aussenProv) + (o.mwstProv ? ' inkl. ges. MwSt.' : '') : '—'
                }
              />
              <KVZeile
                label="Provision Verkäufer"
                wert={o.innenProv ? fP(o.innenProv) + (o.mwstProv ? ' inkl. ges. MwSt.' : '') : '—'}
                verstecken={!profi}
              />
              <KVZeile
                label="Betrag (netto)"
                wert={o.aussenProv ? fE(provBetragNetto(o, o.aussenProv)) : '—'}
                verstecken={!profi}
              />
              <KVZeile label="Hausgeld" wert={o.hg ? fE(o.hg) + ' / Mon.' : 'k.A.'} />
              <KVZeile
                label="Angebotsverfahren"
                wert={o.angebotsverfahren ? 'Ja' : 'Nein'}
                verstecken={!profi}
              />
              <KVZeile
                label="Erbbaurecht"
                wert={o.erbbaurecht ? 'Ja' : 'Nein'}
                verstecken={!profi}
              />
              <KVZeile
                label="Kapitalanlage"
                wert={o.kapitalanlage ? 'Ja' : 'Nein'}
                verstecken={!profi}
              />
              <KVZeile
                label="Ferienimmobilie"
                wert={o.ferienimmobilie ? 'Ja' : 'Nein'}
                verstecken={!profi}
              />
            </Box>
            {o.mlsDesc ? <KVZeile label="Provisionshinweis" wert={o.mlsDesc} /> : null}
            <ProvisionsEmpfehlung objekt={o} />
          </Karte>

          <Karte
            titel="Flächen & Zimmer"
            icon="tabler:ruler"
            aufBearbeiten={() => aufKarteBearbeiten('flaechen')}
          >
            <KVZeile label="Wohnfläche" wert={o.fl ? 'ca. ' + (o.flExakt || o.fl) + ' m²' : '—'} />
            <KVZeile label="Zimmer" wert={o.anzZi || '—'} />
            <KVZeile label="Schlafzimmer" wert={o.anzSchlaf || 'k.A.'} verstecken={!profi} />
            <KVZeile label="Badezimmer" wert={o.anzBad || 'k.A.'} verstecken={!profi} />
            <KVZeile label="Etage" wert={dash(o.etage)} verstecken={!profi} />
            <KVZeile
              label="Nutzfläche"
              wert={o.nutzfl ? o.nutzfl + ' m²' : 'k.A.'}
              verstecken={!profi}
            />
          </Karte>

          {profi ? (
            <Karte
              titel="Interne Verwaltung"
              icon="tabler:briefcase"
              aufBearbeiten={() => aufKarteBearbeiten('verwaltung')}
            >
              <KVZeile label="Status" wert={dash(o.status)} />
              <KVZeile label="Ansprechpartner" wert={dash(o.betreuer)} />
              <KVZeile label="Objektnummer" wert={dash(o.immoNr)} />
              <KVZeile label="Sichtbarkeit" wert={dash(o.sicht)} />
              <KVZeile label="Referenz" wert={dash(o.ref)} />
              <KVZeile label="Interne Bemerkung" wert={dash(o.internBem)} />
            </Karte>
          ) : null}

          {profi ? (
            <Karte
              titel="Vertriebsauftrag"
              icon="tabler:file-check"
              aufBearbeiten={() => aufKarteBearbeiten('auftrag')}
            >
              <KVZeile label="Anbieter" wert={dash(o.anb)} />
              <KVZeile label="Auftragsart" wert={o.auftragsart || 'ohne Auftrag'} />
              <KVZeile label="Laufzeit ab" wert={dash(o.auftragBis)} />
              <KVZeile label="Marktpreis" wert={o.marktpreis ? fE(o.marktpreis) : '—'} />
              <KVZeile
                label="Provision Verkäufer"
                wert={o.innenProv ? fP(o.innenProv) + (o.mwstProv ? ' inkl. ges. MwSt.' : '') : '—'}
              />
              <KVZeile
                label="Betrag (netto)"
                wert={o.innenProv ? fE(provBetragNetto(o, o.innenProv)) : '—'}
              />
              <KVZeile label="Schlüssel vorhanden" wert={o.schluessel ? 'Ja' : 'Nein'} />
              <KVZeile label="Verkauft am" wert={dash(o.verkauftAm)} />
            </Karte>
          ) : null}

          <Karte
            titel="Objektdetails"
            icon="tabler:home-cog"
            aufBearbeiten={() => aufKarteBearbeiten('details')}
          >
            <KVZeile label="Verwendungszweck" wert={dash(o.nutzungsart)} />
            <KVZeile
              label="Derzeitige Nutzung"
              wert={o.nutzungAktuell || (o.vermietet ? 'vermietet' : '—')}
            />
            <KVZeile
              label="Baujahr / Fertigstellung"
              wert={(o.bjCa ? 'ca. ' : '') + (o.bj || 'unbekannt')}
            />
            <KVZeile
              label="Jahr letzte Modernisierung"
              wert={dash(o.modernisierung)}
              verstecken={!profi}
            />
            <KVZeile label="Zustand" wert={dash(o.zustand)} />
            <KVZeile label="Bauart" wert={dash(o.bauart)} verstecken={!profi} />
            <KVZeile label="Geschosse" wert={dash(o.geschosse)} verstecken={!profi} />
            <KVZeile label="Fußbodenbelag" wert={dash(o.bodenbelag)} verstecken={!profi} />
            <KVZeile label="Heizung" wert={dash(o.heizung)} />
          </Karte>

          <Karte
            titel="Energieausweis"
            icon="tabler:bolt"
            aufBearbeiten={() => aufKarteBearbeiten('energie')}
          >
            <KVZeile label="Hauptenergieträger" wert={dash(o.energietraeger)} />
            <KVZeile label="Energieausweis" wert={o.eaTyp || 'nicht vorhanden'} />
            <KVZeile label="Gebäudeart" wert={dash(o.eaGebaeudeart)} verstecken={!profi} />
            <KVZeile label="Endenergieverbrauch" wert={o.eaWert ? `${o.eaWert} kWh/(m²a)` : '—'} />
            <KVZeile label="Energieeffizienzklasse" wert={<EnergieBadge klasse={o.eaKlasse} />} />
            <KVZeile label="Ausstellungsdatum" wert={dash(o.eaAusstellung)} verstecken={!profi} />
            <KVZeile label="Gültig bis" wert={dash(o.eaGueltig)} verstecken={!profi} />
            <KVZeile label="Baujahr lt. Ausweis" wert={dash(o.bjEa)} verstecken={!profi} />
          </Karte>

          <Karte
            titel="EasyFin-Verknüpfung"
            icon="tabler:star"
            akzent="easy"
            banner={TEXTE.easyfinBanner}
          >
            <KVZeile
              label="Eigentümer (Kunde)"
              wert={
                o.eigentuemerName ? (
                  <>
                    ✓ {o.eigentuemerName}{' '}
                    <Link
                      component="button"
                      underline="hover"
                      onClick={aufEigentuemerVerknuepfen}
                      sx={{ fontSize: 12.5, ml: 0.75 }}
                    >
                      ändern
                    </Link>
                  </>
                ) : (
                  <Link component="button" underline="hover" onClick={aufEigentuemerVerknuepfen}>
                    — verknüpfen →
                  </Link>
                )
              }
            />
            <KVZeile label="Verknüpfter Kunde" wert={rf?.kundeId ? '✓ verknüpft' : '— anlegen →'} />
            <KVZeile label="Lead" wert={rf?.leadId ? '✓ verknüpft' : '—'} verstecken={!profi} />
            <KVZeile
              label="Finanzierungs-Case"
              wert={rf?.caseId ? '✓ ' + (rf.vorgangsnummer || 'verknüpft') : '—'}
              verstecken={!profi}
            />
            <KVZeile
              label="Workflow-Schritt"
              wert={rf?.schritt ? `Schritt ${rf.schritt} / 3` : '—'}
            />
            <KVZeile label="Zinscheck / Zertifikat" wert={rf?.bewertung || 'offen'} />
            {o.eigentuemerKundeId ? (
              <Button
                fullWidth
                variant="outlined"
                color="success"
                onClick={aufBestandsimmobilie}
                sx={{ mt: 1.25, textTransform: 'none' }}
              >
                Als Bestandsimmobilie beim Eigentümer übernehmen
              </Button>
            ) : null}
          </Karte>
        </KartenRaster>
      ) : null}

      {/* ═══ Tab: Kalkulation ═══ */}
      {tab === 't-kalk' ? <KalkulationTab objekt={o} /> : null}

      {/* ═══ Tab: Texte & Ausstattung (Pro) ═══ */}
      {tab === 't-texte' ? (
        <KartenRaster>
          <Karte
            titel="Exposé-Texte"
            icon="tabler:align-left"
            breit
            aufBearbeiten={() => aufKarteBearbeiten('texte')}
          >
            <Box sx={{ py: 1.1, borderBottom: `1px dashed ${FARBE.linie}` }}>
              <Typography fontSize={13.5} fontWeight={700} color={FARBE.soft} mb={0.5}>
                Objektüberschrift
              </Typography>
              <Typography fontSize={14} fontWeight={600}>
                {dash(o.objekttitel)}
              </Typography>
            </Box>
            <TextBlock label="Beschreibung" wert={o.desc} />
            <TextBlock label="Lagetext" wert={o.textLage} />
            <TextBlock label="Ausstattung" wert={o.textAusst} />
            {o.textSonst ? <TextBlock label="Sonstiges" wert={o.textSonst} /> : null}
          </Karte>
          <Karte titel="KI-Textgenerator" icon="tabler:sparkles" akzent="neu">
            <Platzhalter>{TEXTE.kiTextHinweis}</Platzhalter>
            <Button
              fullWidth
              variant="contained"
              disabled={kiTexteLaeuft}
              onClick={aufKiTexte}
              sx={{
                textTransform: 'none',
                bgcolor: FARBE.primaer,
                '&:hover': { bgcolor: FARBE.dunkel }
              }}
            >
              {kiTexteLaeuft ? '✨ KI erstellt Vorschläge …' : '✨ Texte vorschlagen'}
            </Button>
          </Karte>
        </KartenRaster>
      ) : null}

      {/* ═══ Tab: Marketing & Exposé ═══ */}
      {tab === 't-mkt' ? (
        <KartenRaster>
          <Karte
            titel="Web-Exposé & Freigabe"
            icon="tabler:photo"
            aufBearbeiten={() => aufKarteBearbeiten('vermarktung')}
          >
            <KVZeile
              label="Öffentliches Web-Exposé"
              wert={
                o.vmWeb === 'ja' ? (
                  <Box component="span" sx={{ color: FARBE.ok }}>
                    ● aktiv
                  </Box>
                ) : (
                  'inaktiv'
                )
              }
            />
            <KVZeile label="Exklusiv" wert={o.vmExklusiv ? 'Ja' : 'Nein'} verstecken={!profi} />
            <KVZeile label="Portal-ID / Referenz" wert={dash(o.ref)} />
            <KVZeile label="Top-Angebot" wert={o.topAngebot ? 'Ja' : 'Nein'} verstecken={!profi} />
          </Karte>

          <Karte breit>
            <Typography fontWeight={700} fontSize={13.5} mb={1}>
              Vorschau · Angebotskarte
            </Typography>
            <Paper variant="outlined" sx={{ maxWidth: 330, borderRadius: 2, overflow: 'hidden' }}>
              <Box
                sx={{
                  position: 'relative',
                  height: 150,
                  bgcolor: 'var(--ef-ton-blau)',
                  display: 'grid',
                  placeItems: 'center'
                }}
              >
                {o.bildUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={o.bildUrl}
                    alt=""
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  <Icon icon="tabler:home" width={44} color="#7d99b3" />
                )}
                <Box
                  sx={{
                    position: 'absolute',
                    top: 8,
                    left: 8,
                    px: 1,
                    py: 0.3,
                    borderRadius: 1,
                    fontSize: 12.5,
                    fontWeight: 700,
                    color: '#fff',
                    bgcolor: FARBE.primaer
                  }}
                >
                  {angebotsBadge(o)}
                </Box>
              </Box>
              <Box sx={{ p: 1.75 }}>
                <Typography fontSize={14} fontWeight={700}>
                  {objektTitel(o)}
                </Typography>
                <Typography fontSize={14} color={FARBE.soft}>
                  {`${o.plz || ''} ${o.stt || ''}`.trim()}
                </Typography>
                <Stack direction="row" spacing={0.75} mt={1} flexWrap="wrap" useFlexGap>
                  {o.anzZi ? <Chip size="small" label={`${o.anzZi} Zimmer`} /> : null}
                  {o.fl ? <Chip size="small" label={`${o.fl} m²`} /> : null}
                  {o.aussenProv ? (
                    <Chip size="small" label={`Provision ${fP(o.aussenProv)}`} />
                  ) : null}
                </Stack>
                <Stack direction="row" alignItems="baseline" spacing={1} mt={1.5}>
                  <Typography fontSize={17} fontWeight={800}>
                    {fE(k)}
                  </Typography>
                  <Typography fontSize={13.5} color={FARBE.soft}>
                    {o._mw ? 'Marktwert ' + fE(o._mw) : ''}
                  </Typography>
                </Stack>
              </Box>
            </Paper>

            <Stack direction="row" spacing={1.25} mt={2} flexWrap="wrap" useFlexGap>
              <Button
                variant="contained"
                onClick={aufExposeOeffnen}
                sx={{
                  flex: 1,
                  textTransform: 'none',
                  bgcolor: FARBE.primaer,
                  '&:hover': { bgcolor: FARBE.dunkel }
                }}
              >
                Web-Exposé öffnen
              </Button>
              <Button
                variant="outlined"
                onClick={aufExposeLinkKopieren}
                sx={{ flex: 1, textTransform: 'none' }}
              >
                Exposé-Link kopieren
              </Button>
              <Button
                variant="outlined"
                onClick={aufExposePdf}
                sx={{ flex: 1, textTransform: 'none' }}
              >
                Exposé-PDF erstellen
              </Button>
              <Button
                variant="outlined"
                onClick={aufKiBild}
                sx={{ flex: 1, textTransform: 'none' }}
              >
                ✨ KI-Bild generieren
              </Button>
            </Stack>

            <Button
              fullWidth
              variant={o.hausbank24 ? 'outlined' : 'contained'}
              color={o.hausbank24 ? 'inherit' : 'success'}
              onClick={aufHausbank24}
              sx={{ mt: 1.25, textTransform: 'none' }}
            >
              {o.hausbank24 ? '✓ Auf Hausbank24 – zurückziehen' : 'Auf Hausbank24 veröffentlichen'}
            </Button>
            <Typography
              fontSize={13.5}
              mt={0.75}
              textAlign="center"
              color={o.hausbank24 ? FARBE.ok : FARBE.soft}
            >
              {o.hausbank24
                ? '● Live unter „Aktuelle Angebote" auf hausbank24 · immobilien.html'
                : 'Noch nicht veröffentlicht.'}
            </Typography>

            {/* Kredithaus24-Veröffentlichung — gleiches Muster (Martin 31.07.2026). */}
            <Button
              fullWidth
              variant={o.kredithaus24 ? 'outlined' : 'contained'}
              color={o.kredithaus24 ? 'inherit' : 'success'}
              onClick={aufKredithaus24}
              sx={{ mt: 1.25, textTransform: 'none' }}
            >
              {o.kredithaus24
                ? '✓ Auf Kredithaus24 – zurückziehen'
                : 'Auf Kredithaus24 veröffentlichen'}
            </Button>
            <Typography
              fontSize={13.5}
              mt={0.75}
              textAlign="center"
              color={o.kredithaus24 ? FARBE.ok : FARBE.soft}
            >
              {o.kredithaus24
                ? '● Für kredithaus24.com freigegeben (Angebots-Feed)'
                : 'Noch nicht auf Kredithaus24 veröffentlicht.'}
            </Typography>
          </Karte>
        </KartenRaster>
      ) : null}

      {/* ═══ Tab: Interessenten (Pro) ═══ */}
      {tab === 't-int' ? (
        <Karte titel="Interessenten" icon="tabler:users">
          {ints.length ? (
            <Box sx={{ overflowX: 'auto' }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Name</TableCell>
                    <TableCell>Kontakt</TableCell>
                    <TableCell>Anfrage</TableCell>
                    <TableCell>Maklerbestätigung</TableCell>
                    <TableCell>Besichtigung</TableCell>
                    <TableCell>Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {ints.map((i, idx) => (
                    <TableRow key={idx}>
                      <TableCell>{i.name}</TableCell>
                      <TableCell>{i.kontakt || i.tel || ''}</TableCell>
                      <TableCell>{i.anfrageAm || ''}</TableCell>
                      <TableCell>
                        {i.bestaetigung === 'bestätigt' ? (
                          <Box component="span" sx={{ color: FARBE.ok }}>
                            ✓ bestätigt
                            {i.bestaetigtAm ? ` (${fD(i.bestaetigtAm).split(' ')[0]})` : ''}
                          </Box>
                        ) : i.bestaetigung === 'angefordert' ? (
                          <Box component="span" sx={{ color: FARBE.warn }}>
                            ⏳ angefordert
                          </Box>
                        ) : (
                          '—'
                        )}
                      </TableCell>
                      <TableCell>{i.termin ? `${i.termin} Uhr` : '—'}</TableCell>
                      <TableCell>{i.status || ''}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
          ) : (
            <Platzhalter>{TEXTE.interessentenLeer}</Platzhalter>
          )}
          <Stack direction="row" spacing={1.25} mt={2} flexWrap="wrap" useFlexGap>
            <Button
              variant="contained"
              onClick={aufInteressentAusKunde}
              sx={{
                textTransform: 'none',
                bgcolor: FARBE.primaer,
                '&:hover': { bgcolor: FARBE.dunkel }
              }}
            >
              + Interessent aus Kunden
            </Button>
            <Button variant="outlined" onClick={aufNeuerKunde} sx={{ textTransform: 'none' }}>
              + Neuen Kunden anlegen
            </Button>
            <Button variant="outlined" onClick={aufExposeOeffnen} sx={{ textTransform: 'none' }}>
              Web-Exposé öffnen
            </Button>
            <Button
              variant="outlined"
              onClick={aufExposeLinkKopieren}
              sx={{ textTransform: 'none' }}
            >
              Exposé-Link kopieren
            </Button>
          </Stack>
        </Karte>
      ) : null}

      {/* ═══ Tab: Finanzierung ═══ */}
      {tab === 't-fin' ? (
        <ReservierungsCockpit
          objekt={o}
          demo={demo}
          aufWorkflow={aufWorkflow}
          aufMeldung={aufMeldung}
        />
      ) : null}

      {/* ═══ Tab: Alle Felder (Pro) ═══ */}
      {tab === 't-alle' ? (
        <AlleFelderTab objekt={o} aufBearbeiten={aufAlleFelderBearbeiten} />
      ) : null}

      {/* ═══ Tab: Historie (Pro) ═══ */}
      {tab === 't-hist' ? (
        <Karte titel="Historie" icon="tabler:history">
          <KVZeile label="Angelegt" wert={fD(o.createdAt)} />
          <KVZeile label="Zuletzt geändert" wert={fD(o.updatedAt)} />
          {o.reservation ? (
            <KVZeile
              label="Reservierung"
              wert={`${o.reservation.nr || ''} · ${o.reservation.datum || ''}`}
            />
          ) : null}
        </Karte>
      ) : null}

      {demo ? (
        <Box mt={2}>
          <Banner ton="warn">{TEXTE.demoWarnung}</Banner>
        </Box>
      ) : null}
    </Box>
  );
}
