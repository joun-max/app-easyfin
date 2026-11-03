// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Bereich „banken" — Untertab „Profil" (typspezifisch).
//
// Nativer Nachbau von TypProfil() (bibi-modul.html Z. 8155). Welcher Block
// erscheint, entscheidet AUSSCHLIESSLICH superGroup(kategorie):
//   banken        → Block J (Annahmepolitik) + Produkte + Firmenfinanzierung
//                   + Objektbewertung
//   versicherungen→ Block K + Fuchskredit-Karte
//   bausparkassen → Block L
//   investment    → Block M
//   gewerbe/leasing/foerder → kompakte Zeilenliste + Verweis auf „Gewerbe"
//   energie       → Vertriebsfelder des Strom-/Gasanbieters
//   sonst         → Fallback-Hinweis
//
// ⚠ Die Zusatzobjekte `gewerbe` und `energie` stammen im Original aus den
// Browser-Katalogen (public/bibi-gewerbefinanzierer-katalog.js bzw.
// bibi-energieanbieter-katalog.js) und lagen NUR im localStorage. Nativ werden
// sie erwartet, wenn der Bereich „gewerbe"/„energie" sie liefert — fehlen sie,
// erscheint der Verweis auf den jeweiligen Reiter (OFFEN-4 in der Übergabe).
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { Abschnitt, InfoRaster, Merkmal } from './bausteine';
import { FARBEN, PRODUCT_TYPE_SHORT, anzeige, superGroup } from './konstanten';
import { TEXTE, typProfilFallback } from './texte';

/** Read-only Vertriebsfelder eines Strom-/Gasanbieters (defensiv: en kann {} sein). */
export function EnergieVertriebInfo({ energie }) {
  const en = energie || {};

  return (
    <Abschnitt
      titel="Strom-/Gasanbieter – Vertrieb & Anbindung"
      farbe="#0f8a4f"
      hintergrund="var(--ef-ton-gruen)"
      rahmen="#bbf7d0"
    >
      <InfoRaster
        eintraege={[
          { label: 'Website', wert: en.website },
          { label: 'Vertriebs-E-Mail', wert: en.vertriebEmail },
          { label: 'Partnerprogramm / Kontakt-URL', wert: en.vertriebKontaktUrl },
          { label: 'Vertriebs-Telefon', wert: en.vertriebTelefon },
          { label: 'Partnerprogramm', wert: en.partnerprogramm },
          { label: 'API / Schnittstelle', wert: en.api },
          { label: 'SSO (Vermittler)', wert: en.sso },
          { label: 'Sparte', wert: en.sparte },
          { label: 'Anbieter-Kategorie', wert: en.kategorie },
          { label: 'Quelle', wert: en.quelle }
        ]}
      />
    </Abschnitt>
  );
}

/** Eine Label/Wert-Zeile der Gewerbe-Ansicht (Original: zeile()). */
function GewerbeZeile({ label, wert, link }) {
  if (!wert) return null;

  return (
    <Stack
      direction="row"
      spacing={1}
      sx={{ fontSize: '.75rem', px: 0.5, py: 0.4, lineHeight: 1.5 }}
    >
      <Typography
        sx={{ fontSize: '.75rem', color: FARBEN.textSehrLeise, minWidth: 130, flexShrink: 0 }}
      >
        {label}
      </Typography>
      {link ? (
        <Link
          href={wert}
          target="_blank"
          rel="noopener noreferrer"
          sx={{ fontSize: '.75rem', color: '#7c3aed', wordBreak: 'break-all' }}
        >
          {wert}
        </Link>
      ) : (
        <Typography sx={{ fontSize: '.75rem', color: '#3a4652' }}>{wert}</Typography>
      )}
    </Stack>
  );
}

