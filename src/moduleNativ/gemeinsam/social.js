// ─────────────────────────────────────────────────────────────────────────────
// Social-Media-Profile — Plattform-Definitionen + URL-Parsing + Suchlinks.
//
// Port aus easyhypo-cowork/lib/social.ts (Stufe 1, 20.08.2026). REINE
// String-Funktionen ohne Imports → nutzbar im Frontend (Kundenakte,
// CustomerMenu, Vermittlerprofil) UND serverseitig (API-Routen) UND in den
// Assertions-Skripten (Muster bereiche.js/einrichtungAnker.js).
//
// WICHTIG (Konzept Stufe 1): Kontaktanfragen/Follows lassen sich über keine
// offizielle Plattform-API automatisieren (LinkedIn Invitations-API nur für
// zugelassene Partner; Meta/XING gar nicht). Deshalb liefert dieses Modul
// Deeplinks für den Ein-Klick-Workflow des Vermittlers — kein Bot, kein
// AGB-Verstoß, kein Sperrrisiko für die Vermittler-Accounts.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * @typedef {'linkedin'|'xing'|'instagram'|'facebook'|'tiktok'|'youtube'} SocialKey
 * @typedef {SocialKey|'sonstige'} SocialPlattform
 */

/**
 * Die sechs gepflegten Plattformen. `badge` ist das Kurzzeichen für das ECKIGE
 * Badge (EasyFin-Design: keine Kreis-Avatare, Radius 4–6 px), `farbe` die
 * Markenfarbe, `profilBasis` macht aus einem nackten Handle eine Profil-URL.
 */
export const SOCIAL_PLATTFORMEN = [
  {
    key: 'linkedin',
    // Offizielles Marken-Icon (Iconify); `badge` bleibt der Text-Fallback.
    icon: 'tabler:brand-linkedin',
    label: 'LinkedIn',
    badge: 'in',
    farbe: '#0A66C2',
    profilBasis: 'https://www.linkedin.com/in/',
    platzhalter: 'https://www.linkedin.com/in/…'
  },
  {
    key: 'xing',
    icon: 'tabler:brand-xing',
    label: 'XING',
    badge: 'X',
    farbe: '#006567',
    profilBasis: 'https://www.xing.com/profile/',
    platzhalter: 'https://www.xing.com/profile/…'
  },
  {
    key: 'instagram',
    icon: 'tabler:brand-instagram',
    label: 'Instagram',
    badge: 'IG',
    farbe: '#C13584',
    profilBasis: 'https://www.instagram.com/',
    platzhalter: 'https://www.instagram.com/…'
  },
  {
    key: 'facebook',
    icon: 'tabler:brand-facebook',
    label: 'Facebook',
    badge: 'f',
    farbe: '#1877F2',
    profilBasis: 'https://www.facebook.com/',
    platzhalter: 'https://www.facebook.com/…'
  },
  {
    key: 'tiktok',
    icon: 'tabler:brand-tiktok',
    label: 'TikTok',
    badge: 'TT',
    farbe: '#111111',
    profilBasis: 'https://www.tiktok.com/@',
    platzhalter: 'https://www.tiktok.com/@…'
  },
  {
    key: 'youtube',
    icon: 'tabler:brand-youtube',
    label: 'YouTube',
    badge: 'YT',
    farbe: '#FF0000',
    profilBasis: 'https://www.youtube.com/@',
    platzhalter: 'https://www.youtube.com/@…'
  },
  // X + Snapchat nachgerüstet (Martin, 21.08.2026). Bewusst HINTEN angehängt —
  // die Reihenfolge ist Anzeige-Reihenfolge in Profilen/Badges und bleibt für
  // Bestandsdaten stabil. XING (petrol) und X (schwarz) teilen sich das
  // Kurzzeichen „X" — die Markenfarbe unterscheidet, Tooltips/Labels nennen
  // den Namen.
  {
    key: 'x',
    icon: 'tabler:brand-x',
    label: 'X (Twitter)',
    badge: 'X',
    farbe: '#000000',
    profilBasis: 'https://x.com/',
    platzhalter: 'https://x.com/…'
  },
  {
    // Snapchat-Gelb braucht DUNKLE Badge-Schrift — `textFarbe` überschreibt
    // das weiße Standard-Kurzzeichen (alle Render-Stellen: textFarbe ?? '#fff').
    key: 'snapchat',
    icon: 'tabler:brand-snapchat',
    label: 'Snapchat',
    badge: 'SC',
    farbe: '#FFFC00',
    textFarbe: '#111111',
    profilBasis: 'https://www.snapchat.com/add/',
    platzhalter: 'https://www.snapchat.com/add/…'
  }
];

