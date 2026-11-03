# Bestandsobjekte-Zentrale: Import · Plakette · Exposé · Projekte · Policen · Bestätigung

## STAND 12.08.2026 — Teil 1–3 UMGESETZT (Sitzung 1), uncommitted

- Teil 1 Aggregator: `kundenObjekte.server.js` (reine Logik) +
  `pages/api/vertraege/kundenobjekte.js` (GET Liste / POST Importlauf) +
  Modell `server/modelle/KundenObjekt.js` (Collection `kundenobjekte`,
  Plaketten-Zähler `kundenobjektzaehler`, atomar). Datenquelle der Fälle:
  Suite-API `GET /customers/:id/loan-applications` → `:id/show`
  (applicantData) — NICHT der easyhypo-Bestand; Begründung im Kopf von
  kundenObjekte.server.js. Import NUR auf Klick.
- Teil 2 Kundenreiter: `Bestandsobjekte.jsx` hat oben die neue Sektion
  „Objekt-Zentrale (Immobilienplaketten)" (Kacheln: Plakette, Art,
  Bestätigt-Status, Stammdaten-Chips, Quellen-Cases → /easybaufi/<fallId>;
  Import-Knopf). Der easyhypo-Teil darunter unverändert.
- Teil 3 Plakette in der Fallansicht: `PlakettenChip.jsx` +
  `pages/api/vertraege/plakette.js` (Slug-Lookup, lesend); eingebaut in
  `pro/nativ/ProAkteNativ.jsx` (Immobilie-Reiter, über der Zweck-Auswahl).
- Vorgriff Teil 5/6 (reine Logik, schon getestet): `policenZuordnen()`
  (4 Sparten wohngebaeude/haus-grundstueckshaftpflicht/hausrat/glasbruch),
  `bestaetigungSetzen()` (nur Aufwertung), `grundbuchNamenMatch()` (A4).
- Tests: `scripts/kundenObjekteAssertions.mjs` → 41/41 grün
  (`npm run test:kundenobjekte`); Kompilierprobe 200 auf
  /customers/:id/bestandsobjekte + /easybaufi/:id, 401-JSON der neuen APIs.
- OFFEN für Sitzung 2: Teil 4 (Exposé-Knopf → EasyImmo, easyImmoExposeId),
  Teil 5 UI (Policen-Doppeldarstellung in der Kachel; Risikoanschrift-Feld am
  Vertrag klären), Teil 6 UI (Bestätigungs-Knopf + Grundbuch-KI-Weg über
  EasyDocs-Vision), Teil 7 (Unterlagen-Klappmodul), Klicktest eingeloggt.

## KLICKTEST-BEFUND 12.08.2026 — „0 Fälle gelesen" → Kunde↔Fall-Matching

Martin (wörtlich): „er sagt er findet keine Fälle, aber es gibt jede menge...
das matching funktioniert noch nicht richtig zwischen Kunde und Easybaufi,
easykredit, easybiz easymod und easyimmo easyasset easyvalue"

- Ursache: Die Relation `GET /customers/:id/loan-applications` ist bei
  Bestandskunden häufig LEER — die Fälle wurden eigenständig angelegt und
  tragen keine Verknüpfung zum Kundendatensatz (Beispiel Klicktest: 35
  Fälle desselben Nachnamens in der Fall-Liste, Relation 0).
- Fix (umgesetzt): Importlauf hat einen zweiten Beschaffungsweg —
  Kundenprofil über `GET /customers/overview/:id` (Muster signaleAus,
  vertrage/index.jsx), dann `POST /loan-applications/short-list?q=<Nachname>`;
  Kandidaten zählen NUR nach positivem Abgleich in der Vollakte
  (`fallGehoertZuKunde`: applicant.profileId === externeKundeId ODER
  Vor- UND Nachname kennung-normalisiert; Vorname-Präfix für Doppelnamen).
  Relation bleibt Vorrangweg; Kennzahlen neu: viaRelation/viaSuche/verworfen.
- Tests: Sektion 9 in kundenObjekteAssertions.mjs → 50/50 grün.
- WEITER OFFEN: dasselbe Matching-Problem betrifft laut Martin auch
  EasyKredit, EasyBiz, EasyMod, EasyImmo, EasyAsset, EasyValue — eine
  zentrale Kunde↔Fall-Matching-Schicht ist als eigenes Vorhaben nötig.

