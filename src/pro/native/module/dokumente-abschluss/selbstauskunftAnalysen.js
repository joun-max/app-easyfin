// ─────────────────────────────────────────────────────────────────────────────
// Zusatzabschnitte der VOLLSTÄNDIGEN Selbstauskunft (Druck) — Martin 30.09.2026:
// „rangübersicht … mit auf die Vollständige Selbstauskunft druck übernehmen,
// wie auch die SZW auswertung und die Firmenverflechtung sowie bewertung".
//
//   rangUebersichtHtml   je Objekt die Grundschulden in Rangfolge mit Anteil an
//                        der Belastung (Balken), kapitalisiertem Betrag und
//                        Auslauf gegen den Marktwert — wie RangfolgeUebersicht
//   szeAuswertungHtml    je Grundschuld: Zweckerklärung (weit/eng), liegt vor,
//                        § 800 ZPO, gesicherte Darlehen, Risiko-Hinweis
//   firmenHtml           Beteiligungsgrafik (SVG) + Bewertungstabelle +
//                        Bürgschaften
//
// Reine HTML-Erzeugung; Rechnungen aus proAnalyseRechnen / beteiligungsStruktur.
// ─────────────────────────────────────────────────────────────────────────────
import { gsKapitalisiert, objektAuslauf } from '../../proAnalyseRechnen';
import { beteiligungsStruktur } from '../beteiligungen/beteiligungsStruktur';
import { beteiligungsGrafikSvg, euro } from '../beteiligungen/beteiligungsGrafikSvg';

const fmt = (v) => (Number(v) || 0).toLocaleString('de-DE') + ' €';
const eh = (v) =>
  String(v === null || v === undefined || v === '' ? '–' : v).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );

export const ANALYSE_CSS = `
.rang-obj { margin:0 0 4mm; page-break-inside:avoid; }
.rang-obj h3 { text-transform:none; letter-spacing:0; font-size:10pt; color:#0F4F5A; margin:0 0 1.5mm; }
.rang-obj .kpi { font-size:8.5pt; color:#555; margin-bottom:1.5mm; }
.balken { height:2.2mm; background:#eef2f7; border-radius:1mm; overflow:hidden; }
.balken > span { display:block; height:100%; }
.ampel-g { color:#166534; font-weight:700; } .ampel-y { color:#92400e; font-weight:700; } .ampel-r { color:#991b1b; font-weight:700; }
.firmen-svg { width:100%; overflow:hidden; margin:2mm 0 3mm; }
.firmen-svg svg { width:100%; height:auto; }
.hinweis { font-size:8.5pt; color:#555; margin:1mm 0 3mm; }
`;

const RANG_FARBE = { 1: '#1d7a46', 2: '#0177b3', 3: '#b45309' };

const ampel = (pct) =>
  pct === null || pct === undefined
    ? '<span>ohne Marktwert</span>'
    : `<span class="${pct <= 80 ? 'ampel-g' : pct <= 110 ? 'ampel-y' : 'ampel-r'}">${pct} %</span>`;

const objektName = (im) =>
  [[im?.str, im?.nr].filter(Boolean).join(' '), im?.ort].filter(Boolean).join(', ') || im?.id;

