import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { toast } from 'react-toastify';

import { editDocumentSlot, getDocumentById } from '@/services/api';
import { kiAuslesen, immoUnterlagenAblegen } from '../../../../moduleNativ/easydocs/datenquelle';
import { setFetchLoading } from '@/redux/slices/documentSlice';
import { planeImmoAblage } from '../../../../moduleNativ/easydocs/immoDokumente';
import { kundenPatch, planeUebernahme } from '../../../../moduleNativ/easydocs/kiSelbstauskunft';
import { at1Kontakt } from '../../../../pro/native/module/dokumente-abschluss/signaturLink';
import { atName } from '../../../../pro/native/module/dokumente-abschluss/selbstauskunftDaten';
import NachforderungDialog from './NachforderungDialog';
import AbweichungDialog from './AbweichungDialog';
import { saveLoanApplicationApi, showLoanApplicationApi } from '@/services/api/private';
import { CustomerDetails, updateDetailsApi } from '@/services/api/private/Customer';

/**
 * ─────────────────────────────────────────────────────────────────────────────
 * EasyDocs — KI-Auslese-Lauf als wiederverwendbarer Hook.
 *
 * Herausgelöst aus KiAuslesenButton (Martin 01.10.2026: „bau die Kette
 * Zuordnen → Auslesen → Abhaken ein"), damit derselbe Lauf an ZWEI Stellen
 * läuft, ohne die Fachlogik zu kopieren:
 *   • Dokumenteneditor: „KI auslesen" / „Alle auslesen" (KiAuslesenButton)
 *   • Eingangskorb: nach „Automatisch zuordnen" für die frisch befüllten
 *     Fächer (EingangskorbZuordnenButton)
 *
 * ABLAUF: je Dokument POST /api/easydocs/ki-auslesen (Seiten-URLs → Vision).
 * Danach EIN Speicherlauf über die bestehende Pipeline: show → NUR LEERE
 * Felder mergen (kiSelbstauskunft.planeUebernahme) → save { households }.
 * Audit unter proAnalyse.easydocsKiAuslese. Kundendatensatz: read → nur
 * vorhandene UND leere Schlüssel (kundenPatch) → /customers/details/{id}/edit.
 *
 * AMPEL (bestätigtes Konzept 24.08.2026): GRÜN (Güte ≥ 99, lesbar, keine
 * Auffälligkeit) wird automatisch APPROVED; GELB landet gesammelt im
 * Nachforderungs-Dialog — versendet wird NUR auf Klick.
 * ─────────────────────────────────────────────────────────────────────────────
 */