Auftrag Martin 11.08.2026 (wörtlich, in 7 Teile zerlegt):
„importiere aus allen verbundenen Cases zwischen Kunde und Case … die
Bestandsobjekte in die Kundenbestandsobjektübersicht und ordne alle Cases in
denen im hauptreiter Immobilie ein Bestandsobjekt welches bereits in einem
anderen Case als Bestandsobjekt geführt wurde eine immobilienplakette zu die
auch in easyimmo als Expose erzeugt wird. alle objekte die keine
bestandsobjekte sind in den bauficases sind Projekte. diese ebenfalls erzeugen
und alle Cases zuordnen. dann die Wohngebäudepolicen und haus und
Grundbesitzerhaftpflicht sowie Hausrat und Glasversicherung als
doppeldarstellung in den Objekten anzeigen neben der Gesamtübersicht der
Verträge. einen bestätigungsbutton in der Immobilien / Projektkachel …
Bestandsobjekt … in seinem Besitz, oder automatisch bestätigen lassen durch
gegencheck des Grundbuchauszugs. dieser wird zusätzlich zum bestehenden
Darlehensvertrag und der Sicherungszweckerklärung und allen objektunterlagen
zu diesem objekt in einem aufklappbaren modul gespeichert."

## Vorarbeit, auf der aufgesetzt wird (nicht neu bauen!)

- Kundenprofil-Reiter „Bestandsobjekte" existiert (07.08., vertraege-Modul):
  zeigt heute „Noch kein Bestandskunde zugeordnet" — Datenweg Kunde↔Case über
  die Verträge-Zuordnung.
- EP2-Bestandsabgleich (05.08.): **Adress-Matching statt _id** ist die
  bewährte Dublettenregel (Straße+Nr+PLZ-Slug); „Fall-Immobilie ⇒ Projekt"
  existiert konzeptionell (projekt-bestandsobjekte-kundenansicht, 05.08.).
- EasyImmo v2 (FIO-Design) besitzt die Exposé-/Objektkarte + Portal-Pushliste.
- Objekt-Unterlagen: EasyDocs führt Slots je Fall; ObjektSicherheiten kennt
  Darlehen↔Grundschuld je immoId.

## Datenmodell (neu, easyhypo-Mongo)

`KundenObjekt` (Collection `kundenobjekte`):
- kundeId (Suite-Customer), adressSlug (Matching-Schlüssel), anschrift{...}
- art: 'bestand' | 'projekt'
- plaketteNr (laufend je Mandant, z. B. OBJ-000123) — DIE Immobilienplakette
- quellen: [{ caseId, rolle: 'bestand'|'finanzierungsobjekt', immoRef }]
- easyImmoExposeId (nach Erzeugung)
- besitzBestaetigt: { status: 'offen'|'broker'|'grundbuch', am, durch,
  dokumentId? }

## Bauplan (Reihenfolge = Abhängigkeit)

1. **Aggregator** `kundenObjekte.server.js`: alle Cases des Kunden (über die
   bestehende Verträge-Kundenzuordnung) → Bestandsimmobilien
   (existingImmobilienCapture) + Finanzierungsobjekte einsammeln, per
   adressSlug deduplizieren, `KundenObjekt` upserten. Bestandsobjekt in
   Case B, das schon in Case A geführt wird ⇒ gleiche Plakette, beide Cases
   in `quellen`. Finanzierungsobjekt ohne Bestands-Treffer ⇒ art 'projekt'.
2. **Kundenreiter füllen**: Bestandsobjekte-Tab liest `kundenobjekte`
   (Kacheln: Plakette, Anschrift, Quellen-Cases als Chips, Bestätigt-Status).
3. **Plakette in der Fallansicht**: Hauptreiter Immobilie zeigt den
   Plaketten-Chip, wenn der adressSlug auf ein KundenObjekt matcht (lesend).
