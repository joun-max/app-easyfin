// ─────────────────────────────────────────────────────────────────────────────
// Anmietungskartei / „Bieneliste" — Datenbasis und Statuslogik (reines JS).
//
// Port von BIENE_LISTE / VORGESCHLAGENE_HV / ANMIET_EASYASSET / anmietState /
// hvFreischaltung* / renderBieneListe / bieneFilter / getProvider /
// selectAnmietProvider / updateAnmietBadge (easybaufi-workflow.html
// L16536–16800, L16876–16918).
//
// ⚠ Datenhaltung: die Hardcoded-Liste ist NUR der Startbestand. Zielbild ist
// ein DB-Modell (Hausverwaltung + Freischaltung je Mandant) — solange das
// fehlt, kommt die Liste aus dieser Konstante und die Freischaltungen liegen
// am Fall unter proAnalyse.pruefungen.anmietung.
// ─────────────────────────────────────────────────────────────────────────────
import { ANMIET_CONSENT_VORLAGE, FARBEN } from './rechtstexte';

const consent = (hv) => ANMIET_CONSENT_VORLAGE.replace('{HV}', hv);

/** Startbestand angeschlossener Hausverwaltungen. */
export const BIENE_LISTE = [
  {
    id: 'likaj',
    name: 'Muster Real Estate GmbH',
    software: 'EasyImmo / Immoware24',
    region: 'München',
    einheiten: 842,
    schufa: 'aktiv',
    consent: consent('Muster Real Estate GmbH')
  }
];

/**
 * Leerer Account (keine verbundene Hausverwaltung): nur diese HV werden als
 * anbindbarer SCHUFA-Partner vorgeschlagen.
 */
export const VORGESCHLAGENE_HV = ['likaj'];

/** EasyAsset als künftiger eigener Provider (SCHUFA-Anbindung in Entwicklung). */
export const ANMIET_EASYASSET = {
  id: 'easyasset',
  name: 'EasyAsset – Die Biene',
  software: 'EasyAsset',
  region: 'eigene Hausverwaltung',
  einheiten: null,
  schufa: 'in_entwicklung',
  consent: consent('EasyAsset-Hausverwaltung')
};

/** Leerer Anmiet-Status je Antragsteller. */
export function leererAnmietStatus() {
  return {
    providerId: '',
    status: 'ausstehend',
    mobil: '',
    smsAt: null,
    bestaetigtAt: null,
    signToken: null,
    signUrl: null,
    preview: false,
    schufaZugang: null
  };
}

export function getProvider(id) {
  if (!id) return null;
  if (id === ANMIET_EASYASSET.id) return ANMIET_EASYASSET;

  return BIENE_LISTE.find((b) => b.id === id) ?? null;
}

/** Sortierung der Kartenliste: aktiv > in_entwicklung > keine. */
const REIHENFOLGE = { aktiv: 1, in_entwicklung: 2, keine: 3 };

/**
 * Kartenliste für das Bieneliste-Grid inkl. Statusbadge.
 * @param {'alle'|'aktiv'} filter
 * @param {Record<string,'angefragt'|'freigeschaltet'>} freischaltung
 */
export function bieneListe(filter = 'alle', freischaltung = {}, gewaehltId = '') {
  const liste = [...BIENE_LISTE, ANMIET_EASYASSET]
    .slice()
    .sort((a, b) => (REIHENFOLGE[a.schufa] ?? 9) - (REIHENFOLGE[b.schufa] ?? 9))
    .filter((p) => (filter === 'aktiv' ? p.schufa === 'aktiv' : true));

  return liste.map((p) => ({
    ...p,
    initialen: initialen(p.name),
    gewaehlt: p.id === gewaehltId,
    badge: statusBadge(p, freischaltung[p.id])
  }));
}

export function initialen(name) {
  return String(name ?? '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');
}

