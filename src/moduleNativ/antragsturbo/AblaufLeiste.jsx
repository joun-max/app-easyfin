// ─────────────────────────────────────────────────────────────────────────────
// Antragsarena — Ablauf-Führung: die Antragsoptimierung Schritt für Schritt.
//
// Martin 12.09.2026: groß, klar, wenig Text; Logik zwischen Schritt 3 und 4:
// Vollständigkeit ist bankabhängig, die Bank kennt man erst nach der Planung.
// Deshalb zwei Stufen: Grundcheck (bankneutral, schaltet Planen frei) und
// Bankcheck je Variante (schaltet den Arena-Check für diese Bank frei). Der
// Bankcheck ist ein Kreis mit Zähler, kein Rückschritt.
// ─────────────────────────────────────────────────────────────────────────────
import Box from '@mui/material/Box';
import Tooltip from '@mui/material/Tooltip';

import { bankSchluessel } from './fallchatStufen';
import { C } from './texte';

/** Banken der Varianten und wie viele davon den Bankcheck haben (Soll: bis 3). */
export function bankcheckStand(z) {
  const banken = [...new Set((z.varianten ?? []).map((v) => v?.bankName).filter(Boolean))];
  const geprueft = banken.filter((b) => z.fallchat?.banken?.[bankSchluessel(b)]?.abgeschlossenAm);

  return { banken, geprueft, soll: Math.min(3, banken.length) };
}