export const SOCIAL_KEYS = SOCIAL_PLATTFORMEN.map((p) => p.key);

/** @param {string} key @returns {(typeof SOCIAL_PLATTFORMEN)[number]|undefined} */
export function plattformDef(key) {
  return SOCIAL_PLATTFORMEN.find((p) => p.key === key);
}

/** Pfadsegmente, die auf Instagram/Facebook KEINE Profile sind. */
const KEINE_PROFILE = new Set([
  'p',
  'reel',
  'reels',
  'explore',
  'stories',
  'share',
  'accounts',
  'watch',
  'groups',
  'events',
  'pages',
  'marketplace',
  'search',
  'login',
  'legal',
  'help',
  'hashtag',
  'directory',
  'public'
]);

/** Reservierte X-Pfade, die keine Nutzerprofile sind (x.com/<handle>-Schema). */
const X_KEINE_PROFILE = new Set([
  'home',
  'explore',
  'search',
  'notifications',
  'messages',
  'i',
  'settings',
  'login',
  'signup',
  'share',
  'intent',
  'hashtag',
  'compose',
  'tos',
  'privacy',
  'about',
  'jobs',
  'download'
]);

/**
 * Beliebige eingefügte Profil-URL → { plattform, handle, url } (kanonisch).
 * Erkennt LinkedIn (/in/, /company/), XING (/profile/), Instagram, Facebook
 * (inkl. profile.php?id=…), TikTok (/@…), YouTube (/@…, /channel/, /c/, /user/).
 * Unbekannte Hosts werden als „sonstige" akzeptiert (Handle = Hostname).
 * Liefert null bei offensichtlich unbrauchbarer Eingabe — Such-/Feed-/Post-URLs
 * und fremde Schemata (ftp:, mailto:, javascript: …) werden abgelehnt.
 *
 * @param {string} eingabe
 * @returns {{plattform: SocialPlattform, handle: string, url: string}|null}
 */