/** Badge-Logik exakt wie renderBieneListe. */
export function statusBadge(provider, freigabe) {
  if (!VORGESCHLAGENE_HV.includes(provider.id) && provider.id !== ANMIET_EASYASSET.id) {
    return { text: 'Nicht angebunden', bg: FARBEN.g100, col: FARBEN.g500 };
  }
  if (provider.schufa !== 'aktiv') {
    return {
      text: provider.schufa === 'in_entwicklung' ? 'SCHUFA in Entwicklung' : 'Keine SCHUFA',
      bg: FARBEN.g100,
      col: FARBEN.g500
    };
  }
  if (freigabe === 'freigeschaltet') {
    return { text: '✓ SCHUFA aktiv', bg: '#dcfce7', col: FARBEN.gruenD };
  }
  if (freigabe === 'angefragt') {
    return { text: '⏳ Freischaltung angefragt', bg: 'var(--ef-ton-gelb)', col: FARBEN.gelb };
  }

  return { text: '🔒 Freischaltung erforderlich', bg: FARBEN.g100, col: FARBEN.g500 };
}

/**
 * Prüft, ob eine Hausverwaltung als aktiver SCHUFA-Partner gewählt werden darf.
 * Reihenfolge der Sperren 1:1 aus selectAnmietProvider.
 * @returns {{erlaubt:boolean, meldung?:string}}
 */
export function darfProviderWaehlen(id, { freischaltung = {}, neuerFall = true } = {}) {
  const prov = getProvider(id);
  if (!prov) return { erlaubt: false, meldung: 'Hausverwaltung unbekannt' };

  if (prov.schufa !== 'aktiv') {
    return {
      erlaubt: false,
      meldung: `${prov.name} hat ${
        prov.schufa === 'keine'
          ? 'keine SCHUFA-Schnittstelle'
          : 'die SCHUFA-Anbindung in Entwicklung'
      }`
    };
  }
  if (neuerFall && !VORGESCHLAGENE_HV.includes(id)) {
    return {
      erlaubt: false,
      meldung: `${prov.name} ist in diesem Account nicht als SCHUFA-Partner angebunden`
    };
  }
  if (neuerFall && freischaltung[id] !== 'freigeschaltet') {
    return {
      erlaubt: false,
      meldung: `${prov.name} ist noch nicht freigeschaltet — bitte zuerst „Freischaltung anfragen"`
    };
  }

  return { erlaubt: true };
}

/** Anzeigetexte der Anmietungskarte je Antragsteller. */
export function anmietTexte(providerId) {
  const prov = getProvider(providerId);

  return {
    providerName: prov ? prov.name : '— noch keine Hausverwaltung freigeschaltet —',
    karteiName: prov ? `Immobilienanmietungskartei der ${prov.name}` : 'Anmietungskartei',
    consentText: prov ? `„${prov.consent}"` : '–'
  };
}

/** Statusbadge der Einwilligung je Antragsteller (updateAnmietBadge). */
export function anmietBadge(status) {
  if (status === 'sms_gesendet') {
    return { text: '✉ SMS gesendet', bg: 'var(--ef-ton-gelb)', col: FARBEN.gelb, brd: '#fcd34d' };
  }
  if (status === 'bestaetigt') {
    return { text: '✓ Bestätigt', bg: '#dcfce7', col: FARBEN.gruenD, brd: FARBEN.gruenBrd };
  }

  return { text: 'Ausstehend', bg: FARBEN.g100, col: FARBEN.g500, brd: FARBEN.border };
}

/** Zeitstempel-Format des Verlaufs (de-DE, dateStyle/timeStyle short). */
export function zeitstempel(ts) {
  if (!ts) return '–';

  return new Date(ts).toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'short' });
}

/** Mobilnummer-Prüfung (Regex 1:1 aus sendAnmietungSMS). */
export const MOBIL_REGEX = /^[+\d\s/-]{7,}$/;
export const EMAIL_REGEX = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

/** Dokumenttitel der Signatur-Session (auf 120 Zeichen gekürzt). */
export function signaturDokTitel(providerName) {
  return `SCHUFA-Einwilligung Miete – ${providerName ?? ''}`.slice(0, 120);
}
