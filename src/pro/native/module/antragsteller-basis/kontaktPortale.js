// ─────────────────────────────────────────────────────────────────────────────
// „Weitere Kontaktmöglichkeit" — Portalkatalog und Datenhaltung.
// Original: easybaufi-workflow.html
//   • SM_PORTALE ................. Z. 10338–10350
//   • smSuche() .................. Z. 10351–10362
//   • smLinkFuer() ............... Z. 10366–10373
//   • smParse()/smListeHtml() .... Z. 10378–10404
//   • smHinzufuegen/-Entfernen ... Z. 10405–10426
//   • Arten-Select (14 Arten) .... Z. 3358–3367
// Datenhaltung bleibt rückwärtskompatibel der String „Art: Wert · Art: Wert".
// ─────────────────────────────────────────────────────────────────────────────

export const KONTAKT_ARTEN = [
  'Mobil dienstlich',
  'WhatsApp',
  'Telegram',
  'LinkedIn',
  'Xing',
  'Instagram',
  'Facebook',
  'TikTok',
  'X (Twitter)',
  'YouTube',
  'Snapchat',
  'Pinterest',
  'Website',
  'Sonstiges'
];

export const SM_PORTALE = {
  WhatsApp: { profil: (w) => 'https://wa.me/' + w.replace(/\D/g, '') },
  Telegram: { profil: (w) => 'https://t.me/' + w.replace(/^@/, '') },
  LinkedIn: {
    basis: 'https://www.linkedin.com/in/',
    suche: (q) =>
      'https://www.linkedin.com/search/results/people/?keywords=' + encodeURIComponent(q)
  },
  Xing: {
    basis: 'https://www.xing.com/profile/',
    suche: (q) => 'https://www.xing.com/search/members?keywords=' + encodeURIComponent(q)
  },
  Instagram: {
    basis: 'https://www.instagram.com/',
    suche: (q) => 'https://www.google.com/search?q=' + encodeURIComponent(q + ' site:instagram.com')
  },
  Facebook: {
    basis: 'https://www.facebook.com/',
    suche: (q) => 'https://www.facebook.com/search/people/?q=' + encodeURIComponent(q)
  },
  TikTok: {
    basis: 'https://www.tiktok.com/@',
    suche: (q) => 'https://www.tiktok.com/search/user?q=' + encodeURIComponent(q)
  },
  'X (Twitter)': {
    basis: 'https://x.com/',
    suche: (q) => 'https://x.com/search?q=' + encodeURIComponent(q) + '&f=user'
  },
  YouTube: {
    basis: 'https://www.youtube.com/@',
    suche: (q) => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q)
  },
  Snapchat: {
    basis: 'https://www.snapchat.com/add/',
    suche: (q) => 'https://www.google.com/search?q=' + encodeURIComponent(q + ' site:snapchat.com')
  },
  Pinterest: {
    basis: 'https://www.pinterest.de/',
    suche: (q) => 'https://www.pinterest.de/search/users/?q=' + encodeURIComponent(q)
  }
};

// Nur ECHTE Profil-URLs — Such-URLs werden bewusst nicht als Link gespeichert.
export function smLinkFuer(art, wert) {
  const w = String(wert || '').trim();
  if (/^https?:\/\//i.test(w)) return w;
  const portal = SM_PORTALE[art];
  if (portal && portal.profil && w) return portal.profil(w);
  if (portal && portal.basis && w) return portal.basis + w.replace(/^@/, '');

  return '';
}

// Öffnungs-Reihenfolge exakt wie smSuche(): fertiger Link → profil() →
// basis+handle → Personensuche → Google-Fallback. '' = nichts zu öffnen.
export function smSuchUrl(art, wert, name) {
  const w = String(wert || '').trim();
  const n = String(name || '').trim();
  const portal = SM_PORTALE[art];
  if (/^https?:\/\//i.test(w)) return w;
  if (portal && portal.profil && w) return portal.profil(w);
  if (portal && portal.basis && w) return portal.basis + w.replace(/^@/, '');
  if (portal && portal.suche && (w || n)) return portal.suche(w || n);
  if (w || n) return 'https://www.google.com/search?q=' + encodeURIComponent((w || n) + ' ' + art);

  return '';
}

export function smParse(str) {
  return String(str || '')
    .split(' · ')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => {
      const i = s.indexOf(': ');

      return i > 0 ? { art: s.slice(0, i), wert: s.slice(i + 2) } : { art: 'Sonstiges', wert: s };
    });
}

export function smSerialisieren(eintraege) {
  return (eintraege || []).map((e) => `${e.art}: ${e.wert}`).join(' · ');
}

export function smHinzufuegen(str, art, wert) {
  const eintraege = smParse(str);
  eintraege.push({ art, wert: String(wert).trim() });

  return smSerialisieren(eintraege);
}

export function smEntfernen(str, index) {
  const eintraege = smParse(str);
  eintraege.splice(index, 1);

  return smSerialisieren(eintraege);
}


export function atMoreContact(eintraege) {
  return (eintraege || []).map((e) => ({
    '@type': e['@type'] ?? e.art,
    value: e.value ?? e.wert
  }));
}

export function atMoreContactAdd(str, art, wert) {
  const eintraege = str || [];

  const neuerEintrag = {
    '@type': art,
    value: String(wert).trim()
  };

  eintraege.push(neuerEintrag);

  return atMoreContact(eintraege);
}

export function atMoreContactP(str, index) {
  const eintraege = str || [];

  eintraege.splice(index, 1);

  return atMoreContact(eintraege);
}