export function parseSocialUrl(eingabe) {
  let s = String(eingabe ?? '').trim();
  if (!s) return null;
  if (!/^https?:\/\//i.test(s)) {
    if (/^[a-z][a-z0-9+.-]*:/i.test(s)) return null; // fremdes Schema
    if (!s.includes('.')) return null; // nackter Handle ohne Plattform-Kontext

    s = `https://${s}`;
  }
  let u;
  try {
    u = new URL(s);
  } catch {
    return null;
  }
  if (!/^https?:$/.test(u.protocol)) return null;
  const host = u.hostname
    .toLowerCase()
    .replace(/^www\./, '')
    .replace(/^m\./, '')
    .replace(/^mobile\./, '')
    .replace(/^de\./, '');
  const segmente = u.pathname
    .split('/')
    .filter(Boolean)
    .map((x) => decodeURIComponent(x));
  const s0 = segmente[0] ?? '';
  const s1 = segmente[1] ?? '';
  const sauber = (h) => h.replace(/^@/, '').replace(/\/$/, '');

  if (host === 'linkedin.com') {
    if ((s0 === 'in' || s0 === 'company' || s0 === 'school') && s1) {
      const h = sauber(s1);

      return {
        plattform: 'linkedin',
        handle: h,
        url: `https://www.linkedin.com/${s0}/${encodeURIComponent(h)}`
      };
    }

    return null; // Such-/Feed-URLs nicht als Profil verknüpfen
  }
  if (host === 'xing.com') {
    if (s0 === 'profile' && s1) {
      const h = sauber(s1);

      return {
        plattform: 'xing',
        handle: h,
        url: `https://www.xing.com/profile/${encodeURIComponent(h)}`
      };
    }
    if (s0 === 'pages' && s1) {
      const h = sauber(s1);

      return {
        plattform: 'xing',
        handle: h,
        url: `https://www.xing.com/pages/${encodeURIComponent(h)}`
      };
    }

    return null;
  }
  if (host === 'instagram.com') {
    if (!s0 || KEINE_PROFILE.has(s0.toLowerCase())) return null;
    const h = sauber(s0);

    return {
      plattform: 'instagram',
      handle: h,
      url: `https://www.instagram.com/${encodeURIComponent(h)}/`
    };
  }
  if (host === 'facebook.com') {
    if (s0 === 'profile.php') {
      const id = u.searchParams.get('id') ?? '';
      if (!/^\d+$/.test(id)) return null;

      return {
        plattform: 'facebook',
        handle: `id ${id}`,
        url: `https://www.facebook.com/profile.php?id=${id}`
      };
    }
    if (!s0 || KEINE_PROFILE.has(s0.toLowerCase())) return null;
    const h = sauber(s0);

    return {
      plattform: 'facebook',
      handle: h,
      url: `https://www.facebook.com/${encodeURIComponent(h)}`
    };
  }
  if (host === 'tiktok.com') {
    if (!s0.startsWith('@')) return null;
    const h = sauber(s0);

    return {
      plattform: 'tiktok',
      handle: h,
      url: `https://www.tiktok.com/@${encodeURIComponent(h)}`
    };
  }
  if (host === 'youtube.com') {
    if (s0.startsWith('@')) {
      const h = sauber(s0);

      return {
        plattform: 'youtube',
        handle: h,
        url: `https://www.youtube.com/@${encodeURIComponent(h)}`
      };
    }
    if ((s0 === 'channel' || s0 === 'c' || s0 === 'user') && s1) {
      const h = sauber(s1);

      return {
        plattform: 'youtube',
        handle: h,
        url: `https://www.youtube.com/${s0}/${encodeURIComponent(h)}`
      };
    }

    return null;
  }
  if (host === 'x.com' || host === 'twitter.com') {
    // Profile liegen direkt unter dem Handle (x.com/<handle>); Status-/Unter-
    // seiten (…/status/…, …/with_replies) führen ZUM Profil aus s0. Legacy-
    // twitter.com wird auf x.com kanonisiert.
    if (!s0 || X_KEINE_PROFILE.has(s0.toLowerCase())) return null;
    const h = sauber(s0);

    return { plattform: 'x', handle: h, url: `https://x.com/${encodeURIComponent(h)}` };
  }
  if (host === 'snapchat.com') {
    // Add-Link ist das universelle Profilformat; das neuere Web-Profil
    // (snapchat.com/@handle) wird darauf kanonisiert.
    if (s0 === 'add' && s1) {
      const h = sauber(s1);

      return {
        plattform: 'snapchat',
        handle: h,
        url: `https://www.snapchat.com/add/${encodeURIComponent(h)}`
      };
    }
    if (s0.startsWith('@')) {
      const h = sauber(s0);

      return {
        plattform: 'snapchat',
        handle: h,
        url: `https://www.snapchat.com/add/${encodeURIComponent(h)}`
      };
    }

    return null;
  }
  // Unbekannter Host: als „sonstige" mitnehmen (z. B. persönliche Website/Linktree)
  if (!host.includes('.')) return null;

  return { plattform: 'sonstige', handle: host, url: u.href };
}

/**
 * Vorbefüllte Personensuchen je Plattform (Stufe-1-Suche ohne externe API):
 * öffnet die Trefferliste der Plattform bzw. eine site:-Google-Suche —
 * der Vermittler wählt den Treffer selbst aus und fügt die Profil-URL ein.
 *
 * @param {{vorname?:string, nachname?:string, ort?:string, arbeitgeber?:string, firmenname?:string}} person
 * @returns {Array<{key:string, label:string, url:string}>}
 */
