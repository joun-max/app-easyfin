// Portiert aus easyhypo: lib/bibi/logoDomains.ts (Daten + Logik 1:1, Typen entfernt).
/**
 * Name → offizielle Domain (kuratiert) für den Logo-Lookup per Anbietername.
 *
 * Wird vom Logo-Endpunkt (/api/bibi/banken/logo?name=…) genutzt, wenn weder ein
 * BibiBank-Datensatz noch der Gesellschaften-Katalog eine `domain` liefert.
 * Ergänzt die Domains der 6 Blanko-Anbieter + 13 Bausparkassen (BSK) sowie
 * gängige Versicherer/Banken — bewusst klein gehalten und konservativ
 * (lieber Platzhalter als falsches Logo).
 *
 * Schlüssel = name.toLowerCase().trim(). Lookup ist zusätzlich fuzzy
 * (Teilstring-Match), damit Namensvarianten wie "LBS Hessen-Thüringen"
 * oder "Wüstenrot Bausparkasse AG" auf die Basis-Domain abgebildet werden.
 */

const DOMAINS = {
  // ── Blanko-Anbieter (easymod) ───────────────────────────────────────
  'alte leipziger': 'alte-leipziger.de',
  wüstenrot: 'wuestenrot.de',
  wuestenrot: 'wuestenrot.de',
  'signal iduna': 'signal-iduna.de',
  'signal-iduna': 'signal-iduna.de',
  bhw: 'bhw.de',
  'bhw bausparkasse': 'bhw.de',
  // ── Bausparkassen (BSK) ─────────────────────────────────────────────
  // LBS-Gruppe: nach den Fusionen 2023 noch 5 Institute, alle Web-Auftritte
  // laufen zentral ueber lbs.de (regionale Domains leiten dorthin um) → das
  // Favicon ist fuer alle die rote LBS-Bildmarke. Stand 2026-06-27.
  lbs: 'lbs.de',
  'lbs hessen-thüringen': 'lbs.de',
  'lbs hessen-thueringen': 'lbs.de',
  'lbs ht': 'lbs.de',
  'lbs nordost': 'lbs.de',
  'lbs nordwest': 'lbs.de',
  'lbs saar': 'lbs.de',
  'lbs süd': 'lbs.de',
  'lbs sued': 'lbs.de',
  // Historische Vorgaenger-Institute (vor Fusion 2023) → Gruppen-Domain lbs.de.
  'lbs west': 'lbs.de',
  'lbs nord': 'lbs.de',
  'lbs bayern': 'lbs.de',
  'lbs bayerische landesbausparkasse': 'lbs.de',
  'lbs südwest': 'lbs.de',
  'lbs suedwest': 'lbs.de',
  'lbs ost': 'lbs.de',
  'lbs ostdeutsche landesbausparkasse': 'lbs.de',
  'lbs schleswig-holstein-hamburg': 'lbs.de',
  'lbs norddeutsche landesbausparkasse': 'lbs.de',
  'schwäbisch hall': 'schwaebisch-hall.de',
  'schwaebisch hall': 'schwaebisch-hall.de',
  'bausparkasse schwäbisch hall': 'schwaebisch-hall.de',
  'debeka bausparkasse': 'debeka.de',
  'bausparkasse mainz': 'bkm.de',
  'bkm bausparen': 'bkm.de',
  'deutsche bausparkasse badenia': 'badenia.de',
  badenia: 'badenia.de',
  'start bausparkasse': 'start-bausparkasse.de',
  // ── Versicherer / Banken (häufige Anbieter) ─────────────────────────
  allianz: 'allianz.de',
  axa: 'axa.de',
  debeka: 'debeka.de',
  ergo: 'ergo.de',
  generali: 'generali.de',
  'huk-coburg': 'huk.de',
  'r+v': 'ruv.de',
  zurich: 'zurich.de',
  concordia: 'concordia.de',
  continentale: 'continentale.de',
  gothaer: 'gothaer.de',
  hdi: 'hdi.de',
  lvm: 'lvm.de',
  vhv: 'vhv.de',
  württembergische: 'wuerttembergische.de',
  wuerttembergische: 'wuerttembergische.de',
  barmenia: 'barmenia.de',
  hallesche: 'hallesche.de',
  nürnberger: 'nuernberger.de',
  nuernberger: 'nuernberger.de',
  'die bayerische': 'diebayerische.de',
  'volkswohl bund': 'volkswohl-bund.de',
  universa: 'universa.de',
  ing: 'ing.de',
  'ing-diba': 'ing.de',
  commerzbank: 'commerzbank.de',
  'deutsche bank': 'deutsche-bank.de',
  hypovereinsbank: 'hypovereinsbank.de',
  'dsl bank': 'dslbank.de',
  santander: 'santander.de',
  'degussa bank': 'degussa-bank.de',
  'psd bank': 'psd-bank.de',
  apobank: 'apobank.de',
  'münchener hypothekenbank': 'muenchenerhyp.de',
  'muenchener hypothekenbank': 'muenchenerhyp.de',
  'dz hyp': 'dzhyp.de'
};

