// ─────────────────────────────────────────────────────────────────────────────
// EasyImmo — nativer Nachbau in der EasyFin-Suite (kein iframe).
//
// Quelle: easyhypo-cowork/public/easyimmo-v2.html (FIO-Webmakler-Design)
// + die in v2 fehlenden Reservierungsschritte aus easyimmo-tool.html (v1).
//
// Aufbau:
//   Sidebar (Navigationsgruppen, Pro-Einträge nur im Profi-Modus)
//   Topbar  (Suche · Modus-Umschalter Easymakler/Profi)
//   Ansichten: Dashboard · Objektliste · Objekt-Detail · Einstellungen · Exposé
//   Ein generisches Modal (Karten-Editor, Neues Objekt, Finanzierung, …)
//
// Datenzugriff ausschließlich über ./datenquelle.js (easyhypo als Daten-Service).
// Fällt easyhypo aus oder fehlt die Anmeldung (401), schaltet das Modul in den
// Demo-Modus wie das Original.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import {
  Alert,
  Box,
  InputAdornment,
  Paper,
  Snackbar,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';

import {
  FARBE,
  GROUPS,
  NAV_GRUPPEN,
  NEW_FIELDS,
  TEXTE,
  provUeberschreitungText
} from './konstanten';
import { useRouter } from 'next/router';
import {
  alsBestandsimmobilie,
  interessentenSchreiben,
  kiTexteHolen,
  kundeAnlegen,
  objektAendern,
  objektAnlegen,
  objektLaden,
  objekteLaden,
  partnerIdLaden,
  workflow,
  vomServer
} from './datenquelle';
import { demoKopie } from './demoDaten';
import {
  alleKeysSortiert,
  alleLabel,
  fPct2,
  kiBildUrl,
  kiTextFallback,
  kiTextPrompt,
  kp,
  objektPasst,
  provMax,
  finanzierungsVorschlag
} from './rechnen';

import Dashboard from './Dashboard';
import Einstellungen from './Einstellungen';
import Expose from './Expose';
import FeldModal, { feldWertLesen } from './FeldModal';
import KundenSuche from './KundenSuche';
import ObjektDetail from './ObjektDetail';
import ObjektListe from './ObjektListe';
import exposePdfErstellen from './exposePdf';
import ModulKopf from '../gemeinsam/ModulKopf';

const SEITEN_GROESSE = 24;