export default function BankProfil({ bank, produkte }) {
  const p = bank.profil || {};
  const grp = superGroup(bank.kategorie);
  const produktListe = (produkte || [])
    .map((x) => PRODUCT_TYPE_SHORT[x.typ] || x.typ || x.name)
    .filter(Boolean);

  if (grp === 'banken') {
    return (
      <Box>
        <Abschnitt
          titel="J · Annahmepolitik (privat)"
          farbe={FARBEN.primaer}
          hintergrund="var(--ef-ton-blau)"
          rahmen="var(--ef-rahmen)"
        >
          <InfoRaster
            eintraege={[
              { label: 'LTV / Beleihungsauslauf', wert: p.annahme_ltv },
              { label: 'Mindest-Eigenkapital', wert: p.annahme_ek },
              { label: 'Objektarten', wert: p.annahme_objektarten },
              { label: 'Einkommensarten', wert: p.annahme_einkommen },
              { label: 'Bonität / SCHUFA', wert: p.annahme_schufa },
              { label: 'Darlehensgrenzen', wert: p.annahme_grenzen }
            ]}
          />
        </Abschnitt>

        <Abschnitt titel="Produkte" farbe="#1976D2" hintergrund="var(--ef-ton-blau)" rahmen="var(--ef-rahmen)">
          {produktListe.length ? (
            <Stack
              direction="row"
              spacing={0.75}
              flexWrap="wrap"
              useFlexGap
              mb={anzeige(p.produkte_text) ? 1.25 : 0}
            >
              {produktListe.map((t, i) => (
                <Merkmal key={`${t}-${i}`} label={t} bg="#e0f2fe" fg="#1976D2" />
              ))}
            </Stack>
          ) : null}
          {anzeige(p.produkte_text) ? (
            <Typography sx={{ fontSize: '.76rem', color: 'var(--ef-tinte)', whiteSpace: 'pre-wrap' }}>
              {anzeige(p.produkte_text)}
            </Typography>
          ) : produktListe.length ? null : (
            <Typography
              sx={{ fontSize: '.72rem', color: FARBEN.textSehrLeise, fontStyle: 'italic' }}
            >
              {TEXTE.produkteImReiter}
            </Typography>
          )}
        </Abschnitt>

        <Abschnitt
          titel="Firmen-/Unternehmensfinanzierung"
          farbe="var(--ef-ton-text-lila)"
          hintergrund="var(--ef-ton-lila)"
          rahmen="var(--ef-rahmen)"
        >
          <InfoRaster
            spalten={1}
            eintraege={[
              {
                label: 'Abteilung / Produkte / gewerbl. Vermittlung',
                wert: p.firmenfinanzierung
              }
            ]}
          />
        </Abschnitt>

        <Abschnitt
          titel="Objektbewertung & Plattform vs. stationär"
          farbe="#a16207"
          hintergrund="var(--ef-ton-gelb)"
          rahmen="#fde68a"
        >
          <InfoRaster
            eintraege={[
              { label: 'Objektbewertung (Verfahren / Tools)', wert: p.objektbewertung },
              { label: 'Erreichbare Plattformen / Pools', wert: p.plattformen },
              { label: 'Konditions-/Margenlage', wert: p.konditionslage },
              { label: 'Vorab-/Votum-Möglichkeit', wert: p.vorabvotum }
            ]}
          />
        </Abschnitt>
      </Box>
    );
  }

  if (grp === 'versicherungen') {
    return (
      <Box>
        <Abschnitt
          titel="K · Versicherung – Sparten & Anbindung"
          farbe={FARBEN.primaer}
          hintergrund="var(--ef-ton-blau)"
          rahmen="var(--ef-rahmen)"
        >
          <InfoRaster
            eintraege={[
              { label: 'Sparten / Produkte', wert: p.vs_sparten },
              { label: 'Anbindung (§ 34d: Agentur/Makler, Pool/direkt)', wert: p.vs_anbindung },
              { label: 'Courtage / Bestandsprovision', wert: p.vs_courtage },
              { label: 'Annahme-/Underwriting-Grundsätze', wert: p.vs_underwriting },
              { label: 'Maklerverwaltung / BiPRO / Vergleicher', wert: p.vs_bipro }
            ]}
          />
        </Abschnitt>

        <Abschnitt
          titel="Kreditlinien-/Gewerbeprodukt (z. B. Fuchskredit / R+V)"
          farbe="var(--ef-ton-text-gelb)"
          hintergrund="var(--ef-ton-orange)"
          rahmen="#fed7aa"
        >
          <InfoRaster
            spalten={1}
            eintraege={[
              {
                label: 'Fuchskredit / Kreditlinie – Konditionen, Anbindung, Voraussetzungen',
                wert: p.vs_fuchskredit
              }
            ]}
          />
          {!anzeige(p.vs_fuchskredit) ? (
            <Typography sx={{ fontSize: '.66rem', color: 'var(--ef-ton-text-gelb)', lineHeight: 1.5, mt: 1 }}>
              {TEXTE.hinweisFuchskredit}
            </Typography>
          ) : null}
        </Abschnitt>
      </Box>
    );
  }

  if (grp === 'bausparkassen') {
    return (
      <Box>
        <Abschnitt
          titel="L · Bausparkasse – Tarifwelt & Zuteilung"
          farbe={FARBEN.primaer}
          hintergrund="var(--ef-ton-blau)"
          rahmen="var(--ef-rahmen)"
        >
          <InfoRaster
            eintraege={[
              { label: 'Tarifwelt', wert: p.bs_tarifwelt },
              { label: 'Zuteilungsregeln / -dauer', wert: p.bs_zuteilung },
              { label: 'Mindestsparguthaben / Regelsparbeitrag', wert: p.bs_mindestsparen },
              { label: 'Kombiprodukte', wert: p.bs_kombi },
              { label: 'Vermittler-Vergütung', wert: p.bs_verguetung }
            ]}
          />
        </Abschnitt>
        <Typography sx={{ fontSize: '.72rem', color: 'var(--ef-text-leise)', px: 0.5 }}>
          {TEXTE.hinweisBausparkassen}
        </Typography>
      </Box>
    );
  }

  if (grp === 'investment') {
    return (
      <Abschnitt
        titel="M · Investmentgesellschaft / KVG"
        farbe={FARBEN.primaer}
        hintergrund="var(--ef-ton-blau)"
        rahmen="var(--ef-rahmen)"
      >
        <InfoRaster
          eintraege={[
            { label: 'Produktpalette', wert: p.kvg_palette },
            { label: 'Vertriebszulassung / Erlaubnis (§ 34f / § 32 KWG)', wert: p.kvg_zulassung },
            { label: 'Depot-/Plattformanbindung', wert: p.kvg_depot },
            { label: 'Verwahrstelle', wert: p.kvg_verwahrstelle },
            { label: 'Vergütung (Ausgabeaufschlag/Bestand/Clean-Share)', wert: p.kvg_verguetung },
            { label: 'Reporting / Datenanbindung', wert: p.kvg_reporting }
          ]}
        />
      </Abschnitt>
    );
  }

  // Leasinggesellschaften, Förderinstitute und übrige Gewerbefinanzierer teilen
  // dieselbe Detailansicht — die Datenquelle (bank.gewerbe) ist bei allen dieselbe.
  if (grp === 'gewerbe' || grp === 'leasing' || (grp === 'foerder' && bank.gewerbe)) {
    const gw = bank.gewerbe || {};

    return (
      <Box>
        {(gw.produkte || []).length > 0 ? (
          <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap sx={{ px: 0.5, pb: 1 }}>
            {gw.produkte.map((x, i) => (
              <Merkmal key={`${x}-${i}`} label={x} bg="#f0f2f5" fg={FARBEN.textLeise} />
            ))}
          </Stack>
        ) : null}
        <GewerbeZeile label="Website" wert={gw.website} link />
        <GewerbeZeile label="Vertriebs-E-Mail" wert={gw.vertriebEmail} />
        <GewerbeZeile label="Partnerprogramm" wert={gw.vertriebKontaktUrl} link />
        <GewerbeZeile label="Vermittlerportal" wert={gw.vermittlerportal} link />
        <GewerbeZeile label="Telefon" wert={gw.vertriebTelefon} />
        <GewerbeZeile label="Zielkunden" wert={gw.zielkunden} />
        <GewerbeZeile label="BaFin-Erlaubnis" wert={gw.bafinLizenz} />
        <GewerbeZeile label="Verband" wert={gw.verband} />
        <Typography sx={{ fontSize: '.72rem', color: 'var(--ef-text-leise)', px: 0.5, pt: 1, lineHeight: 1.5 }}>
          {TEXTE.hinweisGewerbe}
          <Link href="/gewerbeanbindungen" sx={{ color: '#7c3aed', fontWeight: 600 }}>
            /gewerbeanbindungen
          </Link>
          .
        </Typography>
      </Box>
    );
  }

  if (grp === 'energie') {
    return (
      <Box>
        <EnergieVertriebInfo energie={bank.energie} />
        <Typography sx={{ fontSize: '.72rem', color: 'var(--ef-text-leise)', px: 0.5, lineHeight: 1.5 }}>
          {TEXTE.hinweisEnergie}
        </Typography>
      </Box>
    );
  }

  return (
    <Typography sx={{ fontSize: '.76rem', color: 'var(--ef-text-leise)', p: 1, lineHeight: 1.6 }}>
      {typProfilFallback(bank.kategorie)}
    </Typography>
  );
}
