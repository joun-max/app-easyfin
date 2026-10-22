// ─────────────────────────────────────────────────────────────────────────────
// bilanz-vollausbau · Hauptkomponente „Gesamtbetrachtung der Haushalte" im
// Vollausbau. Ersetzt die verkürzte Rechnung aus VermoegensBilanz.jsx durch
// den vollständigen Master-Recalc (bilanzUpdateAlles + bilanzUpdateEinkommen)
// mit vier KPI-Kacheln, Aktiva/Passiva/Einnahmen/Ausgaben, EK-Quoten- und
// Sparquoten-Balken, freier Grundschuld, Energie, Zusatzsicherheiten,
// Verknüpfungen, Collaterals sowie den Modalen Rang ↗, SZE ↗ und
// Vollstreckungs-Analyse.
//
// Props: { daten, aendere, at2Vorhanden, fallId, ueberschrift, unterzeile }
//        aendere(pfad, wert) schreibt in applicantData (EP2-Struktur).
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box, Button, Chip, Grid, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import { Icon } from '@iconify/react';
import PositionsListe from '../../PositionsListe';
import ErrorBoundary from '@/services/ErrorBoundary';
import {
  BANKKONTO_FELDER,
  beteiligungFelder,
  DEPOT_FELDER,
  SACHWERT_FELDER
} from '../../felderAnalyse';
import FahrzeugEditor from '../kfz/FahrzeugEditor';
import FirmenVermoegensbilanz from '../beteiligungen/FirmenVermoegensbilanz';
import { fahrzeugeDerFirma, firmenOptionen } from '../beteiligungen/firmenbilanzLogik';
import { useFirmenwertStand } from '../beteiligungen/useFirmenwertStand';
import {
  BilanzZeile,
  ErgebnisKachel,
  Erfassung,
  HerkunftChip,
  KlassikListe,
  KpiKachel,
  SpaltenKopf,
  SummenZeile
} from './BilanzBausteine';
import AusgabenSpalte from './AusgabenSpalte';
import CollateralBlock from './CollateralBlock';
import DarlehenGrundschuldVerknuepfung from './DarlehenGrundschuldVerknuepfung';
import EinnahmenSpalte from './EinnahmenSpalte';
import EnergieVertraege from './EnergieVertraege';
import FreieGrundschuldKachel from './FreieGrundschuldKachel';
import GrundschuldErfassung from './GrundschuldErfassung';
import RangfolgeUebersicht from './RangfolgeUebersicht';
import SicherungszweckModal from './SicherungszweckModal';
import SolarAnlagen from './SolarAnlagen';
import VollstreckungsAnalyse from './VollstreckungsAnalyse';
import DarlehensbelastungBlock from './DarlehensbelastungBlock';
import { berechneDarlehensbelastung, neuesAngebotErmitteln } from './darlehensbelastung';
import ZusatzSicherheiten from './ZusatzSicherheiten';
import { FARBE, GS_DEFAULT_ZINS, ZEILEN_HOEHE, ZEILEN_KNOPF } from './bilanzKonstanten';
import {
  anzeigeSaldo,
  anzeigeWert,
  balkenBreite,
  berechneBilanzVoll,
  euroF
} from './bilanzRechnenVoll';
import { AT1, AT2, P, atName, immoOptionen, leseBilanzDaten } from './bilanzDatenquelle';
import { abgleichZeile, vertraegeNachBilanzzeile } from './vertraegeAktiva';
import {
  BAUSPAR_FELDER_VOLL,
  LV_FELDER_VOLL,
  verbindlichkeitFelder,
  zuteilungsreife
} from './felderBilanzVoll';

// Aktiv-Zeilen der Bilanzspalte — Label und Info-Text wörtlich aus dem Original
// (Z. 4283–4370). `liste` + `vorlage` speisen den „+"-Schnelleinstieg, `anker`
// scrollt in den passenden Erfassungsblock.
const AKTIVA_ZEILEN = [
  {
    key: 'immoBestand',
    icon: 'tabler:building-estate',
    label: 'Immobilien (Bestand)',
    hinweis:
      'Marktwerte der Bestandsimmobilien. Wunschimmobilien zählen bewusst nicht mit — sie sind Gegenstand des laufenden Vorgangs.'
  },
  {
    key: 'finanzierungsobjekt',
    icon: 'tabler:home-dollar',
    label: 'Finanzierungsobjekt (Eigenbestand)',
    // Zeile erscheint nur, wenn der Wert zählt (nurMitWert) — sonst bliebe bei
    // jedem Kauf eine irritierende 0-Zeile stehen.
    nurMitWert: true,
    hinweis:
      'Marktwert des Finanzierungsobjekts. Zählt nur, wenn bestehende Darlehen des Objekts erfasst sind — dann gehört es dem Kunden (z. B. Anschlussfinanzierung) und Wert wie Restschuld stehen BEIDE in der Bilanz. Beim Kauf ohne bestehende Darlehen bleibt das Objekt Gegenstand des laufenden Vorgangs.'
  },
  {
    key: 'bank',
    icon: 'tabler:building-bank',
    label: 'Bank- und Sparguthaben',
    hinweis:
      'Bankkonten und Sparkonten des Haushalts. Via PSD2/Open Banking können Kontostände und Umsätze direkt aus dem Bankzugang ausgelesen werden.',
    liste: 'bankKonten',
    vorlage: { art: 'Girokonto', inhaber: 'at1' },
    anker: 'bank',
    psd2: true
  },
  {
    key: 'bauspar',
    icon: 'tabler:home-plus',
    label: 'Bausparverträge',
    hinweis:
      'Bausparverträge sind Vermögenswerte (angesparter Betrag / Rückkaufswert). Relevant: Kontostand, Zuteilungsreife, Darlehensanspruch.',
    liste: 'bausparVertraege',
    vorlage: { inhaber: 'at1' },
    anker: 'bauspar'
  },
  {
    key: 'lv',
    icon: 'tabler:file-certificate',
    label: 'Lebens- / Rentenversicherungen',
    hinweis:
      'Kapitallebens- und Rentenversicherungen. Bilanz: Rückkaufswert. Sicherheit: Abtretung an die kreditgebende Bank.',
    liste: 'lvVertraege',
    vorlage: { inhaber: 'at1' },
    anker: 'lv'
  },
  {
    key: 'depot',
    icon: 'tabler:chart-line',
    label: 'Wertpapierdepot',
    hinweis: 'Aktueller Marktwert der Depots.',
    liste: 'depotVermoegen',
    vorlage: { inhaber: 'at1' },
    anker: 'depot'
  },
  {
    key: 'sachwerte',
    icon: 'tabler:diamond',
    label: 'Sachwerte',
    hinweis: 'Edelmetalle, Krypto, Kunst, Uhren, Oldtimer.',
    liste: 'sachwertVermoegen',
    vorlage: { inhaber: 'at1' },
    anker: 'sachwerte'
  },
  {
    key: 'beteilig',
    icon: 'tabler:building-skyscraper',
    label: 'Firmenbeteiligungen',
    hinweis:
      "Anteile an Kapital- oder Personengesellschaften. Wert wird aus EasyBIZ-Wertermittlung übernommen. Nur als 'Vermögen' markierte Anteile fließen in die Bilanz ein.",
    liste: 'beteiligungen',
    vorlage: { rechtsform: 'GmbH' },
    anker: 'beteiligung'
  },
  {
    key: 'fahrzeugW',
    icon: 'tabler:car',
    label: 'Fahrzeuge & Kfz-Vermögen',
    hinweis:
      'Fahrzeuge sind bewegliche Vermögensgegenstände. Bei KFZ-Finanzierungen oft Sicherungsübereignung (Fahrzeugbrief). Marktwert über DAT/Schwacke. Leasingfahrzeuge gehören dem Leasinggeber.',
    liste: 'fahrzeuge',
    vorlage: { typ: 'pkw' },
    anker: 'fahrzeug'
  }
];

