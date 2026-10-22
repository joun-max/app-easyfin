// ─────────────────────────────────────────────────────────────────────────────
// bilanz-vollausbau · Grundschuld-Erfassung mit den Original-Einstiegen
// (openGrundschuldModal('buch'|'brief'), Original Z. 20670–20891): zwei
// getrennte Anlege-Aktionen, Rang-Erklärtext (updateRangStyle Z. 20893–20920),
// SZE-Farbfeedback (updateSZEStyle Z. 20921–20930), Gläubiger-Vorschlagsliste
// (getGlaeubigerOptionen Z. 20623–20629) und der Shortcut
// „Darlehen direkt aus der Grundschuld anlegen" (gsNeuesDarlehenAnlegen
// Z. 20632–20668) inkl. Auto-Verknüpfung nach dem Speichern.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box, Button, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import PositionsListe from '../../PositionsListe';
import { LeerZustand, SektionKarte } from './BilanzBausteine';
import { FARBE, GS_DEFAULT_ZINS, GS_NEU_DARLEHEN_DEFAULT } from './bilanzKonstanten';
import { euroK } from './bilanzRechnenVoll';
import { grundschuldFelderJePosition } from './felderBilanzVoll';
import { linkDarlehenGrundschuld } from './verknuepfungRechnen';
import { EP2_BESTAND, P, glaeubigerOptionen } from './bilanzDatenquelle';
import GrundschuldKarte, { KartenAktion } from './GrundschuldKarte';
import { grundschuldZuordnung } from './grundschuldZuordnung';
import { liesPfad } from '../../feldWerkzeuge';
import { grundschuldenDesObjekts, hatObjektbezug, indizesVon } from './objektSicherheiten';

// Abschnittstext „Grundbuchdaten (Abt. III)" des Prototyps (Infobutton-Sweep
// 03.08., Gruppe A7). Die Feldtexte (Rangstelle, Gläubiger, Briefverbleib,
// Rangänderung) liegen als `tipp` in grundschuldFelderVoll (felderBilanzVoll.js)
// — denselben Katalog rendert auch ImmoKreditAnalyse.jsx.
const INFO_ABT3 =
  'Abteilung III des Grundbuchs enthält alle Grundpfandrechte (Hypotheken, Grundschulden, Rentenschulden). Die Grundschuld wird durch Betrag, Zinssatz (formell) und Gläubiger definiert.';

const NEU_GS = (typ, immoId) => ({
  typ,
  zins: GS_DEFAULT_ZINS,
  szTyp: 'eng',
  szVorhanden: true,
  par800: false, // Default wie im Original-Save-Pfad
  ...(hatObjektbezug(immoId) ? { immoId } : {})
});

/**
 * @param {string} [props.nurImmoId]  Objektbezogene GEFILTERTE SICHT für den
 *   Je-Objekt-Abschnitt in ImmoKreditAnalyse: es werden nur die Grundschulden
 *   dieser Immobilie gezeigt, neue Einträge bekommen die immoId direkt mit.
 *   Datenpfad bleibt proAnalyse.grundschulden — kein Datenumzug, der
 *   Gesamt-Tab (BilanzVollausbau) sieht weiter alle Einträge.
 * @param {string} [props.grundschuldPfad] ADDITIV 04.08.2026: abweichender
 *   Ablagepfad der Grundschuldliste. Default bleibt proAnalyse.grundschulden —
 *   jeder bestehende Aufruf (BilanzVollausbau, ImmoKreditAnalyse, Je-Objekt-
 *   Abschnitt der Bestandsimmobilien) verhält sich unverändert. Das
 *   FINANZIERUNGSOBJEKT übergibt proAnalyse.finanzierungsobjektZusatz.
 *   grundschulden, weil freieGrundschuldDetail() nach JEDER vorkommenden
 *   Grundschuld-immoId gruppiert und eine FO-Grundschuld im gemeinsamen Array
 *   eine Bilanzzeile mit Marktwert 0 erzeugen würde.
 *   `roh.grundschulden` muss dann die Liste DIESES Pfades enthalten (der
 *   Aufrufer reicht sie durch) — die Indizes der Schreibpfade beziehen sich
 *   immer auf dieselbe Liste.
 */