/** Rangübersicht je Objekt. */
export function rangUebersichtHtml(immobilien, grundschulden) {
  const gsAlle = Array.isArray(grundschulden) ? grundschulden : [];
  const bloecke = (immobilien ?? [])
    .map((im) => {
      const gs = gsAlle
        .filter((g) => String(g?.immoId) === String(im?.id))
        .sort((a, b) => (parseInt(a?.rang, 10) || 99) - (parseInt(b?.rang, 10) || 99));
      if (!gs.length) return '';
      const a = objektAuslauf(im, gsAlle);
      const nominal = a.nominal || 0;
      const zeilen = gs
        .map((g) => {
          const kap = gsKapitalisiert(g);
          const anteil = nominal > 0 ? Math.round(((Number(g?.betrag) || 0) / nominal) * 100) : 0;
          const farbe = RANG_FARBE[parseInt(g?.rang, 10)] ?? '#64748b';
          return `<tr><td>${eh(g?.rang ? `${g.rang}. Rang` : 'ohne Rang')}</td><td>${eh(
            g?.glaeubigerName
          )}</td><td>${g?.typ === 'brief' ? 'Brief' : 'Buch'}</td><td>${fmt(g?.betrag)}</td><td>${fmt(
            kap.kapBetrag
          )}</td><td style="width:30%"><div class="balken"><span style="width:${anteil}%;background:${farbe}"></span></div>${anteil} % der Belastung</td></tr>`;
        })
        .join('');
      return `<div class="rang-obj"><h3>${eh(objektName(im))}</h3><div class="kpi">Marktwert ${fmt(
        im?.marktwert
      )} · nominal ${fmt(a.nominal)} · kapitalisiert ${fmt(a.kap)} · Auslauf nominal ${ampel(
        a.auslaufNom
      )} · kapitalisiert ${ampel(a.auslaufKap)}</div><table class="t wide"><tr><th>Rang</th><th>Gläubiger</th><th>Art</th><th>Nominal</th><th>kapitalisiert</th><th>Anteil</th></tr>${zeilen}</table></div>`;
    })
    .filter(Boolean);
  if (!bloecke.length) return '';

  return `<div><h2>Rangübersicht der Grundschulden je Objekt</h2><div class="hinweis">1. Rang wird bei Zwangsversteigerung zuerst bedient. „Kapitalisiert" = Grundschuld inkl. dinglichem Zins über mehrere Jahre und einmaliger Nebenleistung (§ 10 Abs. 1 Nr. 4 ZVG, bankabhängige Richtwerte). Auslauf-Ampel: bis 80 % grün, bis 110 % gelb, darüber rot.</div>${bloecke.join(
    ''
  )}</div>`;
}

/** SZE-Auswertung je Grundschuld inkl. gesicherter Darlehen. */
export function szeAuswertungHtml(immobilien, grundschulden, darlehen, paare) {
  const gsAlle = Array.isArray(grundschulden) ? grundschulden : [];
  if (!gsAlle.length) return '';
  const imName = (id) => objektName((immobilien ?? []).find((i) => String(i?.id) === String(id)));
  const dName = (d) =>
    [
      d?.geber,
      d?.vertragsnr || d?.darlehensnummer,
      d?.restschuldAktuell ? fmt(d.restschuldAktuell) : ''
    ]
      .filter(Boolean)
      .join(' · ');
  const weit = gsAlle.filter((g) => g?.szTyp === 'weit');
  const fehlt = gsAlle.filter((g) => g?.szVorhanden !== true);
  const zeilen = gsAlle
    .map((g) => {
      const ids = (paare ?? [])
        .filter((p) => String(p?.grundschuldId) === String(g?.id))
        .map((p) => String(p?.darlehenId));
      const ds = (darlehen ?? []).filter((d) => ids.includes(String(d?.id)));
      const fremd = ds.filter((d) => String(d?.immoId) !== String(g?.immoId)).length;
      const risiko = [];
      if (g?.szTyp === 'weit')
        risiko.push(
          'weite SZE: sichert alle Forderungen der Bank — Freigabe nur gegen Ablösung aller'
        );
      if (g?.szTyp === 'eng') risiko.push('enge SZE: nur das gesicherte Darlehen');
      if (g?.szVorhanden !== true) risiko.push('SZE-Dokument fehlt');
      if (fremd) risiko.push(`${fremd} Darlehen anderer Objekte mitbesichert`);
      if (g?.annahmen) risiko.push(`Annahme: ${g.annahmen}`);
      return `<tr><td>${eh(imName(g?.immoId))}</td><td>${eh(g?.glaeubigerName)}</td><td>${fmt(
        g?.betrag
      )}</td><td>${eh(g?.rang)}</td><td>${
        g?.szTyp === 'weit' ? 'weit' : g?.szTyp === 'eng' ? 'eng' : '–'
      }</td><td>${g?.szVorhanden === true ? 'ja' : 'nein'}</td><td>${
        g?.par800 ? 'ja' : 'nein'
      }</td><td>${ds.length ? ds.map((d) => eh(dName(d))).join('<br>') : '–'}</td><td>${eh(
        risiko.join('; ')
      )}</td></tr>`;
    })
    .join('');

  return `<div><h2>Sicherungszweckerklärungen — Auswertung</h2><div class="hinweis">${gsAlle.length} Grundschulden, davon ${weit.length} mit weiter Zweckerklärung; bei ${fehlt.length} liegt das SZE-Dokument nicht vor. Weite Zweckerklärungen verknüpfen die Objekte haftungsrechtlich (Cross-Collateral): Ein Verkauf oder eine Umschuldung eines Objekts setzt die Freigabe durch die Bank voraus.</div><table class="t wide"><tr><th>Objekt</th><th>Gläubiger</th><th>Betrag</th><th>Rang</th><th>SZE</th><th>liegt vor</th><th>§ 800 ZPO</th><th>gesicherte Darlehen</th><th>Bewertung / Hinweise</th></tr>${zeilen}</table></div>`;
}

