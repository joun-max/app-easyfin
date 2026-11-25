# Header-Grafik „Anbieter-Kartei" — Übergabe an das Einbau-Team

**Martins Auftrag (wörtlich):** „nicht sinnvoll, dass es Bankenkartei heißt, sind ja
auch andere Produktanbieter dabei. bitte designe auch den header hier über google ai
studio neu im design von Kredithaus24"

Erzeugt am 30.07.2026 über Google AI Studio (`gemini-2.5-flash-image`).
Generator: `scripts/bibiHeaderGrafik.mjs` (Prompts dort im Klartext, reproduzierbar).
**Nichts davon ist eingebaut** — diese Notiz ist die Bauanleitung.

---

## 1. Dateien

| Datei | Format | Motiv |
|---|---|---|
| `header-anbieter-v1.webp` / `.png` | 1600×320 | Biber-Maskottchen mittig-rechts, dahinter dezente Anbieter-Icons (Schild, Bank, Blitz, Haus, Lupe) |
| `header-anbieter-v2.webp` / `.png` | 1600×320 | **Empfehlung** — Kachelreihe (Bank, Schild, Blitz, Haus, Dokument) im Bogen, Biber lugt rechts hinter der letzten Kachel hervor |
| `header-anbieter-v3.webp` / `.png` | 1600×320 | Sehr ruhige Fläche, großer angeschnittener Biber am rechten Rand, Icons nur als Wasserzeichen |
| `pruef/schmal-v1..v3.webp` | 780×280 | **Nur Prüfbilder**, nicht ausliefern — zeigen den Mobil-Anschnitt bei `object-fit: cover` |

Beide Formate liegen bereit: `.webp` für den Einbau (≈ 1/4 der Größe), `.png` als
verlustfreie Rückfallebene. Kein Text ist eingebacken — **Überschrift und Unterzeile
bleiben HTML** (Vorgabe).

## 2. Empfehlung: v2

- **Trägt den neuen Namen.** Die Kachelreihe ist visuell eine *Kartei* — und die fünf
  Symbole zeigen genau das, worum es Martin geht: nicht nur Banken, sondern Bank,
  Versicherer (Schild), Energie (Blitz), Bausparen/Immobilie (Haus) und Vertragswerk
  (Dokument).
- **Ruhigste Textzone.** Die linken ~55 % sind eine reine Blaufläche ohne Motive; die
  Icons starten erst bei ca. 54 % Breite. Bei v3 liegt das Bank-Wasserzeichen schon bei
  ~35 % und läuft unter langen Überschriften durch.
- **Beste Skalierung.** Die Kacheln bleiben auch bei 120 px Höhe lesbar, während der
  große Biberkopf aus v3 dann den halben Banner füllt.
- v1 ist die sichere Alternative, wenn das Maskottchen prominenter sein soll.

## 3. CSS-Empfehlung

```css
.anbieterKarteiHeader {
  position: relative;
  height: 160px;                /* Desktop */
  border-radius: 12px;
  overflow: hidden;
  /* Fallback + Ladefarbe, deckungsgleich mit dem Bildverlauf */
  background: linear-gradient(90deg, #0177b3 0%, #016192 100%);
}
.anbieterKarteiHeader img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: right center;   /* wichtig: schneidet links (leer) ab, nicht rechts */
  display: block;
}
/* Textlesbarkeit: dunkler Verlauf von links, Bild bleibt rechts sichtbar */
.anbieterKarteiHeader::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, rgba(1,97,146,.85) 0%, rgba(1,97,146,.55) 45%, rgba(1,97,146,0) 75%);
  pointer-events: none;
}
.anbieterKarteiHeader > .inhalt {
  position: relative;            /* über dem ::after-Overlay */
  z-index: 1;
  max-width: 52%;                /* Text bleibt in der ruhigen Zone */
  padding: 0 0 0 28px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  height: 100%;
  color: #fff;
}
@media (max-width: 900px) {
  .anbieterKarteiHeader { height: 120px; }
  .anbieterKarteiHeader > .inhalt { max-width: 65%; padding-left: 18px; }
}
@media (max-width: 600px) {
  .anbieterKarteiHeader { height: 96px; }
  .anbieterKarteiHeader > .inhalt { max-width: 100%; }
  /* Auf sehr schmalen Geräten trägt die Grafik nichts mehr bei: */
  .anbieterKarteiHeader img { opacity: .35; }
}
```

**Höhen:** Desktop 160 px, Tablet 120 px, Mobil 96 px. Die Grafik ist 1600×320 (5:1) —
bei 160 px Höhe wird sie 1:1 dargestellt, darüber hinaus nicht hochskalieren.

**Überschrift:** ~22–24 px, `font-weight: 700`, weiß; Unterzeile ~13–14 px mit
`rgba(255,255,255,.82)`. Weißer Text auf `#016192` liegt bei Kontrast ≈ 7:1 (AA/AAA).

**Ladeverhalten:** `loading="lazy"` genügt (der Header steht in einem Tab-Panel),
`alt=""` setzen — die Grafik ist dekorativ, die Information steht im HTML-Text.

## 4. Umbenennung „Banken-Kartei" → „Anbieter-Kartei"

Der Tab wird umbenannt. Fundstellen (Stand 30.07., Branch `feat/easyhypo-pro-integration`):

- `src/moduleNativ/bibi/Modul.jsx:74` — `label: 'Banken-Kartei'` (Reiter-Beschriftung)
- `src/moduleNativ/bibi/Modul.jsx:265` — `<BereichsPanel … label="Banken-Kartei">`
- `src/moduleNativ/bibi/Modul.jsx:280` — `<Platzhalter label="Die Banken-Kartei" />`
- `src/moduleNativ/bibi/Modul.jsx:7,20,264` — Kommentare/Kopfzeilen
- `src/moduleNativ/bibi/avatar/GespraechsPanel.jsx:97` — Quellen-Präfix `[Banken-Kartei]`
  im Bibi-Antworttext (**nur nach Absprache ändern** — der Präfix taucht in
  Kundengesprächs-Ausgaben auf)

Der Reiter-Key `'banken'` sollte **unverändert** bleiben: er steckt in gespeicherten
Zuständen und Deep-Links. Nur die sichtbaren Labels ändern.

## 5. Nachziehen / neu erzeugen

```bash
cd C:\dev\easyfin-app
node scripts/bibiHeaderGrafik.mjs v2 --force   # eine Variante neu
node scripts/bibiHeaderGrafik.mjs --alle       # alle fehlenden
```

Der Key kommt aus `GEMINI_API_KEY` (Umgebung oder `C:\dev\kredithaus24\.env.local`) und
wird nie ausgegeben. Bei Budget-Ende (402/429/RESOURCE_EXHAUSTED) bricht das Skript
sofort mit Exit-Code 3 ab, statt Retries zu verbrennen.