4. **EasyImmo-Exposé**: je KundenObjekt Knopf „Exposé erzeugen" → bestehende
   EasyImmo-Objektanlage mit Stammdaten; easyImmoExposeId zurückschreiben.
   ANNAHME A2: Erzeugung NUR auf Klick (je Objekt oder „alle dieses Kunden"),
   kein Massen-Autolauf — 2.000+ Kunden würden EasyImmo sonst fluten.
5. **Policen-Doppeldarstellung**: Verträge des Kunden mit Sparten Wohngebäude,
   Haus-&-Grundbesitzerhaftpflicht, Hausrat, Glas (Sparten-Katalog
   vertragMeta/bdCodes) per Risikoanschrift→adressSlug dem Objekt zuordnen
   und in der Objektkachel spiegeln; der Vertrag bleibt zusätzlich in der
   Gesamtübersicht (genau die geforderte Doppeldarstellung).
6. **Bestätigung**: Kachel-Knopf „Als Bestandsobjekt bestätigen" (broker).
   „Automatisch per Grundbuchauszug": bestehender EasyDocs-Vision-Weg liest
   Abt. I (Eigentümer) und vergleicht mit dem Kundennamen → Status
   'grundbuch' + dokumentId. ANNAHME A4: der Auto-Check setzt NUR den
   internen Status; Formulierungen mit Außenwirkung erst nach jur. Freigabe.
7. **Unterlagen-Klappmodul je Objekt**: aufklappbar in der Objektkachel —
   Grundbuchauszug, Darlehensvertrag, SZE + alle Objektunterlagen. Quelle:
   EasyDocs-Slots der Quellen-Cases (Sektion Immobilien/Bestandsobjekt,
   immoRef-Filter); KEINE Doppelablage, nur verlinkte Anzeige.

## Annahmen (gelten, bis Martin widerspricht)

- A1 Matching = adressSlug (wie EP2-Abgleich); manuelle Zusammenführung in
  der Kachel für Sonderfälle (Neubau ohne Hausnummer).
- A2 Exposé auf Klick, kein Massen-Autolauf.
- A3 Plaketten-Nummernkreis mandantenweit fortlaufend, Präfix OBJ-.
- A4 Grundbuch-Gegencheck = Namensabgleich Abt. I; bei Nichtübereinstimmung
  bleibt 'offen' + Hinweis, keine Auto-Ablehnung.

## Testplan

`scripts/kundenObjekteAssertions.mjs`: Dedup über 3 Cases,
Projekt-Ableitung, Plaketten-Stabilität bei Re-Import, Policen-Zuordnung je
Sparte, Bestätigungs-Statuswechsel, Grundbuch-Match positiv/negativ.

Aufwand realistisch: eine fokussierte Sitzung für 1–3 (Aggregator, Reiter,
Plakette), eine zweite für 4–7 (Exposé, Policen, Grundbuch-KI, Unterlagen).

## STAND 12.08. NACHTS (Sitzung 3) — zusätzlich umgesetzt

- Kurz-Exposé-Kacheln (Bild-Slot, Besitz-Menü broker, Löschen mit Dialog,
  Darlehen/Nutzung/Sicherheit/Grundbuch, Stage-Ampel der Fall-Chips).
- Teil 4 v1: Kachel/Vorschau-Button legt EasyImmo-Objekt MIT allen Stammdaten
  an (objektart/bj/fl/kpW/nutzungsart + Adresse), verankert easyImmoExposeId
  (PATCH, einmalig) und öffnet /pro/easyimmo?objekt=<id> (neuer Deep-Link).
- Teil 5 v1: Policen-Zuordnung client-seitig (vertraegeLaden → policenZuordnen)
  in Kachel + Vorschau; ohne Risikoanschrift → benannter Hinweis.
- Objekt-VORSCHAU im Kunden (Dialog): Kachel-Klick öffnet Vorschau mit
  Verträgen/Sicherheiten + Google-Maps-Karte (keyless Embed); EasyImmo NUR
  per Button. EasyImmo-Sidebar in EasyFin-Optik (primary.dark, beide Modi).

## OFFENE ARBEITSPAKETE (Martins Aufträge 12.08. nachts — nächste Sitzungen)

1. **Grundbuchcheck + EasyDocs-Auslese je Objekt (Teil 6/7 Vollausbau):**
   „Grundbuchcheck und Dokumentenauslese aus easydocs zu dem objekt anstreben
   und die richtigen Dokumente für die Vermarktung des Objektes herleiten und
   abspeichern." — EasyDocs-Slots der Quellen-Cases nach Objektdokumenten
   filtern (immoRef), Grundbuchauszug per Vision lesen (grundbuchNamenMatch
   existiert), Vermarktungs-Dokumentenkatalog herleiten (Energieausweis,
   Grundriss, Flurkarte, Teilungserklärung bei ETW …) und am
   KundenObjekt/Exposé SPEICHERN.
2. **Street View + Bild direkt am Objekt:** Street View Static API braucht
   GOOGLE_MAPS_API_KEY (Google Cloud, ≈7 $/1000 Bilder; das Maps-Embed der
   Vorschau läuft schon keyless). Nach Key-Anlage: Street-View-Bild als
   Kachel-/Vorschaubild-Fallback. Bild-UPLOAD direkt am KundenObjekt (S3) als
   Alternative zum EasyImmo-Weg — Achtung: lokale Uploads gehen in den ECHTEN
   S3 (Runbook).
3. **Provisionspflegematrix Ausbaustufe 2 (nativ):** Stufe 1 ist LIVE
   (12.08.: easyhypo-Prototyp public/easyfin_provision_v2.html →
   easyfin-app/public/provisionsmatrix.html, eingebettet als iframe-Karte im
   ProvisionTab — exakt die easyhypo-UX). Stufe 2 = echte Portierung:
   BANKS_DATA/zInviterOverheadPct/BestProv-Rechenkern aus dem Prototyp
   (14.204 Zeilen) in React + Persistenz über die vorhandene
   provision-pools-API statt localStorage; plus Versicherungs-Logik
   (VSH-Umlage, Stornoreserve, Differenzprovision ± USt mit Hinweisfeld,
   siehe Memory partneruebersicht-vermittlerprofil) und quellen-individuelles
   „Erwartung sammeln" (Europace/blau direkt/PC24/Direktanbindungen als
   Quellen-Kacheln).