export function socialSuchLinks(person) {
  const name =
    [person.vorname, person.nachname].filter(Boolean).join(' ').trim() ||
    String(person.firmenname ?? '').trim();
  if (!name) return [];
  const ort = String(person.ort ?? '').trim();
  const enc = encodeURIComponent;
  const nameOrt = [name, ort].filter(Boolean).join(' ');
  const links = [
    {
      key: 'linkedin',
      label: 'LinkedIn-Suche',
      url: `https://www.linkedin.com/search/results/people/?keywords=${enc(nameOrt)}`
    },
    {
      key: 'xing',
      label: 'XING-Suche',
      url: `https://www.xing.com/search/members?keywords=${enc(nameOrt)}`
    },
    {
      key: 'instagram',
      label: 'Instagram (via Google)',
      url: `https://www.google.com/search?q=${enc(`site:instagram.com "${name}"${ort ? ` ${ort}` : ''}`)}`
    },
    {
      key: 'facebook',
      label: 'Facebook-Suche',
      url: `https://www.facebook.com/search/people/?q=${enc(nameOrt)}`
    },
    {
      // f=user = Personen-Reiter der X-Suche.
      key: 'x',
      label: 'X-Suche',
      url: `https://x.com/search?q=${enc(nameOrt)}&f=user`
    },
    {
      // Snapchat hat keine öffentliche Web-Personensuche — wie Instagram über
      // eine site:-Google-Suche.
      key: 'snapchat',
      label: 'Snapchat (via Google)',
      url: `https://www.google.com/search?q=${enc(`site:snapchat.com "${name}"${ort ? ` ${ort}` : ''}`)}`
    },
    {
      key: 'google',
      label: 'Google (alle Profile)',
      url: `https://www.google.com/search?q=${enc(
        `"${name}"${ort ? ` ${ort}` : ''} (site:linkedin.com/in OR site:xing.com/profile OR site:instagram.com OR site:facebook.com OR site:x.com OR site:snapchat.com)`
      )}`
    }
  ];
  if (person.arbeitgeber) {
    links.splice(1, 0, {
      key: 'linkedin-ag',
      label: 'LinkedIn + Arbeitgeber',
      url: `https://www.linkedin.com/search/results/people/?keywords=${enc(`${name} ${person.arbeitgeber}`)}`
    });
  }

  return links;
}

/**
 * Vermittler-Eingabe je Plattform normalisieren: nackte Handles werden zur
 * Profil-URL der Plattform, URLs werden validiert und kanonisiert; '' bleibt ''.
 * Unbrauchbares wird verworfen (→ ''), damit nie kaputte Links gespeichert werden.
 *
 * @param {SocialKey} key
 * @param {string} wert
 * @returns {string}
 */
export function normalisiereSocialEingabe(key, wert) {
  const s = String(wert ?? '').trim();
  if (!s) return '';
  const def = plattformDef(key);
  if (!def) return '';
  // Führendes „@" heißt IMMER Handle — auch mit Punkt („@max.muster" ist auf
  // Instagram/TikTok üblich). Verbesserung gegenüber dem cowork-Original, das
  // solche Handles fälschlich als URL parste und verwarf (Fund der
  // Suite-Assertions 20.08.2026).
  if (s.startsWith('@') || (!s.includes('.') && !s.includes('/'))) {
    const handle = s.replace(/^@/, '');

    return handle && !handle.includes('/') ? `${def.profilBasis}${encodeURIComponent(handle)}` : '';
  }
  const p = parseSocialUrl(s);
  if (p && p.plattform === key) return p.url;

  // URL einer anderen/unbekannten Plattform im falschen Feld → nicht übernehmen
  return '';
}

/**
 * Objekt { linkedin, xing, … } feldweise normalisieren; nur bekannte Keys,
 * max. 300 Zeichen je Wert. Liefert IMMER alle sechs Keys (leer = '').
 *
 * @param {unknown} roh
 * @returns {Record<SocialKey, string>}
 */