/** Seiten-URLs eines Slots — Feldnamen defensiv (Slot-Formen variieren). */
export function seitenVomSlot(slot) {
  const seitenListe = slot?.documentSlot?.documentPages ?? slot?.documentPages ?? [];

  return (Array.isArray(seitenListe) ? seitenListe : [])
    .map((p) => p?.mediaId?.url ?? p?.doc?.mediaId?.url ?? p?.url)
    .filter((u) => typeof u === 'string' && /^https?:\/\//.test(u));
}

/** Hat der Slot laut Liste überhaupt Seiten (auch wenn nur als Id-Strings)? */
export function slotHatSeiten(slot) {
  const seitenListe = slot?.documentSlot?.documentPages ?? slot?.documentPages ?? [];

  return Array.isArray(seitenListe) && seitenListe.length > 0;
}

/**
 * Seiten eines Slots per Einzelabruf nachladen. Die Listen-API
 * (customer-slot-group) liefert documentPages nur als Id-STRINGS — die
 * Media-URLs stehen ausschließlich in /customer-document-slot/{id}/pages
 * (Martins Befund 30.08.2026).
 */
export async function seitenNachladen(slotId, fallId) {
  try {
    const antwort = await getDocumentById(slotId, fallId);
    const seiten = antwort?.data?.data?.documentByIds ?? [];

    return (Array.isArray(seiten) ? seiten : [])
      .filter((p) => !p?.archive && !p?.deletedAt)
      .sort((a, b) => (a?.sortOrder ?? a?.pageNo ?? 0) - (b?.sortOrder ?? b?.pageNo ?? 0));
  } catch {
    return [];
  }
}

/** Speicher-Referenz der ersten Seite (für die Immobilien-Dokumentablage). */
export function ersteSeiteAusListe(seitenListe) {
  const erste = (Array.isArray(seitenListe) ? seitenListe : [])
    .map((p) => p?.mediaId ?? p?.doc?.mediaId ?? null)
    .find((m) => m && (m.url || m.path));

  return { mediaUrl: erste?.url ?? '', mediaPath: erste?.path ?? erste?.key ?? '' };
}

export function ersteSeiteVomSlot(slot) {
  return ersteSeiteAusListe(slot?.documentSlot?.documentPages ?? slot?.documentPages ?? []);
}

function urlsAusSeiten(seiten) {
  return (Array.isArray(seiten) ? seiten : [])
    .map((p) => p?.mediaId?.url ?? p?.doc?.mediaId?.url ?? p?.url)
    .filter((u) => typeof u === 'string' && /^https?:\/\//.test(u));
}

/**
 * Alle auslesbaren Dokumente (Slots mit Seiten) samt AT-Zuordnung.
 * Async, weil die Seiten-URLs je Slot nachgeladen werden müssen, wenn die
 * Liste nur Id-Strings trägt — so funktioniert „Alle auslesen" für ALLE
 * Dokumente aller Sektionen (Martin 30.08.2026).
 */
export async function sammleDokumente(customerDocumentList, fallId) {
  const dokumente = [];
  const gruppen = Array.isArray(customerDocumentList) ? customerDocumentList : [];
  for (const gruppe of gruppen) {
    const applicant =
      gruppe?.type === 'antragsteller' && gruppe?.applicant === 'secondApplicant'
        ? 'secondApplicant'
        : 'firstApplicant';
    for (const slot of Array.isArray(gruppe?.documentSlots) ? gruppe.documentSlots : []) {
      let seiten = seitenVomSlot(slot);
      let referenz = ersteSeiteVomSlot(slot);
      if (!seiten.length && slotHatSeiten(slot) && slot?.id && fallId) {
        // eslint-disable-next-line no-await-in-loop
        const nachgeladen = await seitenNachladen(slot.id, fallId);
        seiten = urlsAusSeiten(nachgeladen);
        referenz = ersteSeiteAusListe(nachgeladen);
      }
      if (!seiten.length) continue;
      dokumente.push({
        name: slot?.name ?? slot?.preset?.name ?? 'Dokument',
        seiten,
        applicant,
        slotId: slot?.id ?? '',
        ...referenz
      });
    }
  }

  return dokumente;
}

/**
 * Dokumente für die Kette nach „Automatisch zuordnen": die frisch befüllten
 * Fächer kennen wir nur per Slot-Id — Seiten IMMER per Einzelabruf holen
 * (die Redux-Liste ist in dem Moment noch alt). Fächer ohne ladbare Seiten
 * werden still übersprungen (nichts zu lesen).
 *
 * @param {Array<{slotId:string, name:string, applicant:string}>} faecher
 */
export async function dokumenteVonFaechern(faecher, fallId) {
  const dokumente = [];
  for (const fach of Array.isArray(faecher) ? faecher : []) {
    if (!fach?.slotId || !fallId) continue;
    // eslint-disable-next-line no-await-in-loop
    const nachgeladen = await seitenNachladen(fach.slotId, fallId);
    const seiten = urlsAusSeiten(nachgeladen);
    if (!seiten.length) continue;
    dokumente.push({
      name: fach.name || 'Dokument',
      seiten,
      applicant: fach.applicant === 'secondApplicant' ? 'secondApplicant' : 'firstApplicant',
      slotId: fach.slotId,
      ...ersteSeiteAusListe(nachgeladen)
    });
  }

  return dokumente;
}

/**
 * @param {string} fallId Loan-Application-Id
 * @returns {{ auslesen: (dokumente: object[]) => Promise<void>, laufend: boolean,
 *             stand: string, dialoge: React.ReactNode }}
 */
export function useKiAuslese(fallId) {
  const dispatch = useDispatch();
  const [laufend, setLaufend] = useState(false);
  const [stand, setStand] = useState('');
  // Gelbe Positionen des letzten Laufs + Kundenkontakt — Grundlage der
  // gesammelten Nachforderung (Konzept Punkt 2). null = Dialog zu.
  const [nachforderung, setNachforderung] = useState(null);
  // Abweichungen Dokument↔Akte des letzten Laufs (Eingabefehler-Korrektur,
  // Martin 30.08.2026) — Übernahme nur per Haken im Dialog. null = Dialog zu.
  const [abweichungen, setAbweichungen] = useState(null);

  /** Ausgelesene Ergebnisse in Selbstauskunft + Kunde übernehmen. */
  const uebernehmen = async (ergebnisse) => {
    const show = await showLoanApplicationApi(fallId);
    if (!show?.success) throw new Error('Vorgang konnte nicht gelesen werden');
    const anwendung = show?.data?.application ?? {};
    const kundeId = show?.data?.customerId ?? anwendung?.customerId ?? null;

    let households = Array.isArray(anwendung?.households) ? anwendung.households : [];
    const uebernommen = [];
    const uebersprungen = [];
    const abweichungsListe = [];
    const alleFelder = {};

    ergebnisse.forEach((e) => {
      // KI-Hinweis aus dem Dokument schlägt die Sektionszuordnung nur, wenn er
      // eindeutig AT2 meldet (z. B. Ausweis des Partners im AT1-Fach).
      const applicant = e.antragstellerHinweis === 'AT2' ? 'secondApplicant' : e.applicant;
      const plan = planeUebernahme({ households }, e.felder, applicant);
      households = plan.households;
      uebernommen.push(...plan.uebernommen.map((u) => ({ ...u, dokument: e.name })));
      uebersprungen.push(...plan.uebersprungen.map((u) => ({ ...u, dokument: e.name })));
      abweichungsListe.push(...(plan.abweichungen ?? []).map((a) => ({ ...a, dokument: e.name })));
      if (applicant === 'firstApplicant') Object.assign(alleFelder, e.felder ?? {});
    });

    // Audit IMMER schreiben (auch wenn 0 Felder übernommen wurden) — der
    // Vermittler soll nachvollziehen können, was die KI gesehen hat.
    const audit = {
      am: new Date().toISOString(),
      dokumente: ergebnisse.map((e) => ({
        name: e.name,
        dokumentTyp: e.dokumentTyp,
        felder: e.felder,
        hinweise: e.hinweise
      })),
      uebernommen,
      uebersprungen,
      abweichungen: abweichungsListe
    };

    // Immobilien-Dokumente (Martin 20.08.2026): erkannte Grundbuchauszüge/SZE
    // automatisch an das richtige Objekt der Pro-Akte legen — im SELBEN
    // Speicherlauf (proAnalyse.…dokumente[]), kein zweiter Save.
    const immoPlan = planeImmoAblage({ application: anwendung, ergebnisse, fallId });

    const patch = { proAnalyse: { ...immoPlan.proAnalyse, easydocsKiAuslese: audit } };
    if (uebernommen.length) patch.households = households;

    const gespeichert = await saveLoanApplicationApi(fallId, patch);
    if (!gespeichert?.success) throw new Error('Speichern am Vorgang fehlgeschlagen');

    // Kundenakte-Hälfte: dieselben Einträge an die Kundenobjekte der
    // Objekt-Zentrale (Adress-Slug). Scheitert nur dieser Teil, bleibt die
    // Pro-Ablage bestehen — der Fehler wird gemeldet, nicht verschluckt.
    let kundenakte = { abgelegt: 0, ohneObjekt: [] };
    if (immoPlan.kundenakte.length) {
      try {
        const antwort = await immoUnterlagenAblegen(immoPlan.kundenakte);
        kundenakte = {
          abgelegt: Number(antwort?.abgelegt) || 0,
          ohneObjekt: Array.isArray(antwort?.ohneObjekt) ? antwort.ohneObjekt : []
        };
      } catch (f) {
        toast.warn(
          `Kundenakte: Ablage nicht möglich (${f?.message || 'Fehler'}) — Pro-Akte ist gespeichert.`
        );
      }
    }

    // Verbundener Kunde: nur vorhandene UND leere Schlüssel (AT1-Felder).
    let kundeFelder = 0;
    if (kundeId) {
      try {
        const details = await CustomerDetails(kundeId);
        const kunde = details?.data ?? details;
        const kPatch = kundenPatch(kunde, alleFelder);
        kundeFelder = Object.keys(kPatch).length;
        if (kundeFelder) await updateDetailsApi(kundeId, kPatch);
      } catch {
        kundeFelder = 0;
      }
    }

    return {
      uebernommen,
      uebersprungen,
      abweichungen: abweichungsListe,
      kundeFelder,
      immoAbgelegt: immoPlan.abgelegt,
      immoHinweise: immoPlan.hinweise,
      kundenakte
    };
  };

  const auslesen = async (dokumente) => {
    if (!fallId || laufend) return;
    if (!dokumente.length) {
      toast.info('Kein Dokument mit Seiten zum Auslesen gefunden.');

      return;
    }

    setLaufend(true);
    try {
      const ergebnisse = [];
      for (let i = 0; i < dokumente.length; i += 1) {
        setStand(`${i + 1}/${dokumente.length}`);
        const d = dokumente[i];
        try {
          // eslint-disable-next-line no-await-in-loop
          const antwort = await kiAuslesen(fallId, { name: d.name, seiten: d.seiten });
          ergebnisse.push({ ...d, ...(antwort?.data ?? {}) });
        } catch (f) {
          toast.error(`${d.name}: ${f?.message || 'Auslesung fehlgeschlagen'}`);
        }
      }

      if (!ergebnisse.length) return;

      // ── AMPEL (bestätigtes Konzept 24.08.2026, Punkt 1) ────────────────────
      // GRÜN: erkennungsGuete ≥ 99 UND lesbarkeit 'gut' UND keine inhaltliche
      // Auffälligkeit → Position wird automatisch abgehakt (APPROVED). Abhaken
      // ist eine Aussage an die Bank — deshalb NIE bei Warnungen. GELB (sicher
      // erkannt, aber Hinweis wie „abgelaufen") bleibt unangetastet und geht
      // gesammelt in die Nachforderung.
      setStand('Abhaken…');
      let abgehakt = 0;
      const gelbe = [];
      for (const e of ergebnisse) {
        const gruen =
          Number(e?.erkennungsGuete) >= 99 &&
          e?.lesbarkeit === 'gut' &&
          !(Array.isArray(e?.hinweise) && e.hinweise.length > 0);
        if (gruen && e.slotId) {
          try {
            // eslint-disable-next-line no-await-in-loop
            const ok = await editDocumentSlot(e.slotId, { status: 'APPROVED' });
            if (ok?.data?.success) abgehakt += 1;
          } catch {
            // Abhaken ist Komfort — die Auslese-Ergebnisse stehen trotzdem.
          }
        } else if (e?.hinweise?.length) {
          gelbe.push(`${e.name}: ${e.hinweise.join('; ')}`);
        }
      }
      if (abgehakt) {
        dispatch(setFetchLoading(true));
        toast.success(
          `${abgehakt} Position${abgehakt === 1 ? '' : 'en'} automatisch abgehakt (≥ 99 % sicher, ohne Auffälligkeit).`
        );
      }
      // GELB → gesammelte Nachforderung statt flüchtiger Toasts (Martin:
      // „bei gelb direkt beim kunden neues dokument anfordern … gesammelt
      // nach dem checklauf"). Kontakt aus AT1 des Falls, im Dialog editierbar —
      // versendet wird NUR auf Klick.
      if (gelbe.length) {
        let kontakt = {};
        try {
          const show = await showLoanApplicationApi(fallId);
          const daten = show?.data?.application ?? {};
          const k = at1Kontakt(daten);
          kontakt = {
            name: atName(daten, 'households.0.applicants.firstApplicant'),
            email: k?.email ?? '',
            telefon: k?.tel ?? ''
          };
        } catch {
          // Ohne Kontakt öffnet der Dialog mit leeren Feldern.
        }
        setNachforderung({
          positionen: gelbe.map((g) => {
            const [n, ...rest] = g.split(': ');

            return { name: n, grund: rest.join(': ') };
          }),
          kontakt
        });
      }

      setStand('Übernehmen…');
      const bilanz = await uebernehmen(ergebnisse);
      const kunde = bilanz.kundeFelder ? `, ${bilanz.kundeFelder} beim Kunden` : '';
      toast.success(
        `KI-Auslesung fertig: ${bilanz.uebernommen.length} Feld${
          bilanz.uebernommen.length === 1 ? '' : 'er'
        } in die Selbstauskunft übernommen${kunde} (${bilanz.uebersprungen.length} übersprungen — Details am Vorgang).`
      );

      // Eingabefehler-Korrektur (Martin 30.08.2026): weicht ein BELEGTES
      // Aktenfeld vom Dokument ab, entscheidet der Vermittler im Dialog —
      // nie stilles Überschreiben.
      if (bilanz.abweichungen.length) {
        setAbweichungen(bilanz.abweichungen);
      }

      // Immobilien-Dokumente: eigene Meldung, damit der Automatismus sichtbar
      // ist — und Nicht-Zuordenbares beim Namen genannt wird statt still zu
      // verschwinden.
      if (bilanz.immoAbgelegt.length) {
        const inKundenakte = bilanz.kundenakte.abgelegt
          ? `, ${bilanz.kundenakte.abgelegt}× in der Kundenakte`
          : '';
        toast.success(
          `${bilanz.immoAbgelegt.length} Objektdokument${
            bilanz.immoAbgelegt.length === 1 ? '' : 'e'
          } (Grundbuch/SZE) an der Immobilie abgelegt${inKundenakte}.`
        );
      }
      if (bilanz.kundenakte.ohneObjekt.length) {
        toast.info(
          `Kundenakte: kein Kundenobjekt zu ${bilanz.kundenakte.ohneObjekt.join(
            ', '
          )} — erst den Objekt-Import im Kundenreiter „Bestandsobjekte" laufen lassen.`
        );
      }
      bilanz.immoHinweise.forEach((h) => toast.info(h));
    } catch (f) {
      toast.error(f?.message || 'KI-Auslesung fehlgeschlagen');
    } finally {
      setLaufend(false);
      setStand('');
    }
  };

  const dialoge = (
    <>
      {nachforderung && (
        <NachforderungDialog
          fallId={fallId}
          positionen={nachforderung.positionen}
          kontakt={nachforderung.kontakt}
          onSchliessen={() => setNachforderung(null)}
        />
      )}
      {abweichungen && (
        <AbweichungDialog
          fallId={fallId}
          abweichungen={abweichungen}
          onSchliessen={() => setAbweichungen(null)}
          onUebernommen={() => dispatch(setFetchLoading(true))}
        />
      )}
    </>
  );

  return { auslesen, laufend, stand, dialoge };
}