export default function Modul() {
  // ── Ansicht & Modus ──
  const [ansicht, setAnsicht] = React.useState('dash');
  const [modus, setModus] = React.useState('simple');
  const profi = modus === 'pro';

  // ── Daten ──
  const [objekte, setObjekte] = React.useState([]); // aktuelle Listenseite
  const [alle, setAlle] = React.useState([]); // Dashboard/Kalender (limit 200)
  const [gesamt, setGesamt] = React.useState(0);
  const [seite, setSeite] = React.useState(1);
  const [seiten, setSeiten] = React.useState(1);
  const [suche, setSuche] = React.useState('');
  const [sucheAktiv, setSucheAktiv] = React.useState('');
  const [demo, setDemo] = React.useState(false);
  const [laedt, setLaedt] = React.useState(true);
  const [partnerId, setPartnerId] = React.useState('');

  // ── Auswahl ──
  const [aktuellId, setAktuellId] = React.useState(null);
  const [aktuell, setAktuell] = React.useState(null);

  // ── Sitzungszustände (wie im Original nicht persistiert) ──
  const [verbundeneKalender, setVerbundeneKalender] = React.useState([]);
  const [exposeInteressent, setExposeInteressent] = React.useState(null);
  const [kiTexteLaeuft, setKiTexteLaeuft] = React.useState(false);

  // ── Modal & Toast ──
  const [modal, setModal] = React.useState(null); // {typ, gruppe?}
  const [kundenModal, setKundenModal] = React.useState(null); // 'interessent'|'eigentuemer'
  const [toast, setToast] = React.useState(null);

  const melden = React.useCallback((text, typ) => {
    setToast({ text, typ: typ === 'err' ? 'error' : 'success' });
  }, []);

  // ── Laden ────────────────────────────────────────────────────────────────
  const inDemo = React.useCallback(() => {
    const liste = demoKopie();
    setDemo(true);
    setAlle(liste);
    setObjekte(liste);
    setGesamt(liste.length);
    setSeiten(1);
  }, []);

  const listeLaden = React.useCallback(
    async (s = seite, q = sucheAktiv) => {
      try {
        const r = await objekteLaden({
          seite: s,
          limit: SEITEN_GROESSE,
          filter: q ? { q } : {}
        });
        setObjekte(r.liste);
        setGesamt(r.gesamt);
        setSeiten(r.seiten);
        setDemo(false);
        return true;
      } catch (e) {
        if (e?.status === 401 || e?.status === 0 || e?.status === 502) {
          inDemo();
        } else {
          melden(e?.message || 'Objekte konnten nicht geladen werden', 'err');
        }
        return false;
      }
    },
    [seite, sucheAktiv, inDemo, melden]
  );

  const alleLaden = React.useCallback(async () => {
    try {
      const r = await objekteLaden({ seite: 1, limit: 200 });
      setAlle(r.liste);
    } catch (e) {
      /* Dashboard bleibt leer — die Listenansicht meldet den Fehler bereits. */
    }
  }, []);

  React.useEffect(() => {
    let aktiv = true;
    (async () => {
      setLaedt(true);
      const ok = await listeLaden(1, '');
      if (!aktiv) return;
      if (ok) {
        await alleLaden();
        partnerIdLaden().then((p) => aktiv && setPartnerId(p));
      }
      setLaedt(false);
    })();
    return () => {
      aktiv = false;
    };
    // nur beim Mount
  }, []);

  // Deep-Link /pro/easyimmo?objekt=<id> — Absprung aus der Objekt-Zentrale
  // der Kundenansicht (Martin 12.08.2026: „beim öffnen der objektkachel
  // dieselbe abfragelogik vom objekt wie in der easyimmo übersicht").
  // Das Objekt wird direkt geladen, den Listen vorangestellt und geöffnet.
  const router = useRouter();
  const deepLinkId = String(router?.query?.objekt ?? '').trim();
  React.useEffect(() => {
    if (!deepLinkId || laedt || demo) return;
    let aktiv = true;
    (async () => {
      try {
        const o = await objektLaden(deepLinkId);
        if (!aktiv || !o?.id) return;
        setAlle((l) => (l.some((x) => x.id === o.id) ? l : [o, ...l]));
        setObjekte((l) => (l.some((x) => x.id === o.id) ? l : [o, ...l]));
        setAktuellId(o.id);
        setAnsicht('objekt');
      } catch {
        /* Objekt nicht ladbar — Einstieg bleibt das Dashboard. */
      }
    })();
    return () => {
      aktiv = false;
    };
  }, [deepLinkId, laedt, demo]);

  // Suche entprellen → Server-Query (im Demo-Modus clientseitig).
  React.useEffect(() => {
    const t = setTimeout(() => {
      setSucheAktiv(suche.trim());
      setSeite(1);
    }, 300);
    return () => clearTimeout(t);
  }, [suche]);

  React.useEffect(() => {
    if (demo || laedt) return;
    listeLaden(seite, sucheAktiv);
  }, [seite, sucheAktiv]);

  // Aktuelles Objekt aus den geladenen Listen ziehen.
  React.useEffect(() => {
    if (!aktuellId) {
      setAktuell(null);
      return;
    }
    const treffer =
      objekte.find((o) => o.id === aktuellId) || alle.find((o) => o.id === aktuellId) || null;
    if (treffer) setAktuell(treffer);
  }, [aktuellId, objekte, alle]);

  const angezeigteListe = demo ? objekte.filter((o) => objektPasst(o, sucheAktiv)) : objekte;

  // ── Schreiben ────────────────────────────────────────────────────────────
  const uebernehmen = React.useCallback((neu) => {
    setAktuell(neu);
    setObjekte((liste) => liste.map((o) => (o.id === neu.id ? { ...o, ...neu } : o)));
    setAlle((liste) => liste.map((o) => (o.id === neu.id ? { ...o, ...neu } : o)));
  }, []);

  const speichern = React.useCallback(
    async (patch) => {
      if (!aktuell) return null;
      if (demo) {
        const neu = { ...aktuell, ...patch };
        uebernehmen(neu);
        melden('Demo-Modus: Änderung nur lokal (nicht gespeichert)');
        return neu;
      }
      try {
        const neu = await objektAendern(aktuell.id, patch);
        uebernehmen({ ...aktuell, ...neu });
        melden('Gespeichert ✓');
        return neu;
      } catch (e) {
        melden(e?.message || 'Speichern fehlgeschlagen', 'err');
        return null;
      }
    },
    [aktuell, demo, uebernehmen, melden]
  );

  // ── Navigation ───────────────────────────────────────────────────────────
  const zurListe = () => {
    setAnsicht('liste');
    setAktuellId(null);
    setExposeInteressent(null);
  };
  const objektOeffnen = (id) => {
    setAktuellId(id);
    setExposeInteressent(null);
    setAnsicht('objekt');
    if (typeof window !== 'undefined') window.scrollTo(0, 0);
  };

  const navKlick = (eintrag) => {
    if (eintrag.hinweis) {
      melden(eintrag.hinweis);
      return;
    }
    if (eintrag.id === 'expose-tab') {
      if (aktuell) setAnsicht('objekt');
      else melden('Objekt öffnen für Exposé');
      return;
    }
    if (eintrag.id === 'liste') zurListe();
    else setAnsicht(eintrag.id);
  };

  // ── Karten-Editor ────────────────────────────────────────────────────────
  const kartenQuelle = React.useMemo(() => {
    if (modal?.typ !== 'karte' || !aktuell) return aktuell;
    if (modal.gruppe !== 'kosten') return aktuell;
    // Provisions-Vorbelegung wie im Original: leere/0-Käuferprovision wird
    // beim Öffnen auf die empfohlene Höchstprovision gesetzt.
    const p = provMax(aktuell);
    return !aktuell.aussenProv ? { ...aktuell, aussenProv: p.empfMaxKaeufer } : aktuell;
  }, [modal, aktuell]);

  const karteSpeichern = async (entwurf) => {
    const g = GROUPS[modal.gruppe];
    const patch = {};
    g.f.forEach((f) => {
      const v = feldWertLesen(f, entwurf);
      if (v !== undefined) patch[f.k] = v;
    });

    if (modal.gruppe === 'kosten') {
      const p = provMax({
        vermarktungsart: patch.vermarktungsart ?? aktuell.vermarktungsart,
        typ: aktuell.typ,
        objektart: aktuell.objektart,
        kapitalanlage: patch.kapitalanlage,
        innenProv: patch.innenProv,
        aussenProv: patch.aussenProv
      });
      const buyer = +patch.aussenProv || 0;
      if (buyer > p.empfMaxKaeufer + 0.001) {
        const ok =
          typeof window === 'undefined'
            ? true
            : window.confirm(
                provUeberschreitungText(fPct2(p.empfMaxKaeufer), fPct2(buyer), p.inScope)
              );
        // Abbruch: Modal bleibt offen, damit reduziert werden kann.
        if (!ok) return false;
      }
    }

    await speichern(patch);
    return true;
  };

  // ── Neues Objekt ─────────────────────────────────────────────────────────
  const neuAnlegen = async (entwurf) => {
    const d = {};
    NEW_FIELDS.forEach((f) => {
      if (f.sec) return;
      const v = feldWertLesen(f, entwurf);
      if (v !== undefined) d[f.k] = v;
    });
    if (demo) {
      const neu = {
        ...d,
        id: 'demo' + (alle.length + 1),
        immoNr: String(alle.length + 1).padStart(5, '0'),
        status: 'Aktiv',
        interessenten: [],
        besichtigungen: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      setAlle((l) => [...l, neu]);
      setObjekte((l) => [...l, neu]);
      setGesamt((g) => g + 1);
      melden('Demo-Modus: Objekt nur lokal angelegt');
      return true;
    }
    try {
      const o = await objektAnlegen(d);
      setObjekte((l) => [o, ...l]);
      setAlle((l) => [o, ...l]);
      setGesamt((g) => g + 1);
      objektOeffnen(o.id);
      melden('Objekt ' + (o.immoNr || '') + ' angelegt ✓');
      return true;
    } catch (e) {
      melden(e?.message || 'Anlegen fehlgeschlagen', 'err');
      return false;
    }
  };

  // ── Finanzierung anstoßen (Workflow easyfin-link) ────────────────────────
  const FIN_FELDER = [
    { k: 'name', l: 'Interessent / Käufer *', full: 1 },
    { k: 'email', l: 'E-Mail *' },
    { k: 'telefon', l: 'Telefon' },
    { k: 'kp', l: 'Kaufpreis (€)', n: 1 },
    { k: 'finbetrag', l: 'Finanzierungsbetrag (€)', n: 1 }
  ];

  const finQuelle = aktuell
    ? {
        name: '',
        email: '',
        telefon: '',
        kp: kp(aktuell),
        finbetrag: finanzierungsVorschlag(aktuell)
      }
    : {};

  const finAnstossen = async (entwurf) => {
    const name = String(entwurf.name || '').trim();
    const email = String(entwurf.email || '').trim();
    if (!name || !email) {
      melden('Name und E-Mail sind Pflicht', 'err');
      return false;
    }
    if (demo) {
      melden('Demo-Modus: Workflow benötigt eine Anmeldung', 'err');
      return false;
    }
    try {
      const j = await workflow(aktuell.id, {
        action: 'easyfin-link',
        name,
        email,
        telefon: String(entwurf.telefon || '').trim(),
        kp: +entwurf.kp || 0,
        finbetrag: +entwurf.finbetrag || 0
      });
      if (j?.objekt) uebernehmen({ ...aktuell, ...vomServer(j.objekt) });
      else await listeLaden();
      const nr = j?.objekt?.reservationFlow?.vorgangsnummer;
      melden('Finanzierungs-Case angelegt ✓' + (nr ? ' · Vorgang ' + nr : ''));
      return true;
    } catch (e) {
      melden(e?.message || 'Workflow fehlgeschlagen', 'err');
      return false;
    }
  };

  /** Alle übrigen Workflow-Aktionen (Reservierungs-Cockpit). */
  const workflowAusfuehren = async (nutzlast) => {
    if (!aktuell) return;
    try {
      const j = await workflow(aktuell.id, nutzlast);
      const neu = { ...aktuell };
      if (j?.reservationFlow) neu.reservationFlow = j.reservationFlow;
      if (j?.reservation !== undefined) neu.reservation = j.reservation;
      if (nutzlast.action === 'reservierung') neu.vf = 'Reserviert';
      if (nutzlast.action === 'aufheben') {
        neu.reservation = null;
        neu.vf = '';
      }
      if (nutzlast.action === 'verkauft') neu.status = 'Verkauft';
      uebernehmen(neu);
      melden('Workflow ausgeführt ✓');
    } catch (e) {
      melden(e?.message || 'Workflow fehlgeschlagen', 'err');
    }
  };

  // ── Interessenten / Kundenstamm ──────────────────────────────────────────
  const interessentHinzufuegen = async (eintrag) => {
    const liste = [...(aktuell.interessenten || []), eintrag];
    const neu = { ...aktuell, interessenten: liste };
    uebernehmen(neu);
    setKundenModal(null);
    setModal(null);
    if (!demo) {
      try {
        await interessentenSchreiben(aktuell.id, liste);
      } catch (e) {
        melden(e?.message || 'Speichern fehlgeschlagen', 'err');
        return;
      }
    }
    melden('Interessent hinzugefügt ✓');
  };

  const kundeGewaehlt = async (p) => {
    if (kundenModal === 'eigentuemer') {
      setKundenModal(null);
      await speichern({ eigentuemerKundeId: p.id, eigentuemerName: p.name });
      return;
    }
    interessentHinzufuegen({
      name: p.name,
      kontakt: p.kontakt,
      tel: p.tel,
      anfrageAm: new Date().toISOString().slice(0, 10),
      status: 'Neu',
      notiz: 'aus Kundenstamm #' + p.cid,
      kundeId: p.id
    });
  };

  const NEUKUNDE_FELDER = [
    { k: 'vorname', l: 'Vorname' },
    { k: 'nachname', l: 'Nachname *' },
    { k: 'email', l: 'E-Mail' },
    { k: 'telefon', l: 'Telefon' }
  ];

  const neuerKundeAnlegen = async (entwurf) => {
    const nn = String(entwurf.nachname || '').trim();
    if (!nn) {
      melden('Nachname ist erforderlich', 'err');
      return false;
    }
    if (demo) {
      melden('Demo-Modus: Kundenanlage benötigt eine Anmeldung', 'err');
      return false;
    }
    try {
      const vn = String(entwurf.vorname || '').trim();
      const mail = String(entwurf.email || '').trim();
      const tel = String(entwurf.telefon || '').trim();
      const kk = await kundeAnlegen({ vorname: vn, nachname: nn, email: mail, telefon: tel });
      await interessentHinzufuegen({
        name: `${vn} ${nn}`.trim(),
        kontakt: mail,
        tel,
        anfrageAm: new Date().toISOString().slice(0, 10),
        status: 'Neu',
        notiz: 'neu angelegt #' + (kk?.customerId || ''),
        kundeId: String(kk?._id || '')
      });
      melden('Kunde angelegt & als Interessent hinzugefügt ✓');
      return true;
    } catch (e) {
      melden(e?.message || 'Anlegen fehlgeschlagen', 'err');
      return false;
    }
  };

  const inBestandUebernehmen = async () => {
    if (!aktuell?.eigentuemerKundeId) return;
    if (demo) {
      melden('Demo-Modus: Übernahme in den Kundenbestand benötigt eine Anmeldung', 'err');
      return;
    }
    try {
      await alsBestandsimmobilie(aktuell.eigentuemerKundeId, aktuell.id);
      melden(
        'Als Bestandsimmobilie beim Eigentümer übernommen ✓ — erscheint in dessen Kachelansicht'
      );
    } catch (e) {
      melden(e?.message || 'Übernahme fehlgeschlagen', 'err');
    }
  };

  // ── Alle Felder bearbeiten ───────────────────────────────────────────────
  const alleFelder = aktuell
    ? alleKeysSortiert(aktuell).map((k) => ({
        k,
        l: alleLabel(k),
        cb: typeof aktuell[k] === 'boolean' ? 1 : 0,
        n: typeof aktuell[k] === 'number' ? 1 : 0
      }))
    : [];

  const alleFelderSpeichern = async (entwurf) => {
    const patch = {};
    alleFelder.forEach((f) => {
      const nv = feldWertLesen(f, entwurf);
      if (nv !== aktuell[f.k]) patch[f.k] = nv;
    });
    if (!Object.keys(patch).length) {
      melden('Keine Änderung');
      return true;
    }
    await speichern(patch);
    return true;
  };

  // ── Marketing / Exposé ───────────────────────────────────────────────────
  const hausbank24Umschalten = async () => {
    const pub = !aktuell.hausbank24;
    if (pub && (!aktuell.objekttitel || !kp(aktuell))) {
      melden('Objekttitel und Kaufpreis werden für die Veröffentlichung benötigt', 'err');
      return;
    }
    await speichern({ hausbank24: pub });
    melden(
      pub
        ? 'Auf Hausbank24 veröffentlicht ✓ — erscheint unter „Aktuelle Angebote"'
        : 'Von Hausbank24 zurückgezogen'
    );
  };

  // Kredithaus24-Veröffentlichung (Martin 31.07.2026) — gleiches Muster wie
  // Hausbank24: Flag am Objekt; den Angebots-Feed liest die kredithaus24.com-
  // Website (eigenes Repo) über den bestehenden Objekt-Feed gefiltert auf
  // dieses Flag.
  const kredithaus24Umschalten = async () => {
    const pub = !aktuell.kredithaus24;
    if (pub && (!aktuell.objekttitel || !kp(aktuell))) {
      melden('Objekttitel und Kaufpreis werden für die Veröffentlichung benötigt', 'err');
      return;
    }
    await speichern({ kredithaus24: pub });
    melden(pub ? 'Auf Kredithaus24 veröffentlicht ✓' : 'Von Kredithaus24 zurückgezogen');
  };

  const kiBildGenerieren = () => {
    if (!aktuell || typeof window === 'undefined') return;
    const naechste = { ...aktuell, _seedOffset: (aktuell._seedOffset || 0) + 1 };
    uebernehmen(naechste);
    const url = kiBildUrl(naechste);
    melden('✨ KI-Bild wird generiert … (einige Sekunden)');
    const img = new window.Image();
    img.onload = () => speichern({ bildUrl: url });
    img.onerror = () => melden('KI-Bildgenerierung fehlgeschlagen (Internetverbindung?)', 'err');
    img.src = url;
  };

  const kiTexteVorschlagen = async () => {
    if (!aktuell) return;
    setKiTexteLaeuft(true);
    try {
      const patch =
        (await kiTexteHolen({
          desc: kiTextPrompt(aktuell, 'Objektbeschreibungstext'),
          textLage: kiTextPrompt(aktuell, 'Lagetext'),
          textAusst: kiTextPrompt(aktuell, 'Ausstattungstext')
        })) || kiTextFallback(aktuell);
      await speichern(patch);
      melden('✨ Textvorschläge erstellt ✓ — bitte prüfen und ggf. anpassen');
    } finally {
      setKiTexteLaeuft(false);
    }
  };

  const exposeLink = () =>
    typeof window === 'undefined'
      ? ''
      : `${window.location.origin}${window.location.pathname}?expose=${encodeURIComponent(aktuell?.id || '')}`;

  const exposeLinkKopieren = () => {
    if (typeof navigator === 'undefined' || !navigator.clipboard) return;
    navigator.clipboard
      .writeText(exposeLink())
      .then(() => melden('Exposé-Link kopiert ✓'))
      .catch(() => melden(exposeLink()));
  };

  const pdfErstellen = async () => {
    if (!aktuell) return;
    melden('Exposé-PDF wird erstellt …');
    try {
      await exposePdfErstellen(aktuell);
      melden('Exposé-PDF erstellt ✓');
    } catch (e) {
      melden('PDF konnte nicht erstellt werden', 'err');
    }
  };

  // ── Exposé-Funnel ────────────────────────────────────────────────────────
  const exposeInteresse = async ({ name, kontakt, tel }) => {
    const liste = [...(aktuell.interessenten || [])];
    let i = liste.find((x) => (x.kontakt || '').toLowerCase() === kontakt.toLowerCase());
    if (!i) {
      i = {
        name,
        kontakt,
        tel,
        anfrageAm: new Date().toISOString().slice(0, 10),
        status: 'Neu',
        bestaetigung: 'angefordert',
        notiz: 'über Web-Exposé'
      };
      liste.push(i);
    } else if (i.bestaetigung !== 'bestätigt') {
      i.bestaetigung = 'angefordert';
    }
    setExposeInteressent(i);
    uebernehmen({ ...aktuell, interessenten: liste });
    if (!demo) {
      try {
        await interessentenSchreiben(aktuell.id, liste);
      } catch (e) {
        melden('Speichern fehlgeschlagen', 'err');
      }
    }
    melden('Maklerbestätigung automatisch angefordert');
  };

  const exposeBestaetigen = async () => {
    const liste = (aktuell.interessenten || []).map((x) =>
      (x.kontakt || '').toLowerCase() === (exposeInteressent?.kontakt || '').toLowerCase()
        ? {
            ...x,
            bestaetigung: 'bestätigt',
            bestaetigtAm: new Date().toISOString(),
            status: 'kontaktiert'
          }
        : x
    );
    const neu = liste.find(
      (x) => (x.kontakt || '').toLowerCase() === (exposeInteressent?.kontakt || '').toLowerCase()
    );
    setExposeInteressent(neu || null);
    uebernehmen({ ...aktuell, interessenten: liste });
    if (!demo) {
      try {
        await interessentenSchreiben(aktuell.id, liste);
      } catch (e) {
        melden('Speichern fehlgeschlagen', 'err');
      }
    }
    melden('Bestätigt ✓ — Unterlagen freigeschaltet');
  };

  const exposeSlot = async (v, iso) => {
    const liste = (aktuell.interessenten || []).map((x) =>
      (x.kontakt || '').toLowerCase() === (exposeInteressent?.kontakt || '').toLowerCase()
        ? { ...x, termin: v, terminISO: iso, status: 'Besichtigung' }
        : x
    );
    const neu = liste.find(
      (x) => (x.kontakt || '').toLowerCase() === (exposeInteressent?.kontakt || '').toLowerCase()
    );
    setExposeInteressent(neu || null);
    uebernehmen({ ...aktuell, interessenten: liste });
    if (demo) {
      melden('Termin gewählt ✓ (Demo — Bestätigung ginge an den Vermittler)');
      return;
    }
    try {
      const j = await workflow(aktuell.id, {
        action: 'besichtigung',
        name: neu?.name,
        email: neu?.kontakt,
        termin: v,
        terminISO: iso
      });
      melden(
        'Termin gebucht ✓ — Bestätigung an Vermittler' + (j?.agentMail ? ` (${j.agentMail})` : '')
      );
    } catch (e) {
      melden('Termin lokal gemerkt (Speichern nach Anmeldung)');
    }
  };

  // ── Kalender-Konten ──────────────────────────────────────────────────────
  const kalenderVerbinden = (pk) => {
    // Realbetrieb: OAuth-Consent des Anbieters → Token. Bis die Credentials
    // hinterlegt sind, wird die Freigabe wie im Original simuliert.
    setVerbundeneKalender((l) => [
      ...l,
      { provider: pk, name: 'mein-kalender', richtung: 'beidseitig' }
    ]);
    melden(
      '✓ Kalender verbunden — Freigabe erteilt (Demo). Für Echtbetrieb OAuth-Zugang hinterlegen.'
    );
  };
  const kalenderTrennen = (i) => {
    setVerbundeneKalender((l) => l.filter((_x, idx) => idx !== i));
    melden('Kalender getrennt');
  };

  // ── Sidebar ──────────────────────────────────────────────────────────────
  const seitenleiste = (
    <Box
      sx={{
        width: 230,
        flex: '0 0 230px',
        // EasyFin-Suite-Optik statt FIO-Dunkelblau (Martin 12.08.2026:
        // „grafisch die seitenansicht an easyfin anpassen sowohl in
        // easymakler als auch profi") — dasselbe primary.dark wie die
        // Kunden-Linksleiste (CustomerMenu.jsx); gilt für beide Modi.
        bgcolor: 'primary.dark',
        color: 'rgba(255,255,255,.88)',
        borderRadius: '4px',
        py: 2,
        alignSelf: 'flex-start',
        position: 'sticky',
        top: 12,
        display: { xs: 'none', lg: 'block' }
      }}
    >
      <Box sx={{ px: 2, mb: 2 }}>
        <Typography fontSize={17} fontWeight={800} color="#fff">
          EasyImmo
        </Typography>
        <Typography
          fontSize={12}
          sx={{
            color: 'rgba(255,255,255,.55)',
            letterSpacing: '.5px',

          }}
        >
          EasyFin Suite · v2
        </Typography>
      </Box>
      {NAV_GRUPPEN.filter((g) => profi || !g.pro).map((g) => (
        <Box key={g.titel} sx={{ mb: 1 }}>
          <Typography
            sx={{
              px: 2,
              py: 0.75,
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: '.6px',

              color: 'rgba(255,255,255,.55)'
            }}
          >
            {g.titel}
          </Typography>
          {g.eintraege
            .filter((e) => profi || !e.pro)
            .map((e, i) => {
              const aktivEintrag =
                (e.id === 'dash' && ansicht === 'dash') ||
                (e.id === 'liste' && (ansicht === 'liste' || ansicht === 'objekt')) ||
                (e.id === 'einstellungen' && ansicht === 'einstellungen');
              return (
                <Stack
                  key={`${g.titel}-${e.label}-${i}`}
                  direction="row"
                  alignItems="center"
                  spacing={1.25}
                  onClick={() => navKlick(e)}
                  sx={{
                    px: 2,
                    py: 0.9,
                    cursor: 'pointer',
                    fontSize: 14,
                    color: aktivEintrag ? '#fff' : 'rgba(255,255,255,.88)',
                    bgcolor: aktivEintrag ? 'rgba(255,255,255,.16)' : 'transparent',
                    borderLeft: `3px solid ${aktivEintrag ? '#fff' : 'transparent'}`,
                    '&:hover': { bgcolor: 'primary.light' }
                  }}
                >
                  <Icon icon={e.icon} width={17} />
                  <Box sx={{ flex: 1 }}>{e.label}</Box>
                  {e.zaehler ? (
                    <Box
                      sx={{
                        px: 0.8,
                        py: 0.1,
                        borderRadius: 5,
                        fontSize: 12.5,
                        bgcolor: 'rgba(255,255,255,.14)'
                      }}
                    >
                      {gesamt}
                    </Box>
                  ) : null}
                </Stack>
              );
            })}
        </Box>
      ))}
    </Box>
  );

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <>
      {/* Markenband über der GANZEN Ansicht — Seitenleiste und Topbar bleiben
          unverändert darunter (Martin 18.08.2026: der Umbau IN der rechten
          Spalte hatte den Modus-Umschalter verschoben und den Namen doppelt
          gezeigt, deshalb sitzt der Kopf jetzt darüber). */}
      <ModulKopf
        modul="easyimmo"
        titel="EasyImmo"
        untertitel="Objekte, Exposés und Interessenten"
        aktionen={
          <>
            <TextField
              size="small"
              placeholder="Objekte suchen (Nr., Ort, Straße, Titel) …"
              value={suche}
              onChange={(e) => setSuche(e.target.value)}
              sx={{ flex: '1 1 260px', maxWidth: 420 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Icon icon="tabler:search" width={17} />
                  </InputAdornment>
                )
              }}
            />
            <Box sx={{ flex: 1 }} />
            <ToggleButtonGroup
              size="small"
              exclusive
              value={modus}
              onChange={(_e, v) => v && setModus(v)}
            >
              <ToggleButton value="simple" sx={{ textTransform: 'none', px: 1.5 }}>
                Easymakler
              </ToggleButton>
              <ToggleButton value="pro" sx={{ textTransform: 'none', px: 1.5 }}>
                Profi
              </ToggleButton>
            </ToggleButtonGroup>
          </>
        }
      />

      <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
        {seitenleiste}

        <Box sx={{ flex: 1, minWidth: 0 }}>
          {/* Modushinweis */}
          <Paper
            variant="outlined"
            sx={{
              p: 1.25,
              mb: 1.5,
              borderRadius: 1.5,
              bgcolor: profi ? '#eef6fb' : '#f0faf5',
              borderColor: profi ? '#bcdcef' : '#bfe0d2'
            }}
          >
            <Typography fontSize={14} color={FARBE.soft}>
              {profi ? TEXTE.modusProfi : TEXTE.modusEasymakler}
            </Typography>
          </Paper>

          {demo ? (
            <Alert severity="warning" sx={{ mb: 1.5, fontSize: 14 }}>
              {TEXTE.demoWarnung}
            </Alert>
          ) : null}

          {laedt ? (
            <Typography fontSize={13.5} color={FARBE.soft}>
              Objekte werden geladen …
            </Typography>
          ) : null}

          {!laedt && ansicht === 'dash' ? (
            <Dashboard
              objekte={demo ? objekte : alle}
              aufObjekt={objektOeffnen}
              aufEinstellungen={() => setAnsicht('einstellungen')}
            />
          ) : null}

          {!laedt && ansicht === 'liste' ? (
            <ObjektListe
              objekte={angezeigteListe}
              gesamt={demo ? angezeigteListe.length : gesamt}
              seite={seite}
              seiten={demo ? 1 : seiten}
              suche={sucheAktiv}
              aufSeite={setSeite}
              aufOeffnen={objektOeffnen}
              aufNeu={() => setModal({ typ: 'neu' })}
            />
          ) : null}

          {!laedt && ansicht === 'objekt' && aktuell ? (
            <ObjektDetail
              objekt={aktuell}
              modus={modus}
              demo={demo}
              kiTexteLaeuft={kiTexteLaeuft}
              aufZurueck={zurListe}
              aufKarteBearbeiten={(gruppe) => setModal({ typ: 'karte', gruppe })}
              aufAlleFelderBearbeiten={() => setModal({ typ: 'alle' })}
              aufFinanzierungAnstossen={() => setModal({ typ: 'fin' })}
              aufWorkflow={workflowAusfuehren}
              aufEigentuemerVerknuepfen={() => setKundenModal('eigentuemer')}
              aufBestandsimmobilie={inBestandUebernehmen}
              aufInteressentAusKunde={() => setKundenModal('interessent')}
              aufNeuerKunde={() => setModal({ typ: 'neuerKunde' })}
              aufExposeOeffnen={() => setAnsicht('expose')}
              aufExposeLinkKopieren={exposeLinkKopieren}
              aufExposePdf={pdfErstellen}
              aufKiBild={kiBildGenerieren}
              aufKiTexte={kiTexteVorschlagen}
              aufHausbank24={hausbank24Umschalten}
              aufKredithaus24={kredithaus24Umschalten}
              aufMeldung={melden}
            />
          ) : null}

          {!laedt && ansicht === 'expose' && aktuell ? (
            <Expose
              objekt={aktuell}
              interessent={exposeInteressent}
              aufInteresse={exposeInteresse}
              aufBestaetigen={exposeBestaetigen}
              aufSlot={exposeSlot}
              aufPdf={pdfErstellen}
              aufMeldung={melden}
              aufSchliessen={() => setAnsicht('objekt')}
            />
          ) : null}

          {!laedt && ansicht === 'einstellungen' ? (
            <Einstellungen
              objekte={demo ? objekte : alle}
              demo={demo}
              partnerId={partnerId}
              verbundeneKalender={verbundeneKalender}
              aufVerbinden={kalenderVerbinden}
              aufTrennen={kalenderTrennen}
              aufMeldung={melden}
            />
          ) : null}
        </Box>

        {/* ── Modale ── */}
        <FeldModal
          offen={modal?.typ === 'karte'}
          titel={modal?.typ === 'karte' ? `${GROUPS[modal.gruppe].t} bearbeiten` : ''}
          felder={modal?.typ === 'karte' ? GROUPS[modal.gruppe].f : []}
          quelle={kartenQuelle}
          aufSchliessen={() => setModal(null)}
          aufSpeichern={karteSpeichern}
          vorschau={
            modal?.gruppe === 'kosten'
              ? (entwurf) => {
                  const p = provMax({
                    vermarktungsart: entwurf.vermarktungsart ?? aktuell?.vermarktungsart,
                    typ: aktuell?.typ,
                    objektart: aktuell?.objektart,
                    kapitalanlage: entwurf.kapitalanlage,
                    innenProv: entwurf.innenProv,
                    aussenProv: entwurf.aussenProv
                  });
                  const val = +entwurf.aussenProv || 0;
                  const drueber = val > p.empfMaxKaeufer + 0.001;
                  return (
                    <Typography fontSize={13.5} color={drueber ? FARBE.rot : FARBE.soft}>
                      Empfohlene Höchst-Käuferprovision: <b>{fPct2(p.empfMaxKaeufer)} %</b>
                      {p.inScope ? ' (Halbteilungsgrundsatz §656c/d BGB)' : ' (marktüblich)'}
                      {drueber
                        ? ' — über Empfehlung: Bestätigung auf eigene Verantwortung nötig'
                        : ' ✓'}
                    </Typography>
                  );
                }
              : undefined
          }
        />

        <FeldModal
          offen={modal?.typ === 'neu'}
          titel="Neues Objekt anlegen"
          felder={NEW_FIELDS}
          quelle={{ vermarktungsart: 'Kauf' }}
          aktionTitel="Anlegen"
          aufSchliessen={() => setModal(null)}
          aufSpeichern={neuAnlegen}
        />

        <FeldModal
          offen={modal?.typ === 'fin'}
          titel={`Finanzierung anstoßen — ${aktuell?.immoNr || ''}`}
          felder={FIN_FELDER}
          quelle={finQuelle}
          aktionTitel="Finanzierung anstoßen"
          hinweis={TEXTE.finAnstossenHinweis}
          aufSchliessen={() => setModal(null)}
          aufSpeichern={finAnstossen}
        />

        <FeldModal
          offen={modal?.typ === 'alle'}
          titel="Alle Felder bearbeiten"
          felder={alleFelder}
          quelle={aktuell}
          aufSchliessen={() => setModal(null)}
          aufSpeichern={alleFelderSpeichern}
        />

        <FeldModal
          offen={modal?.typ === 'neuerKunde'}
          titel="Neuen Kunden anlegen"
          felder={NEUKUNDE_FELDER}
          quelle={{}}
          aktionTitel="Anlegen & hinzufügen"
          aufSchliessen={() => setModal(null)}
          aufSpeichern={neuerKundeAnlegen}
        />

        <KundenSuche
          offen={Boolean(kundenModal)}
          titel={
            kundenModal === 'eigentuemer'
              ? 'Eigentümer aus Kundenstamm'
              : 'Interessent aus Kundenstamm'
          }
          demo={demo}
          aufWahl={kundeGewaehlt}
          aufSchliessen={() => setKundenModal(null)}
        />

        <Snackbar
          open={Boolean(toast)}
          autoHideDuration={3200}
          onClose={() => setToast(null)}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          <Alert severity={toast?.typ || 'success'} variant="filled" onClose={() => setToast(null)}>
            {toast?.text}
          </Alert>
        </Snackbar>
      </Box>
    </>
  );
}
