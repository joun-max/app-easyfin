import { Icon } from '@iconify/react';
import { Box, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import React, { useMemo } from 'react';

/**
 * ─────────────────────────────────────────────────────────────────────────────
 * EasyDocs — optionale Spalte „Check-Hinweise".
 *
 * MARTINS AUFTRAG (wörtlich, 06.08.2026): „bitte diese Checkinghinweise als
 * eigene Spalte zwischen benötigte unterlagen und Unterlagenliste als optionale
 * aufklappbare spalte anzeigen"
 *
 * Vorgeschichte: die Hinweise des Angebot-Abgleichs (Zug-Bilanz, offene
 * Zuordnungen, Bankhinweise) lebten im schmalen ChecklistePanel — erst als
 * Textwand, dann als seitliches Popper-Panel. Jetzt sind sie eine echte Spalte
 * der Vier-Spalten-Ansicht, die OutletBody zwischen „Benötigte Unterlagen" und
 * „Unterlagenliste" ein- und ausklappt (Zustand überlebt per localStorage).
 *
 * Die Daten kommen NICHT aus eigenem Laden: ChecklistePanel meldet Bank,
 * Zug-Stand und Bankhinweise per onCheckDaten an OutletBody hoch, diese Spalte
 * zeigt sie nur an. So gibt es weiter genau EINEN Abgleichlauf.
 * ─────────────────────────────────────────────────────────────────────────────
 */

const BLAU = '#0177b3';

/** Erste URL in einem Hinweistext — Banklisten führen Wiki-Links im Wortlaut. */
const URL_MUSTER = /(https?:\/\/\S+)/;

/**
 * Zerlegt einen Hinweis in Bezeichnung, Link und Grund.
 *
 * Die Bank-Wortlaute aus EP2 enthalten teils komplette Zendesk-URLs
 * („… Objektbesichtigung https://europacewiki.zendesk.com/…: keine eindeutige
 * Katalogkategorie"). Ungetrennt sind sie unlesbar — deshalb wird der Link
 * herausgelöst und nur als kleiner Verweis gezeigt.
 */
export function zerlegeHinweis(text) {
  const roh = String(text ?? '').trim();
  const treffer = roh.match(URL_MUSTER);

  if (!treffer) {
    const trenner = roh.indexOf(': ');

    return trenner > 0
      ? { titel: roh.slice(0, trenner).trim(), url: null, grund: roh.slice(trenner + 2).trim() }
      : { titel: roh, url: null, grund: '' };
  }

  const url = treffer[1].replace(/[),.;:]+$/, '');

  return {
    titel: roh
      .slice(0, treffer.index)
      .replace(/[\s:–—-]+$/, '')
      .trim(),
    url,
    grund: roh
      .slice(treffer.index + treffer[1].length)
      .replace(/^[\s:,–—-]+/, '')
      .trim()
  };
}

/**
 * Offene Punkte des Abgleichs, dedupliziert — dieselbe Position kommt sowohl
 * aus dem Zug-Plan als auch aus der Zuordnungsroute, einmal genügt.
 * Exportiert, weil das ChecklistePanel denselben Zähler für seine
 * Auslöserzeile („Check-Hinweise (N)") braucht.
 */
export function baueOffenePunkte({ hinweise = [], ohneKatalog = [], ohneGruppe = [] }) {
  const liste = [
    ...ohneKatalog.map((p) => ({
      art: 'Katalog',
      text: `${p?.name ?? ''}${p?.grund ? `: ${p.grund}` : ''}`
    })),
    ...ohneGruppe.map((p) => ({
      art: 'Sektion',
      text: `${p?.name ?? ''}${p?.grund ? `: ${p.grund}` : ''}`
    })),
    ...hinweise.map((h) => ({ art: 'Hinweis', text: String(h ?? '') }))
  ].filter((p) => p.text.trim());

  const gesehen = new Set();

  return liste.filter((p) => {
    const schluessel = p.text.toLowerCase();
    if (gesehen.has(schluessel)) return false;
    gesehen.add(schluessel);

    return true;
  });
}

/** Eine Zeile der Zug-Bilanz — volle Breite statt gequetschter Chips. */
function BilanzZeile({ icon, wert, label, warnung }) {
  const farbe = warnung ? '#8a6d3b' : '#424242';

  return (
    <Stack direction="row" alignItems="center" gap={1}>
      <Icon icon={icon} width={14} color={warnung ? '#8a6d3b' : BLAU} />
      <Typography sx={{ fontSize: 12, color: farbe }}>
        <b>{wert}</b> {label}
      </Typography>
    </Stack>
  );
}