/**
 * Name → lokal hinterlegtes Marken-SVG unter /public.
 *
 * Nur für Anbieter, bei denen der Favicon-Weg nachweislich NICHT trägt. Der
 * Google-Favicon-Dienst (google.com/s2/favicons) beantwortet santander.de mit
 * 404 — ebenso www.santander.de, santander-bank.de und santanderbank.de —,
 * während ing.de, commerzbank.de, allianz.de und lbs.de dort 200 liefern
 * (geprüft 06.08.2026). Ohne Eintrag hier fällt Santander in Bibi bis auf den
 * Initialen-Platzhalter durch.
 *
 * Diese Karte hat im Logo-Endpunkt Vorrang vor JEDER Favicon-Umleitung: ein
 * kuratiertes Marken-SVG ist einem Favicon immer überlegen. Nur das explizit
 * gepflegte BibiBank.logoUrl schlägt sie noch.
 *
 * Bewusst klein halten — jeder Eintrag ist ein Asset, das gepflegt werden muss.
 * Schlüssel = name.toLowerCase().trim(), Lookup fuzzy wie bei DOMAINS.
 */
const DATEIEN = {
  santander: '/bibi/logos/santander.svg'
};

/**
 * Längster passender Wert einer Karte (exakter Schlüssel vor Teilstring).
 * Schlüssel unter 4 Zeichen werden beim Teilstring-Match übersprungen, damit
 * Kürzel nicht mitten in fremde Namen hineintreffen.
 * @param {Record<string,string>} karte
 * @param {string} name
 * @returns {string}
 */
function trefferIn(karte, name) {
  const key = (name || '').toLowerCase().trim();
  if (!key) return '';
  if (karte[key]) return karte[key];
  let best = '';
  let bestLen = 0;
  for (const k of Object.keys(karte)) {
    if (k.length >= 4 && k.length > bestLen && key.includes(k)) {
      best = karte[k];
      bestLen = k.length;
    }
  }

  return best;
}

/**
 * Offizielle Domain zu einem Anbieternamen ermitteln (oder '' wenn unbekannt).
 * Erst exakter Schlüssel, dann konservativer Teilstring-Match (längster
 * passender Schlüssel gewinnt, um Fehlzuordnungen zu vermeiden).
 * @param {string} name
 * @returns {string}
 */
export function domainFuerName(name) {
  return trefferIn(DOMAINS, name);
}

/**
 * Lokal hinterlegtes Marken-SVG zu einem Anbieternamen (oder '' wenn keins).
 * @param {string} name
 * @returns {string}
 */
export function logoDateiFuerName(name) {
  return trefferIn(DATEIEN, name);
}

export const LOGO_DOMAINS = DOMAINS;
export const LOGO_DATEIEN = DATEIEN;

/**
 * Verbund-/Gruppendomain als LETZTER Rückfall vor dem Initialen-Platzhalter.
 *
 * Grund (Martin 18.08.2026: „banklogos werden in easydocs nicht angezeigt"):
 * Die Auflösungskette endete für Regionalinstitute im Nichts. In der Kartei
 * haben 2.261 Banken nur 562 eine `domain` und KEINE ein `logoUrl` — bei den
 * 264 Sparkassen sind es 17. „Sparkasse Hanau" (EP2-Anbietername des Falls)
 * hat weder Domain noch Logo, steht in keiner kuratierten Karte → Platzhalter
 * „SH". Dasselbe gilt für praktisch jede Sparkasse und Volksbank.
 *
 * Fachlich ist das Verbundlogo hier die richtige Antwort und kein Notnagel:
 * Sparkassen führen alle dasselbe rote S, Volksbanken/Raiffeisenbanken das
 * VR-Zeichen — das Institut unterscheidet nur der Namenszusatz, der ohnehin
 * daneben steht. Geraten wird weiterhin NICHTS: keine erfundene Instituts-
 * domain (Gefahr eines fremden Logos), nur die vier belegten Verbunddomains.
 *
 * Reihenfolge beachtet: PSD/Sparda vor der Kategorie, weil beide in der Kartei
 * unter „Volksbanken" geführt werden, aber eigene Marken sind. Bausparkassen
 * sind KEINE Sparkassen-Finanzgruppe — sonst trüge „Bausparkasse Mainz"
 * fälschlich das rote Sparkassen-S.
 *
 * @param {string} name Anbietername (z. B. aus Europace)
 * @param {string} [kategorie] BibiBank-Kategorie, falls ein Datensatz vorliegt
 * @returns {string} Verbunddomain oder ''
 */
export function gruppenDomainFuerName(name, kategorie = '') {
  const n = String(name || '').toLowerCase();
  const k = String(kategorie || '').toLowerCase();

  // Bausparkassen zuerst aussortieren ('sparkasse' steckt in 'Bausparkasse').
  if (k === 'bausparkassen') return '';
  if (
    /bauspar|\blbs\b|schwäbisch hall|schwaebisch hall|\bbhw\b|wüstenrot|wuestenrot|\bbkm\b/.test(n)
  ) {
    return '';
  }

  // Eigene Marken innerhalb der Genossenschaftsgruppe.
  if (/\bpsd\b/.test(n)) return 'psd-bank.de';
  if (/sparda/.test(n)) return 'sparda.de';

  // Sparkassen-Finanzgruppe: 'Spk …' ist die in der Kartei übliche Kurzform.
  if (k === 'sparkassen' || /sparkasse|\bspk\b|\bnaspa\b|\bhaspa\b/.test(n)) return 'sparkasse.de';

  // Genossenschaftliche FinanzGruppe.
  if (
    k === 'volksbanken' ||
    /volksbank|raiffeisen|vr[\s-]?bank|\bvb\b|teilhaber|verbundbank|genossensch/.test(n)
  ) {
    return 'vr.de';
  }

  return '';
}