/** Firmenverflechtung (Grafik) + Bewertung + Bürgschaften. */
export function firmenHtml(beteiligungen, verbindlichkeiten, inhaber) {
  const s = beteiligungsStruktur(beteiligungen, { inhaber, verbindlichkeiten });
  const firmen = s.knoten.filter((k) => k.typ === 'firma');
  if (!firmen.length) return '';
  const { svg } = beteiligungsGrafikSvg(s);
  const roh = (Array.isArray(beteiligungen) ? beteiligungen : []).reduce(
    (m, b) => ({ ...m, [String(b?.id)]: b }),
    {}
  );
  const zeilen = firmen
    .map((k) => {
      const b = roh[k.id] ?? {};
      return `<tr><td>${eh(k.titel)}<br><span style="color:#888">${eh(k.untertitel)}</span></td><td>${
        k.mittelbar ? eh(k.enthaltenIn) : 'direkt'
      }</td><td>${k.anteil === null ? 'offen' : eh(`${k.anteil} %`)}</td><td>${
        k.durchgerechnet === null ? 'offen' : eh(`${Math.round(k.durchgerechnet * 1000) / 10} %`)
      }</td><td>${eh(b.methode)}</td><td>${fmt(k.gesamtwert)}</td><td>${
        k.mittelbar ? 'in Mutter enthalten' : fmt(k.anteilswert)
      }</td><td>${k.buergschaft ? fmt(k.buergschaft.summe) : '–'}</td><td>${eh(b.produkt)}</td></tr>`;
    })
    .join('');
  const bue = (Array.isArray(verbindlichkeiten) ? verbindlichkeiten : []).filter(
    (v) => v?.typ === 'bue' || (v?.typ === 'av' && /bürgschaft/i.test(String(v?.bezeichnung ?? '')))
  );
  const bueHtml = bue.length
    ? `<h3 style="margin-top:4mm">Bürgschaften (Eventualverbindlichkeiten)</h3><table class="t wide"><tr><th>Gläubiger</th><th>Hauptschuldner</th><th>Betrag</th><th>Art / Umfang</th><th>unterschrieben</th><th>Bemerkung</th></tr>${bue
        .map(
          (v) =>
            `<tr><td>${eh(v?.glaeubiger)}</td><td>${eh(v?.hauptschuldner)}</td><td>${fmt(
              v?.darlehensbetrag
            )}</td><td>${eh([v?.buergschaftsart, v?.umfang].filter(Boolean).join(', '))}</td><td>${
              v?.unterschrieben === true ? 'ja' : v?.unterschrieben === false ? 'nein' : '–'
            }</td><td>${eh(v?.bezeichnung)}</td></tr>`
        )
        .join('')}<tr class="sum"><td colspan="2">Summe Bürgschaften</td><td>${fmt(
        bue.reduce((x, v) => x + (Number(v?.darlehensbetrag) || 0), 0)
      )}</td><td colspan="3">zählt nicht in den Passiva, solange nicht in Anspruch genommen</td></tr></table>`
    : '';

  return `<div><h2>Firmenverflechtung &amp; Bewertung</h2><div class="firmen-svg">${svg}</div><table class="t wide"><tr><th>Firma</th><th>gehalten über</th><th>Anteil Halter</th><th>durchgerechnet</th><th>Methode</th><th>Firmenwert</th><th>Anteilswert (Bilanz)</th><th>Bürgschaften</th><th>Bewertung / Bemerkung</th></tr>${zeilen}</table><div class="hinweis">Mittelbar gehaltene Firmen stecken im Wert ihrer Mutter und werden in der Bilanz nicht zusätzlich angesetzt. Summe Anteilswerte (Bilanz): ${euro(
    firmen.filter((k) => !k.mittelbar).reduce((x, k) => x + (k.anteilswert ?? 0), 0)
  )}.</div>${bueHtml}</div>`;
}