export default function GrundschuldErfassung({
  daten,
  aendere,
  roh,
  immoOpt,
  oeffneRang,
  oeffneSze,
  nurImmoId = null,
  nurIndizes = null,
  titel,
  grundschuldPfad = `${P}.grundschulden`
}) {
  const { grundschulden, immoDarlehen, darlehenGrundschuld: paare } = roh;
  const glaeubiger = glaeubigerOptionen(roh);
  // Alle Darlehen (Pro + Klassik, id `klassik-darl-<obj>-<i>`) — die
  // Verknüpfungstabelle führt beide; an der Grundschuld angezeigt wurde bisher
  // keine Seite (Martin 30.09.2026: „alle Grundschulden mit den Darlehen
  // verknüpfen").
  const alleDarlehen = Array.isArray(roh?.vereint?.immoDarlehen)
    ? roh.vereint.immoDarlehen
    : immoDarlehen;
  const darlehenLabel = (d) =>
    [d?.geber || 'Darlehen', d?.vertragsnr || d?.darlehensnummer, euroK(d?.darlehensbetrag)]
      .filter(Boolean)
      .join(' · ');
  const [neuDarlehenFuer, setNeuDarlehenFuer] = React.useState('');

  // Klassik-Status je Darlehen (Martin 30.09.2026): trägt das Darlehen die
  // Grundschuld im EP2-Feld oder ist es mitgesichert? Je Bestandsobjekt EINE
  // Zuordnung (grundschuldZuordnung.js), Schlüssel klassik-darl-<obj>-<i>.
  const zuordnungen = React.useMemo(() => {
    const bestand = liesPfad(daten, EP2_BESTAND);
    return (Array.isArray(bestand) ? bestand : []).map((e, o) =>
      grundschuldZuordnung({
        loans: e?.loanListCapture?.loanList,
        objektIndex: o,
        grundschulden,
        paare
      })
    );
  }, [daten, grundschulden, paare]);
  const klassikStatusFuer = (darlehenId, gsId) => {
    const m = /^klassik-darl-(\d+)-(\d+)$/.exec(String(darlehenId ?? ''));
    const z = m ? zuordnungen[Number(m[1])]?.zeilen?.[Number(m[2])] : null;
    if (!z) return null;
    return {
      traeger: z.traegerVon.some((g) => String(g.id) === String(gsId)),
      ist: z.ist,
      soll: z.soll
    };
  };

  // Sichtbare Grundschulden MIT echtem Index (Schreibpfad bleibt der Index).
  const objektModus = nurImmoId != null || Array.isArray(nurIndizes);
  const sichtbar = Array.isArray(nurIndizes)
    ? grundschulden
        .map((eintrag, index) => ({ eintrag, index }))
        .filter((e) => nurIndizes.map(Number).includes(e.index))
    : nurImmoId == null
      ? grundschulden.map((eintrag, index) => ({ eintrag, index }))
      : grundschuldenDesObjekts(grundschulden, nurImmoId);

  const anlegen = (typ) =>
    aendere(grundschuldPfad, [
      ...grundschulden,
      { id: `gs-${Date.now()}`, ...NEU_GS(typ, nurImmoId) }
    ]);

  // gsNeuesDarlehenAnlegen(): Darlehen mit Gläubigername, Objektbezug und
  // GS-Betrag anlegen (10 J. Zinsbindung, 30 J. Laufzeit, 2,0 % Tilgung) und
  // sofort mit der Grundschuld verknüpfen.
  const neuesDarlehenAusGs = (gs) => {
    const id = `darl-${Date.now()}`;
    aendere(`${P}.immoDarlehen`, [
      ...immoDarlehen,
      {
        id,
        art: 'Immobiliendarlehen',
        geber: gs?.glaeubigerName || '',
        immoId: gs?.immoId,
        objektTyp: 'bestand',
        darlehensbetrag: Number(gs?.betrag) || 0,
        zinsbindungJahre: GS_NEU_DARLEHEN_DEFAULT.zinsbindungJahre,
        laufzeitJahre: GS_NEU_DARLEHEN_DEFAULT.laufzeitJahre,
        tilgung: GS_NEU_DARLEHEN_DEFAULT.tilgung
      }
    ]);
    aendere(`${P}.darlehenGrundschuld`, linkDarlehenGrundschuld(paare, id, gs?.id));
    setNeuDarlehenFuer('');
  };

  const gesamtBetrag = sichtbar.reduce((s, e) => s + (Number(e.eintrag?.betrag) || 0), 0);
  const knopfStil = { textTransform: 'none', fontWeight: 600 };

  // EasyFin-Sektion (Martin 02.10.2026: „gefällt mir grafisch nicht"): Kopf
  // mit Icon-Kachel, Zähler, Gesamtbetrag und allen Aktionen in EINER Zeile;
  // der zweite „Hinzufügen"-Knopf der Liste entfällt (Buch/Brief legen an).
  return (
    <SektionKarte
      mt={objektModus ? 2 : 3}
      icon="tabler:book-2"
      titel={titel ?? 'Grundschulden'}
      anzahl={sichtbar.length}
      info={INFO_ABT3}
      unterzeile={
        sichtbar.length > 0
          ? `Gesamtbetrag ${euroK(gesamtBetrag)} · Abteilung III`
          : 'Grundpfandrechte aus Abteilung III des Grundbuchs'
      }
      aktionen={
        <>
          <Button
            size="small"
            variant="outlined"
            startIcon={<Icon icon="tabler:plus" width={15} />}
            sx={knopfStil}
            onClick={() => anlegen('buch')}
          >
            Buchgrundschuld
          </Button>
          <Button
            size="small"
            variant="outlined"
            startIcon={<Icon icon="tabler:plus" width={15} />}
            sx={knopfStil}
            onClick={() => anlegen('brief')}
          >
            Briefgrundschuld
          </Button>
          {/* KEIN disabled (Martin 11.08.: „die Rangansicht scheint
              deaktiviert zu sein") — die Rangfolge-Ansicht zeigt ALLE
              Grundschulden und hat einen eigenen Leerhinweis. */}
          {oeffneRang ? (
            <Button
              size="small"
              variant="text"
              startIcon={<Icon icon="tabler:stack-2" width={15} />}
              sx={knopfStil}
              onClick={oeffneRang}
            >
              Rangfolge
            </Button>
          ) : null}
          {oeffneSze ? (
            <Button
              size="small"
              variant="text"
              startIcon={<Icon icon="tabler:file-description" width={15} />}
              sx={knopfStil}
              onClick={oeffneSze}
            >
              Sicherungszweck
            </Button>
          ) : null}
        </>
      }
    >
      {sichtbar.length === 0 ? (
        <LeerZustand icon="tabler:book-2">
          {objektModus
            ? 'Für diese Immobilie ist noch keine Grundschuld erfasst — „Buchgrundschuld“ oder „Briefgrundschuld“ legt sie an.'
            : 'Noch keine Grundschulden erfasst. Ohne Objekt-Zuordnung ist keine Bewertung möglich.'}
        </LeerZustand>
      ) : (
        <PositionsListe
          pfad={grundschuldPfad}
          felder={grundschuldFelderJePosition(immoOpt, glaeubiger)}
          daten={daten}
          onAenderung={aendere}
          neuVorlage={NEU_GS('buch', nurImmoId)}
          nurIndizes={objektModus ? indizesVon(sichtbar) : undefined}
          ohneAnlegen
          zeilenTitel={(g, i) =>
            `${g?.typ === 'brief' ? 'Brief' : 'Buch'}-Grundschuld ${i + 1}${g?.glaeubigerName ? ` · ${g.glaeubigerName}` : ''}`
          }
          spalten={{ xs: 12, sm: 6, md: 4 }}
        />
      )}

      {/* Je Grundschuld eine Karte im EasyFin-Design (Martin 30.09.2026):
          Rang-Erklärung, gesicherte Darlehen als Tabelle mit Klassik-Status,
          Nachverknüpfung, SZE-Hinweis und Darlehens-Shortcut. */}
      {sichtbar.map(({ eintrag: gs, index: i }) => (
        <GrundschuldKarte
          key={gs?.id ?? i}
          gs={gs}
          paare={paare}
          alleDarlehen={alleDarlehen}
          immoOpt={immoOpt}
          aendere={aendere}
          paarePfad={`${P}.darlehenGrundschuld`}
          klassikStatus={(darlehenId) => klassikStatusFuer(darlehenId, gs?.id)}
          alleGrundschulden={grundschulden}
          darlehenLabel={darlehenLabel}
          aktion={
            <KartenAktion
              onClick={() => setNeuDarlehenFuer(neuDarlehenFuer === gs?.id ? '' : gs?.id)}
            >
              + Neues Darlehen aus dieser Grundschuld
            </KartenAktion>
          }
        >
          {neuDarlehenFuer === gs?.id ? (
            <Box
              p="12px 14px"
              borderRadius="8px"
              border={`1px solid ${FARBE.primaer}`}
              bgcolor="var(--ef-ton-blau)"
            >
              <Typography fontSize={14} mb={1}>
                Legt ein Immobiliendarlehen mit Gläubiger „{gs?.glaeubigerName || '—'}&ldquo;, dem
                Objektbezug der Grundschuld und {euroK(gs?.betrag)} Darlehensbetrag an
                (Voreinstellung {GS_NEU_DARLEHEN_DEFAULT.zinsbindungJahre} Jahre Zinsbindung,{' '}
                {GS_NEU_DARLEHEN_DEFAULT.laufzeitJahre} Jahre Laufzeit,{' '}
                {GS_NEU_DARLEHEN_DEFAULT.tilgung.toString().replace('.', ',')} % Tilgung) und
                verknüpft es sofort mit dieser Grundschuld.
              </Typography>
              <Stack direction="row" gap={1}>
                <Button
                  size="small"
                  variant="contained"
                  sx={{ textTransform: 'none' }}
                  onClick={() => neuesDarlehenAusGs(gs)}
                >
                  Darlehen anlegen &amp; verknüpfen
                </Button>
                <Button
                  size="small"
                  variant="outlined"
                  sx={{ textTransform: 'none' }}
                  onClick={() => setNeuDarlehenFuer('')}
                >
                  Abbrechen
                </Button>
              </Stack>
            </Box>
          ) : null}
        </GrundschuldKarte>
      ))}

      {/* Gläubiger-Vorschlagsliste sichtbar machen (Tippfehler vermeiden) —
          im Je-Objekt-Abschnitt bewusst aus, dort steht sie im Formular. */}
      {!objektModus && glaeubiger.length > 0 ? (
        <TextField
          select
          size="small"
          label="Bekannte Gläubiger im Fall"
          value=""
          sx={{ minWidth: 280, mt: 1 }}
          helperText="Nur zur Ansicht — im Grundschuldformular als Auswahlliste hinterlegt."
        >
          {glaeubiger.map((n) => (
            <MenuItem key={n} value={n}>
              {n}
            </MenuItem>
          ))}
        </TextField>
      ) : null}
    </SektionKarte>
  );
}
