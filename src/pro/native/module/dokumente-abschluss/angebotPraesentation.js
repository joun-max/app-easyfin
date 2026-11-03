// ─────────────────────────────────────────────────────────────────────────────
// Übergabe an die Angebotspräsentation — Nativ-Port von
// praesentiereEp2Angebote (easybaufi-workflow.html 26833–26869).
//
// Auswahlregel wie im Original: markierte Angebote, sonst die Top 5 nach
// Sollzins. Das Mapping auf das EasyAngebot-Format bleibt unverändert.
//
// Das Präsentationsmodul selbst (window.EasyAngebot) ist in der Suite noch
// nicht als gemeinsame Komponente bereitgestellt — deshalb liefert
// `praesentationsPaket` das fertige Payload und `oeffneEasyAngebot` meldet
// ehrlich zurück, wenn kein Empfänger da ist.
// ─────────────────────────────────────────────────────────────────────────────
import { sollNum } from './angebotRechnen';

export function praesentationsPaket(angebote, markierteIds = []) {
  const alle = Array.isArray(angebote) ? angebote : [];
  if (!alle.length) return null;

  const markiert = alle.filter((o) => markierteIds.includes(o.id));
  const auswahl = markiert.length
    ? markiert
    : [...alle].sort((a, b) => sollNum(a.soll) - sollNum(b.soll)).slice(0, 5);

  return {
    modul: 'easybaufi',
    titel: 'Ihr Baufinanzierungs-Angebot',
    stand: new Date().toLocaleDateString('de-DE'),
    parameter: [
      { label: 'Darlehenssumme', wert: auswahl[0]?.sum ? `${auswahl[0].sum} €` : '—' },
      {
        label: 'Auswahl',
        wert: markiert.length
          ? `${markiert.length} markierte Angebote`
          : `Top ${auswahl.length} nach Sollzins`
      }
    ],
    angebote: auswahl.map((o) => ({
      anbieter: o.bank,
      produkt: o.typ || 'Annuitätendarlehen',
      tarif: o.pool ? `Pool: ${o.pool}` : '',
      badge: o.zinsbindung || '',
      hauptKennzahl: { label: 'Sollzins p.a.', wert: `${o.soll || '—'} %` },
      kennzahlen: [
        { label: 'Effektivzins p.a.', wert: `${o.eff || '—'} %` },
        { label: 'Monatliche Rate', wert: `${o.rate || '—'} €` },
        { label: 'Darlehenssumme', wert: `${o.sum || '—'} €` },
        { label: 'Zinsbindung', wert: o.zinsbindung || '—' },
        { label: 'Anfängl. Tilgung', wert: o.tilgung || '—' },
        { label: 'Sondertilgung p.a.', wert: o.sonder || '—' },
        { label: 'Bereitstellungszinsfrei', wert: o.bzFrei || '—' }
      ]
    }))
  };
}

/**
 * Öffnet die Angebotspräsentation, sofern das Modul geladen ist.
 * @returns {{ok:boolean, grund?:string, paket?:object}}
 */
export function oeffneEasyAngebot(angebote, markierteIds) {
  const paket = praesentationsPaket(angebote, markierteIds);
  if (!paket)
    return { ok: false, grund: 'Keine Angebote vorhanden — bitte zuerst Angebote ziehen.' };
  if (typeof window !== 'undefined' && typeof window.EasyAngebot?.open === 'function') {
    window.EasyAngebot.open(paket);
    return { ok: true, paket };
  }
  return {
    ok: false,
    grund: 'Das Präsentationsmodul EasyAngebot ist in der Suite noch nicht eingebunden.',
    paket
  };
}