4. **Nachweis-Upload je Checklisten-Zeile** (DokumenteTab): Storage-Entscheidung
   EasyDocs-Slots vs. S3; lokal ginge jeder Upload in den ECHTEN S3 (Runbook).
5. **Unternehmensansicht /profile/compnay-details überarbeiten** (Martin
   12.08.: „logisch ergänzen was noch fehlt") — Bestandsaufnahme + Abgleich
   mit Company-Reiter der Partnerdetail.
5b. **PLZ-Matching in den Profil-Formularen** (Rest von „plz matching
   provinzauswahl", 12.08.): PLZ → Stadt/Bundesland-Autofill in
   ProfileForm/BasicForm; das im Memory erwähnte Adress-Autocomplete
   (lib/geo) liegt NICHT in easyfin-app — Quelle in easyhypo suchen oder
   PLZ-Katalog einbauen. (0-Verlust-Bug + Bundesland-Auswahl sind FERTIG.)
5c. **Profilbild-KI** (Martin 12.08., verbatim: „automatischeprofilbildanpassung
   und AI studio optimierung für alle Profilbilder … sodass sie immer perfekt
   im profilbild gut aussehen professionell die vermittler, auch wenn sie kein
   gutes bild hochladen"): Upload-Pipeline in handleProfilePicture
   (ProfileForm.jsx) um KI-Aufbereitung erweitern — Zuschnitt/Hintergrund/
   Ausleuchtung via Gemini-API (GEMINI_API_KEY als User-Env vorhanden, siehe
   Memory google-ai-studio-api-zugang) oder Bildbearbeitungs-API; Original
   behalten, optimierte Fassung als Avatar; Einwilligung/Impressumsfragen
   bedenken.
6. **AMEISE-Unterfunktionen matchen:** „aus der Ameise alle weiteren
   Unterfunktionen, E signatur kunden zusammenführung, VN Wechsel app einzeln
   durchgehen und Service mit unseren Services matchen" + Hauptansicht im
   Kunden optimieren (AMEISE-Übersicht als Vorlage: Kontaktleiste oben,
   Vermittler/Betreuer-Zeile, Tags, Verknüpfte Kunden, Notizen,
   Vertragskündigungen, VN-Wechsel-Zähler). Eigene Analyse-Sitzung.