// Schnell-Add-Leiste der Passivspalte (Original Z. 4394–4399), Typschlüssel
// identisch zu VERBINDLICHKEIT_FELDER.
const VERB_SCHNELL = [
  ['rk', '+ Ratenkredit / Leasing'],
  ['pk', '+ Privatkredit'],
  ['rah', '+ Rahmenkredit'],
  ['kk', '+ Kreditkarte'],
  ['av', '+ Andere'],
  ['bue', '+ Bürgschaft']
];

const INFO_EK =
  'Reinvermögen = Vermögen − Verbindlichkeiten (Aktiva − Passiva). Die Reinvermögensquote zeigt, welcher Anteil des Vermögens schuldenfrei ist.';
const INFO_CF =
  'Cashflow = Einnahmen − Ausgaben pro Monat. Der monatliche Überschuss, der für Tilgung und Sparen zur Verfügung steht. Die Sparquote zeigt den Überschuss als Anteil der Einnahmen.';
const INFO_GS =
  'Eine Grundschuld ist ein dingliches Sicherungsrecht an einem Grundstück. Sie kann vom zugrundeliegenden Darlehen abweichen und existiert als eigenständiger Vermögenswert.';
const INFO_VERB =
  'Laufende Kreditverpflichtungen: Ratenkredite, Privatkredite, Rahmenkredite, Kreditkartensalden. Werden in der Haushaltsrechnung als Belastung berücksichtigt.';

function PlusKnopf({ titel, onClick }) {
  return (
    <Tooltip title={titel}>
      <IconButton size="small" onClick={onClick} sx={{ color: FARBE.primaer, p: '2px' }}>
        <Icon icon="tabler:plus" width={16} />
      </IconButton>
    </Tooltip>
  );
}

function TextKnopf({ label, onClick, disabled }) {
  return (
    <Button
      size="small"
      variant="text"
      disabled={disabled}
      onClick={onClick}
      sx={{ textTransform: 'none', fontSize: 12.5, minWidth: 0, px: 0.75, py: 0 }}
    >
      {label}
    </Button>
  );
}