/** Schrittkatalog: kurzer Titel, EIN Satz „tun", Ort des Knopfs. */
export const SCHRITTE = [
  {
    id: 'vorgang',
    was: 'Die Antragsarena arbeitet immer auf genau einem Vorgang. Alle Panels, Prüfungen und Varianten beziehen sich auf den hier gewählten Fall.',
    titel: 'Vorgang wählen',
    tun: 'Oben einen Vorgang wählen.',
    wo: 'Suchfeld',
    erledigt: (z) => Boolean(z.caseId)
  },
  {
    id: 'reife',
    was: 'Prüft, ob alle EP2-Pflichtfelder belegt sind und die Kern-Dokumente vorliegen (bei Selbstständigen BWA/EÜR). Unter 100 % lässt sich kein Antrag einreichen; die fehlenden Punkte stehen im Panel Antragsreife.',
    titel: 'Antragsreife 100 %',
    tun: 'Fehlende Pflichtfelder und Kern-Dokumente nachtragen.',
    wo: 'Panel Antragsreife',
    erledigt: (z) => z.reife?.schwelleErreicht === true
  },
  {
    id: 'grund',
    was: 'Bibi geht im Chat der Pro-Akte die bankneutralen Pflichtangaben durch, die jede Bank braucht, und schreibt die Antworten direkt in die Akte. Fragen, die in Ihrem Betrieb nie relevant sind, lernt Bibi per „Unnötig". Erst danach ist „Varianten planen" frei.',
    titel: 'Bibi-Grundcheck',
    tun: 'Bibi fragt die bankneutralen Pflichtangaben ab. Danach ist Planen frei.',
    wo: 'Pro-Akte',
    erledigt: (z) => Boolean(z.fallchat?.grund?.abgeschlossenAm),
    link: (z) => (z.caseId ? `/easybaufi/${z.caseId}?ansicht=pro&chat=1` : '')
  },
  {
    id: 'planen',
    was: 'Zieht die Europace-Angebote des Falls frisch, prüft jede Bank gegen die Bibi-Bankregeln (K.-o.-Kriterien, Annahmerichtlinien) und baut je Bank eine Variante mit Ampel und Ranking. Nichts wird an eine Bank gesendet.',
    titel: 'Varianten planen',
    tun: 'Angebote werden frisch gezogen, jede Bank gegen die Bibi-Regeln geprüft.',
    wo: 'Knopf „Varianten planen"',
    erledigt: (z) => (z.varianten?.length ?? 0) > 0
  },
  {
    id: 'bankcheck',
    was: 'Bibi fragt je Bank der besten Varianten die bankeigenen Sonderangaben und Nachforderungen ab. Läuft je Bank einmal (Zähler), ändert sich die Akte, wird der Check gelb. Schaltet den Arena-Check für diese Bank frei.',
    titel: 'Bibi-Bankcheck',
    titelDyn: (z) => {
      const s = bankcheckStand(z);

      return s.banken.length ? `Bibi-Bankcheck ${s.geprueft.length}/${s.soll}` : 'Bibi-Bankcheck';
    },
    tun: 'Bibi fragt je Bank der besten Varianten die Sonderangaben ab. Ändert sich die Akte, wird der Check gelb.',
    wo: 'Pro-Akte',
    erledigt: (z) => {
      const s = bankcheckStand(z);

      return s.banken.length > 0 && s.geprueft.length >= s.soll;
    },
    link: (z) => (z.caseId ? `/easybaufi/${z.caseId}?ansicht=pro&chat=1` : '')
  },
  {
    id: 'strategien',
    was: 'Optional: Optimierungsideen aus dem Strategie-Katalog (z. B. Mieteinnahmen bankkonform ansetzen, Sondertilgung als Konditionshebel) auf diesen Fall anwenden. Bibi vertieft die Idee mit Fallwissen.',
    titel: 'Strategien anwenden',
    tun: 'Passende Optimierungsideen „Für diesen Fall anwenden".',
    wo: 'Panel Strategien',
    optional: true,
    erledigt: (z) => (z.strategienAngewandt ?? 0) > 0
  },
  {
    id: 'arena',
    was: 'Alle Bankrollen (Markt, Marktfolge, Gutachter, Geldwäsche, Recht, Förderbank, Risikocontrolling, Entscheider, Aufsicht, Revision) spielen die Kreditentscheidung für eine geprüfte Bank durch. Ergebnis: Bankvotum, Auflagen, Rückfragen und eine priorisierte Maßnahmenliste vor der Einreichung.',
    titel: 'Arena-Check',
    tun: 'Bankrollen spielen die Entscheidung für eine geprüfte Bank durch. Ergebnis: Maßnahmenliste.',
    wo: 'Panel Arena-Check',
    erledigt: (z) => (z.arenaLaeufe ?? []).some((l) => l.status === 'abgeschlossen')
  },
  {
    id: 'freigabe',
    was: 'Sie arbeiten die Maßnahmen ab, markieren die Varianten, die eingereicht werden sollen, und geben sie frei (Pflicht-Freigabe mit Ampel- und K.-o.-Kontext).',
    titel: 'Varianten freigeben',
    tun: 'Maßnahmen abarbeiten, Varianten markieren, freigeben.',
    wo: 'Varianten-Tabelle',
    erledigt: (z) => (z.zaehler?.freigegeben ?? 0) > 0
  },
  {
    id: 'anlage',
    was: 'Je freigegebener Variante legt Bibi einen EP2-Vorgang im TEST_MODUS an (Batch à 10). Das scharfe Absenden an die Bank bleibt manuell in Europace.',
    titel: 'In EP2 anlegen',
    tun: 'Je freigegebener Variante entsteht ein Vorgang im TEST_MODUS.',
    wo: 'Knopf „In EP2 anlegen"',
    erledigt: (z) =>
      (z.zaehler?.vorgang_erstellt ?? 0) +
        (z.zaehler?.uebermittelt ?? 0) +
        (z.zaehler?.zusage ?? 0) >
      0
  }
];

/** Zustand → Schritte mit Status (erledigt | aktuell | teil | optional | offen). */
export function ablaufStatus(z) {
  let aktuellGesetzt = false;

  return SCHRITTE.map((s) => {
    const erledigt = s.erledigt(z);
    let status = 'offen';
    if (erledigt) status = 'erledigt';
    else if (!aktuellGesetzt && !s.optional) {
      status = 'aktuell';
      aktuellGesetzt = true;
    } else if (!aktuellGesetzt && s.optional) status = 'optional';
    if (s.id === 'bankcheck' && !erledigt && bankcheckStand(z).geprueft.length > 0) status = 'teil';

    return {
      ...s,
      status,
      titel: s.titelDyn ? s.titelDyn(z) : s.titel,
      link: s.link ? s.link(z) : ''
    };
  });
}

