/**
 * ── Bestandsobjekte — Reiter der Kundenansicht ───────────────────────────────
 *
 * Auftrag Martin 07.08.2026 (verbatim): „ich finde den reiter bestandsobjekte
 * nicht, hier müssen die objekte aus easybaufi antragssteller Bestand
 * abgebildet werden und die Darlehen in Verträge übernommen werden, wie auch
 * die Grundschulddarstellung Vermögensübersicht fehlt noch."
 *
 * Zeigt je Bestandsobjekt (Immobilie typ 'bestand' aus den EasyBaufi-Fällen
 * des Kunden) eine Karte mit Stammdaten, Marktwert und der Darlehens-/
 * Grundschuldtabelle, darüber die Vermögensübersicht (Σ Marktwert −
 * Σ Restschuld = Netto). NUR LESEND — Quelle bleiben die Falldaten; die
 * Darlehen erscheinen zusätzlich als virtuelle Zeilen in der Vertragsliste
 * (seit 06.08.2026, easybaufiVertraege in /api/vertraege).
 */
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { Icon } from '@iconify/react';
import {
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  Collapse,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  List,
  ListItemButton,
  ListItemText,
  Menu,
  MenuItem,
  Stack,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';

// EasyImmo-Objektanlage (Teil 4): Kachel-Klick legt bei Bedarf das Exposé an
// und springt in die EasyImmo-Objektmaske — „dieselbe abfragelogik vom objekt
// wie in der easyimmo übersicht" (Martin 12.08.2026).
import { objektAnlegen as easyImmoObjektAnlegen } from '@/moduleNativ/easyimmo/datenquelle';

// Kundensuche des Eigentümer-Dialogs: dieselbe EasyFin-Kundenliste wie die
// globale Suche — die gelieferte userProfileId ist die Id-Welt von
// KundenObjekt.kundeId (Muster GlobaleSuche.jsx).
import { customersListApi } from '@/services/api/private';

import {
  bestandsobjekteLaden,
  grundbuchGegencheck,
  kundenobjektArtSetzen,
  kundenobjektBestaetigen,
  kundenobjektEigentuemerSetzen,
  kundenobjektExposeSetzen,
  kundenobjektLoeschen,
  kundenobjekteImportieren,
  kundenobjekteLaden,
  darlehenUebernahme,
  objektBildErmitteln,
  objektBildKandidaten,
  objektBildProxyLaden,
  objektSicherheitenLaden,
  vertraegeLaden
} from './datenquelle';
import ObjektSicherheitenSicht from './ObjektSicherheitenSicht';
// Reine Logik (importfrei, client-tauglich): Policen↔Objekt über Risikoanschrift.
import { policenZuordnen } from './kundenObjekte.server';
import { getSparte } from './sparten';

const euro = (n) =>
  n === null || n === undefined ? '—' : `${Number(n).toLocaleString('de-DE')} €`;

const NUTZUNG_LABEL = {
  eigen: 'Eigengenutzt',
  vermietet: 'Vermietet',
  beides: 'Teilvermietet',
  gewerblich: 'Gewerblich'
};

const fmtDatum = (s) =>
  !s ? '—' : Number.isNaN(Date.parse(s)) ? s : new Date(s).toLocaleDateString('de-DE');

/* ── Kundenobjekt-Zentrale (HANDOVER-bestandsobjekte-plakette.md, Teil 2) ──── */

const ART_LABEL = { bestand: 'Bestandsobjekt', projekt: 'Projekt' };

const BESTAETIGT = {
  offen: { label: 'Besitz unbestätigt', farbe: 'default', icon: 'tabler:help-circle' },
  broker: { label: 'Bestätigt (Vermittler)', farbe: 'success', icon: 'tabler:user-check' },
  grundbuch: { label: 'Bestätigt (Grundbuch)', farbe: 'success', icon: 'tabler:certificate' }
};

/** Anzeigeadresse einer Kachel („Straße Nr., PLZ Ort"). */
function kachelAdresse(a = {}) {
  const zeile1 = `${a.strasse ?? ''} ${a.hausnr ?? ''}`.trim();
  const zeile2 = `${a.plz ?? ''} ${a.ort ?? ''}`.trim();

  return [zeile1, zeile2].filter(Boolean).join(', ') || 'Objekt ohne Adresse';
}

/** Menschentaugliche Labels für die EP2-Enums der Kurz-Exposé-Kachel. */
const ENUM_LABEL = {
  EIGENTUMSWOHNUNG: 'Eigentumswohnung',
  EINFAMILIENHAUS: 'Einfamilienhaus',
  ZWEIFAMILIENHAUS: 'Zweifamilienhaus',
  MEHRFAMILIENHAUS: 'Mehrfamilienhaus',
  REIHENHAUS: 'Reihenhaus',
  DOPPELHAUSHAELFTE: 'Doppelhaushälfte',
  VERMIETET: 'Vermietet',
  EIGENGENUTZT: 'Eigengenutzt',
  TEILVERMIETET: 'Teilvermietet',
  ALS_ZUSATZSICHERHEIT: 'Dient als Zusatzsicherheit',
  BESTEHENDES_BAUSPARDARLEHEN: 'Bauspardarlehen',
  BESTEHENDES_DARLEHEN: 'Darlehen',
  BUCH_GRUNDSCHULD: 'Buchgrundschuld',
  BRIEF_GRUNDSCHULD: 'Briefgrundschuld'
};

const enumLabel = (wert) => {
  const s = String(wert ?? '').trim();
  if (!s) return '';

  return (
    ENUM_LABEL[s] ??
    s
      .replaceAll('_', ' ')
      .toLowerCase()
      .replace(/^./, (c) => c.toUpperCase())
  );
};

/**
 * Fall-Chip-Farben nach Stage (Martin 12.08.2026, verbatim: „markiere die
 * Fälle die Abgeschlossen worden grün, grau die nur angelegt wurden rot die
 * abgelehnt wurden gelb die befürwortet wurden"). Zuordnung auf den
 * Stage-Katalog (LoanAppStagesEnum): Abschluss-Familie grün, ANTRAG_ERFOLGLOS
 * rot, LAUFENDER_ANTRAG (eingereicht/in Votierung) gelb, frühe Stages grau.
 */
const STAGE_CHIP = {
  ERFOLGREICHER_ABSCHLUSS: { bg: '#1f7a33', fg: '#fff' },
  UNTERSCHRIEBENER_VERTRAG: { bg: '#1f7a33', fg: '#fff' },
  TEILZAHLUNG_PROVISION: { bg: '#1f7a33', fg: '#fff' },
  ANTRAG_ERFOLGLOS: { bg: '#C62828', fg: '#fff' },
  LAUFENDER_ANTRAG: { bg: '#f2c200', fg: '#3d3200' },
  UNBEARBEITETER_LEAD: { bg: '#9e9e9e', fg: '#fff' },
  BERATUNG_ANTRAGSTELLER: { bg: '#9e9e9e', fg: '#fff' },
  DOKUMENTE_ZUSAMMENSTELLEN: { bg: '#9e9e9e', fg: '#fff' }
};

/** Bild-Icon je Objektart (Platzhalter, bis Teil 4 echte Exposé-Fotos liefert). */
const OBJEKTART_ICON = {
  EIGENTUMSWOHNUNG: 'mdi:home-city-outline',
  MEHRFAMILIENHAUS: 'mdi:home-group',
  ZWEIFAMILIENHAUS: 'mdi:home-group',
  REIHENHAUS: 'mdi:home-variant-outline',
  DOPPELHAUSHAELFTE: 'mdi:home-variant-outline'
};

/**
 * EINE Plaketten-Kachel der Objekt-Zentrale als KURZ-EXPOSÉ (Martin
 * 12.08.2026, verbatim: „Bitte die Objektkacheln als kurz expose ansicht
 * anzeigen mit Bild, Besitz bestätigen muss auswählbar sein" und
 * „darlehensangaben Sicherheiten Grundschulden fehlen in der ansicht").
 * Das Bild ist ein gestalteter Platzhalter mit Objektart-Piktogramm —
 * echte Fotos hängt Teil 4 (EasyImmo-Exposé) ein.
 */
export function ObjektKachel({
  objekt,
  policen = [],
  onBestaetigen,
  onLoeschen,
  // Klick auf den Bild-Slot öffnet die Objekt-VORSCHAU im Kunden (Martin
  // 12.08.2026: „keine direkte überleitung in easyimmo, erst mit einem
  // button") — der EasyImmo-Sprung sitzt als Button in der Vorschau.
  onOeffnen,
  onEasyImmo,
  // Teil 6 + Kachel-Aktionen 20.08.2026: Grundbuch-Gegencheck, Art-Wechsel
  // (bestand↔projekt) und Eigentümer-Zuordnung aus der Kundendatenbank.
  onGrundbuch,
  onArtWechsel,
  onEigentuemer,
  /** Objektbild beschaffen (Kaskade Unterlagen → Street View → KI). */
  onBild,
  easyImmoLaeuft = false,
  detailInitialOffen = false
}) {
  const [menuAnker, setMenuAnker] = useState(null);
  const [bestaetigt, setBestaetigt] = useState(false);
  /**
   * Street-View-Bilder liegen nur als Proxy-URL vor (Lizenz: keine Speicherung)
   * und brauchen einen Bearer-Token — als CSS-Hintergrund blieben sie weiß.
   * Deshalb werden sie hier mit Token geholt und als Blob-URL eingehängt.
   */
  const [proxyBild, setProxyBild] = useState('');
  useEffect(() => {
    if (objekt.bild?.quelle !== 'streetview' || !objekt.bild?.url) {
      setProxyBild('');

      return undefined;
    }
    let url = '';
    let abgebrochen = false;
    objektBildProxyLaden(objekt.bild.url)
      .then((u) => {
        url = u;
        if (abgebrochen) URL.revokeObjectURL(u);
        else setProxyBild(u);
      })
      .catch(() => {});

    return () => {
      abgebrochen = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [objekt.bild?.quelle, objekt.bild?.url]);
  const [detailOffen, setDetailOffen] = useState(detailInitialOffen);
  // Detailkredit-/Sicherheitenansicht (Martin 30.08.2026) — wird beim ersten
  // Aufklappen live aus der Fallakte geholt (api/vertraege/objekt-sicherheiten),
  // damit Auslauf, freier Beleihungsraum und die Live-Werte je Darlehen
  // dieselben sind wie im Fall. Kein Nachladen ohne Klick.
  const [sicherheiten, setSicherheiten] = useState(null);
  const [sicherheitenLaedt, setSicherheitenLaedt] = useState(false);
  const [sicherheitenFehler, setSicherheitenFehler] = useState('');
  const [unterlagenOffen, setUnterlagenOffen] = useState(false);
  const status = objekt.besitzBestaetigt?.status ?? 'offen';
  const best = BESTAETIGT[status] ?? BESTAETIGT.offen;
  const s = objekt.stammdaten ?? {};
  const darlehen = objekt.darlehen ?? [];
  const grundschuldSumme = darlehen.reduce((a, d) => a + (Number(d.grundschuld) || 0), 0);

  // Quellfälle mit Bestandsrolle — jüngster zuerst (Reihenfolge der Kachel).
  // Nur sie tragen die EP2-/Pro-Erfassung des Objekts (existingImmobilien.<i>).
  const bestandsQuellen = (objekt.quellen ?? [])
    .filter((q) => q?.rolle === 'bestand' && q?.fallId && /^bestand\.\d+$/.test(q?.immoRef ?? ''))
    .map((q) => ({
      fallId: String(q.fallId),
      immoRef: String(q.immoRef),
      caseId: String(q.caseId ?? '')
    }));

  /** Sicherheitenansicht einmalig nachladen (beim ersten Aufklappen). */
  const sicherheitenHolen = async () => {
    if (sicherheiten || sicherheitenLaedt || !bestandsQuellen.length) return;
    setSicherheitenLaedt(true);
    setSicherheitenFehler('');
    try {
      const antwort = await objektSicherheitenLaden(bestandsQuellen);
      if (antwort?.ok && antwort.sicht) {
        setSicherheiten({ sicht: antwort.sicht, quelle: antwort.quelle });
      } else {
        setSicherheitenFehler(
          antwort?.grund || antwort?.error || 'Sicherheitenansicht aus dem Fall nicht lesbar.'
        );
      }
    } catch (fehler) {
      setSicherheitenFehler(fehler?.message || 'Sicherheitenansicht nicht erreichbar.');
    } finally {
      setSicherheitenLaedt(false);
    }
  };

  const detailUmschalten = () => {
    setDetailOffen((offen) => {
      if (!offen) sicherheitenHolen();

      return !offen;
    });
  };

  // Karten, die aufgeklappt starten (Deeplink), laden sofort.
  useEffect(() => {
    if (detailOffen) sicherheitenHolen();
  }, [detailOffen]);

  const bestaetigenKlick = async () => {
    setMenuAnker(null);
    setBestaetigt(true);
    try {
      await onBestaetigen(objekt);
    } finally {
      setBestaetigt(false);
    }
  };

  return (
    <Card sx={{ height: '100%', overflow: 'hidden' }}>
      {/* Bild-Slot des Kurz-Exposés */}
      <Box
        sx={{
          height: 110,
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: onOeffnen ? 'pointer' : 'default',
          // Objektbild (Martin 21.08.2026): Unterlagen-Foto, Street View oder
          // KI-Illustration — sonst der Verlauf mit Objektart-Piktogramm.
          background:
            proxyBild || objekt.bild?.url
              ? `center/cover no-repeat url(${proxyBild || objekt.bild.url})`
              : '#0177b3'
        }}
        onClick={() => onOeffnen?.(objekt)}
        title={onOeffnen ? 'Objekt-Vorschau öffnen' : undefined}
      >
        {easyImmoLaeuft ? (
          <CircularProgress size={30} sx={{ color: '#fff', position: 'absolute' }} />
        ) : null}
        {proxyBild || objekt.bild?.url ? null : (
          <Icon
            icon={OBJEKTART_ICON[s.objektart] ?? 'mdi:home-outline'}
            width={52}
            color="rgba(255,255,255,.85)"
          />
        )}
        {/* Herkunft des Bildes MUSS sichtbar sein — eine KI-Illustration darf
            niemand für ein Foto des Objekts halten. */}
        {objekt.bild?.quelle ? (
          <Tooltip title={objekt.bild.hinweis || ''}>
            <Chip
              size="small"
              label={objekt.bild.quelle === 'ki' ? 'KI-Bild' : 'Foto'}
              sx={{
                position: 'absolute',
                bottom: 8,
                left: 8,
                height: 20,
                fontSize: 12,
                fontWeight: 700,
                backgroundColor:
                  objekt.bild.quelle === 'ki' ? 'rgba(255,193,7,.92)' : 'rgba(255,255,255,.9)'
              }}
            />
          </Tooltip>
        ) : null}
        <Chip
          size="small"
          icon={<Icon icon="mdi:home-badge-outline" width={16} />}
          label={objekt.plakette}
          sx={{
            position: 'absolute',
            top: 8,
            left: 8,
            fontWeight: 700,
            backgroundColor: 'var(--ef-karte)'
          }}
        />
        <Chip
          size="small"
          label={ART_LABEL[objekt.art] ?? objekt.art}
          sx={{
            position: 'absolute',
            top: 8,
            right: 8,
            backgroundColor: objekt.art === 'bestand' ? '#0177b3' : 'rgba(255,255,255,.9)',
            color: objekt.art === 'bestand' ? '#fff' : 'inherit',
            fontWeight: 700
          }}
        />
        {s.marktwert ? (
          <Chip
            size="small"
            label={`MW ${euro(s.marktwert)}`}
            sx={{
              position: 'absolute',
              bottom: 8,
              right: 8,
              backgroundColor: 'rgba(255,255,255,.92)',
              fontWeight: 700
            }}
          />
        ) : null}
      </Box>

      <Box sx={{ p: 2.5 }}>
        <Stack direction="row" alignItems="flex-start" gap={1}>
          <Typography as="p" variant="label1" sx={{ flex: 1, minWidth: 0 }}>
            {kachelAdresse(objekt.anschrift)}
          </Typography>
          {/* Besitz-Status ist AUSWÄHLBAR: Chip öffnet das Bestätigungs-Menü. */}
          <Tooltip title={objekt.besitzBestaetigt?.durch || 'Besitzstatus wählen'}>
            <Chip
              size="small"
              color={best.farbe}
              variant="outlined"
              icon={
                bestaetigt ? <CircularProgress size={12} /> : <Icon icon={best.icon} width={15} />
              }
              label={best.label}
              onClick={(e) => setMenuAnker(e.currentTarget)}
              deleteIcon={<Icon icon="mdi:chevron-down" width={16} />}
              onDelete={(e) => setMenuAnker(e.currentTarget)}
            />
          </Tooltip>
          <Menu anchorEl={menuAnker} open={Boolean(menuAnker)} onClose={() => setMenuAnker(null)}>
            <MenuItem disabled={status !== 'offen' || bestaetigt} onClick={bestaetigenKlick}>
              <Icon icon="tabler:user-check" width={16} style={{ marginRight: 8 }} />
              Besitz bestätigen (Vermittler)
            </MenuItem>
            <MenuItem
              disabled={status === 'grundbuch' || !onGrundbuch}
              onClick={() => {
                setMenuAnker(null);
                onGrundbuch?.(objekt);
              }}
            >
              <Icon icon="tabler:certificate" width={16} style={{ marginRight: 8 }} />
              {status === 'grundbuch'
                ? 'Grundbuch-Gegencheck bestanden'
                : 'Grundbuch-Gegencheck (Auszug prüfen) …'}
            </MenuItem>
            {onEigentuemer ? (
              <MenuItem
                onClick={() => {
                  setMenuAnker(null);
                  onEigentuemer(objekt);
                }}
              >
                <Icon icon="tabler:user-search" width={16} style={{ marginRight: 8 }} />
                {objekt.eigentuemer?.name
                  ? `Eigentümer ändern (${objekt.eigentuemer.name}) …`
                  : 'Eigentümer auswählen (Kundendatenbank) …'}
              </MenuItem>
            ) : null}
            {/* Solange ein FREMDER Eigentümer zugeordnet ist, bestimmt der
                Eigentümerwechsel die Art (Ursprungsakte: Projekt, Eigentümer-
                Akte: Bestand) — der manuelle Umschalter ist dann wirkungslos
                und bleibt versteckt. */}
            {onArtWechsel && !objekt.eigentuemerLage ? (
              <MenuItem
                onClick={() => {
                  setMenuAnker(null);
                  onArtWechsel(objekt, objekt.art === 'bestand' ? 'projekt' : 'bestand');
                }}
              >
                <Icon
                  icon={objekt.art === 'bestand' ? 'tabler:crane' : 'tabler:home-check'}
                  width={16}
                  style={{ marginRight: 8 }}
                />
                {objekt.art === 'bestand'
                  ? 'Ist noch ein Projekt (zurückstufen)'
                  : 'Als Bestandsobjekt führen'}
              </MenuItem>
            ) : null}
            {onBild ? (
              <MenuItem
                onClick={() => {
                  setMenuAnker(null);
                  onBild(objekt);
                }}
              >
                <Icon icon="tabler:photo-search" width={16} style={{ marginRight: 8 }} />
                {objekt.bild?.url
                  ? 'Objektbild neu suchen …'
                  : 'Objektbild suchen (Unterlagen/KI) …'}
              </MenuItem>
            ) : null}
            {onEasyImmo ? (
              <MenuItem
                onClick={() => {
                  setMenuAnker(null);
                  onEasyImmo(objekt);
                }}
              >
                <Icon icon="tabler:photo-plus" width={16} style={{ marginRight: 8 }} />
                {objekt.easyImmoExposeId
                  ? 'In EasyImmo öffnen (Bilder & Objektmaske)'
                  : 'Exposé anlegen & Bild hinzufügen (EasyImmo)'}
              </MenuItem>
            ) : null}
            <MenuItem
              sx={{ color: '#C62828' }}
              onClick={() => {
                setMenuAnker(null);
                onLoeschen?.(objekt);
              }}
            >
              <Icon icon="tabler:trash" width={16} style={{ marginRight: 8 }} />
              Objekt löschen …
            </MenuItem>
          </Menu>
        </Stack>

        <Stack direction="row" gap={1} mt={0.75} flexWrap="wrap">
          {objekt.eigentuemer?.name ? (
            <Chip
              size="small"
              variant="outlined"
              icon={<Icon icon="tabler:user-star" width={14} />}
              label={`Eigentümer: ${objekt.eigentuemer.name}`}
            />
          ) : null}
          {/* Eigentümerwechsel (21.08.2026): Herkunfts-/Verbleib-Hinweis.
              'abgegeben' = diese Akte war der Import-Ursprung, das Objekt
              zählt jetzt zum Bestand des Eigentümers; 'uebernommen' = das
              Objekt ist in einer anderen Kundenakte verankert und erscheint
              hier, weil dieser Kunde als Eigentümer zugeordnet wurde. */}
          {objekt.eigentuemerLage === 'abgegeben' ? (
            <Chip
              size="small"
              variant="outlined"
              color="warning"
              icon={<Icon icon="tabler:arrow-up-right" width={14} />}
              label="Im Bestand des Eigentümers — hier nur noch Projekt"
            />
          ) : null}
          {objekt.eigentuemerLage === 'uebernommen' ? (
            <Chip
              size="small"
              variant="outlined"
              color="info"
              icon={<Icon icon="tabler:arrow-down-left" width={14} />}
              label="Aus anderer Kundenakte übernommen (Eigentum)"
            />
          ) : null}
          {s.objektart && <Chip size="small" variant="outlined" label={enumLabel(s.objektart)} />}
          {s.baujahr && <Chip size="small" variant="outlined" label={`Bj. ${s.baujahr}`} />}
          {s.flaeche && <Chip size="small" variant="outlined" label={`${s.flaeche} m²`} />}
          {objekt.nutzung?.typ || objekt.nutzung?.mieteMonat ? (
            <Chip
              size="small"
              variant="outlined"
              icon={<Icon icon="tabler:key" width={14} />}
              label={
                [
                  enumLabel(objekt.nutzung?.typ),
                  objekt.nutzung?.mieteMonat ? `${euro(objekt.nutzung.mieteMonat)} kalt/Mon.` : ''
                ]
                  .filter(Boolean)
                  .join(' · ') || 'Nutzung'
              }
            />
          ) : null}
          {objekt.sicherungsNutzung && (
            <Chip
              size="small"
              variant="outlined"
              icon={<Icon icon="tabler:shield-lock" width={14} />}
              label={enumLabel(objekt.sicherungsNutzung)}
            />
          )}
        </Stack>

        {/* Darlehen & Grundschulden (Quelle: loanList des jüngsten Falls) */}
        {darlehen.length > 0 && (
          <>
            <Typography as="p" variant="body2" color="text.secondary" mt={1.5} mb={0.5}>
              Darlehen ({darlehen.length})
              {grundschuldSumme ? ` · Grundschulden ${euro(grundschuldSumme)}` : ''}
            </Typography>
            {darlehen.map((d, i) => (
              <Stack
                key={i}
                direction="row"
                alignItems="center"
                gap={1}
                flexWrap="wrap"
                sx={{ py: 0.5, borderBottom: '1px dashed', borderColor: 'divider' }}
              >
                <Icon icon="tabler:building-bank" width={15} />
                <Typography as="p" variant="body2" sx={{ fontWeight: 600 }}>
                  {enumLabel(d.geber) || enumLabel(d.art) || 'Darlehen'}
                </Typography>
                <Typography as="p" variant="body2" color="text.secondary">
                  {[
                    d.restschuld ? `Restschuld ${euro(d.restschuld)}` : '',
                    d.rateMonat ? `Rate ${euro(d.rateMonat)}/Mon.` : '',
                    d.grundschuld ? `GS ${euro(d.grundschuld)}` : '',
                    d.sicherungsart ? enumLabel(d.sicherungsart) : '',
                    d.zinsbindungBis ? `Zinsbindung bis ${fmtDatum(d.zinsbindungBis)}` : ''
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </Typography>
              </Stack>
            ))}
          </>
        )}
        {!darlehen.length && objekt.art === 'bestand' && (
          <Typography as="p" variant="body2" color="text.disabled" mt={1.5}>
            Keine Darlehen im Fall erfasst — Grundschuld-/Darlehensangaben pflegt der Reiter
            Antragsteller-Bestand des Falls.
          </Typography>
        )}
        {objekt.grundbuchInfo ? (
          <Chip
            size="small"
            variant="outlined"
            icon={<Icon icon="tabler:book" width={14} />}
            label="Grundbuchangaben vorhanden"
            sx={{ mt: 1 }}
          />
        ) : null}

        {/* ── Versicherungen am Objekt (Teil 5 — Doppeldarstellung: der
            Vertrag bleibt zusätzlich in der Vertragsübersicht) ── */}
        {policen.length > 0 && (
          <>
            <Typography as="p" variant="body2" color="text.secondary" mt={1.5} mb={0.5}>
              Versicherungen ({policen.length})
            </Typography>
            {policen.map((v) => (
              <Stack
                key={String(v._id)}
                direction="row"
                alignItems="center"
                gap={1}
                sx={{ py: 0.25 }}
              >
                <Icon icon="tabler:shield-check" width={15} />
                <Typography as="p" variant="body2" sx={{ fontWeight: 600 }}>
                  {getSparte(v.sparte)?.label ?? v.sparte}
                </Typography>
                <Typography as="p" variant="body2" color="text.secondary" noWrap>
                  {[v.gesellschaft, v.nummer].filter(Boolean).join(' · ')}
                </Typography>
              </Stack>
            ))}
          </>
        )}

        {/* ── Detailkredit- & Sicherheitenansicht (aufklappbar) ─────────────
            Martin 30.08.2026: „in der Objektbestandsübersicht bitte die
            Detailkreditansicht / Sicherheitenansicht darstellen." Statt der
            früheren Textzeile wird beim Aufklappen die volle Sicht aus der
            Fallakte geladen (Auslauf, freier Beleihungsraum, Live-Restschuld,
            § 489, Grundschulden, Abt. II, Wohneinheiten) — gerechnet mit
            demselben Kern wie die Fallakte, geschrieben wird nichts. */}
        {(darlehen.length > 0 ||
          grundschuldSumme > 0 ||
          objekt.sicherungsNutzung ||
          bestandsQuellen.length > 0) && (
          <>
            <Button
              size="small"
              sx={{ mt: 1, textTransform: 'none' }}
              startIcon={
                <Icon icon={detailOffen ? 'tabler:chevron-up' : 'tabler:chevron-down'} width={15} />
              }
              onClick={detailUmschalten}
            >
              Detailkredit &amp; Sicherheiten
            </Button>
            <Collapse in={detailOffen}>
              <Box sx={{ mt: 1, p: 1.5, backgroundColor: 'var(--ef-flaeche)', borderRadius: 1 }}>
                {sicherheitenLaedt ? (
                  <Stack direction="row" alignItems="center" gap={1}>
                    <CircularProgress size={14} />
                    <Typography as="p" variant="body2" color="text.secondary">
                      Sicherheiten werden aus der Fallakte gerechnet …
                    </Typography>
                  </Stack>
                ) : null}

                {sicherheiten ? (
                  <ObjektSicherheitenSicht
                    sicht={sicherheiten.sicht}
                    fallId={sicherheiten.quelle?.fallId}
                    caseId={sicherheiten.quelle?.caseId}
                  />
                ) : null}

                {/* Rückfall: ohne lesbaren Quellfall bleibt die Kurzform aus der
                    Objektkachel sichtbar — besser als eine leere Klappe. */}
                {!sicherheitenLaedt && !sicherheiten ? (
                  <>
                    {sicherheitenFehler ? (
                      <Typography as="p" variant="body2" color="warning.main" mb={1}>
                        {sicherheitenFehler}
                      </Typography>
                    ) : null}
                    <Typography as="p" variant="body2" sx={{ fontWeight: 700 }} mb={0.5}>
                      Bestellte Sicherheiten
                    </Typography>
                    <Typography as="p" variant="body2" color="text.secondary" mb={1}>
                      {[
                        grundschuldSumme ? `Grundschulden gesamt ${euro(grundschuldSumme)}` : '',
                        [
                          ...new Set(
                            darlehen.map((d) => enumLabel(d.sicherungsart)).filter(Boolean)
                          )
                        ].join(', '),
                        objekt.sicherungsNutzung ? enumLabel(objekt.sicherungsNutzung) : '',
                        objekt.grundbuchInfo
                          ? 'Grundbuchangaben erfasst'
                          : 'keine Grundbuchangaben im Fall'
                      ]
                        .filter(Boolean)
                        .join(' · ') || 'Keine Sicherheiten erfasst.'}
                    </Typography>
                    {darlehen.map((d, i) => (
                      <Box
                        key={`df-${i}`}
                        sx={{ py: 0.75, borderTop: '1px dashed', borderColor: 'divider' }}
                      >
                        <Typography as="p" variant="body2" sx={{ fontWeight: 700 }}>
                          {enumLabel(d.geber) || 'Darlehensgeber unbekannt'}
                          {d.art ? ` · ${enumLabel(d.art)}` : ''}
                        </Typography>
                        <Typography as="p" variant="body2" color="text.secondary">
                          {[
                            d.darlehensbetrag ? `Darlehensbetrag ${euro(d.darlehensbetrag)}` : '',
                            d.restschuld ? `Restschuld ${euro(d.restschuld)}` : '',
                            d.rateMonat ? `Rate ${euro(d.rateMonat)}/Mon.` : '',
                            d.sollzins ? `Sollzins ${d.sollzins} %` : '',
                            d.zinsbindungBis ? `Zinsbindung bis ${fmtDatum(d.zinsbindungBis)}` : '',
                            d.laufzeitEnde ? `Laufzeitende ${fmtDatum(d.laufzeitEnde)}` : '',
                            d.grundschuld ? `Grundschuld ${euro(d.grundschuld)}` : '',
                            d.sicherungsart ? enumLabel(d.sicherungsart) : '',
                            d.kontonummer ? `Kto. ${d.kontonummer}` : ''
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </Typography>
                      </Box>
                    ))}
                  </>
                ) : null}
              </Box>
            </Collapse>
          </>
        )}

        {/* ── Unterlagen zum Objekt (Teil 7, aufklappbar) — heute befüllt vom
            EasyDocs-Automatismus: erkannte Grundbuchauszüge/SZE (Martin
            20.08.2026 „wie auch in die Kundenakte"). ── */}
        {(objekt.unterlagen ?? []).length > 0 && (
          <>
            <Button
              size="small"
              sx={{ mt: 1, textTransform: 'none' }}
              startIcon={
                <Icon
                  icon={unterlagenOffen ? 'tabler:chevron-up' : 'tabler:chevron-down'}
                  width={15}
                />
              }
              onClick={() => setUnterlagenOffen((o) => !o)}
            >
              Unterlagen ({objekt.unterlagen.length})
            </Button>
            <Collapse in={unterlagenOffen}>
              <Box sx={{ mt: 1, p: 1.5, backgroundColor: 'var(--ef-flaeche)', borderRadius: 1 }}>
                {objekt.unterlagen.map((u, i) => (
                  <Box
                    key={`ul-${i}`}
                    sx={
                      i
                        ? { pt: 0.75, mt: 0.75, borderTop: '1px dashed', borderColor: 'divider' }
                        : {}
                    }
                  >
                    <Stack direction="row" alignItems="center" gap={0.75}>
                      <Icon
                        icon={u.typ === 'sze' ? 'tabler:file-shield' : 'tabler:book-2'}
                        width={15}
                      />
                      <Typography as="p" variant="body2" sx={{ fontWeight: 700 }} noWrap>
                        {u.typ === 'sze'
                          ? 'Sicherungszweckerklärung'
                          : u.typ === 'grundbuchauszug'
                            ? 'Grundbuchauszug'
                            : u.typ}
                      </Typography>
                      {u.mediaUrl ? (
                        <Typography
                          as="a"
                          href={u.mediaUrl}
                          target="_blank"
                          rel="noreferrer"
                          variant="body2"
                          sx={{ color: 'primary.main', textDecoration: 'none' }}
                        >
                          öffnen
                        </Typography>
                      ) : null}
                    </Stack>
                    <Typography as="p" variant="body2" color="text.secondary">
                      {[
                        u.name,
                        u.grundbuch?.amtsgericht ? `AG ${u.grundbuch.amtsgericht}` : '',
                        u.grundbuch?.blatt ? `Blatt ${u.grundbuch.blatt}` : '',
                        u.grundbuch?.gemarkung ? `Gemarkung ${u.grundbuch.gemarkung}` : '',
                        u.am ? fmtDatum(u.am) : '',
                        u.quelle === 'easydocs-ki' ? 'automatisch aus EasyDocs' : u.quelle
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </Collapse>
          </>
        )}

        {/* Quellen-Cases als Chips — Klick öffnet die Fallansicht. */}
        <Typography as="p" variant="body2" color="text.secondary" mt={1.5} mb={0.5}>
          Fälle ({(objekt.quellen ?? []).length})
        </Typography>
        <Stack direction="row" gap={0.75} flexWrap="wrap">
          {(objekt.quellen ?? []).map((q) => {
            // Stage-Ampel (Martins Farbregel) — unbekannte Stages bleiben neutral.
            const farbe = STAGE_CHIP[String(q.stage ?? '')] ?? null;

            return (
              <Tooltip
                key={`${q.caseId}|${q.rolle}|${q.immoRef}`}
                title={`${q.rolle === 'bestand' ? 'Bestandsobjekt' : 'Finanzierungsobjekt'}${
                  q.name ? ` · ${q.name}` : ''
                }${q.stage ? ` · ${enumLabel(q.stage)}` : ''}`}
              >
                <Chip
                  size="small"
                  variant={q.rolle === 'bestand' ? 'filled' : 'outlined'}
                  icon={
                    <Icon
                      icon={q.rolle === 'bestand' ? 'tabler:building-bank' : 'tabler:crane'}
                      width={14}
                    />
                  }
                  label={q.caseId || q.name || 'Fall'}
                  component="a"
                  href={q.fallId ? `/easybaufi/${q.fallId}` : undefined}
                  clickable={Boolean(q.fallId)}
                  sx={
                    farbe
                      ? {
                          backgroundColor: farbe.bg,
                          color: farbe.fg,
                          '& .MuiChip-icon': { color: farbe.fg },
                          borderColor: farbe.bg
                        }
                      : undefined
                  }
                />
              </Tooltip>
            );
          })}
        </Stack>
      </Box>
    </Card>
  );
}

/** Kennzahl der Vermögensübersicht. */
function Kennzahl({ label, wert, farbe }) {
  return (
    <Box>
      <Typography
        as="p"
        variant="body2"
        color="text.secondary"
        sx={{ fontSize: 12.5, fontWeight: 700, letterSpacing: '.04em' }}
      >
        {label}
      </Typography>
      <Typography as="p" variant="h6" sx={{ color: farbe }}>
        {wert}
      </Typography>
    </Box>
  );
}

/**
 * Eigentümer-Auswahl aus der Kundendatenbank (Martin 20.08.2026: „Button
 * Eigentümer auswählen aus der Kundendatenbank"). Sucht über dieselbe
 * EasyFin-Kundenliste wie die globale Suche; gespeichert wird die
 * userProfileId — dieselbe Id-Welt wie KundenObjekt.kundeId.
 */
function EigentuemerDialog({ objekt, onSchliessen, onGewaehlt, onEntfernen }) {
  const [q, setQ] = useState('');
  const [laedt, setLaedt] = useState(false);
  const [treffer, setTreffer] = useState([]);
  const [fehler, setFehler] = useState('');

  useEffect(() => {
    if (!objekt) {
      setQ('');
      setTreffer([]);
      setFehler('');

      return undefined;
    }
    if (q.trim().length < 2) {
      setTreffer([]);

      return undefined;
    }
    const timer = setTimeout(async () => {
      setLaedt(true);
      setFehler('');
      try {
        const r = await customersListApi(1, q.trim(), {}, 15);
        const roh = (r?.success ? r.data?.customers : null) || [];
        setTreffer(
          roh
            .map((k) => {
              const p = k?.profileId?.data || {};

              return {
                kundeId: String(k?.userProfileId || ''),
                name: `${p.firstName || ''} ${p.lastName || ''}`.trim() || k?.email || 'Ohne Namen',
                nummer: k?.customerId || '',
                email: k?.email || ''
              };
            })
            .filter((t) => t.kundeId)
        );
      } catch (e) {
        setFehler(e?.message || 'Suche fehlgeschlagen');
      } finally {
        setLaedt(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [q, objekt]);

  return (
    <Dialog open={Boolean(objekt)} onClose={onSchliessen} maxWidth="sm" fullWidth>
      <DialogTitle>Eigentümer auswählen — {objekt?.plakette}</DialogTitle>
      <DialogContent>
        <TextField
          autoFocus
          fullWidth
          size="small"
          placeholder="Kunde suchen (Name, Nummer, E-Mail) …"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          sx={{ mt: 1 }}
        />
        {fehler ? (
          <Typography as="p" variant="body2" color="error" mt={1}>
            {fehler}
          </Typography>
        ) : null}
        {laedt ? (
          <Stack alignItems="center" py={2}>
            <CircularProgress size={22} />
          </Stack>
        ) : (
          <List dense>
            {treffer.map((t) => (
              <ListItemButton key={t.kundeId} onClick={() => onGewaehlt(t)}>
                <ListItemText
                  primary={t.name}
                  secondary={[t.nummer && `Kd.-Nr. ${t.nummer}`, t.email]
                    .filter(Boolean)
                    .join(' · ')}
                />
              </ListItemButton>
            ))}
            {!treffer.length && q.trim().length >= 2 && !laedt ? (
              <Typography as="p" variant="body2" color="text.secondary" px={2} py={1}>
                Keine Kunden gefunden.
              </Typography>
            ) : null}
          </List>
        )}
      </DialogContent>
      <DialogActions>
        {onEntfernen ? (
          <Button color="error" onClick={onEntfernen}>
            Eigentümer entfernen
          </Button>
        ) : null}
        <Button onClick={onSchliessen}>Abbrechen</Button>
      </DialogActions>
    </Dialog>
  );
}

/**
 * Grundbuch-Gegencheck (Teil 6, Martin 11.08.2026: Besitz „automatisch
 * bestätigen lassen durch gegencheck des Grundbuchauszugs"). Der Auszug wird
 * NUR analysiert (Abteilung I → Namensabgleich) — der Status 'grundbuch' wird
 * erst nach Klick über den bestehenden Bestätigungs-Weg gesetzt.
 */
function GrundbuchDialog({ objekt, externeKundeId, onSchliessen, onBestaetigt }) {
  const [laeuft, setLaeuft] = useState(false);
  const [bestaetige, setBestaetige] = useState(false);
  const [ergebnis, setErgebnis] = useState(null);
  const [fehler, setFehler] = useState('');

  useEffect(() => {
    if (!objekt) {
      setErgebnis(null);
      setFehler('');
      setLaeuft(false);
      setBestaetige(false);
    }
  }, [objekt]);

  const dateiGewaehlt = (e) => {
    const datei = e.target.files?.[0];
    e.target.value = '';
    if (!datei) return;
    if (datei.size > 4 * 1024 * 1024) {
      setFehler('Datei größer als 4 MB — bitte verkleinern.');

      return;
    }
    setFehler('');
    setErgebnis(null);
    setLaeuft(true);
    const leser = new FileReader();
    leser.onerror = () => {
      setLaeuft(false);
      setFehler('Datei konnte nicht gelesen werden.');
    };
    leser.onload = async () => {
      try {
        const base64 = String(leser.result ?? '').split(',')[1] ?? '';
        const d = await grundbuchGegencheck(externeKundeId, objekt.id, {
          base64,
          typ: datei.type || 'application/pdf',
          name: datei.name
        });
        if (d?.fehler === 'kein_grundbuch') {
          setFehler(d?.meldung || 'Die Datei sieht nicht nach einem Grundbuchauszug aus.');
        } else {
          setErgebnis(d);
        }
      } catch (e2) {
        setFehler(e2?.message || 'Gegencheck fehlgeschlagen');
      } finally {
        setLaeuft(false);
      }
    };
    leser.readAsDataURL(datei);
  };

  const bestaetigen = async () => {
    setBestaetige(true);
    try {
      await onBestaetigt(objekt);
    } finally {
      setBestaetige(false);
    }
  };

  return (
    <Dialog open={Boolean(objekt)} onClose={onSchliessen} maxWidth="sm" fullWidth>
      <DialogTitle>Grundbuch-Gegencheck — {objekt?.plakette}</DialogTitle>
      <DialogContent>
        <Typography as="p" variant="body2" color="text.secondary">
          Grundbuchauszug (PDF oder Foto) wählen — Abteilung I wird ausgelesen und mit den Namen der
          Kundenakte abgeglichen. Es wird nichts gespeichert.
        </Typography>
        <Button component="label" variant="outlined" disabled={laeuft} sx={{ mt: 1.5 }}>
          <Icon icon="tabler:upload" width={16} style={{ marginRight: 8 }} />
          {laeuft ? 'Wird geprüft …' : 'Auszug wählen & prüfen'}
          <input
            hidden
            type="file"
            accept="application/pdf,image/jpeg,image/png,image/webp,image/gif"
            onChange={dateiGewaehlt}
          />
        </Button>
        {laeuft ? (
          <Stack alignItems="center" py={2}>
            <CircularProgress size={22} />
          </Stack>
        ) : null}
        {fehler ? (
          <Typography as="p" variant="body2" color="error" mt={1.5}>
            {fehler}
          </Typography>
        ) : null}
        {ergebnis ? (
          <Box
            mt={1.5}
            p={1.5}
            sx={{
              borderRadius: 1,
              border: '1px solid',
              borderColor: ergebnis.passt ? 'success.main' : 'warning.main'
            }}
          >
            <Typography as="p" variant="label1">
              {ergebnis.passt
                ? `Treffer: ${(ergebnis.treffer ?? []).join(', ')} steht in Abteilung I.`
                : 'Kein Namens-Treffer in Abteilung I.'}
            </Typography>
            {(ergebnis.eigentuemer ?? []).length ? (
              <Typography as="p" variant="body2" color="text.secondary" mt={0.5}>
                Eingetragene Eigentümer:{' '}
                {ergebnis.eigentuemer
                  .map((e) => `${e.vorname || ''} ${e.nachname || ''}`.trim())
                  .filter(Boolean)
                  .join('; ')}
              </Typography>
            ) : null}
            <Typography as="p" variant="body2" color="text.secondary" mt={0.5}>
              {ergebnis.hinweis}
            </Typography>
          </Box>
        ) : null}
      </DialogContent>
      <DialogActions>
        <Button onClick={onSchliessen}>Schließen</Button>
        <Button variant="contained" disabled={!ergebnis?.passt || bestaetige} onClick={bestaetigen}>
          {bestaetige ? 'Wird bestätigt …' : 'Besitz als „Grundbuch" bestätigen'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

const SPALTEN = [
  'Darlehensgeber',
  'Art',
  'Grundschuld',
  'Darlehensbetrag',
  'Restschuld',
  'Rate mtl.',
  'Sollzins',
  'Zinsbindung bis'
];

export default function Bestandsobjekte({ externeKundeId }) {
  const [laden, setLaden] = useState(true);
  const [fehler, setFehler] = useState('');
  const [daten, setDaten] = useState(null);

  // Kundenobjekt-Zentrale (Plaketten) — eigener Datenweg, unabhängig von der
  // easyhypo-Kundenbrücke: Quelle sind die EasyFin-Fälle des Kunden.
  const [zentrale, setZentrale] = useState([]);
  const [zentraleFehler, setZentraleFehler] = useState('');
  const [importLaeuft, setImportLaeuft] = useState(false);
  const [importMeldung, setImportMeldung] = useState('');
  // Verträge des Kunden für die Policen-Doppeldarstellung (Teil 5) — best effort.
  const [vertraege, setVertraege] = useState([]);
  const [loeschKandidat, setLoeschKandidat] = useState(null);
  const [easyImmoLaeuft, setEasyImmoLaeuft] = useState('');
  /** Objekt-Vorschau im Kunden (Kachel-Klick) — EasyImmo erst per Button. */
  const [vorschau, setVorschau] = useState(null);
  // Teil 6 + Kachel-Aktionen 20.08.2026: Dialog-Objekte für Eigentümer-Auswahl
  // und Grundbuch-Gegencheck (null = geschlossen).
  const [eigentuemerObjekt, setEigentuemerObjekt] = useState(null);
  const [grundbuchObjekt, setGrundbuchObjekt] = useState(null);
  /** Objektbild-Lauf (Plaketten-Id) und Darlehensübernahme (Martin 21.08.2026). */
  const [bildLaeuft, setBildLaeuft] = useState('');
  /** Vergleichsdialog: {objekt, kandidaten, uebersprungen} oder null. */
  const [bildWahl, setBildWahl] = useState(null);
  const [darlehenLaeuft, setDarlehenLaeuft] = useState(false);
  const [darlehenPlan, setDarlehenPlan] = useState(null);
  const router = useRouter();

  useEffect(() => {
    if (!externeKundeId) return;
    let abgebrochen = false;
    (async () => {
      try {
        const d = await bestandsobjekteLaden(externeKundeId);
        if (!abgebrochen) setDaten(d);
      } catch (e) {
        if (!abgebrochen) setFehler(e?.message || 'Bestandsobjekte konnten nicht geladen werden');
      } finally {
        if (!abgebrochen) setLaden(false);
      }
    })();
    (async () => {
      try {
        const d = await kundenobjekteLaden(externeKundeId);
        if (!abgebrochen) setZentrale(d?.objekte ?? []);
      } catch (e) {
        if (!abgebrochen) {
          setZentraleFehler(e?.message || 'Objekt-Zentrale konnte nicht geladen werden');
        }
      }
    })();
    // Verträge für die Policen-Zuordnung (Teil 5) — Fehler sind hier still,
    // die Vertragsansicht meldet sie selbst.
    (async () => {
      try {
        const d = await vertraegeLaden(externeKundeId);
        // Die Route antwortet { data: [...] } — `vertraege` gab es dort nie.
        // Genau dieser Fehlgriff hielt die Policen-Sektion der Objektkacheln
        // seit Teil 5 leer (Martin 31.08.: „auch die anzeige der
        // Versicherungen zu den bestandsobjekten fehlt").
        if (!abgebrochen) setVertraege(Array.isArray(d) ? d : (d?.data ?? d?.vertraege ?? []));
      } catch {
        /* Policen-Sektion bleibt leer */
      }
    })();

    return () => {
      abgebrochen = true;
    };
  }, [externeKundeId]);

  // Importlauf (HANDOVER Teil 1) — bewusst NUR auf Klick, kein Autolauf.
  const importStarten = async () => {
    setImportLaeuft(true);
    setImportMeldung('');
    setZentraleFehler('');
    try {
      const d = await kundenobjekteImportieren(externeKundeId);
      setZentrale(d?.objekte ?? []);
      const k = d?.kennzahlen ?? {};
      setImportMeldung(
        `${k.faelle ?? 0} Fall/Fälle gelesen` +
          (k.viaSuche ? ` (davon ${k.viaSuche} per Namenssuche)` : '') +
          ` · ${k.objekte ?? 0} Objekt(e) · ` +
          `${k.neu ?? 0} neu, ${k.aktualisiert ?? 0} aktualisiert` +
          (k.ohneStrasse ? ` · ${k.ohneStrasse} ohne Straße übersprungen` : '') +
          (k.faelleFehler ? ` · ${k.faelleFehler} Fall/Fälle nicht lesbar` : '') +
          // Auto-Übernahme der Objekt-Darlehen als Verträge (Martin 26.08.2026)
          (d?.darlehenAlsVertraege?.angelegt
            ? ` · ${d.darlehenAlsVertraege.angelegt} Darlehen als Vertrag übernommen`
            : '') +
          (d?.darlehenAlsVertraege?.grund
            ? ` · Darlehens-Übernahme: ${d.darlehenAlsVertraege.grund}`
            : '')
      );
    } catch (e) {
      setZentraleFehler(e?.message || 'Import fehlgeschlagen');
    } finally {
      setImportLaeuft(false);
    }
  };

  // Besitz-Bestätigung aus der Kachel (Menü) — Erfolg ersetzt das Objekt im
  // State, Fehler landen in der Zentrale-Fehlerzeile.
  const besitzBestaetigen = async (objekt) => {
    setZentraleFehler('');
    try {
      const d = await kundenobjektBestaetigen(externeKundeId, objekt.id);
      if (d?.objekt) {
        setZentrale((liste) => liste.map((o) => (o.id === d.objekt.id ? d.objekt : o)));
      }
    } catch (e) {
      setZentraleFehler(e?.message || 'Besitz-Bestätigung fehlgeschlagen');
    }
  };

  // Manueller Art-Wechsel bestand↔projekt (Martin 20.08.2026). Der Importlauf
  // stuft nur projekt→bestand hoch — der Rückweg bleibt eine bewusste
  // Nutzerentscheidung und wird vom nächsten Import nicht überschrieben.
  const artWechseln = async (objekt, art) => {
    setZentraleFehler('');
    try {
      const d = await kundenobjektArtSetzen(externeKundeId, objekt.id, art);
      if (d?.objekt) setZentrale((l) => l.map((o) => (o.id === d.objekt.id ? d.objekt : o)));
    } catch (e) {
      setZentraleFehler(e?.message || 'Art-Wechsel fehlgeschlagen');
    }
  };

  // Eigentümer-Zuordnung aus dem Auswahl-Dialog (eigentuemer=null entfernt).
  const eigentuemerSetzen = async (objekt, eigentuemer) => {
    setZentraleFehler('');
    try {
      const d = await kundenobjektEigentuemerSetzen(
        externeKundeId,
        objekt.id,
        eigentuemer ? { kundeId: eigentuemer.kundeId, name: eigentuemer.name } : null
      );
      if (d?.objekt) setZentrale((l) => l.map((o) => (o.id === d.objekt.id ? d.objekt : o)));
      setEigentuemerObjekt(null);
    } catch (e) {
      setZentraleFehler(e?.message || 'Eigentümer-Zuordnung fehlgeschlagen');
    }
  };

  // Objektbild beschaffen (Martin 21.08.2026) — Kaskade in der Route; hier
  // wird nur der Lauf angestoßen und das Ergebnis in die Kachel gelegt.
  const bildHolen = async (objekt) => {
    setZentraleFehler('');
    setBildLaeuft(objekt.id);
    try {
      // Erst ALLE Quellen nebeneinander holen (Martin 24.08.2026) — gespeichert
      // wird nichts, der Vermittler wählt im Dialog.
      const d = await objektBildKandidaten(externeKundeId, objekt.id);
      setBildWahl({
        objekt,
        kandidaten: d?.kandidaten ?? [],
        uebersprungen: d?.uebersprungen ?? []
      });
    } catch (e) {
      setZentraleFehler(e?.message || 'Objektbilder konnten nicht ermittelt werden');
    } finally {
      setBildLaeuft('');
    }
  };

  /** Gewählte Quelle übernehmen (bzw. KI-Bild erzeugen) und speichern. */
  const bildUebernehmen = async (quelle) => {
    const objekt = bildWahl?.objekt;
    if (!objekt) return;
    setBildLaeuft(objekt.id);
    try {
      const d = await objektBildErmitteln(externeKundeId, objekt.id, quelle);
      if (d?.ok && d.bild) {
        setZentrale((l) => l.map((o) => (o.id === objekt.id ? { ...o, bild: d.bild } : o)));
        setBildWahl(null);
      } else if (d?.grund) {
        setZentraleFehler(`${objekt.plakette}: ${d.grund}`);
      }
    } catch (e) {
      setZentraleFehler(e?.message || 'Objektbild konnte nicht übernommen werden');
    } finally {
      setBildLaeuft('');
    }
  };

  /**
   * Bestandsdarlehen als Verträge übernehmen. ZWEISTUFIG: erst Vorschau, dann
   * auf Bestätigung der Schreiblauf — die Route legt Verträge in Live-Daten an.
   */
  const darlehenVorschau = async () => {
    setZentraleFehler('');
    setDarlehenLaeuft(true);
    try {
      const d = await darlehenUebernahme(externeKundeId, false);
      setDarlehenPlan(d ?? null);
    } catch (e) {
      setZentraleFehler(e?.message || 'Vorschau fehlgeschlagen');
    } finally {
      setDarlehenLaeuft(false);
    }
  };

  const darlehenAnlegen = async () => {
    setDarlehenLaeuft(true);
    try {
      const d = await darlehenUebernahme(externeKundeId, true);
      const k = d?.kennzahlen ?? {};
      setImportMeldung(
        `${k.angelegt ?? 0} Darlehensvertrag/-verträge angelegt` +
          (k.bekannt ? ` · ${k.bekannt} bereits vorhanden` : '') +
          (k.fehler ? ` · ${k.fehler} fehlgeschlagen` : '')
      );
      setDarlehenPlan(null);
    } catch (e) {
      setZentraleFehler(e?.message || 'Übernahme fehlgeschlagen');
    } finally {
      setDarlehenLaeuft(false);
    }
  };

  // Nach bestandenem Gegencheck: Status über den bestehenden, geprüften
  // Bestätigungs-Weg auf 'grundbuch' heben (nur Aufwertung).
  const grundbuchBestaetigt = async (objekt) => {
    setZentraleFehler('');
    try {
      const d = await kundenobjektBestaetigen(externeKundeId, objekt.id, 'grundbuch');
      if (d?.objekt) setZentrale((l) => l.map((o) => (o.id === d.objekt.id ? d.objekt : o)));
      setGrundbuchObjekt(null);
    } catch (e) {
      setZentraleFehler(e?.message || 'Grundbuch-Bestätigung fehlgeschlagen');
    }
  };

  // ── Weitere Aktionen der Objekt-Zentrale-Kacheln ────────────────────────
  const objektEntfernen = async () => {
    const objekt = loeschKandidat;
    setLoeschKandidat(null);
    if (!objekt) return;
    try {
      await kundenobjektLoeschen(externeKundeId, objekt.id);
      setZentrale((l) => l.filter((o) => o.id !== objekt.id));
    } catch (e) {
      setZentraleFehler(e?.message || 'Löschen fehlgeschlagen');
    }
  };

  // EasyImmo öffnen (Martin: „beim öffnen der objektkachel dieselbe
  // abfragelogik vom objekt wie in der easyimmo übersicht"): vorhandenes
  // Exposé aufrufen, sonst minimal (nur Adresse) anlegen — alles Weitere,
  // inklusive Bildern, fragt die EasyImmo-Objektmaske ab — und verankern.
  const easyImmoOeffnen = async (objekt) => {
    if (easyImmoLaeuft) return;
    if (objekt.easyImmoExposeId) {
      router.push(`/pro/easyimmo?objekt=${encodeURIComponent(objekt.easyImmoExposeId)}`);

      return;
    }
    setEasyImmoLaeuft(objekt.id);
    try {
      // ALLE verfügbaren EasyFin-Objektdaten mitgeben (Martin 12.08.2026:
      // „alle Informationen aus Easyfin der jenigen Immobilie in dem Expose").
      // Feld-Keys laut EasyImmo GROUPS/NEW_FIELDS: objektart/nutzungsart als
      // Katalog-Label, bj (Baujahr), fl (Wohnfläche m²), kpW (Kaufpreis).
      const st = objekt.stammdaten ?? {};
      const nutzlast = {
        str: objekt.anschrift?.strasse ?? '',
        hausnr: objekt.anschrift?.hausnr ?? '',
        plz: objekt.anschrift?.plz ?? '',
        stt: objekt.anschrift?.ort ?? '',
        land: 'Deutschland',
        vermarktungsart: 'Kauf',
        nutzungsart: objekt.nutzung?.typ === 'VERMIETET' ? 'Anlage' : 'Wohnen'
      };
      if (st.objektart) nutzlast.objektart = enumLabel(st.objektart);
      if (st.baujahr) nutzlast.bj = String(st.baujahr);
      if (st.flaeche) nutzlast.fl = st.flaeche;
      if (st.kaufpreis || st.marktwert) nutzlast.kpW = st.kaufpreis || st.marktwert;
      const o = await easyImmoObjektAnlegen(nutzlast);
      if (!o?.id) throw new Error('EasyImmo hat keine Objekt-Id geliefert');
      const d = await kundenobjektExposeSetzen(externeKundeId, objekt.id, o.id);
      if (d?.objekt) setZentrale((l) => l.map((x) => (x.id === d.objekt.id ? d.objekt : x)));
      router.push(`/pro/easyimmo?objekt=${encodeURIComponent(o.id)}`);
    } catch (e) {
      setZentraleFehler(e?.message || 'EasyImmo-Objekt konnte nicht angelegt werden');
    } finally {
      setEasyImmoLaeuft('');
    }
  };

  if (laden) {
    return (
      <Stack alignItems="center" py={6}>
        <CircularProgress size={28} />
      </Stack>
    );
  }

  const objekte = daten?.objekte ?? [];
  const summen = daten?.summen ?? null;
  // Policen↔Objekt-Zuordnung (Teil 5) über die Risikoanschrift der Verträge.
  const policenLage = policenZuordnen(vertraege, zentrale);

  return (
    <Box>
      <Stack direction="row" alignItems="center" justifyContent="space-between" mb={1} gap={2}>
        <Typography as="h5" variant="h5">
          Bestandsobjekte
        </Typography>
      </Stack>
      <Typography as="p" variant="body2" color="text.secondary" mb={3}>
        Objekte aus dem EasyBaufi-Antragsteller-Bestand — die Darlehen erscheinen zusätzlich in der
        Vertragsübersicht (Quelle EasyBaufi, nur lesend).
      </Typography>

      {fehler && (
        <Typography as="p" variant="body2" color="error" mb={2}>
          {fehler}
        </Typography>
      )}

      {/* ── Objekt-Zentrale: Plaketten-Kacheln aus den EasyFin-Fällen ─────── */}
      <Card sx={{ p: 3, mb: 3 }}>
        <Stack direction="row" alignItems="center" gap={1} mb={0.5} flexWrap="wrap">
          <Icon icon="mdi:home-badge-outline" width={20} />
          <Typography as="p" variant="label1" sx={{ }}>
            Objekt-Zentrale (Immobilienplaketten)
          </Typography>
          <Box flex={1} />
          <Button
            size="small"
            variant="contained"
            disabled={importLaeuft}
            startIcon={
              importLaeuft ? (
                <CircularProgress size={14} color="inherit" />
              ) : (
                <Icon icon="tabler:database-import" width={16} />
              )
            }
            onClick={importStarten}
          >
            {importLaeuft ? 'Import läuft …' : 'Aus EasyFin-Fällen importieren'}
          </Button>
          {/* Darlehen der Objekte als Verträge übernehmen (Martin 21.08.2026).
              ZWEISTUFIG: erst Vorschau, dann Bestätigung — der Lauf legt
              Verträge in den Live-Kundendaten an. */}
          <Button
            size="small"
            variant="outlined"
            disabled={darlehenLaeuft || !zentrale.length}
            startIcon={
              darlehenLaeuft ? (
                <CircularProgress size={14} />
              ) : (
                <Icon icon="tabler:file-import" width={16} />
              )
            }
            onClick={darlehenVorschau}
          >
            Darlehen als Verträge übernehmen
          </Button>
        </Stack>

        {darlehenPlan ? (
          <Box
            sx={{
              mt: 1.5,
              mb: 2,
              p: 1.5,
              borderRadius: 1,
              border: '1px solid var(--ef-rahmen)',
              backgroundColor: 'var(--ef-feld)'
            }}
          >
            <Typography as="p" variant="label1" mb={0.5}>
              {darlehenPlan.kennzahlen?.neu
                ? `${darlehenPlan.kennzahlen.neu} Darlehen würde(n) als Vertrag angelegt`
                : 'Kein Darlehen offen'}
            </Typography>
            <Typography as="p" variant="body2" color="text.secondary" mb={1}>
              {`${darlehenPlan.kennzahlen?.darlehen ?? 0} Darlehen an ${
                darlehenPlan.kennzahlen?.objekte ?? 0
              } Objekt(en) geprüft · ${darlehenPlan.kennzahlen?.bekannt ?? 0} bereits als Vertrag vorhanden` +
                (darlehenPlan.kennzahlen?.ohneSubstanz
                  ? ` · ${darlehenPlan.kennzahlen.ohneSubstanz} ohne Gläubiger/Betrag übersprungen`
                  : '')}
            </Typography>
            {(darlehenPlan.vorschau ?? []).slice(0, 12).map((v, i) => (
              <Typography key={i} as="p" variant="body2" color="text.secondary">
                {[v.plakette, v.gesellschaft || 'ohne Gläubiger', v.nummer, v.objekt]
                  .filter(Boolean)
                  .join(' · ')}
              </Typography>
            ))}
            <Stack direction="row" gap={1} mt={1.5}>
              <Button
                size="small"
                variant="contained"
                disabled={darlehenLaeuft || !darlehenPlan.kennzahlen?.neu}
                onClick={darlehenAnlegen}
              >
                Jetzt anlegen
              </Button>
              <Button size="small" onClick={() => setDarlehenPlan(null)}>
                Abbrechen
              </Button>
            </Stack>
          </Box>
        ) : null}
        <Typography as="p" variant="body2" color="text.secondary" mb={2}>
          Ein Objekt = eine Plakette über alle Fälle des Kunden (Adress-Abgleich). Bestandsobjekte
          aus dem Antragsteller-Bestand; Finanzierungsobjekte ohne Bestands-Treffer sind Projekte.
          Wird ein anderer Kunde als Eigentümer zugeordnet, wandert das Objekt in dessen Bestand —
          hier bleibt es als Projekt stehen.
        </Typography>

        {zentraleFehler && (
          <Typography as="p" variant="body2" color="error" mb={2}>
            {zentraleFehler}
          </Typography>
        )}
        {importMeldung && (
          <Typography as="p" variant="body2" color="success.main" mb={2}>
            {importMeldung}
          </Typography>
        )}

        {/* Martin 21.08.2026: „die projekte nur in projekten anzeigen nicht in
            bestandsobjekten" — dieser Reiter zeigt NUR art 'bestand'; die
            Projekt-Kacheln rendert der Reiter Projekte (filter art==='projekt').
            zentrale bleibt ungefiltert: Policen-Zuordnung, Vorschau und der
            Import-State arbeiten weiter auf der vollen Liste. */}
        {!zentrale.length ? (
          <Typography as="p" variant="body2" color="text.secondary">
            Noch keine Kundenobjekte importiert — der Knopf oben sammelt Bestands- und
            Finanzierungsobjekte aus allen EasyFin-Fällen dieses Kunden ein und vergibt die
            Plaketten.
          </Typography>
        ) : (
          <Grid container spacing={2}>
            {zentrale
              .filter((o) => o.art === 'bestand')
              .map((o) => (
                <Grid item xs={12} md={6} key={o.id}>
                  <ObjektKachel
                    objekt={o}
                    policen={policenLage.jeObjekt.get(o.adressSlug) ?? []}
                    onBestaetigen={besitzBestaetigen}
                    onLoeschen={setLoeschKandidat}
                    onOeffnen={setVorschau}
                    onGrundbuch={setGrundbuchObjekt}
                    onEigentuemer={setEigentuemerObjekt}
                    onArtWechsel={artWechseln}
                    onBild={bildHolen}
                    easyImmoLaeuft={easyImmoLaeuft === o.id || bildLaeuft === o.id}
                  />
                </Grid>
              ))}
          </Grid>
        )}

        {/* Projekte werden hier nur GEZÄHLT — die Kacheln stehen im Reiter
            Projekte, damit derselbe Inhalt nicht doppelt erscheint. */}
        {zentrale.some((o) => o.art === 'projekt') && (
          <Typography as="p" variant="body2" color="text.secondary" mt={1.5}>
            {zentrale.filter((o) => o.art === 'projekt').length} Projekt(e) dieses Kunden stehen im
            Reiter Projekte.
          </Typography>
        )}

        {/* Ehrlichkeit statt Raten: objektbezogene Policen ohne (passende)
            Risikoanschrift werden NICHT zugeordnet, aber benannt. */}
        {policenLage.ohneObjekt.length > 0 && zentrale.length > 0 && (
          <Typography as="p" variant="body2" color="text.secondary" mt={1.5}>
            {policenLage.ohneObjekt.length} objektbezogene Police(n) ohne zuordenbare
            Risikoanschrift — Zuordnung braucht die Risikoanschrift am Vertrag.
          </Typography>
        )}

        {/* ── Objekt-Vorschau im Kunden (Martin 12.08.2026: „es muss eine
            eigene Vorschauseite des Objektes geben mit verbundenen verträgen
            uns sicherheiten … keine direkte überleitung in easyimmo, erst mit
            einem button") — Kurz-Exposé in voller Breite (Detail offen) plus
            Google-Maps-Karte zur Anschrift (Embed ohne API-Key). Street View
            braucht die Street View Static API + Google-Maps-Key — vorbereitet,
            folgt nach Key-Freischaltung. ── */}
        <Dialog open={Boolean(vorschau)} onClose={() => setVorschau(null)} fullWidth maxWidth="md">
          <DialogTitle>
            {`Objekt-Vorschau ${
              (zentrale.find((o) => o.id === vorschau?.id) ?? vorschau)?.plakette ?? ''
            }`}
          </DialogTitle>
          <DialogContent>
            {vorschau
              ? (() => {
                  const aktuell = zentrale.find((o) => o.id === vorschau.id) ?? vorschau;

                  return (
                    <>
                      <ObjektKachel
                        objekt={aktuell}
                        policen={policenLage.jeObjekt.get(aktuell.adressSlug) ?? []}
                        onBestaetigen={besitzBestaetigen}
                        onLoeschen={(o) => {
                          setVorschau(null);
                          setLoeschKandidat(o);
                        }}
                        onGrundbuch={setGrundbuchObjekt}
                        onEigentuemer={setEigentuemerObjekt}
                        onArtWechsel={artWechseln}
                        detailInitialOffen
                      />
                      <Box
                        sx={{
                          mt: 2,
                          borderRadius: 1,
                          overflow: 'hidden',
                          border: '1px solid var(--ef-rahmen)'
                        }}
                      >
                        <iframe
                          title="Karte zur Anschrift"
                          width="100%"
                          height="240"
                          style={{ border: 0, display: 'block' }}
                          loading="lazy"
                          referrerPolicy="no-referrer-when-downgrade"
                          src={`https://maps.google.com/maps?q=${encodeURIComponent(
                            kachelAdresse(aktuell.anschrift)
                          )}&z=16&output=embed`}
                        />
                      </Box>
                    </>
                  );
                })()
              : null}
          </DialogContent>
          <DialogActions>
            <Button
              variant="contained"
              startIcon={<Icon icon="tabler:photo-plus" width={16} />}
              disabled={Boolean(easyImmoLaeuft)}
              onClick={() => {
                const aktuell = zentrale.find((o) => o.id === vorschau?.id) ?? vorschau;
                if (aktuell) easyImmoOeffnen(aktuell);
              }}
            >
              {(zentrale.find((o) => o.id === vorschau?.id) ?? vorschau)?.easyImmoExposeId
                ? 'Exposé in EasyImmo öffnen (Bilder & Objektmaske)'
                : 'Exposé anlegen & Bild hinzufügen (EasyImmo)'}
            </Button>
            <Button onClick={() => setVorschau(null)}>Schließen</Button>
          </DialogActions>
        </Dialog>

        {/* Lösch-Bestätigung (Martin: „Objekt löschen … fehlt") */}
        <Dialog open={Boolean(loeschKandidat)} onClose={() => setLoeschKandidat(null)}>
          <DialogTitle>Objekt löschen?</DialogTitle>
          <DialogContent>
            <Typography as="p" variant="body2">
              {loeschKandidat
                ? `${loeschKandidat.plakette} · ${kachelAdresse(loeschKandidat.anschrift)} wird aus der Objekt-Zentrale entfernt. Die Falldaten bleiben unberührt; ein Re-Import legt das Objekt mit neuer Plakette wieder an.`
                : ''}
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setLoeschKandidat(null)}>Abbrechen</Button>
            <Button color="error" variant="contained" onClick={objektEntfernen}>
              Löschen
            </Button>
          </DialogActions>
        </Dialog>

        {/* Teil 6 + Kachel-Aktionen 20.08.2026 */}
        {/* ── Bildquellen vergleichen (Martin 24.08.2026: „dann können wir
            erkennen welche qualität besser ist") — alle verfügbaren Quellen
            nebeneinander, gespeichert wird erst die gewählte. ── */}
        <Dialog open={Boolean(bildWahl)} onClose={() => setBildWahl(null)} fullWidth maxWidth="md">
          <DialogTitle>{`Objektbild wählen — ${bildWahl?.objekt?.plakette ?? ''}`}</DialogTitle>
          <DialogContent>
            {bildWahl?.kandidaten?.length ? (
              <Grid container spacing={2}>
                {bildWahl.kandidaten.map((k) => (
                  <Grid item xs={12} sm={6} key={k.quelle}>
                    <Card variant="outlined" sx={{ overflow: 'hidden' }}>
                      <Box
                        sx={{
                          height: 200,
                          background: `center/cover no-repeat url(${k.url})`,
                          backgroundColor: 'var(--ef-feld)'
                        }}
                      />
                      <Box sx={{ p: 1.5 }}>
                        <Typography as="p" variant="label1">
                          {k.quelle === 'dokument'
                            ? 'Aus den Unterlagen'
                            : k.quelle === 'mapillary'
                              ? 'Mapillary'
                              : 'Google Street View'}
                        </Typography>
                        <Typography as="p" variant="body2" color="text.secondary" mb={1}>
                          {k.hinweis}
                        </Typography>
                        <Button
                          size="small"
                          variant="contained"
                          disabled={Boolean(bildLaeuft)}
                          onClick={() => bildUebernehmen(k.quelle)}
                        >
                          Dieses übernehmen
                        </Button>
                      </Box>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            ) : (
              <Typography as="p" variant="body2" color="text.secondary">
                Für dieses Objekt wurde kein Straßenbild gefunden.
              </Typography>
            )}

            {bildWahl?.uebersprungen?.length ? (
              <Box mt={2}>
                {bildWahl.uebersprungen.map((u, i) => (
                  <Typography key={i} as="p" variant="body2" color="text.secondary">
                    {u}
                  </Typography>
                ))}
              </Box>
            ) : null}

            {/* KI bewusst getrennt: kostet je Aufruf Geld und zeigt nicht das
                echte Objekt — daher nie automatisch im Vergleich. */}
            <Box mt={2} pt={2} sx={{ borderTop: '1px solid var(--ef-rahmen)' }}>
              <Typography as="p" variant="body2" color="text.secondary" mb={1}>
                Kein passendes Bild dabei? Aus den Objektdaten (Objektart, Baujahr, Fläche, Ort)
                lässt sich eine Illustration erzeugen — sie zeigt NICHT das echte Objekt und wird
                auf der Kachel als KI-Bild gekennzeichnet.
              </Typography>
              <Button
                size="small"
                variant="outlined"
                disabled={Boolean(bildLaeuft)}
                startIcon={<Icon icon="tabler:sparkles" width={16} />}
                onClick={() => bildUebernehmen('ki')}
              >
                KI-Bild erzeugen
              </Button>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setBildWahl(null)}>Schließen</Button>
          </DialogActions>
        </Dialog>

        <EigentuemerDialog
          objekt={eigentuemerObjekt}
          onSchliessen={() => setEigentuemerObjekt(null)}
          onGewaehlt={(kunde) => eigentuemerSetzen(eigentuemerObjekt, kunde)}
          onEntfernen={
            eigentuemerObjekt?.eigentuemer ? () => eigentuemerSetzen(eigentuemerObjekt, null) : null
          }
        />
        <GrundbuchDialog
          objekt={grundbuchObjekt}
          externeKundeId={externeKundeId}
          onSchliessen={() => setGrundbuchObjekt(null)}
          onBestaetigt={grundbuchBestaetigt}
        />
      </Card>

      {!daten?.verknuepft ? (
        <Card sx={{ p: 3 }}>
          <Typography as="p" variant="label1" mb={1}>
            Noch kein Bestandskunde zugeordnet
          </Typography>
          <Typography as="p" variant="body2" color="text.secondary">
            Die Bestandsobjekte hängen an den EasyBaufi-Fällen des zentralen Kundenbestands — bitte
            den Kunden zuerst im Reiter „Verträge“ zuordnen.
          </Typography>
        </Card>
      ) : !objekte.length ? (
        <Card sx={{ p: 3 }}>
          <Typography as="p" variant="body2" color="text.secondary">
            In den EasyBaufi-Fällen dieses Kunden sind keine Bestandsobjekte (Antragsteller →
            Bestand) erfasst.
          </Typography>
        </Card>
      ) : (
        <>
          {/* ── Vermögensübersicht ──────────────────────────────────────── */}
          {summen && (
            <Card sx={{ p: 3, mb: 3, backgroundColor: 'var(--ef-ton-blau)' }}>
              <Stack direction="row" alignItems="center" gap={1} mb={2}>
                <Icon icon="mdi:scale-balance" width={18} />
                <Typography as="p" variant="label1" sx={{ }}>
                  Vermögensübersicht Immobilien
                </Typography>
              </Stack>
              <Grid container spacing={3}>
                <Grid item xs={6} md={2.4}>
                  <Kennzahl
                    label={`Immobilienvermögen (${summen.objekte})`}
                    wert={euro(summen.marktwert)}
                  />
                </Grid>
                <Grid item xs={6} md={2.4}>
                  <Kennzahl
                    label={`Restschulden (${summen.darlehen} Darlehen)`}
                    wert={euro(summen.restschuld)}
                    farbe="#b26a00"
                  />
                </Grid>
                <Grid item xs={6} md={2.4}>
                  <Kennzahl
                    label="Nettovermögen"
                    wert={euro(summen.netto)}
                    farbe={summen.netto >= 0 ? '#2e7d32' : '#c62828'}
                  />
                </Grid>
                <Grid item xs={6} md={2.4}>
                  <Kennzahl label="Eingetragene Grundschulden" wert={euro(summen.grundschuld)} />
                </Grid>
                <Grid item xs={6} md={2.4}>
                  <Kennzahl label="Mieteinnahmen mtl." wert={euro(summen.mieteinnahmenMtl)} />
                </Grid>
              </Grid>
            </Card>
          )}

          {/* ── Objektkarten mit Darlehen & Grundschulden ───────────────── */}
          {objekte.map((o) => (
            <Card key={o.id} sx={{ p: 3, mb: 2 }}>
              <Stack
                direction="row"
                alignItems="flex-start"
                gap={2}
                flexWrap="wrap"
                sx={{ mb: 1.5 }}
              >
                <Icon icon="mdi:home-city-outline" width={28} />
                <Box sx={{ flex: 1, minWidth: 220 }}>
                  <Typography as="p" variant="label1">
                    {o.adresse}
                  </Typography>
                  <Stack direction="row" gap={1} mt={0.75} flexWrap="wrap">
                    {o.objektart && <Chip size="small" label={o.objektart} />}
                    {o.baujahr && (
                      <Chip size="small" variant="outlined" label={`Bj. ${o.baujahr}`} />
                    )}
                    {o.flaeche && (
                      <Chip size="small" variant="outlined" label={`${o.flaeche} m²`} />
                    )}
                    {o.nutzung && (
                      <Chip
                        size="small"
                        variant="outlined"
                        label={NUTZUNG_LABEL[o.nutzung] ?? o.nutzung}
                      />
                    )}
                    {o.mieteinnahmen > 0 && (
                      <Chip
                        size="small"
                        variant="outlined"
                        label={`Miete ${euro(o.mieteinnahmen)} mtl.`}
                      />
                    )}
                  </Stack>
                </Box>
                <Box sx={{ textAlign: 'right' }}>
                  <Typography as="p" variant="body2" color="text.secondary">
                    Marktwert
                  </Typography>
                  <Typography as="p" variant="h6">
                    {euro(o.marktwert)}
                  </Typography>
                </Box>
              </Stack>

              {o.darlehen.length ? (
                <Box sx={{ overflowX: 'auto' }}>
                  <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse' }}>
                    <Box component="thead">
                      <Box component="tr">
                        {SPALTEN.map((s) => (
                          <Box
                            key={s}
                            component="th"
                            sx={{
                              textAlign: 'left',
                              fontSize: 12.5,

                              letterSpacing: '.03em',
                              color: 'text.secondary',
                              borderBottom: '1px solid var(--ef-rahmen)',
                              py: 0.75,
                              pr: 2,
                              whiteSpace: 'nowrap'
                            }}
                          >
                            {s}
                          </Box>
                        ))}
                      </Box>
                    </Box>
                    <Box component="tbody">
                      {o.darlehen.map((d) => (
                        <Box component="tr" key={d.id}>
                          <Box component="td" sx={{ py: 0.75, pr: 2, fontSize: 14 }}>
                            {d.geber}
                          </Box>
                          <Box component="td" sx={{ py: 0.75, pr: 2, fontSize: 14 }}>
                            {d.art || '—'}
                          </Box>
                          <Box component="td" sx={{ py: 0.75, pr: 2, fontSize: 14 }}>
                            {euro(d.grundschuld)}
                            {d.grundschuldart
                              ? ` (${d.grundschuldart === 'brief' ? 'Brief' : 'Buch'})`
                              : ''}
                          </Box>
                          <Box component="td" sx={{ py: 0.75, pr: 2, fontSize: 14 }}>
                            {euro(d.darlehensbetrag)}
                          </Box>
                          <Box component="td" sx={{ py: 0.75, pr: 2, fontSize: 14 }}>
                            {euro(d.restschuld)}
                          </Box>
                          <Box component="td" sx={{ py: 0.75, pr: 2, fontSize: 14 }}>
                            {euro(d.rate)}
                          </Box>
                          <Box component="td" sx={{ py: 0.75, pr: 2, fontSize: 14 }}>
                            {d.sollzins !== null ? `${d.sollzins} %` : '—'}
                          </Box>
                          <Box component="td" sx={{ py: 0.75, pr: 2, fontSize: 14 }}>
                            {fmtDatum(d.zinsbindungBis || d.laufzeitende)}
                          </Box>
                        </Box>
                      ))}
                    </Box>
                  </Box>
                </Box>
              ) : (
                <Typography as="p" variant="body2" color="text.disabled">
                  Zu diesem Objekt sind keine Darlehen erfasst — lastenfrei laut Falldaten.
                </Typography>
              )}

              <Stack
                direction="row"
                gap={3}
                mt={1.5}
                pt={1}
                sx={{ borderTop: '1px dashed var(--ef-rahmen)' }}
                flexWrap="wrap"
              >
                <Typography as="span" variant="body2" color="text.secondary">
                  Grundschulden: <b>{euro(o.summen.grundschuld)}</b>
                </Typography>
                <Typography as="span" variant="body2" color="text.secondary">
                  Restschuld: <b>{euro(o.summen.restschuld)}</b>
                </Typography>
                <Typography as="span" variant="body2" color="text.secondary">
                  Netto (Marktwert − Restschuld):{' '}
                  <b>{o.summen.netto === null ? '—' : euro(o.summen.netto)}</b>
                </Typography>
              </Stack>
            </Card>
          ))}
        </>
      )}
    </Box>
  );
}