export function normalisiereSocialObjekt(roh) {
  const quelle = roh && typeof roh === 'object' && !Array.isArray(roh) ? roh : {};
  const out = {};
  for (const key of SOCIAL_KEYS) {
    const wert = typeof quelle[key] === 'string' ? quelle[key].slice(0, 300) : '';
    out[key] = normalisiereSocialEingabe(key, wert);
  }

  return out;
}

/**
 * Gravatar-URL zur E-Mail (offizieller Avatar-Dienst; SHA-256 des getrimmten,
 * kleingeschriebenen Werts). Der Hash selbst wird serverseitig gebildet
 * (Node crypto) — hier nur der URL-Bauplan.
 *
 * @param {string} hashHex
 * @param {number} [size]
 */
export function gravatarUrlAusHash(hashHex, size = 256) {
  return `https://www.gravatar.com/avatar/${hashHex}?s=${size}&d=404`;
}

// ─────────────────────────────────────────────────────────────────────────────
// Abbildung Suite ↔ Shivs SocialLinkSchema (Beschluss B „Profilfelder",
// 02.09.2026). Reine Abbildungsfunktionen — keine DB, kein Netz — hier, weil
// diese Datei schon der gemeinsame Ort für parseSocialUrl ist und von
// scripts/socialAssertions.mjs direkt importiert wird.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Shivs Enum aus easyfin-core-src/src/db/models/subSchema/SocialLink.ts
 * ('@type': FACEBOOK|LINKEDIN|X|XING|INSTAGRAM). Plattformen der Suite ohne
 * Entsprechung (tiktok, youtube, snapchat, sonstige) haben BEWUSST keinen
 * Eintrag — sie werden nie in socialLinks geschrieben, sondern leben nur in
 * der Suite-Collection profilabgleichs.
 */
export const SOCIAL_TYP_JE_PLATTFORM = {
  facebook: 'FACEBOOK',
  linkedin: 'LINKEDIN',
  x: 'X',
  xing: 'XING',
  instagram: 'INSTAGRAM'
};

export const socialTypVonPlattform = (p) => SOCIAL_TYP_JE_PLATTFORM[String(p ?? '')] ?? '';

export function plattformVonSocialTyp(typ) {
  const t = String(typ ?? '').toUpperCase();

  return Object.keys(SOCIAL_TYP_JE_PLATTFORM).find((k) => SOCIAL_TYP_JE_PLATTFORM[k] === t) ?? '';
}

/**
 * Suite-Eintrag → Shivs SocialLink. Gibt NUR die fünf Schemafelder zurück;
 * null, wenn die Plattform nicht in seinem Enum steht. `alt` = der bisherige
 * Eintrag desselben url, damit isPrimary/verified erhalten bleiben (die Suite
 * erfindet diese beiden Werte nicht).
 */
export function alsSocialLink(eintrag, alt = null) {
  const typ = socialTypVonPlattform(eintrag?.plattform);
  if (!typ) return null;

  return {
    '@type': typ,
    url: String(eintrag?.url ?? ''),
    username: String(eintrag?.handle ?? ''),
    isPrimary: Boolean(alt?.isPrimary ?? false),
    verified: Boolean(alt?.verified ?? false)
  };
}

/**
 * Shivs socialLinks DOPPELT indizieren: unter der GESPEICHERTEN url und unter
 * der KANONISCHEN (parseSocialUrl). Befund 02.09.2026: Shivs Oberfläche
 * speichert z. B. 'https://linkedin.com/in/Max' oder 'https://de.linkedin.com/
 * in/max', die Suite arbeitet mit 'https://www.linkedin.com/in/Max' — ein
 * Lookup nur über die gespeicherte Form griff ins Leere, und alsSocialLink
 * setzte isPrimary/verified auf false zurück. Gespeicherte Form gewinnt bei
 * Gleichstand (zweiter Durchlauf überschreibt die Alias-Einträge).
 */