const FARBE = {
  erledigt: { bg: '#E8F5E9', fg: '#1B5E20', rand: '#A5D6A7', kreis: '#2E7D32' },
  aktuell: { bg: '#E3F2FD', fg: '#0D47A1', rand: '#42A5F5', kreis: '#1565C0' },
  teil: { bg: '#FFF8E1', fg: '#6D4C00', rand: '#FFD54F', kreis: '#F9A825' },
  optional: { bg: 'var(--ef-karte)', fg: C.g600, rand: C.border, kreis: C.g100 },
  offen: { bg: 'var(--ef-karte)', fg: C.g500, rand: C.border, kreis: C.g100 }
};

/** Ablauf-Leiste über den Panels. `zustand` siehe SCHRITTE.erledigt. */
export function AblaufLeiste({ zustand }) {
  const schritte = ablaufStatus(zustand);
  const aktuell = schritte.find((s) => s.status === 'aktuell');
  const nr = aktuell ? schritte.indexOf(aktuell) + 1 : 0;

  return (
    <Box
      sx={{
        background: 'var(--ef-karte)',
        border: `1px solid ${C.border}`,
        borderRadius: '12px',
        padding: '16px 18px',
        mb: 2.25
      }}>
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 1.5 }}>
        {schritte.map((s, i) => {
          const f = FARBE[s.status];
          const hell = s.status === 'erledigt' || s.status === 'aktuell' || s.status === 'teil';

          return (
            <Tooltip
              key={s.id}
              arrow
              placement="bottom"
              enterDelay={150}
              title={
                <Box sx={{ fontSize: 14, lineHeight: 1.45, p: 0.5, maxWidth: 360 }}>
                  <Box sx={{ fontWeight: 800, mb: 0.5 }}>{`Schritt ${i + 1}: ${s.titel}`}</Box>
                  <Box>{s.was}</Box>
                  <Box sx={{ mt: 0.75, opacity: 0.85 }}>{`Wo: ${s.wo}`}</Box>
                </Box>
              }>
              <Box
                sx={{
                  flex: '1 1 150px',
                  minWidth: 150,
                  background: f.bg,
                  border: `2px solid ${f.rand}`,
                  borderRadius: '10px',
                  padding: '10px 12px',
                  display: 'flex',
                  gap: 1,
                  alignItems: 'center'
                }}>
                <Box
                  sx={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    flexShrink: 0,
                    display: 'grid',
                    placeItems: 'center',
                    fontSize: 14,
                    fontWeight: 800,
                    color: hell ? '#fff' : f.fg,
                    background: f.kreis
                  }}>
                  {s.status === 'erledigt' ? '✓' : s.id === 'bankcheck' ? '↻' : i + 1}
                </Box>
                <Box sx={{ fontSize: 14, fontWeight: 800, color: f.fg, lineHeight: 1.2 }}>
                  {s.titel}
                </Box>
              </Box>
            </Tooltip>
          );
        })}
      </Box>
      {aktuell ? (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            flexWrap: 'wrap',
            background: '#E3F2FD',
            border: '2px solid #90CAF9',
            borderRadius: '10px',
            padding: '12px 16px'
          }}>
          <Box sx={{ fontSize: 16, fontWeight: 800, color: '#0D47A1' }}>
            {`Schritt ${nr}: ${aktuell.titel}`}
          </Box>
          <Box sx={{ fontSize: 14.5, color: '#0D47A1' }}>{aktuell.tun}</Box>
          {aktuell.link ? (
            <Box
              component="a"
              href={aktuell.link}
              sx={{
                ml: 'auto',
                background: '#1565C0',
                color: '#fff',
                fontWeight: 800,
                fontSize: 14,
                padding: '8px 16px',
                borderRadius: '8px',
                textDecoration: 'none',
                whiteSpace: 'nowrap'
              }}>
              {`${aktuell.wo} öffnen →`}
            </Box>
          ) : (
            <Box sx={{ ml: 'auto', fontSize: 14, fontWeight: 800, color: '#1565C0' }}>
              {`→ ${aktuell.wo}`}
            </Box>
          )}
        </Box>
      ) : (
        <Box sx={{ fontSize: 15, color: '#1B5E20', fontWeight: 800 }}>
          Alle Schritte erledigt. Absenden an die Bank bleibt manuell in Europace.
        </Box>
      )}
    </Box>
  );
}

export default AblaufLeiste;