function CheckHinweiseSpalte({ checkDaten, onSchliessen }) {
  const zugStand = checkDaten?.zugStand ?? null;
  const bankHinweise = checkDaten?.hinweise ?? [];
  const bankName = checkDaten?.bankName || zugStand?.bankName || '';

  const punkte = useMemo(
    () =>
      baueOffenePunkte({
        hinweise: zugStand?.hinweise ?? [],
        ohneKatalog: zugStand?.ohneKatalog ?? [],
        ohneGruppe: zugStand?.ohneGruppe ?? []
      }),
    [zugStand]
  );

  return (
    <Stack direction="column" height="92%">
      <Box sx={{ p: 3, pb: 2 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Typography as="p" variant="label3">
            Check-Hinweise
          </Typography>
          <Tooltip
            title={
              'Spalte ausblenden — der Auslöser „Check-Hinweise" in der Checkliste öffnet sie wieder'
            }
          >
            <IconButton size="small" onClick={onSchliessen}>
              <Icon icon="tabler:layout-sidebar-right-collapse" width={16} />
            </IconButton>
          </Tooltip>
        </Stack>
        {bankName && (
          <Typography sx={{ fontSize: 11, color: 'var(--ef-text-leise)', mt: '2px' }}>
            {`Abgleich Angebot ⇄ Katalog ⇄ Unterlagenliste · ${bankName}`}
          </Typography>
        )}
      </Box>

      <Box sx={{ borderTop: '1px solid var(--ef-rahmen)', overflowY: 'auto', flex: '1 1 0%', p: 2 }}>
        {!zugStand && !bankHinweise.length && (
          <Typography sx={{ fontSize: 12, color: 'var(--ef-text-leise)', p: 1 }}>
            {'Noch kein Abgleich gelaufen. Sobald ein Angebot gewählt ist (oder „Nachziehen" ' +
              'geklickt wird), stehen hier Zug-Bilanz, offene Zuordnungen und Bankhinweise.'}
          </Typography>
        )}

        {zugStand && (
          <Box sx={{ mb: 2 }}>
            <Typography sx={{ fontSize: 11, fontWeight: 800, color: 'var(--ef-tinte)', mb: 1 }}>
              Zug-Bilanz
            </Typography>
            <Stack gap={0.75}>
              <BilanzZeile
                icon="tabler:folder-plus"
                wert={zugStand.gezogen}
                label="neu in die Unterlagenliste gezogen"
              />
              <BilanzZeile
                icon="tabler:folder-check"
                wert={zugStand.vorhanden}
                label="bereits vorhanden"
              />
              {zugStand.perZuordnung > 0 && (
                <BilanzZeile
                  icon="tabler:sparkles"
                  wert={zugStand.perZuordnung}
                  label="per KI/Wissen einer Katalogkategorie zugeordnet"
                />
              )}
              {zugStand.ohneGruppe?.length > 0 && (
                <BilanzZeile
                  icon="tabler:help-circle"
                  wert={zugStand.ohneGruppe.length}
                  label="ohne Sektion — bitte aus dem Katalog ziehen"
                  warnung
                />
              )}
              {zugStand.ohneKatalog?.length > 0 && (
                <BilanzZeile
                  icon="tabler:file-alert"
                  wert={zugStand.ohneKatalog.length}
                  label="ohne Katalogtreffer — bitte manuell zuordnen"
                  warnung
                />
              )}
            </Stack>
          </Box>
        )}

        {punkte.length > 0 && (
          <Box sx={{ mb: 2 }}>
            <Stack direction="row" alignItems="center" gap={0.75} sx={{ mb: 1 }}>
              <Icon icon="tabler:map-pin-question" width={14} color="#8a6d3b" />
              <Typography sx={{ fontSize: 11, fontWeight: 800, color: '#5d4b26' }}>
                {`Zuordnung offen · ${punkte.length}`}
              </Typography>
            </Stack>
            <Stack gap={1.25}>
              {punkte.map((p, i) => {
                const { titel, url, grund } = zerlegeHinweis(p.text);

                return (
                  <Box
                    key={`${p.art}-${i}-${titel.slice(0, 40)}`}
                    sx={{
                      borderLeft: '3px solid #e0c48a',
                      pl: 1.25,
                      overflowWrap: 'anywhere'
                    }}
                  >
                    <Typography sx={{ fontSize: 12, color: '#5d4b26', fontWeight: 700 }}>
                      {titel || '(ohne Bezeichnung)'}
                      <Typography
                        component="span"
                        sx={{ fontSize: 9.5, color: '#8a6d3b', ml: 0.75, fontWeight: 400 }}
                      >
                        {p.art}
                      </Typography>
                    </Typography>
                    {grund && (
                      <Typography sx={{ fontSize: 11.5, color: '#8a6d3b', mt: '2px' }}>
                        {grund}
                      </Typography>
                    )}
                    {url && (
                      <Typography
                        component="a"
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        sx={{
                          fontSize: 11.5,
                          color: BLAU,
                          textDecoration: 'underline',
                          display: 'inline-block',
                          mt: '2px'
                        }}
                      >
                        Bankinformation öffnen
                      </Typography>
                    )}
                  </Box>
                );
              })}
            </Stack>
          </Box>
        )}

        {bankHinweise.length > 0 && (
          <Box sx={{ mb: 2 }}>
            <Typography sx={{ fontSize: 11, fontWeight: 800, color: 'var(--ef-tinte)', mb: 1 }}>
              Bankhinweise
            </Typography>
            {bankHinweise.map((h) => (
              <Typography
                key={h}
                sx={{ fontSize: 11.5, color: '#8a6d3b', mb: '4px', overflowWrap: 'anywhere' }}
              >
                • {h}
              </Typography>
            ))}
          </Box>
        )}

        {zugStand && (
          <Typography sx={{ fontSize: 10, color: 'var(--ef-text-sehr-leise)' }}>
            Es wird nur ergänzt: bereits gezogene Positionen bleiben auch dann stehen, wenn ein
            anderes Angebot sie nicht verlangt.
          </Typography>
        )}
      </Box>
    </Stack>
  );
}

export default CheckHinweiseSpalte;