export function socialLinksIndex(socialLinks) {
  const liste = (Array.isArray(socialLinks) ? socialLinks : []).filter((l) => String(l?.url ?? ''));
  const map = new Map();
  for (const l of liste) {
    const k = parseSocialUrl(String(l.url))?.url;
    if (k) map.set(k, l);
  }
  for (const l of liste) map.set(String(l.url), l);

  return map;
}

/** ISO-Zeitstempel oder '' — alles andere wird verworfen (kein Raten). */
export function isoOderLeer(wert) {
  const s = String(wert ?? '').trim();
  if (!s) return '';
  const d = new Date(s);

  return isNaN(d.getTime()) ? '' : d.toISOString();
}

/** Obergrenze verknüpfter Profile je Kunde — mehr ist Datenmüll. */
export const MAX_SOCIAL_PROFILE = 24;

/** Lebt dieser Zeileneintrag NUR in der Suite (Plattform nicht in Shivs Enum)? */
const nurSuiteEintrag = (z) => z?.nurSuite === true || !socialTypVonPlattform(z?.plattform);

/**
 * Profilliste des Clients validieren. Jeder Eintrag wird über parseSocialUrl
 * NEU kanonisiert — Plattform und Handle kommen aus dem Parse, nie ungeprüft
 * vom Client. Dubletten (gleiche URL) fliegen raus.
 *
 * `bestandLinks` = Shivs socialLinks VOR dem Speichern. Einträge, die
 * parseSocialUrl nicht kanonisieren kann (LinkedIn-/pub/-Altprofile u. ä.),
 * werden NICHT mehr verworfen, wenn sie dort stehen: die Oberfläche schickt bei
 * jedem Speichern die volle Liste — ein Verwerfen hier löschte den Eintrag
 * still aus Shivs Dokument (Befund 02.09.2026). Sie laufen mit ihrer
 * Original-URL durch, Plattform aus seinem '@type'. Unbekanntes ohne
 * Bestandseintrag fliegt weiterhin raus.
 *
 * KEINE stille Kürzung mehr: die Obergrenze (MAX_SOCIAL_PROFILE) prüft der
 * Aufrufer und weist mit 400 ab — abgeschnittene Einträge würden sonst über
 * das Zurückschreiben aus Shivs socialLinks verschwinden.
 */
export function socialListeSaeubern(roh, bestandLinks = []) {
  if (!Array.isArray(roh)) return null;
  const bestand = socialLinksIndex(bestandLinks);
  const raus = [];
  const gesehen = new Set();
  for (const eintrag of roh) {
    const rohUrl = String(eintrag?.url ?? '');
    let p = parseSocialUrl(rohUrl);
    if (!p) {
      const alt = bestand.get(rohUrl);
      if (!alt) continue;
      p = {
        plattform: plattformVonSocialTyp(alt['@type']) || 'sonstige',
        handle: String(alt.username ?? ''),
        url: rohUrl
      };
    }
    if (gesehen.has(p.url)) continue;
    gesehen.add(p.url);
    raus.push({
      plattform: p.plattform,
      url: p.url,
      handle: p.handle,
      quelle: ['suche', 'manuell', 'import'].includes(String(eintrag?.quelle ?? ''))
        ? String(eintrag.quelle)
        : 'manuell',
      bestaetigtAm: isoOderLeer(eintrag?.bestaetigtAm) || new Date().toISOString(),
      vernetztVermittlerAm: isoOderLeer(eintrag?.vernetztVermittlerAm),
      vernetztEasyfinAm: isoOderLeer(eintrag?.vernetztEasyfinAm)
    });
  }

  return raus;
}

/**
 * Rückschreibliste für Shivs socialLinks aus der gesäuberten Suite-Liste.
 * isPrimary/verified kommen aus dem bisherigen Eintrag — gefunden über
 * gespeicherte ODER kanonische url (socialLinksIndex). Ein Bestandseintrag,
 * den die Suite nicht abbilden kann (alsSocialLink → null, aber in Shivs
 * Dokument vorhanden), geht UNVERÄNDERT zurück statt zu verschwinden.
 */
