'use client';
// ─────────────────────────────────────────────────────────────────────────────
// Bibi · Bereich „Anbindungen" — Versicherer- und Energie-Onboarding + Matrix.
//
// PORT des easyhypo-Moduls /direktanbindungen (25.08.2026, Gap-Liste #3–6)
// mit zwei Erweiterungen, die es dort nie gab:
//   · Strecke „Strom & Gas" hängt an derselben Collection statt am
//     localStorage des Bibi-HTML (Spec S-easypower-v1, „Offen v2 Punkt 1")
//   · „Schnittstellen-Matrix" — die Übersicht Gesellschaft × BiPRO/GDV/REST,
//     die Martin vermisst hat; reine View über die gepflegten Daten.
//
// Suite und easyhypo teilen die Collection `direktanbindungen` — der dort
// gepflegte Bestand erscheint hier sofort und umgekehrt.
//
// ⚑ Anschreiben sind ENTWÜRFE (Zwischenablage, Versand von Hand, § 7 UWG —
//   juristische Freigabe der Texte steht aus, Vermerk aus dem Original).
// ─────────────────────────────────────────────────────────────────────────────
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Icon } from '@iconify/react';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import { toast } from 'react-toastify';

import {
  ANBINDUNGSART_LABEL,
  SCHNITTSTELLEN_ERKLAERUNG,
  SCHNITTSTELLEN_OPTIONEN,
  STATUS_LABEL,
  STATUS_REIHENFOLGE,
  entwurfFuer
} from './anschreiben';
import {
  anbindungAktualisieren,
  anbindungenLaden,
  katalogImportieren,
  portalLinkErzeugen
} from './datenquelle';

const STATUS_FARBE = {
  offen: 'default',
  entwurf: 'info',
  angefragt: 'primary',
  in_pruefung: 'warning',
  zugesagt: 'success',
  aktiv: 'success',
  abgelehnt: 'error'
};

const ANSICHTEN = [
  { key: 'versicherer', label: 'Versicherer' },
  { key: 'energie', label: 'Strom & Gas' },
  { key: 'matrix', label: 'Schnittstellen-Matrix' }
];

/** Kurzform „BiPRO 410 (TAA)" → „410" für die Chip-Leiste und Matrix-Köpfe. */
const kurz = (s) => s.replace('BiPRO ', '').replace(/ \(.+\)$/, '');