export default function BilanzVollausbau({
  daten,
  aendere,
  at2Vorhanden,
  fallId,
  ueberschrift,
  unterzeile,
  /**
   * Nur-Ansicht-Modus (Kundenakte, Martin 21.08.2026): blendet die
   * Erfassungsblöcke aus, deren Positionen schon als Verträge geführt werden —
   * Bank, Bauspar, LV, Depot, Sachwerte, Immobiliendarlehen und Ratenkredite.
   * Fahrzeuge und Firmenbeteiligungen BLEIBEN (Martins Ausnahme). Die Rechnung
   * ändert sich dadurch nicht: alle Positionen zählen weiter in Aktiva/Passiva,
   * nur die Eingabemasken verschwinden. In der Fallakte bleibt alles wie bisher.
   */
  nurAnsicht = false,
  /**
   * Versicherungsverträge des KUNDEN, schon auf Ausgabenpositionen abgebildet
   * (vertragZuPosition). Nur für die Nur-Ansicht: die Kundenakte zeigt damit,
   * welche Versicherungen der Kunde führt, auch wenn der Vorgang sie noch nicht
   * übernommen hat (Martin 21.08.2026: „die Versicherungsverträge aus der
   * Kundenansicht mit der Vermögensbilanz matchen").
   */
  vertragsVorschlaege = null,
  /**
   * ROHE Verträge des Kunden (vertraegeLaden) — daraus rechnet die Nur-Ansicht
   * den Abgleich je Bilanzzeile (vertraegeAktiva.js). Ohne diese Prop bleibt
   * die Bilanz exakt wie in der Fallakte.
   */
  kundenVertraege = null,
  /**
   * EP2-Angebote des Vorgangs (ep2Angebote der Fallseite: gemerkte oder
   * frische Ermittlung). Nur für die Darlehensbelastungsquote „mit neuem
   * Angebot" (darlehensbelastung.js); ohne Prop rechnet die Spalte „mit" aus
   * den geplanten Darlehen der Lebensphasenplanung oder bleibt leer.
   */
  angebote = null
}) {
  const roh = React.useMemo(() => leseBilanzDaten(daten), [daten]);
  const b = React.useMemo(() => berechneBilanzVoll(roh), [roh]);
  // Darlehensbelastungsquote über alle Darlehen — ohne/mit neuem Angebot
  // (Martin 01.10.2026), Anzeige unter dem Reinvermögen.
  const darlehensbelastung = React.useMemo(
    () => berechneDarlehensbelastung(b, neuesAngebotErmitteln(daten, angebote)),
    [b, daten, angebote]
  );
  const immoOpt = React.useMemo(() => immoOptionen(roh.immobilien), [roh.immobilien]);
  // Firmen-Vermögensbilanz je Beteiligung (Martin 01.10.2026): EasyBiz-Vorgang
  // automatisch verknüpfen (easybizFallId, nur wenn leer und eindeutig) und den
  // gespeicherten Firmenwert-Stand laden. In der Nur-Ansicht wird nichts geschrieben.
  const firmenStand = useFirmenwertStand(roh.beteiligungen, {
    pfad: `${P}.beteiligungen`,
    aendere,
    schreiben: !nurAnsicht
  });
  const fahrzeugFirmen = React.useMemo(
    () => firmenOptionen(roh.beteiligungen),
    [roh.beteiligungen]
  );

  // Grundlage der Vollstreckungs-Analyse: Pro-Grundschulden PLUS die aus
  // Klassik-Darlehen abgeleiteten (nur lesend, `zinsAngenommen`-gekennzeichnet).
  // Die Schreibpfade der Bilanzspalten arbeiten weiter mit roh.grundschulden.
  const zvGrundschulden = roh.vereint?.grundschulden ?? roh.grundschulden;

  const [rangOffen, setRangOffen] = React.useState(false);
  const [szeOffen, setSzeOffen] = React.useState(false);
  const [zvOffen, setZvOffen] = React.useState(false);
  const [offenerBlock, setOffenerBlock] = React.useState('');

  // „+"-Knöpfe der Bilanzspalten: Position anlegen, passenden Erfassungsblock
  // aufklappen und dorthin scrollen (Ersatz für die Modale des Originals).
  const zeigeBlock = React.useCallback((anker) => {
    setOffenerBlock(anker);
    if (typeof document === 'undefined') return;
    setTimeout(() => {
      document
        .getElementById(`bilanz-erfassung-${anker}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  }, []);

  const neuePosition = (listenKey, vorlage, anker) => {
    const vorhanden = Array.isArray(roh[listenKey]) ? roh[listenKey] : [];
    aendere(`${P}.${listenKey}`, [...vorhanden, { ...vorlage }]);
    zeigeBlock(anker);
  };

  const neueGrundschuld = (typ) => {
    aendere(`${P}.grundschulden`, [
      ...roh.grundschulden,
      {
        id: `gs-${Date.now()}`,
        typ,
        zins: GS_DEFAULT_ZINS,
        szTyp: 'eng',
        szVorhanden: true,
        par800: false
      }
    ]);
    zeigeBlock('grundschuld');
  };

  const at1Name = atName(daten, AT1, 'Antragsteller 1');
  const at2Name = atName(daten, AT2, at2Vorhanden ? 'Antragsteller 2' : '');

  // ── Herkunft je Bilanzzeile (Martins Auftrag 30.07.: die Klassik-Positionen
  // müssen in der Pro-Bilanz sichtbar sein — mit Kennzeichnung, woher sie
  // kommen). Grundlage ist die vereinigte Liste aus leseBilanzDaten().
  const zeilenHerkunft = (z) => {
    if (z.key === 'immoBestand') {
      // Bestandsimmobilien kommen immer aus der Klassik-Erfassung.
      const anzahl = (roh.immobilien || []).filter((i) => i?.typ === 'bestand').length;
      return { klassik: anzahl, pro: 0, gesamt: anzahl };
    }
    const alle = (z.liste ? roh.vereint?.[z.liste] : null) ?? [];
    const klassik = alle.filter((p) => p?.herkunft === 'klassik').length;
    return { klassik, pro: alle.length - klassik, gesamt: alle.length };
  };
  const herkunftBadge = (z) => {
    const h = zeilenHerkunft(z);
    if (!h.gesamt) return null;
    if (h.klassik && h.pro) return <HerkunftChip herkunft="pro" auchKlassik />;
    return <HerkunftChip herkunft={h.klassik ? 'klassik' : 'pro'} />;
  };
  const klassikZeileText = (z) => {
    const h = zeilenHerkunft(z);
    if (!h.klassik) return undefined;
    return `${h.klassik} Position${h.klassik === 1 ? '' : 'en'} aus der klassischen Erfassung${
      h.pro ? ` · ${h.pro} in der Pro-Analyse` : ''
    } — Bearbeitung im Antragsteller-Reiter`;
  };

  const vertragsBilanz = React.useMemo(
    () => (Array.isArray(kundenVertraege) ? vertraegeNachBilanzzeile(kundenVertraege) : null),
    [kundenVertraege]
  );

  /**
   * Abgleich Bilanzzeile ↔ Vertragsbestand des Kunden (Martin 21.08.2026:
   * „alle diese Zusatzinformationen müssen auch mit den Verträgen gematcht
   * werden"). Nur in der Nur-Ansicht der Kundenakte und nur, wenn Verträge
   * übergeben wurden. Reine ANZEIGE — übernommen wird in der Fallakte.
   */
  const vertragsAbgleichText = (zeilenKey, bilanzWert) => {
    if (!nurAnsicht || !vertragsBilanz) return undefined;
    const a = abgleichZeile(bilanzWert, vertragsBilanz.get(zeilenKey));
    if (!a) return undefined;
    const kopf = `${a.anzahl} Vertrag/Verträge im Kundenbestand`;
    if (a.lage === 'gleich') return `${kopf} — Werte stimmen überein`;
    if (a.lage === 'fehlt') {
      return `${kopf} mit ${euroF(a.vertragsWert)} — in dieser Bilanz nicht erfasst`;
    }

    return `${kopf}: ${euroF(a.vertragsWert)} laut Verträgen (${
      a.differenz > 0 ? '+' : ''
    }${euroF(a.differenz)} zur Bilanz)`;
  };

  const ekPositiv = b.ekValue >= 0;
  const cfPositiv = b.cashflow >= 0;

  return (
    // Volle Breite (Martins Vorgabe 30.07.: „die vermögensbilanz soll die
    // komplette breite nutzen") — kein 1200-px-Deckel mehr.
    <Box width="100%">
      <Stack direction="row" alignItems="flex-start" flexWrap="wrap" gap={1} mb={2}>
        <Box>
          <Typography fontSize={18} fontWeight={800} color="var(--ef-tinte)">
            {ueberschrift ?? 'Gesamtbetrachtung der Haushalte'}
          </Typography>
          <Typography fontSize={14} color="text.secondary" mt="2px">
            {unterzeile ??
              'Vermögen, Verbindlichkeiten, Einnahmen und Ausgaben — inklusive freier Grundschuld, Lebenshaltung und Sparquote'}
          </Typography>
        </Box>
        <Box ml="auto" />
        {/* Vollstreckungs-Analyse: Grundlage ist die VEREINIGTE Grundschuldliste
            (Pro-Erfassung + aus Klassik-Darlehen abgeleitete Grundschulden,
            bilanzDatenquelle.vereint.grundschulden). Vorher hing der Button an
            proAnalyse.grundschulden und blieb bei Fällen gesperrt, deren
            Grundschuld nur am Klassik-Darlehen erfasst ist (Martin 04.08.:
            „die Vollstreckungsanalyse scheint nicht aktiv zu sein?"). */}
        <Tooltip
          title={
            zvGrundschulden.length === 0
              ? 'Erst Grundschuld in Abt. III erfassen — Klassik-Darlehen zählen nach Ableitung aus dem Grundschuldbetrag mit.'
              : ''
          }
        >
          <span>
            <Button
              size="small"
              variant="outlined"
              sx={ZEILEN_KNOPF}
              onClick={() => setZvOffen(true)}
              disabled={zvGrundschulden.length === 0}
            >
              Vollstreckungs-Analyse
            </Button>
          </span>
        </Tooltip>
        {/* Wert-Plakette „Vermögen": bewusst OHNE freie Grundschuld (konservativer
            Wert). Geometrie identisch zum Knopf daneben — gleiche Höhe, gleicher
            4-px-Radius, gleiche Schriftgröße. Vorher war das eine 20-px-Pille mit
            blauer Tonfläche und Emoji und stach neben dem kantigen Knopf heraus
            (Martin 18.08.: „einheitliches design hier"). */}
        <Stack
          direction="row"
          alignItems="center"
          gap={0.75}
          sx={{
            ...ZEILEN_HOEHE,
            px: 1.25,
            bgcolor: 'var(--ef-flaeche)',
            border: '1px solid var(--ef-rahmen)'
          }}
        >
          <Icon icon="tabler:coins" width={16} color={FARBE.primaer} />
          <Typography fontSize={14} fontWeight={600} color="var(--ef-text-leise)">
            Vermögen
          </Typography>
          <Typography fontSize={14} fontWeight={700} color="var(--ef-tinte)">
            {b.gesamtVermoegen > 0
              ? `${Math.round(b.gesamtVermoegen).toLocaleString('de-DE')} €`
              : '–'}
          </Typography>
        </Stack>
      </Stack>

      {/* ── KPI ZEILE 1: vier Eingangsgrößen (Original Z. 4210–4228) ───────── */}
      <Box
        border={1}
        borderColor="divider"
        borderRadius="10px"
        overflow="hidden"
        bgcolor="var(--ef-karte)"
        mb="18px"
      >
        <Box
          display="grid"
          gridTemplateColumns={{ xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }}
          bgcolor="var(--ef-flaeche)"
          borderBottom={1}
          borderColor="divider"
          sx={{ '& > div:first-of-type': { borderLeft: 'none' } }}
        >
          {/* Auftrag Martin 11.08.2026: Plakette, Kachel und Summe Aktiva zeigen
              DENSELBEN Wert. Vorher stand hier gesamtVermoegenInklGS — die
              Plakette daneben aber gesamtVermoegen (Fall 102357: 2.520.722,56 €
              gegen 2.256.975,00 € auf einem Bildschirm). Der freie
              Beleihungsraum steht jetzt nachrichtlich unter der Bilanz. */}
          <KpiKachel
            label="Vermögen"
            icon="tabler:coins"
            wert={anzeigeWert(b.gesamtVermoegen, b.gesamtVermoegen > 0)}
            hinweis="Summe der Aktiva: Immobilienmarktwerte, Bank- und Sparguthaben, Bauspar- und Versicherungswerte, Depots, Sachwerte, Fahrzeuge und Beteiligungen. Der freie Beleihungsraum zählt NICHT mit — er ist Finanzierungskapazität und steht nachrichtlich unter der Bilanz."
          />
          <KpiKachel
            label="Einkommen mtl."
            icon="tabler:trending-up"
            wert={anzeigeWert(b.gesamtEinkommen, b.gesamtEinkommen > 0)}
            hinweis="Summe aller anrechenbaren Nettoeinkünfte des Haushalts pro Monat."
          />
          <KpiKachel
            label="Ausgaben mtl."
            icon="tabler:trending-down"
            wert={anzeigeWert(b.ausgabenGesamt, b.ausgabenGesamt > 0)}
            hinweis="Alle monatlichen Ausgaben einschließlich Kreditraten und Lebenshaltung."
          />
          <KpiKachel
            label="Verbindlichkeiten"
            icon="tabler:building-bank"
            wert={anzeigeWert(b.verbRestschuld, b.verbRestschuld > 0)}
            farbe={FARBE.amber}
            hinweis="Restschulden der Verbraucherkredite zuzüglich der Darlehen auf Bestandsimmobilien und der Kredite finanzierter Solaranlagen."
          />
        </Box>

        {/* ── KPI ZEILE 2: Ergebnisse mit Balken (Original Z. 4230–4266) ───── */}
        <Box
          display="grid"
          gridTemplateColumns={{ xs: '1fr', md: '1fr 1fr' }}
          sx={{
            '& > div:last-of-type': { borderLeft: { md: '1px solid' }, borderColor: 'divider' }
          }}
        >
          <ErgebnisKachel
            label="Reinvermögen"
            hinweis={INFO_EK}
            wert={anzeigeSaldo(b.ekValue, b.ekHatDaten)}
            farbe={ekPositiv ? 'var(--ef-ton-text-gruen)' : '#DC2626'}
            breite={balkenBreite(b.ekQuote)}
            positiv={ekPositiv}
            variante="ek"
            hintergrund={
              ekPositiv
                ? '#f0fdf4'
                : '#fef2f2'
            }
            fussLinks="Vermögen − Verbindlichkeiten"
            fussRechts={b.ekQuote == null ? '–' : `Reinvermögensquote ${b.ekQuote.toFixed(0)} %`}
          />
          <ErgebnisKachel
            label="Cashflow mtl."
            hinweis={INFO_CF}
            wert={b.cfHatDaten ? anzeigeSaldo(b.cashflow, true, true) : '–'}
            farbe={cfPositiv ? FARBE.blau : '#DC2626'}
            breite={balkenBreite(b.sparQuote)}
            positiv={cfPositiv}
            variante="cashflow"
            hintergrund={
              cfPositiv
                ? '#eff6ff'
                : '#fef2f2'
            }
            fussLinks="Einnahmen − Ausgaben"
            fussRechts={b.sparQuote == null ? '–' : `Sparquote ${b.sparQuote.toFixed(0)} %`}
          />
        </Box>

        {/* ── BILANZ: Aktiva (links) gegenüber Passiva (rechts) ────────────── */}
        {/* Zwei Rasterzeilen (Martin 01.10.2026: „Summe auf gleicher Höhe
            Aktiv/Passiv"): oben die Positionen, darunter die Summen — so
            stehen Summe Aktiva und Summe Passiva immer auf einer Linie, egal
            wie viele Positionen eine Seite hat. Mobil: Aktiva, Summe Aktiva,
            Passiva, Summe Passiva untereinander (DOM-Reihenfolge). */}
        <Box
          display="grid"
          gridTemplateColumns={{ xs: '1fr', md: '1fr 1fr' }}
          gridTemplateRows={{ md: 'auto auto' }}
          borderTop={1}
          borderColor="divider"
        >
          {/* AKTIVA */}
          <Box p="18px 22px 0" gridColumn={{ md: 1 }} gridRow={{ md: 1 }}>
            {/* Spaltensumme = Σ der darunter stehenden Zeilen (Martin 11.08.2026). */}
            <SpaltenKopf
              titel="Aktiva"
              unterzeile="Vermögenswerte des Haushalts"
              summe={anzeigeWert(b.gesamtVermoegen, b.gesamtVermoegen > 0)}
            />

            {AKTIVA_ZEILEN.filter((z) => !z.nurMitWert || Number(b.aktiva[z.key]) > 0).map((z) => (
              <BilanzZeile
                key={z.key}
                label={
                  <Box component="span" display="inline-flex" alignItems="center" gap={0.6}>
                    <Icon
                      icon={z.icon}
                      width={15}
                      color={FARBE.primaer}
                      style={{ flexShrink: 0 }}
                    />
                    {z.label}
                    {herkunftBadge(z)}
                  </Box>
                }
                hinweis={z.hinweis}
                wert={euroF(b.aktiva[z.key])}
                betrag={b.aktiva[z.key]}
                unterzeile={
                  [klassikZeileText(z), vertragsAbgleichText(z.key, b.aktiva[z.key])]
                    .filter(Boolean)
                    .join(' · ') || undefined
                }
                aktionen={
                  <Stack direction="row" alignItems="center" gap={0.5}>
                    {z.psd2 ? (
                      <Tooltip title="PSD2 / Open Banking: Kontostände und Umsätze lassen sich über den Bankzugang auslesen. Die Anbindung ist in dieser Ansicht noch nicht freigeschaltet — Konten bitte manuell erfassen.">
                        <Chip
                          size="small"
                          label="PSD2"
                          sx={{
                            height: 19,
                            fontSize: 12,
                            fontWeight: 700,
                            bgcolor: 'var(--ef-ton-blau)',
                            color: FARBE.primaerDunkel,
                            border: `1px solid ${FARBE.primaer}`
                          }}
                        />
                      </Tooltip>
                    ) : null}
                    {z.liste ? (
                      <PlusKnopf
                        titel={`${z.label} erfassen`}
                        onClick={() => neuePosition(z.liste, z.vorlage, z.anker)}
                      />
                    ) : null}
                  </Stack>
                }
              />
            ))}

            {/* Grundschulden — eigener Vermögenswert, daher ohne Betragsspalte */}
            <BilanzZeile
              label="Grundschulden"
              hinweis={INFO_GS}
              unterzeile={
                roh.grundschulden.length > 0
                  ? `${roh.grundschulden.length} Grundschuld${roh.grundschulden.length > 1 ? 'en' : ''} · Gesamt ${euroF(
                      roh.grundschulden.reduce((s, g) => s + (Number(g?.betrag) || 0), 0)
                    )}`
                  : 'Noch keine Grundschulden erfasst'
              }
              aktionen={
                <Stack direction="row" alignItems="center" gap={0.25} flexWrap="wrap">
                  <TextKnopf label="+ Buch" onClick={() => neueGrundschuld('buch')} />
                  <TextKnopf label="+ Brief" onClick={() => neueGrundschuld('brief')} />
                  <TextKnopf
                    label="Rang ↗"
                    onClick={() => setRangOffen(true)}
                    disabled={roh.grundschulden.length === 0}
                  />
                  <TextKnopf label="SZE ↗" onClick={() => setSzeOffen(true)} />
                </Stack>
              }
            />

            {/* Die Zeile „Freie Grundschuld" stand bis 11.08.2026 HIER in den
                Aktiva und lief damit in Summe Aktiva, Vermögen und Reinvermögen
                ein. Sie ist in den nachrichtlichen Block unter der Bilanz
                umgezogen (Auftrag Martin 11.08.2026) — Finanzierungskapazität
                gehört nicht in die Vermögensaufstellung. */}
          </Box>
          <Box px="22px" pb="18px" gridColumn={{ md: 1 }} gridRow={{ md: 2 }}>
            <SummenZeile
              label="Summe Aktiva"
              wert={anzeigeWert(b.gesamtVermoegen, b.gesamtVermoegen > 0)}
              raster
            />
          </Box>

          {/* PASSIVA */}
          <Box
            p="18px 22px 0"
            borderLeft={{ md: 1 }}
            borderColor="divider"
            gridColumn={{ md: 2 }}
            gridRow={{ md: 1 }}
          >
            <SpaltenKopf
              titel="Passiva"
              unterzeile="Verbindlichkeiten und Reinvermögen"
              summe={anzeigeWert(b.verbRestschuld, b.verbRestschuld > 0)}
            />

            <BilanzZeile
              label="Immobiliendarlehen (bestehend)"
              hinweis="Bestehende Darlehen auf Bestandsimmobilien und am Finanzierungsobjekt (Abt.-III-Erfassung im Immobilie-Reiter) — aus Pro- und Klassik-Erfassung, Dubletten zusammengeführt. Die NEUE Finanzierung ist Gegenstand des laufenden Vorgangs und bleibt außen vor."
              wert={euroF(b.passiva.immoDarl)}
              betrag={b.passiva.immoDarl}
              unterzeile={
                [
                  b.bestandsImmoRaten + b.foImmoRaten > 0
                    ? `Monatliche Raten ${euroF(b.bestandsImmoRaten + b.foImmoRaten)}`
                    : '',
                  b.foImmoRestschuld > 0
                    ? `davon Finanzierungsobjekt ${euroF(b.foImmoRestschuld)}`
                    : ''
                ]
                  .filter(Boolean)
                  .join(' · ') || undefined
              }
            />

            <BilanzZeile
              label={
                <Box component="span" display="inline-flex" alignItems="center" gap={0.6}>
                  <Icon
                    icon="tabler:credit-card"
                    width={15}
                    color={FARBE.primaer}
                    style={{ flexShrink: 0 }}
                  />
                  Verbindlichkeiten
                  {herkunftBadge({ key: 'verbind', liste: 'verbindlichkeiten' })}
                </Box>
              }
              hinweis={INFO_VERB}
              wert={euroF(b.passiva.verbind)}
              betrag={b.passiva.verbind}
              /* Unterzeile muss dieselbe Grundgesamtheit meinen wie der Betrag
                 daneben (Auftrag Martin 11.08.2026): b.passiva.verbind enthält
                 NUR Verbraucherkredite, b.verbRaten dagegen auch die
                 Immobilienraten — die stehen bereits eine Zeile höher unter
                 „Immobiliendarlehen (bestehend)". In Fall 102357 las sich das
                 als 0,00 € Restschuld mit 6.308,17 € monatlicher Belastung.
                 Keine Doppelzählung: die Ausgabenrechnung nutzt weiter
                 b.verbRaten (Gesamtsumme), hier steht nur der Verbraucheranteil. */
              unterzeile={
                [
                  b.verbRatenVerbraucher > 0
                    ? `Monatliche Belastung ${euroF(b.verbRatenVerbraucher)} (ohne Immobilienraten)`
                    : '',
                  b.abgeloesteVerbindlichkeiten > 0
                    ? `${b.abgeloesteVerbindlichkeiten} zur Ablösung markiert — ${euroF(
                        b.abgeloesteRaten
                      )} fallen mit der Finanzierung weg`
                    : '',
                  klassikZeileText({ key: 'verbind', liste: 'verbindlichkeiten' }) ?? ''
                ]
                  .filter(Boolean)
                  .join(' · ') || undefined
              }
            />

            {/* Schnell-Add-Leiste (Original Z. 4394–4399) */}
            <Stack direction="row" flexWrap="wrap" gap={0.5} mt={0.5} mb={1.5}>
              {VERB_SCHNELL.map(([typ, label]) => (
                <Button
                  key={typ}
                  size="small"
                  variant="outlined"
                  onClick={() =>
                    neuePosition(
                      'verbindlichkeiten',
                      { typ, intervall: 'monatlich' },
                      'verbindlichkeit'
                    )
                  }
                  sx={{ textTransform: 'none', fontSize: 12.5, py: 0.25, px: 1 }}
                >
                  {label}
                </Button>
              ))}
            </Stack>

            {/* Solar-Kredite (Martin 30.09.2026) — nur wenn vorhanden; mit
                Verbindlichkeiten verknüpfte stehen eine Zeile höher. */}
            {b.passiva.solar > 0 ? (
              <BilanzZeile
                label={
                  <Box component="span" display="inline-flex" alignItems="center" gap={0.6}>
                    <Icon
                      icon="tabler:solar-panel"
                      width={15}
                      color={FARBE.primaer}
                      style={{ flexShrink: 0 }}
                    />
                    Solaranlagen-Finanzierung
                  </Box>
                }
                hinweis="Restschulden der Kredite finanzierter Solaranlagen (Abschnitt „Solaranlage / Photovoltaik“). Leasing, Miete und Pacht haben keine Restschuld — ihre Rate zählt nur in den Ausgaben."
                wert={euroF(b.passiva.solar)}
                betrag={b.passiva.solar}
              />
            ) : null}
          </Box>
          <Box
            px="22px"
            pb="18px"
            borderLeft={{ md: 1 }}
            borderColor="divider"
            gridColumn={{ md: 2 }}
            gridRow={{ md: 2 }}
          >
            <SummenZeile
              label="Summe Passiva"
              wert={anzeigeWert(b.verbRestschuld, b.verbRestschuld > 0)}
              farbe={FARBE.amber}
              raster
            />

            {/* Reinvermögen-Saldo (Original Z. 4404–4413, dort „Eigenkapital“) */}
            <Box
              mt="14px"
              p="12px 14px"
              borderRadius="5px"
              bgcolor={ekPositiv ? 'var(--ef-flaeche)' : '#fef2f2'}
              border={`1px solid ${ekPositiv ? '#d1fae5' : '#fca5a5'}`}
            >
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="baseline"
                gap={1.25}
              >
                <Box>
                  <Typography fontSize={13.5} fontWeight={700} color="var(--ef-text-leise)">
                    Reinvermögen
                  </Typography>
                  <Typography fontSize={12} color="var(--ef-text-sehr-leise)" mt="1px">
                    Aktiva − Passiva
                  </Typography>
                </Box>
                <Typography
                  fontSize={18}
                  fontWeight={700}
                  fontFamily="inherit"
                  letterSpacing="-.01em"
                  color={ekPositiv ? 'var(--ef-ton-text-gruen)' : '#DC2626'}
                >
                  {anzeigeSaldo(b.ekValue, b.ekHatDaten)}
                </Typography>
              </Stack>
            </Box>

            {/* Darlehensbelastungsquote über alle Darlehen (Martin 01.10.2026):
                Berechnungsweg ohne und mit neuem Angebot, direkt unter dem
                Reinvermögen. Rechnung in darlehensbelastung.js. */}
            <DarlehensbelastungBlock ergebnis={darlehensbelastung} />
          </Box>
        </Box>
      </Box>

      {/* Der Block „Freier Beleihungsraum (nachrichtlich)" wurde hier
          ENTFERNT (Martin 18.08.2026: „dieser bereich kann raus, wir haben
          ihn ja in der gesamt immobiliensituation") — die Kachel lebt weiter
          je Objekt in „Sicherheiten & Grundschulden" und der Gesamt-
          Immobiliensituation; in der Bilanz zählte der Wert ohnehin nie mit. */}

      {/* Einnahmen / Ausgaben */}
      <Grid container spacing={2} mb="18px">
        <Grid item xs={12} md={6}>
          <ErrorBoundary>
            <EinnahmenSpalte
              daten={daten}
              aendere={aendere}
              roh={roh}
              b={b}
              at1Name={at1Name}
              at2Name={at2Name}
            />
          </ErrorBoundary>
        </Grid>
        <Grid item xs={12} md={6}>
          <ErrorBoundary>
            <AusgabenSpalte
              daten={daten}
              aendere={aendere}
              roh={roh}
              b={b}
              nurAnsicht={nurAnsicht}
              vertragsVorschlaege={vertragsVorschlaege}
            />
          </ErrorBoundary>
        </Grid>
      </Grid>

      {/* Strom/Gas stehen in der Kundenakte als Verträge (Martin 21.08.2026) —
          in der Nur-Ansicht daher ausgeblendet, in der Fallakte unverändert. */}
      {!nurAnsicht && (
        <ErrorBoundary>
          <EnergieVertraege daten={daten} aendere={aendere} vertraege={roh.energieVertraege} />
        </ErrorBoundary>
      )}
      {/* Solaranlage / Photovoltaik — aus den Energieverträgen herausgelöst,
          mit Finanzierung (Martin 30.09.2026). */}
      {!nurAnsicht && (
        <ErrorBoundary>
          <SolarAnlagen daten={daten} aendere={aendere} roh={roh} b={b} immoOpt={immoOpt} />
        </ErrorBoundary>
      )}

      {/* Erfassung der Aktiva/Passiva-Positionen */}
      <Typography
        fontSize={13.5}
        fontWeight={800}

        letterSpacing=".05em"
        color="text.secondary"
        mb={1}
        mt={3}
      >
        Positionen erfassen
      </Typography>
      {/* NUR-ANSICHT (Martin 21.08.2026, Kundenakte): „dieser bereich kann dann
          weg, weil er ja schon in Verträgen erfasst ist, bis auf die
          Firmenbeteiligungen und Fahrzeuge" — Bank, Bauspar, LV, Depot und
          Sachwerte stehen als Verträge in der Kundenakte, Immobiliendarlehen am
          Objekt. Ausgeblendet wird NUR die Erfassung; gerechnet wird unverändert
          mit allen Positionen (die Bilanzspalten oben zeigen sie weiter).
          In der Fallakte (ohne nurAnsicht) bleibt alles wie bisher. */}
      {!nurAnsicht && (
        <>
          <Erfassung
            titel={`Bank- & Sparguthaben (${roh.vereint.bankKonten.length})`}
            icon="tabler:building-bank"
            id={`bilanz-erfassung-bank`}
            offen={offenerBlock === 'bank'}
          >
            <KlassikListe positionen={roh.vereint.bankKonten} betragFeld="saldo" />
            <PositionsListe
              pfad={`${P}.bankKonten`}
              felder={BANKKONTO_FELDER}
              daten={daten}
              onAenderung={aendere}
              neuVorlage={{ art: 'Girokonto', inhaber: 'at1' }}
            />
          </Erfassung>
          <Erfassung
            titel={`Bausparverträge (${roh.vereint.bausparVertraege.length})`}
            icon="tabler:home-plus"
            id={`bilanz-erfassung-bauspar`}
            offen={offenerBlock === 'bauspar'}
          >
            {roh.bausparVertraege.map((bs, i) => {
              const z = zuteilungsreife(bs);
              return (
                <Typography
                  key={i}
                  fontSize={13.5}
                  color={
                    z.reif === true
                      ? 'var(--ef-ton-text-gruen)'
                      : z.reif === false
                        ? 'var(--ef-ton-text-gelb)'
                        : 'text.secondary'
                  }
                  mb={0.5}
                >
                  {bs?.gesellschaft || `Vertrag ${i + 1}`}: {z.text}
                  {bs?.abtretungGlaeubiger ? ` · ⚠ Abgetreten: ${bs.abtretungGlaeubiger}` : ''}
                  {bs?.tilgungsersatz ? ' · Tilgungsersatz' : ''}
                </Typography>
              );
            })}
            <KlassikListe positionen={roh.vereint.bausparVertraege} betragFeld="stand" />
            <PositionsListe
              pfad={`${P}.bausparVertraege`}
              felder={BAUSPAR_FELDER_VOLL}
              daten={daten}
              onAenderung={aendere}
              neuVorlage={{ inhaber: 'at1' }}
            />
          </Erfassung>
          <Erfassung
            titel={`Lebens-/Rentenversicherungen (${roh.vereint.lvVertraege.length})`}
            icon="tabler:file-certificate"
            id={`bilanz-erfassung-lv`}
            offen={offenerBlock === 'lv'}
          >
            {roh.lvVertraege.map((lv, i) =>
              lv?.abtretungGlaeubiger || lv?.tilgungsersatz || lv?.buRente || lv?.pflegegrad3 ? (
                <Typography key={i} fontSize={13.5} color="var(--ef-ton-text-gelb)" mb={0.5}>
                  {lv?.gv || `Vertrag ${i + 1}`}
                  {lv?.abtretungGlaeubiger ? ` · ⚠ Abgetreten: ${lv.abtretungGlaeubiger}` : ''}
                  {lv?.tilgungsersatz ? ' · Tilgungsersatz' : ''}
                  {lv?.buRente ? ` · BU-Rente ${euroF(lv.buRente)}` : ''}
                  {lv?.pflegegrad3 ? ` · Pflegegrad 3 ${euroF(lv.pflegegrad3)}` : ''}
                </Typography>
              ) : null
            )}
            <KlassikListe positionen={roh.vereint.lvVertraege} betragFeld="rkw" />
            <PositionsListe
              pfad={`${P}.lvVertraege`}
              felder={LV_FELDER_VOLL}
              daten={daten}
              onAenderung={aendere}
              neuVorlage={{ inhaber: 'at1' }}
            />
          </Erfassung>
          <Erfassung
            titel={`Wertpapierdepots (${roh.vereint.depotVermoegen.length})`}
            icon="tabler:chart-line"
            id={`bilanz-erfassung-depot`}
            offen={offenerBlock === 'depot'}
          >
            <KlassikListe positionen={roh.vereint.depotVermoegen} betragFeld="marktwert" />
            <PositionsListe
              pfad={`${P}.depotVermoegen`}
              felder={DEPOT_FELDER}
              daten={daten}
              onAenderung={aendere}
              neuVorlage={{ inhaber: 'at1' }}
            />
          </Erfassung>
          <Erfassung
            titel={`Sachwerte & Alternative Assets (${roh.vereint.sachwertVermoegen.length})`}
            icon="tabler:diamond"
            id={`bilanz-erfassung-sachwerte`}
            offen={offenerBlock === 'sachwerte'}
          >
            <KlassikListe positionen={roh.vereint.sachwertVermoegen} betragFeld="marktwert" />
            <PositionsListe
              pfad={`${P}.sachwertVermoegen`}
              felder={SACHWERT_FELDER}
              daten={daten}
              onAenderung={aendere}
              neuVorlage={{ inhaber: 'at1' }}
            />
          </Erfassung>
        </>
      )}
      {/* Fahrzeuge und Firmenbeteiligungen bleiben IMMER — sie stehen in keinem
          Vertrag (Martins Ausnahme). */}
      <Erfassung
        titel={`Fahrzeuge (${roh.fahrzeuge.length})`}
        icon="tabler:car"
        id={`bilanz-erfassung-fahrzeug`}
        offen={offenerBlock === 'fahrzeug'}
      >
        {/* Kfz-Tool mit KI-Wertermittlung (Schein-Scan + Opus-Indikation) —
            gleicher Datenpfad/gleiche Feldnamen wie die frühere PositionsListe,
            bilanzRechnenVoll liest unverändert marktwert je Fahrzeug. */}
        <FahrzeugEditor
          daten={daten}
          aendere={aendere}
          pfad={`${P}.fahrzeuge`}
          firmenOptionen={fahrzeugFirmen}
        />
      </Erfassung>
      <Erfassung
        titel={`Firmenbeteiligungen (${roh.beteiligungen.length})`}
        icon="tabler:building-skyscraper"
        id={`bilanz-erfassung-beteiligung`}
        offen={offenerBlock === 'beteiligung'}
      >
        <PositionsListe
          pfad={`${P}.beteiligungen`}
          felder={beteiligungFelder(roh.beteiligungen)}
          daten={daten}
          onAenderung={aendere}
          // Sprung in die EasyBiz-Akte (Martin 30.09.2026): mit gespeicherter
          // Vorgangs-Id direkt, sonst über die Firmensuche der Fallliste.
          zeilenAktion={(b) =>
            b?.firma ? (
              <Button
                size="small"
                variant="text"
                component="a"
                href={
                  b?.easybizFallId
                    ? `/pro/easybiz?vorgang=${encodeURIComponent(b.easybizFallId)}`
                    : `/pro/easybiz?firma=${encodeURIComponent(b.firma)}`
                }
                target="_blank"
                rel="noopener"
                sx={{ textTransform: 'none', fontSize: 12.5, ml: 1, py: 0 }}
              >
                <Icon icon="tabler:external-link" width={14} style={{ marginRight: 4 }} />
                {b?.easybizFallId ? 'EasyBiz-Akte öffnen' : 'in EasyBiz suchen'}
              </Button>
            ) : null
          }
          // Aufklappbare Firmen-Vermögensbilanz (Martin 01.10.2026): Herleitung
          // des Firmenwerts aus dem EasyBiz-Stand, Abgleich und „Wert übernehmen".
          zeilenFuss={(b, i) => (
            <ErrorBoundary>
              <FirmenVermoegensbilanz
                position={b}
                index={i}
                info={firmenStand.fuerPosition(b, i)}
                fahrzeuge={fahrzeugeDerFirma(roh.fahrzeuge, b?.id)}
                nurLesen={nurAnsicht}
                onNeuLaden={firmenStand.neuLaden}
                onVerknuepfen={firmenStand.verknuepfen}
                onUebernehmen={(_pos, index, werte) =>
                  Object.entries(werte).forEach(([feld, wert]) =>
                    aendere(`${P}.beteiligungen.${index}.${feld}`, wert)
                  )
                }
              />
            </ErrorBoundary>
          )}
          neuVorlage={{ rechtsform: 'GmbH' }}
        />
      </Erfassung>
      {/* Immobiliendarlehen werden NICHT mehr hier erfasst (Martins Vorgabe
          30.07.: „die immobiliendarlehen erfassung brauchen wir hier nicht mehr,
          die ist ja jetzt bei der immobilie") — die Vollerfassung steht je Objekt
          in der Immobilienkreditanalyse (ImmoKreditAnalyse.jsx, DarlehenEditor
          mit nurImmoId). Datenpfad und Rechnung bleiben unverändert: die Bilanz
          liest weiter ALLE Positionen aus proAnalyse.immoDarlehen. */}
      {/* ENTFERNT (Martin 30.09.2026: „ich denke dieser immobilienreiter verwirrt
          hier, weil er doppelt erscheint wir haben es ja unter objekten bereits
          angezeigt, ich denke wir können das weglassen"): Der einklappbare Block
          „Immobiliendarlehen (n)" mit der Klassik-Liste ist weg — Darlehen stehen je
          Objekt unter „Sicherheiten & Grundschulden". Die Passiva-Zeile oben zeigt
          weiter die Restschuldsumme; Rechnung unverändert. */}
      {!nurAnsicht && (
        <Erfassung
          titel={`Verbraucher-/Ratenkredite (${roh.verbindlichkeiten.length})`}
          icon="tabler:credit-card"
          id={`bilanz-erfassung-verbindlichkeit`}
          offen={offenerBlock === 'verbindlichkeit'}
        >
          <KlassikListe positionen={roh.vereint.verbindlichkeiten} betragFeld="restschuld" />
          <PositionsListe
            pfad={`${P}.verbindlichkeiten`}
            // Funktion statt fester Liste: die Felder richten sich nach der
            // gewählten Kreditart (Rahmenkredit/Kreditkarte fragen Limit und
            // Inanspruchnahme statt Rate und Laufzeitende).
            felder={verbindlichkeitFelder}
            daten={daten}
            onAenderung={aendere}
            neuVorlage={{ typ: 'rk', intervall: 'monatlich' }}
          />
        </Erfassung>
      )}

      <ErrorBoundary>
        <Box id="bilanz-erfassung-grundschuld" />
        <GrundschuldErfassung
          daten={daten}
          aendere={aendere}
          roh={roh}
          immoOpt={immoOpt}
          oeffneRang={() => setRangOffen(true)}
          oeffneSze={() => setSzeOffen(true)}
        />
      </ErrorBoundary>
      <ErrorBoundary>
        <DarlehenGrundschuldVerknuepfung aendere={aendere} roh={roh} />
      </ErrorBoundary>
      <ErrorBoundary>
        <CollateralBlock daten={daten} aendere={aendere} immoDarlehen={roh.immoDarlehen} />
      </ErrorBoundary>
      <ErrorBoundary>
        <ZusatzSicherheiten daten={daten} aendere={aendere} roh={roh} immoOpt={immoOpt} />
      </ErrorBoundary>

      <RangfolgeUebersicht
        offen={rangOffen}
        schliessen={() => setRangOffen(false)}
        grundschulden={roh.grundschulden}
        immobilien={roh.immobilien}
      />
      <SicherungszweckModal
        offen={szeOffen}
        schliessen={() => setSzeOffen(false)}
        daten={daten}
        aendere={aendere}
        grundschulden={roh.grundschulden}
        fallId={fallId}
      />
      {/* Modal rechnet auf derselben vereinigten Grundschuldliste wie der Button. */}
      <VollstreckungsAnalyse
        offen={zvOffen}
        schliessen={() => setZvOffen(false)}
        roh={{ ...roh, grundschulden: zvGrundschulden }}
      />
    </Box>
  );
}