export function socialLinksFuerRueckschreiben(liste, socialLinks) {
  const alte = socialLinksIndex(socialLinks);
  const raus = [];
  for (const e of Array.isArray(liste) ? liste : []) {
    const alt = alte.get(String(e?.url ?? ''));
    const neu = alsSocialLink(e, alt);
    if (neu) raus.push(neu);
    else if (alt) raus.push(alt);
  }

  return raus;
}

/**
 * Verwaiste Zeileneinträge entfernen: ein Enum-Eintrag, dessen url nicht
 * (mehr) in Shivs socialLinks steht, wurde auf seiner Seite gelöscht — die
 * Suite-Zeile darf ihn nicht weiterführen, sonst schriebe der nächste PATCH
 * die Löschung zurück. Nur die Plattformen ausserhalb seines Enums bleiben
 * ohne Gegenstück bestehen. Liefert die bereinigte Liste (Länge vergleichen).
 */
export function socialZeileBereinigen(zeilen, socialLinks) {
  const links = socialLinksIndex(socialLinks);

  return (Array.isArray(zeilen) ? zeilen : []).filter(
    (z) => nurSuiteEintrag(z) || links.has(String(z?.url ?? ''))
  );
}

/**
 * Anzeigeliste bauen: ProfilAbgleich.social gibt Reihenfolge und Suite-
 * Metadaten vor, Einträge die NUR in Shivs socialLinks stehen (von seiner
 * Oberfläche ergänzt) hängen hinten an — nichts geht verloren, nichts doppelt.
 * Die Suite-Zeile ist dabei NICHT die alleinige Wahrheit: Enum-Einträge ohne
 * Gegenstück in socialLinks fallen weg (socialZeileBereinigen).
 */
export function socialListeVerbinden(zeilen, socialLinks) {
  const links = socialLinksIndex(socialLinks);
  const raus = socialZeileBereinigen(zeilen, socialLinks).map((z) => ({
    plattform: z.plattform || plattformVonSocialTyp(links.get(z.url)?.['@type']) || 'sonstige',
    url: String(z.url ?? ''),
    handle: z.handle || String(links.get(z.url)?.username ?? ''),
    quelle: z.quelle || 'manuell',
    bestaetigtAm: z.bestaetigtAm || '',
    vernetztVermittlerAm: z.vernetztVermittlerAm || '',
    vernetztEasyfinAm: z.vernetztEasyfinAm || ''
  }));
  const bekannt = new Set(raus.map((e) => e.url));
  for (const l of Array.isArray(socialLinks) ? socialLinks : []) {
    const roh = String(l?.url ?? '');
    if (!roh) continue;
    const p = parseSocialUrl(roh);
    if (bekannt.has(roh) || (p && bekannt.has(p.url))) continue;
    bekannt.add(roh);
    if (p) bekannt.add(p.url);
    raus.push({
      plattform: p?.plattform || plattformVonSocialTyp(l['@type']) || 'sonstige',
      url: p?.url ?? roh,
      handle: String(l?.username ?? p?.handle ?? ''),
      quelle: 'import',
      bestaetigtAm: '',
      vernetztVermittlerAm: '',
      vernetztEasyfinAm: ''
    });
  }

  return raus;
}

/**
 * ProfilAbgleich-Zeile → die FLACHE Sicht, die bildAbgleich.js erwartet
 * (darfAbgleichen/istFaellig/abgleichQuelle/abgleichErgebnis rechnen auf den
 * flachen Feldnamen; die Regeldatei bleibt dadurch unverändert — nur die
 * Herkunft der Werte wandert von Shivs Dokument in die Suite-Zeile).
 */
export function bildSichtAusZeile(kunde, zeile) {
  const b = zeile?.bild ?? {};

  return {
    ...kunde,
    bildAbgleich: zeile?.bildAbgleich !== false,
    profilePictureQuelle: String(b.quelle ?? ''),
    profilePictureQuellUrl: String(b.quellUrl ?? ''),
    profilePictureHash: String(b.hash ?? ''),
    profilePictureAm: String(b.am ?? ''),
    profilePictureGeprueftAm: String(b.geprueftAm ?? '')
  };
}