export default function AnbindungenBereich() {
  const [ansicht, setAnsicht] = useState('versicherer');
  // Je Strecke ein eigener Datenstand — die Matrix liest beide.
  const [staende, setStaende] = useState({ versicherer: null, energie: null });
  const [laden, setLaden] = useState(false);
  const [fehler, setFehler] = useState('');
  const [suche, setSuche] = useState('');
  const [nurGepflegte, setNurGepflegte] = useState(false);
  const [entwurf, setEntwurf] = useState(null);
  const [beschaeftigt, setBeschaeftigt] = useState(false);

  const holen = useCallback(async (art) => {
    setLaden(true);
    setFehler('');
    try {
      const antwort = await anbindungenLaden(art);
      setStaende((s) => ({ ...s, [art]: antwort }));
    } catch (e) {
      setFehler(e?.message ?? 'unbekannter Fehler');
    } finally {
      setLaden(false);
    }
  }, []);

  useEffect(() => {
    if (ansicht === 'matrix') {
      if (!staende.versicherer) holen('versicherer');
      if (!staende.energie) holen('energie');

      return;
    }
    if (!staende[ansicht]) holen(ansicht);
  }, [ansicht, staende, holen]);

  const artAktiv = ansicht === 'energie' ? 'energie' : 'versicherer';
  const stand = staende[artAktiv];

  /** Zeile lokal nachziehen, damit Selects/Chips ohne Neuladen reagieren. */
  const zeileAktualisieren = useCallback(async (art, zeile, werte) => {
    try {
      const antwort = await anbindungAktualisieren(zeile.stand._id, werte);
      setStaende((s) => {
        const alt = s[art];
        if (!alt) return s;

        return {
          ...s,
          [art]: {
            ...alt,
            data: alt.data.map((z) =>
              z.stand && String(z.stand._id) === String(zeile.stand._id)
                ? { ...z, stand: antwort.data }
                : z
            )
          }
        };
      });
    } catch (e) {
      toast.error(e?.message ?? 'Änderung fehlgeschlagen');
    }
  }, []);

  const importieren = async () => {
    if (beschaeftigt) return;
    setBeschaeftigt(true);
    try {
      const erg = await katalogImportieren(artAktiv);
      toast.success(`${erg.angelegt} Einträge angelegt (${erg.vorhanden} waren schon da).`);
      await holen(artAktiv);
    } catch (e) {
      toast.error(e?.message ?? 'Import fehlgeschlagen');
    } finally {
      setBeschaeftigt(false);
    }
  };

  const entwurfOeffnen = async (zeile) => {
    const { betreff, text } = entwurfFuer(artAktiv, zeile.gesellschaft);
    setEntwurf({
      zeile,
      art: artAktiv,
      betreff,
      text,
      empfaenger: zeile.stand?.empfaengerEmail || zeile.vertriebEmail || ''
    });
    // Entwurf am Satz hinterlegen + Status mindestens „entwurf".
    if (zeile.stand) {
      const werte = { mailBetreff: betreff, mailEntwurf: text };
      if (zeile.stand.status === 'offen') werte.status = 'entwurf';
      zeileAktualisieren(artAktiv, zeile, werte);
    }
  };

  const kopieren = async (was) => {
    try {
      await navigator.clipboard.writeText(was);
      toast.success('In die Zwischenablage kopiert.');
    } catch {
      toast.error('Kopieren nicht möglich — Text bitte markieren.');
    }
  };

  /** Portal-Link erzeugen und direkt in die Zwischenablage legen. */
  const portalLink = async (zeile) => {
    try {
      const erg = await portalLinkErzeugen(zeile.stand._id);
      const url = `${window.location.origin}${erg.pfad}`;
      await kopieren(url);
      toast.info('Portal-Link kopiert — gültig 30 Tage, ersetzt frühere Links.');
    } catch (e) {
      toast.error(e?.message ?? 'Portal-Link fehlgeschlagen');
    }
  };

  const [einreichung, setEinreichung] = useState(null);

  const zeilen = useMemo(() => {
    const alle = stand?.data ?? [];
    const s = suche.trim().toLowerCase();
    let liste = s
      ? alle.filter((z) =>
          [z.gesellschaft, ...(z.gruppen || [])].join(' ').toLowerCase().includes(s)
        )
      : alle;
    if (nurGepflegte) liste = liste.filter((z) => z.stand);

    return liste;
  }, [stand, suche, nurGepflegte]);

  /** Matrix: alle gepflegten Sätze beider Strecken mit ≥1 Schnittstelle zuerst. */
  const matrixZeilen = useMemo(() => {
    const alle = [
      ...(staende.versicherer?.data ?? []).map((z) => ({ ...z, art: 'versicherer' })),
      ...(staende.energie?.data ?? []).map((z) => ({ ...z, art: 'energie' }))
    ].filter((z) => z.stand);

    return alle.sort(
      (a, b) =>
        (b.stand.schnittstellen?.length || 0) - (a.stand.schnittstellen?.length || 0) ||
        a.gesellschaft.localeCompare(b.gesellschaft, 'de')
    );
  }, [staende]);

  const zaehler = stand?.statusZaehler ?? {};

  return (
    <Box sx={{ p: { xs: 3, md: 4 } }}>
      <Stack direction="row" spacing={2} sx={{ mb: 3, flexWrap: 'wrap', gap: 1 }}>
        {ANSICHTEN.map((a) => (
          <Chip
            key={a.key}
            label={a.label}
            color={ansicht === a.key ? 'primary' : 'default'}
            variant={ansicht === a.key ? 'filled' : 'outlined'}
            onClick={() => setAnsicht(a.key)}
            sx={{ fontWeight: 600 }}
          />
        ))}
      </Stack>

      {fehler && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {fehler}
        </Alert>
      )}

      {ansicht !== 'matrix' && (
        <>
          <Stack
            direction="row"
            alignItems="center"
            spacing={2}
            sx={{ mb: 3, flexWrap: 'wrap', gap: 1 }}
          >
            {STATUS_REIHENFOLGE.map((st) => (
              <Chip
                key={st}
                size="small"
                color={STATUS_FARBE[st]}
                variant="outlined"
                label={`${STATUS_LABEL[st]}: ${zaehler[st] || 0}`}
              />
            ))}
            <Box sx={{ flex: 1 }} />
            <TextField
              size="small"
              placeholder="Gesellschaft suchen …"
              value={suche}
              onChange={(e) => setSuche(e.target.value)}
              sx={{ width: 220 }}
            />
            <Chip
              size="small"
              label="nur gepflegte"
              color={nurGepflegte ? 'primary' : 'default'}
              variant={nurGepflegte ? 'filled' : 'outlined'}
              onClick={() => setNurGepflegte((v) => !v)}
            />
            <Button size="small" variant="outlined" onClick={importieren} disabled={beschaeftigt}>
              Katalog übernehmen
            </Button>
          </Stack>

          <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary', mb: 2 }}>
            {stand
              ? `${zeilen.length} von ${stand.anzahl} Häusern · ${stand.gepflegt} mit Anbindungsstand`
              : ''}
            {
              ' · Anschreiben sind Entwürfe, Versand von Hand (juristische Freigabe der Texte offen).'
            }
          </Typography>

          {laden && !stand && (
            <Stack alignItems="center" sx={{ py: 8 }}>
              <CircularProgress size={28} />
            </Stack>
          )}

          {stand && (
            <Box sx={{ overflowX: 'auto' }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Gesellschaft</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Anbindung</TableCell>
                    <TableCell align="center">EasyLogin</TableCell>
                    <TableCell>Schnittstellen</TableCell>
                    <TableCell align="right">Anschreiben</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {zeilen.slice(0, 300).map((z) => (
                    <TableRow key={z.gesellschaft} hover>
                      <TableCell sx={{ maxWidth: 260 }}>
                        <Typography sx={{ fontWeight: 500, fontSize: '0.85rem' }} noWrap>
                          {z.gesellschaft}
                        </Typography>
                        <Typography sx={{ fontSize: '0.7rem', color: 'text.secondary' }} noWrap>
                          {(z.gruppen || []).join(' · ')}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        {z.stand ? (
                          <Select
                            size="small"
                            value={z.stand.status}
                            onChange={(e) =>
                              zeileAktualisieren(artAktiv, z, { status: e.target.value })
                            }
                            sx={{ fontSize: '0.8rem', minWidth: 130 }}
                          >
                            {STATUS_REIHENFOLGE.map((st) => (
                              <MenuItem key={st} value={st}>
                                {STATUS_LABEL[st]}
                              </MenuItem>
                            ))}
                          </Select>
                        ) : (
                          <Chip size="small" variant="outlined" label="nicht übernommen" />
                        )}
                      </TableCell>
                      <TableCell>
                        {z.stand && (
                          <Select
                            size="small"
                            value={z.stand.anbindungsart}
                            onChange={(e) =>
                              zeileAktualisieren(artAktiv, z, { anbindungsart: e.target.value })
                            }
                            sx={{ fontSize: '0.8rem', minWidth: 140 }}
                          >
                            {Object.entries(ANBINDUNGSART_LABEL).map(([wert, label]) => (
                              <MenuItem key={wert} value={wert}>
                                {label}
                              </MenuItem>
                            ))}
                          </Select>
                        )}
                      </TableCell>
                      <TableCell align="center">
                        {z.stand && (
                          <Checkbox
                            size="small"
                            checked={!!z.stand.easyLogin}
                            onChange={(e) =>
                              zeileAktualisieren(artAktiv, z, { easyLogin: e.target.checked })
                            }
                          />
                        )}
                      </TableCell>
                      <TableCell>
                        {z.stand && (
                          <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 0.5 }}>
                            {SCHNITTSTELLEN_OPTIONEN.map((opt) => {
                              const an = (z.stand.schnittstellen || []).includes(opt);

                              return (
                                <Tooltip key={opt} title={SCHNITTSTELLEN_ERKLAERUNG[opt] || opt}>
                                  <Chip
                                    size="small"
                                    label={kurz(opt)}
                                    color={an ? 'primary' : 'default'}
                                    variant={an ? 'filled' : 'outlined'}
                                    onClick={() =>
                                      zeileAktualisieren(artAktiv, z, {
                                        schnittstellen: an
                                          ? (z.stand.schnittstellen || []).filter((s) => s !== opt)
                                          : [...(z.stand.schnittstellen || []), opt]
                                      })
                                    }
                                    sx={{ fontSize: '0.68rem' }}
                                  />
                                </Tooltip>
                              );
                            })}
                          </Stack>
                        )}
                      </TableCell>
                      <TableCell align="right">
                        <Stack direction="row" spacing={1} justifyContent="flex-end">
                          {z.stand?.portalEingereichtAm && (
                            <Tooltip
                              title={`Einreichung vom ${new Date(z.stand.portalEingereichtAm).toLocaleDateString('de-DE')} ansehen`}
                            >
                              <Chip
                                size="small"
                                color="success"
                                variant="outlined"
                                icon={<Icon icon="tabler:inbox" width={14} />}
                                label="Eingang"
                                onClick={() => setEinreichung(z)}
                              />
                            </Tooltip>
                          )}
                          <Tooltip title="Selbstpflege-Link fürs Partnerportal kopieren (30 Tage gültig)">
                            <span>
                              <Button
                                size="small"
                                disabled={!z.stand}
                                onClick={() => portalLink(z)}
                                endIcon={<Icon icon="tabler:link" width={15} />}
                              >
                                Portal
                              </Button>
                            </span>
                          </Tooltip>
                          <Button
                            size="small"
                            disabled={!z.stand}
                            onClick={() => entwurfOeffnen(z)}
                            endIcon={<Icon icon="tabler:mail" width={15} />}
                          >
                            Entwurf
                          </Button>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {zeilen.length > 300 && (
                <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary', p: 2 }}>
                  + {zeilen.length - 300} weitere — Suche eingrenzen.
                </Typography>
              )}
            </Box>
          )}
        </>
      )}

      {ansicht === 'matrix' && (
        <>
          <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary', mb: 2 }}>
            Übersicht der gepflegten Anbindungen (Versicherer + Energie) über beide Strecken —
            Pflege in den jeweiligen Reitern.
          </Typography>
          <Box sx={{ overflowX: 'auto' }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Gesellschaft</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Anbindung</TableCell>
                  <TableCell align="center">EasyLogin</TableCell>
                  {SCHNITTSTELLEN_OPTIONEN.map((opt) => (
                    <TableCell key={opt} align="center">
                      <Tooltip title={SCHNITTSTELLEN_ERKLAERUNG[opt] || opt}>
                        <span>{kurz(opt)}</span>
                      </Tooltip>
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {matrixZeilen.map((z) => (
                  <TableRow key={`${z.art}_${z.gesellschaft}`} hover>
                    <TableCell sx={{ maxWidth: 240 }}>
                      <Typography sx={{ fontWeight: 500, fontSize: '0.85rem' }} noWrap>
                        {z.gesellschaft}
                      </Typography>
                      <Typography sx={{ fontSize: '0.7rem', color: 'text.secondary' }}>
                        {z.art === 'energie' ? 'Strom & Gas' : 'Versicherer'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        color={STATUS_FARBE[z.stand.status]}
                        variant="outlined"
                        label={STATUS_LABEL[z.stand.status] || z.stand.status}
                      />
                    </TableCell>
                    <TableCell sx={{ fontSize: '0.8rem' }}>
                      {ANBINDUNGSART_LABEL[z.stand.anbindungsart] || z.stand.anbindungsart}
                    </TableCell>
                    <TableCell align="center">
                      {z.stand.easyLogin ? <Icon icon="tabler:check" width={16} /> : '—'}
                    </TableCell>
                    {SCHNITTSTELLEN_OPTIONEN.map((opt) => (
                      <TableCell key={opt} align="center">
                        {(z.stand.schnittstellen || []).includes(opt) ? (
                          <Icon icon="tabler:check" width={16} />
                        ) : (
                          <Typography component="span" sx={{ color: 'text.disabled' }}>
                            —
                          </Typography>
                        )}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
                {!matrixZeilen.length && (
                  <TableRow>
                    <TableCell colSpan={4 + SCHNITTSTELLEN_OPTIONEN.length}>
                      <Typography sx={{ color: 'text.secondary', py: 3, textAlign: 'center' }}>
                        Noch keine gepflegten Anbindungen — zuerst in einem Reiter „Katalog
                        übernehmen".
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Box>
        </>
      )}

      <Dialog open={!!einreichung} onClose={() => setEinreichung(null)} maxWidth="sm" fullWidth>
        {einreichung?.stand?.portalEinreichung && (
          <>
            <DialogTitle>
              Portal-Einreichung — {einreichung.gesellschaft}
              <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary', mt: 1 }}>
                Selbstauskunft des Anbieters vom{' '}
                {new Date(einreichung.stand.portalEingereichtAm).toLocaleString('de-DE')}
              </Typography>
            </DialogTitle>
            <DialogContent dividers>
              {(() => {
                const e = einreichung.stand.portalEinreichung;
                const zeile = (label, wert) =>
                  wert ? (
                    <Stack direction="row" spacing={2} key={label}>
                      <Typography
                        sx={{ fontSize: '0.8rem', color: 'text.secondary', minWidth: 160 }}
                      >
                        {label}
                      </Typography>
                      <Typography sx={{ fontSize: '0.8rem', whiteSpace: 'pre-wrap' }}>
                        {wert}
                      </Typography>
                    </Stack>
                  ) : null;

                return (
                  <Stack spacing={1.5}>
                    {zeile('Firma', e.stammdaten?.firma)}
                    {zeile('Ansprechpartner', e.stammdaten?.ansprechpartner)}
                    {zeile('E-Mail', e.stammdaten?.email)}
                    {zeile('Telefon', e.stammdaten?.telefon)}
                    {zeile('Website', e.stammdaten?.website)}
                    {zeile('Abschlussprovision', e.provision?.abschluss)}
                    {zeile('Bestandsprovision', e.provision?.bestand)}
                    {zeile('Provisionsmodell', e.provision?.modell)}
                    {(e.tarife || []).length > 0 &&
                      zeile(
                        'Tarife',
                        e.tarife
                          .map(
                            (t) =>
                              `${t.sparte}: ${t.name} · GP ${t.grundpreis} · AP ${t.arbeitspreis} · ${t.laufzeit}`
                          )
                          .join('\n')
                      )}
                    {zeile('SSO', e.technik?.sso)}
                    {zeile('Portal-URL', e.technik?.portalUrl)}
                    {zeile('API/Schnittstellen', e.technik?.apiBeschreibung)}
                    {zeile('Anmerkungen', e.hinweis)}
                  </Stack>
                );
              })()}
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setEinreichung(null)}>Schließen</Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      <Dialog open={!!entwurf} onClose={() => setEntwurf(null)} maxWidth="md" fullWidth>
        {entwurf && (
          <>
            <DialogTitle>
              Anschreiben-Entwurf — {entwurf.zeile.gesellschaft}
              <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary', mt: 1 }}>
                Entwurf zum Prüfen und manuellen Versand über das eigene Postfach. Kein
                Massenversand — juristische Freigabe der Textbausteine steht aus (§ 7 UWG).
              </Typography>
            </DialogTitle>
            <DialogContent dividers>
              <Stack spacing={3}>
                <TextField
                  size="small"
                  label="Empfänger (Vertrieb/Maklerbetreuung)"
                  value={entwurf.empfaenger}
                  onChange={(e) => setEntwurf((d) => ({ ...d, empfaenger: e.target.value }))}
                  onBlur={() =>
                    entwurf.zeile.stand &&
                    zeileAktualisieren(entwurf.art, entwurf.zeile, {
                      empfaengerEmail: entwurf.empfaenger
                    })
                  }
                  placeholder="z. B. maklerservice@gesellschaft.de"
                />
                <TextField
                  size="small"
                  label="Betreff"
                  value={entwurf.betreff}
                  InputProps={{ readOnly: true }}
                />
                <TextField
                  label="Text"
                  value={entwurf.text}
                  multiline
                  minRows={14}
                  InputProps={{
                    readOnly: true,
                    sx: { fontFamily: 'inherit', fontSize: '0.8rem' }
                  }}
                />
              </Stack>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => kopieren(entwurf.betreff)}>Betreff kopieren</Button>
              <Button onClick={() => kopieren(entwurf.text)} variant="outlined">
                Text kopieren
              </Button>
              <Button onClick={() => setEntwurf(null)}>Schließen</Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
}
