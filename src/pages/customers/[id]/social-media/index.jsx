/**
 * ── Kundenakte → Reiter „Social Media" (Stufe 1, 20.08.2026) ────────────────
 *
 * Port der cowork-Kundenakte (pages/kunden/[id].jsx, Abschnitt SOCIAL MEDIA)
 * in die Suite: eigene Route unter dem CustomerLayout, Daten über die
 * Direkt-Route /api/kunden/social (socialDaten.js — hält auch Menü-Zähler und
 * Kontaktleisten-Badges aktuell).
 *
 *   · Profil-URL einfügen → Plattform/Handle automatisch erkannt → verknüpft
 *     (Quelle + Datum). Such-Buttons öffnen vorbefüllte Personensuchen.
 *   · Je Profil „↗ Öffnen & vernetzen" + zwei Status-Häkchen (Vermittler/
 *     EasyFin, je mit Datum) + Entfernen.
 *   · Profilbild: Upload (Canvas 256 px), Gravatar-Check, „Bild von
 *     <Plattform>" (og:image) — immer erst Vorschau, dann bewusst „Übernehmen".
 *
 * BEWUSST KEINE AUTOMATIK: Kontaktanfragen/Follows sind über keine offizielle
 * Plattform-API automatisierbar (LinkedIn nur zugelassene Partner, Meta/XING
 * gar nicht); Session-Bots wären ein AGB-Verstoß mit Sperrrisiko für die
 * Vermittler-Accounts. Deshalb Deeplinks + manuelle Status-Häkchen — der
 * Hinweis steht auch in der Oberfläche.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { Icon } from '@iconify/react';
import {
  Box,
  Button,
  Card,
  Checkbox,
  Chip,
  CircularProgress,
  Divider,
  FormControlLabel,
  IconButton,
  Stack,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { toast, ToastContainer } from 'react-toastify';

import CustomerLayout from '@/views/layouts/CustomerLayout';
import { CustomerOverview } from '@/services/api/private/Customer';
import { setSingleCustomer } from '@/redux/slices/customerSlice';
import {
  parseSocialUrl,
  plattformDef,
  socialSuchLinks
} from '../../../../moduleNativ/gemeinsam/social';
import {
  SOCIAL_LEER,
  avatarQuelleLaden,
  avatarStilisieren,
  kundeSocialLaden,
  bildAbgleichen,
  kundeSocialSpeichern,
  profileSuchen,
  vorschlagAblehnen
} from '@/views/components/customers/socialDaten';

/** ISO → TT.MM.JJJJ; leer bleibt leer. */
function fmtDatum(iso) {
  const s = String(iso ?? '').trim();
  if (!s) return '';
  const d = new Date(s);

  return isNaN(d.getTime()) ? '' : d.toLocaleDateString('de-DE');
}

/** Eckiges Plattform-Badge (EasyFin-Design: Radius 4–6 px, nie Kreise). */
function PlattformBadge({ plattform, groesse = 28, farbe, badge, icon }) {
  // farbe/badge überschreiben den Katalog — für Verbund-Vorschläge wie
  // WhatsApp, die bewusst keine eigene Plattform-Definition haben.
  const def = {
    ...plattformDef(plattform),
    ...(farbe ? { farbe } : {}),
    ...(badge ? { badge } : {}),
    ...(icon ? { icon } : {})
  };

  return (
    <Box
      component="span"
      sx={{
        width: groesse,
        height: groesse,
        borderRadius: '6px',
        background: def?.farbe ?? '#546e7a',
        color: def?.textFarbe ?? '#fff',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: groesse * 0.4,
        fontWeight: 800,
        flexShrink: 0
      }}>
      {def?.icon ? (
        <Icon icon={def.icon} width={Math.round(groesse * 0.64)} />
      ) : (
        (def?.badge ?? '🌐')
      )}
    </Box>
  );
}

function SocialMedia(props) {
  const dispatch = useDispatch();
  const kunde = useSelector((state) => state.customer?.customer);
  const passtZurSeite = kunde && (kunde._id === props.id || kunde.id === props.id);

  // Kundenstamm für die Suchlinks (Name/Ort/Arbeitgeber) — gleiche
  // Selbstnachlade-Logik wie CustomerMenu, damit die Seite auch nach einem
  // Direktaufruf (F5, Deeplink aus der Kundenanlage) ihre Daten hat.
  useEffect(() => {
    let aktiv = true;
    if (!props.id || passtZurSeite) return undefined;
    CustomerOverview(props.id).then((res) => {
      if (aktiv && res?.success && res.data?.profile) {
        dispatch(setSingleCustomer(res.data.profile));
      }
    });

    return () => {
      aktiv = false;
    };
  }, [props.id, passtZurSeite, dispatch]);

  const [stand, setStand] = useState(SOCIAL_LEER);
  const [laedt, setLaedt] = useState(true);
  const [neuUrl, setNeuUrl] = useState('');
  const [speichert, setSpeichert] = useState(false);
  const [bildBusy, setBildBusy] = useState(false);
  const [bildVorschau, setBildVorschau] = useState(null); // { dataUrl, quelle }
  // Biberstyle-Variante zum erkannten Bild (Martin 21.08.2026: „AI Bild über
  // google AI studio machen business mit Biberstyle" · „automatisch bei einem
  // erkannten socialmediabild"). Wird NEBEN dem Original angeboten; gespeichert
  // wird weiterhin nur, was bewusst übernommen wird.
  const [kiBild, setKiBild] = useState(null); // { dataUrl, quelle }
  const [kiLaeuft, setKiLaeuft] = useState(false);
  const [kiHinweis, setKiHinweis] = useState('');
  // Stufe 2 — automatische Suche (Martin 21.08.2026: „nächste stufe der
  // automatischen profilsuche starten"). Vorschläge kommen mit Beleg und
  // Sicherheitsstufe; verknüpft wird nur, was der Vermittler anklickt.
  const [sucheLaeuft, setSucheLaeuft] = useState(false);
  const [vorschlaege, setVorschlaege] = useState(null); // null = noch nicht gesucht
  const [sucheHinweis, setSucheHinweis] = useState('');
  // Stufe 3 — „Bild aktuell halten" (Martin 21.08.2026: „stufe 3 noch bauen").
  const [abgleichLaeuft, setAbgleichLaeuft] = useState(false);

  useEffect(() => {
    let aktiv = true;
    setLaedt(true);
    if (!props.id) return undefined;
    kundeSocialLaden(props.id, { frisch: true }).then((d) => {
      if (aktiv) {
        setStand(d.data);
        setLaedt(false);
      }
    });

    return () => {
      aktiv = false;
    };
  }, [props.id]);

  const stamm = passtZurSeite ? (kunde.data ?? kunde) : null;
  const suchPerson = useMemo(() => {
    const adressen = stamm?.addresses ?? kunde?.addresses ?? [];
    const haupt = adressen.find((a) => a?.isMain) ?? adressen[0];

    return {
      vorname: stamm?.firstName ?? '',
      nachname: stamm?.lastName ?? '',
      firmenname: stamm?.companyName ?? stamm?.company ?? '',
      ort: String(haupt?.city ?? ''),
      arbeitgeber: String(stamm?.company ?? '')
    };
  }, [stamm, kunde]);

  const initialen =
    (
      (String(suchPerson.vorname)[0] ?? '') + (String(suchPerson.nachname)[0] ?? '') ||
      String(suchPerson.firmenname)[0] ||
      ''
    ).toUpperCase() || '';

  async function sichern(body, erfolg) {
    setSpeichert(true);
    try {
      const d = await kundeSocialSpeichern(props.id, body);
      setStand(d?.data);
      if (erfolg) toast.success(erfolg);
    } catch (e) {
      toast.error(e?.message || 'Speichern fehlgeschlagen');
    } finally {
      setSpeichert(false);
    }
  }

  /** Automatische Suche anstoßen (ein Lauf ≈ 10–15 s). */
  async function automatischSuchen() {
    setSucheLaeuft(true);
    setSucheHinweis('');
    try {
      const d = await profileSuchen(props.id);
      setVorschlaege(d.vorschlaege ?? []);
      if (d.hinweis) setSucheHinweis(d.hinweis);
    } catch (e) {
      setVorschlaege([]);
      setSucheHinweis(e?.message || 'Suche fehlgeschlagen');
    } finally {
      setSucheLaeuft(false);
    }
  }

  /** Vorschlag dauerhaft ablehnen — verschwindet aus allen künftigen Suchen. */
  async function vorschlagWeg(v) {
    setVorschlaege((liste) => (liste ?? []).filter((x) => x.url !== v.url));
    try {
      // WhatsApp-Vorschläge kommen aus der Mobilnummer, nicht aus der Suche —
      // lokal ausblenden reicht, gemerkt wird nichts.
      if (!v.nurOeffnen) await vorschlagAblehnen(props.id, v.url);
    } catch (e) {
      toast.error(e?.message || 'Ablehnen fehlgeschlagen');
    }
  }

  /** Vorschlag übernehmen — derselbe Weg wie das manuelle Verknüpfen. */
  function vorschlagVerknuepfen(v) {
    if (stand.socialLinks.some((s) => s.url === v.url)) {
      toast.info('Dieses Profil ist bereits verknüpft');

      return;
    }
    sichern(
      {
        socialLinks: [
          ...stand.socialLinks,
          {
            plattform: v.plattform,
            url: v.url,
            handle: v.handle,
            quelle: 'suche',
            bestaetigtAm: new Date().toISOString()
          }
        ]
      },
      `${v.label} verknüpft`
    );
    setVorschlaege((liste) => (liste ?? []).filter((x) => x.url !== v.url));
  }

  function verknuepfen() {
    const p = parseSocialUrl(neuUrl);
    if (!p) {
      toast.error('URL nicht erkannt — bitte die vollständige Profil-URL einfügen');

      return;
    }
    if (stand.socialLinks.some((s) => s.url === p.url)) {
      toast.info('Dieses Profil ist bereits verknüpft');

      return;
    }
    sichern(
      {
        socialLinks: [
          ...stand.socialLinks,
          {
            plattform: p.plattform,
            url: p.url,
            handle: p.handle,
            quelle: 'suche',
            bestaetigtAm: new Date().toISOString()
          }
        ]
      },
      `${plattformDef(p.plattform)?.label ?? 'Profil'} verknüpft`
    );
    setNeuUrl('');
  }

  const statusWechseln = (idx, feld) =>
    sichern({
      socialLinks: stand.socialLinks.map((s, i) =>
        i === idx ? { ...s, [feld]: s[feld] ? '' : new Date().toISOString() } : s
      )
    });

  const entfernen = (idx) =>
    sichern({ socialLinks: stand.socialLinks.filter((_, i) => i !== idx) }, 'Verknüpfung entfernt');

  /** Jetzt gegen die Quelle prüfen (Stufe 3, Einzelabgleich). */
  async function jetztAbgleichen() {
    setAbgleichLaeuft(true);
    try {
      const d = await bildAbgleichen(props.id);
      const e = d.ergebnisse?.[0] ?? {};
      if (e.aktion === 'aktualisiert')
        toast.success('Profilbild war veraltet — jetzt aktualisiert');
      else if (e.aktion === 'unverändert') toast.info('Profilbild ist aktuell');
      else toast.info(`${e.aktion ?? 'Kein Ergebnis'}${e.grund ? `: ${e.grund}` : ''}`);
      setStand(await kundeSocialLaden(props.id, { frisch: true }));
    } catch (e) {
      toast.error(e?.message || 'Abgleich fehlgeschlagen');
    } finally {
      setAbgleichLaeuft(false);
    }
  }

  async function bildKandidat(body) {
    setBildBusy(true);
    try {
      const d = await avatarQuelleLaden(props.id, body);
      if (!d.gefunden) {
        toast.info(d.hinweis || 'Kein Bild gefunden');

        return;
      }
      setBildVorschau({ dataUrl: d.dataUrl, quelle: d.quelle, quellUrl: d.quellUrl, hash: d.hash });
      biberstyleErzeugen(d.dataUrl);
    } catch (e) {
      toast.error(e?.message || 'Bild-Abruf fehlgeschlagen');
    } finally {
      setBildBusy(false);
    }
  }

  /**
   * Business-Portrait im Marken-Look erzeugen (Google AI Studio). Läuft
   * automatisch zu jedem erkannten Bild; ein Fehlschlag ist harmlos — das
   * Original bleibt übernehmbar.
   */
  async function biberstyleErzeugen(dataUrl) {
    setKiBild(null);
    setKiHinweis('');
    setKiLaeuft(true);
    try {
      const d = await avatarStilisieren(props.id, dataUrl);
      if (d.erzeugt) setKiBild({ dataUrl: d.dataUrl, quelle: d.quelle || 'ki-biberstyle' });
      else setKiHinweis(d.hinweis || 'Kein KI-Bild erzeugt');
    } catch (e) {
      setKiHinweis(e?.message || 'KI-Bild fehlgeschlagen');
    } finally {
      setKiLaeuft(false);
    }
  }

  async function bildDatei(file) {
    if (!file) return;
    // Clientseitig quadratisch auf 256 px skalieren → kleines JPEG
    // (DB-tauglich, gleiches Muster wie der cowork-Vermittler-Avatar).
    const dataUrl = await new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const size = 256;
        const c = document.createElement('canvas');
        c.width = size;
        c.height = size;
        const ctx = c.getContext('2d');
        const m = Math.min(img.width, img.height);
        ctx.drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, size, size);
        resolve(c.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = () => resolve(null);
      img.src = URL.createObjectURL(file);
    });
    if (!dataUrl) {
      toast.error('Bild konnte nicht gelesen werden');

      return;
    }
    setBildVorschau({ dataUrl, quelle: 'upload' });
    biberstyleErzeugen(dataUrl);
  }

  return (
    <CustomerLayout id={props.id}>
      <Stack gap={4}>
        <Typography as="p" sx={{ fontSize: 13, color: 'text.secondary', lineHeight: 1.5 }}>
          Profile suchen, per Klick bestätigen und verknüpfen. Die Kontaktanfrage stellen Sie mit
          einem Klick direkt auf der Plattform — automatischer Versand ist von den Plattformen nicht
          erlaubt (Sperrrisiko) und daher bewusst nicht eingebaut.
        </Typography>

        {/* ── Profil verknüpfen + Suche ─────────────────────────────────────── */}
        <Card sx={{ p: 3 }}>
          <Typography as="p" sx={{ fontSize: 15, fontWeight: 700, mb: 2 }}>
            Profil verknüpfen
          </Typography>
          <Stack direction="row" gap={2} flexWrap="wrap" useFlexGap>
            <TextField
              size="small"
              sx={{ flex: 1, minWidth: 280 }}
              value={neuUrl}
              onChange={(e) => setNeuUrl(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') verknuepfen();
              }}
              placeholder="Profil-URL einfügen (LinkedIn, XING, Instagram, Facebook, TikTok, YouTube …)"
            />
            <Button variant="contained" onClick={verknuepfen} disabled={speichert}>
              Verknüpfen
            </Button>
          </Stack>
          {/* ── Stufe 2: die Suite sucht selbst ─────────────────────────── */}
          <Stack direction="row" gap={2} alignItems="center" flexWrap="wrap" useFlexGap mt={3}>
            <Button
              variant="contained"
              color="primary"
              disabled={sucheLaeuft}
              startIcon={
                sucheLaeuft ? (
                  <CircularProgress size={15} color="inherit" />
                ) : (
                  <Icon icon="tabler:wand" width={16} />
                )
              }
              onClick={automatischSuchen}>
              {sucheLaeuft ? 'Suche läuft…' : 'Profile automatisch suchen'}
            </Button>
            <Typography as="p" sx={{ fontSize: 12, color: 'text.secondary' }}>
              Sucht öffentlich im Web nach Profilen dieses Kunden und legt nur belegte Treffer vor
              (Name, Ort und Firma gehen als Suchbegriffe an Google).
            </Typography>
          </Stack>

          {sucheHinweis && (
            <Typography as="p" sx={{ fontSize: 12.5, color: 'text.secondary', mt: 1.5 }}>
              {sucheHinweis}
            </Typography>
          )}

          {vorschlaege?.length > 0 && (
            <Stack gap={1} mt={2}>
              {vorschlaege.map((v) => (
                <Stack
                  key={v.url}
                  direction="row"
                  gap={2}
                  alignItems="center"
                  flexWrap="wrap"
                  useFlexGap
                  sx={{
                    p: 1.5,
                    border: '1px solid #d5d9e2',
                    borderRadius: '6px',
                    background: v.sicherheit === 'hoch' ? '#f2f9f4' : '#fafbfc'
                  }}>
                  <PlattformBadge
                    plattform={v.plattform}
                    farbe={v.farbe}
                    badge={v.badge}
                    icon={v.icon}
                  />
                  <Box sx={{ minWidth: 180, flex: 1 }}>
                    <a
                      href={v.url}
                      target="_blank"
                      rel="noreferrer"
                      style={{ fontWeight: 700, fontSize: 13, color: '#1976D2' }}>
                      {`${v.label} · ${v.handle}`}
                    </a>
                    <Typography as="p" sx={{ fontSize: 11.5, color: 'text.secondary' }}>
                      {v.beleg}
                    </Typography>
                  </Box>
                  <Chip
                    size="small"
                    label={
                      v.sicherheit === 'hoch'
                        ? `sicher · ${v.signale.join(' + ')}`
                        : v.sicherheit === 'firma'
                          ? 'Firmenseite · ohne Personenname'
                          : v.sicherheit === 'kandidat'
                            ? 'Meta-Verbund · Handle prüfen'
                            : v.signale?.includes('mobilnummer')
                              ? 'aus der Mobilnummer'
                              : 'unsicher · nur Name'
                    }
                    color={v.sicherheit === 'hoch' ? 'success' : 'default'}
                    variant="outlined"
                  />
                  <Button
                    size="small"
                    variant="outlined"
                    sx={{ textTransform: 'none', fontWeight: 700 }}
                    onClick={() => window.open(v.url, '_blank', 'noopener,noreferrer')}>
                    Prüfen
                  </Button>
                  {!v.nurOeffnen && (
                    <Button
                      size="small"
                      variant="contained"
                      disabled={speichert}
                      sx={{ textTransform: 'none', fontWeight: 700 }}
                      onClick={() => vorschlagVerknuepfen(v)}>
                      Verknüpfen
                    </Button>
                  )}
                  <Tooltip
                    title={
                      v.nurOeffnen
                        ? 'Vorschlag ausblenden'
                        : 'Nicht diese Person — erscheint in keiner Suche mehr'
                    }>
                    <IconButton size="small" onClick={() => vorschlagWeg(v)}>
                      <Icon icon="tabler:x" width={16} />
                    </IconButton>
                  </Tooltip>
                </Stack>
              ))}
              <Typography as="p" sx={{ fontSize: 11.5, color: 'text.secondary' }}>
                Vorschläge stammen aus echten Suchtreffern und tragen den Namen des Kunden — bitte
                trotzdem vor dem Verknüpfen kurz prüfen. Namensgleichheit allein ist kein Beweis.
              </Typography>
            </Stack>
          )}

          <Typography
            as="p"
            sx={{
              fontSize: 11,
              fontWeight: 700,
              color: 'text.secondary',
              letterSpacing: '.04em',
              mt: 3,
              mb: 1
            }}>
            ODER SELBST SUCHEN — öffnet die vorbefüllte Personensuche in neuem Tab
          </Typography>
          <Stack direction="row" gap={1.5} flexWrap="wrap" useFlexGap>
            {socialSuchLinks(suchPerson).map((l) => (
              <Button
                key={l.key}
                size="small"
                variant="outlined"
                color="inherit"
                startIcon={<Icon icon="tabler:zoom" width={15} />}
                sx={{ textTransform: 'none', fontWeight: 700 }}
                onClick={() => window.open(l.url, '_blank', 'noopener,noreferrer')}>
                {l.label}
              </Button>
            ))}
            {!socialSuchLinks(suchPerson).length && (
              <Typography as="p" sx={{ fontSize: 12.5, color: 'text.disabled' }}>
                Kein Kundenname geladen — Suche öffnet sich, sobald der Stammdatensatz da ist.
              </Typography>
            )}
          </Stack>
          <Typography as="p" sx={{ fontSize: 12, color: 'text.secondary', mt: 1.5 }}>
            Treffer gefunden? Profil-URL kopieren und oben einfügen — Plattform und Handle werden
            automatisch erkannt.
          </Typography>
        </Card>

        {/* ── Verknüpfte Profile + Vernetzungsstatus ────────────────────────── */}
        <Card sx={{ p: 3 }}>
          <Stack direction="row" alignItems="center" gap={1} mb={1}>
            <Typography as="p" sx={{ fontSize: 15, fontWeight: 700 }}>
              {`Verknüpfte Profile (${stand.socialLinks.length})`}
            </Typography>
            {/* Kurzerklärung auf Wunsch (Martin 21.08.2026: „kurze
                erläuterungsinformation button hier fehlt"). */}
            <Tooltip
              arrow
              title={
                <Box sx={{ fontSize: 12.5, lineHeight: 1.6, p: 0.5 }}>
                  <b>So funktioniert die Vernetzung:</b>
                  <br />
                  „↗ Öffnen &amp; vernetzen&quot; öffnet das Profil des Kunden auf der Plattform —
                  dort die Kontaktanfrage bzw. „Folgen&quot; selbst klicken (automatischer Versand
                  ist von den Plattformen nicht erlaubt).
                  <br />
                  <b>Vermittler</b> abhaken, wenn die Anfrage von Ihrem persönlichen Konto gestellt
                  wurde — <b>EasyFin</b>, wenn sie vom Firmenprofil kam. Das Datum wird automatisch
                  vermerkt.
                  <br />
                  Der Papierkorb entfernt nur die Verknüpfung in der Akte, nicht die Kontaktanfrage.
                </Box>
              }>
              <IconButton size="small" aria-label="Erklärung zur Vernetzung">
                <Icon icon="tabler:info-circle" width={17} />
              </IconButton>
            </Tooltip>
          </Stack>
          {laedt && (
            <Stack direction="row" alignItems="center" gap={1.5} py={1}>
              <CircularProgress size={16} />
              <Typography as="p" sx={{ fontSize: 12.5, color: 'text.secondary' }}>
                Lade Social-Media-Stand…
              </Typography>
            </Stack>
          )}
          {!laedt && stand.socialLinks.length === 0 && (
            <Typography as="p" sx={{ fontSize: 13, color: 'text.disabled' }}>
              Noch keine Profile verknüpft — oben suchen und die Profil-URL einfügen.
            </Typography>
          )}
          {stand.socialLinks.map((s, i) => {
            const def = plattformDef(s.plattform);

            return (
              <Box key={s.url}>
                {i > 0 && <Divider sx={{ my: 1 }} />}
                <Stack
                  direction="row"
                  alignItems="center"
                  gap={2}
                  flexWrap="wrap"
                  useFlexGap
                  py={1}>
                  <PlattformBadge plattform={s.plattform} />
                  <Box sx={{ minWidth: 170 }}>
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noreferrer"
                      style={{ fontWeight: 700, fontSize: 13.5, color: '#1976D2' }}>
                      {`${def?.label ?? 'Weitere'} · ${s.handle || s.url}`}
                    </a>
                    <Typography as="p" sx={{ fontSize: 11, color: 'text.secondary' }}>
                      {`verknüpft ${fmtDatum(s.bestaetigtAm)}`}
                    </Typography>
                  </Box>
                  <Box sx={{ flex: 1 }} />
                  <Tooltip title="Profil öffnen und dort Kontaktanfrage/Folgen selbst klicken">
                    <Button
                      size="small"
                      variant="contained"
                      sx={{ textTransform: 'none', fontWeight: 700 }}
                      onClick={() => window.open(s.url, '_blank', 'noopener,noreferrer')}>
                      ↗ Öffnen &amp; vernetzen
                    </Button>
                  </Tooltip>
                  <Tooltip title="Kontaktanfrage vom persönlichen Vermittler-Account gestellt">
                    <FormControlLabel
                      sx={{ mr: 0, '& .MuiFormControlLabel-label': { fontSize: 12 } }}
                      control={
                        <Checkbox
                          size="small"
                          checked={!!s.vernetztVermittlerAm}
                          disabled={speichert}
                          onChange={() => statusWechseln(i, 'vernetztVermittlerAm')}
                        />
                      }
                      label={`Vermittler${
                        s.vernetztVermittlerAm ? ` ✓ ${fmtDatum(s.vernetztVermittlerAm)}` : ''
                      }`}
                    />
                  </Tooltip>
                  <Tooltip title="Kontaktanfrage vom EasyFin-/Firmenprofil gestellt">
                    <FormControlLabel
                      sx={{ mr: 0, '& .MuiFormControlLabel-label': { fontSize: 12 } }}
                      control={
                        <Checkbox
                          size="small"
                          checked={!!s.vernetztEasyfinAm}
                          disabled={speichert}
                          onChange={() => statusWechseln(i, 'vernetztEasyfinAm')}
                        />
                      }
                      label={`EasyFin${
                        s.vernetztEasyfinAm ? ` ✓ ${fmtDatum(s.vernetztEasyfinAm)}` : ''
                      }`}
                    />
                  </Tooltip>
                  <Tooltip title="Verknüpfung entfernen">
                    <IconButton size="small" disabled={speichert} onClick={() => entfernen(i)}>
                      <Icon icon="tabler:trash" width={17} style={{ color: '#C62828' }} />
                    </IconButton>
                  </Tooltip>
                </Stack>
              </Box>
            );
          })}
        </Card>

        {/* ── Profilbild ────────────────────────────────────────────────────── */}
        <Card sx={{ p: 3 }}>
          <Typography as="p" sx={{ fontSize: 15, fontWeight: 700, mb: 2 }}>
            Profilbild
          </Typography>
          <Stack direction="row" gap={3} alignItems="center" flexWrap="wrap" useFlexGap>
            {stand.profilePicture ? (
              <img
                src={stand.profilePicture}
                alt=""
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: 6,
                  objectFit: 'cover',
                  border: '1px solid #d5d9e2'
                }}
              />
            ) : (
              <Box
                component="span"
                sx={{
                  width: 64,
                  height: 64,
                  borderRadius: '6px',
                  background: '#e3f2fd',
                  color: '#14467B',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 20,
                  fontWeight: 800
                }}>
                {initialen || <Icon icon="mdi:account" width={28} />}
              </Box>
            )}
            <Stack direction="row" gap={1.5} flexWrap="wrap" useFlexGap alignItems="center">
              <Button
                component="label"
                size="small"
                variant="outlined"
                startIcon={<Icon icon="tabler:camera" width={15} />}
                sx={{ textTransform: 'none', fontWeight: 700 }}>
                Hochladen
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(e) => {
                    bildDatei(e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />
              </Button>
              <Button
                size="small"
                variant="outlined"
                color="inherit"
                disabled={bildBusy}
                sx={{ textTransform: 'none', fontWeight: 700 }}
                onClick={() => bildKandidat({ quelle: 'gravatar' })}>
                {bildBusy ? 'Prüfe…' : 'Gravatar zur E-Mail prüfen'}
              </Button>
              {stand.socialLinks
                .filter((s) => s.plattform !== 'sonstige')
                .map((s) => {
                  const def = plattformDef(s.plattform);

                  return (
                    <Tooltip
                      key={`bild-${s.url}`}
                      title={`Öffentliches Profilbild von ${def?.label} laden (Vorschau, Übernahme erst nach Klick)`}>
                      <Button
                        size="small"
                        variant="outlined"
                        color="inherit"
                        disabled={bildBusy}
                        sx={{ textTransform: 'none', fontWeight: 700 }}
                        onClick={() => bildKandidat({ url: s.url })}>
                        {`Bild von ${def?.label ?? s.plattform}`}
                      </Button>
                    </Tooltip>
                  );
                })}
              {stand.profilePicture && stand.profilePictureQuelle !== 'ki-biberstyle' && (
                <Button
                  size="small"
                  variant="outlined"
                  color="inherit"
                  disabled={kiLaeuft || speichert}
                  startIcon={
                    kiLaeuft ? (
                      <CircularProgress size={14} />
                    ) : (
                      <Icon icon="tabler:wand" width={15} />
                    )
                  }
                  sx={{ textTransform: 'none', fontWeight: 700 }}
                  onClick={() => biberstyleErzeugen(stand.profilePicture)}>
                  Im EasyFin-Stil
                </Button>
              )}
              {stand.profilePicture && (
                <Button
                  size="small"
                  color="error"
                  sx={{ textTransform: 'none', fontWeight: 700 }}
                  disabled={speichert}
                  onClick={() => sichern({ profilePicture: '' }, 'Profilbild entfernt')}>
                  Bild entfernen
                </Button>
              )}
            </Stack>
          </Stack>
          {/* ── Stufe 3: Bild aktuell halten ─────────────────────────────
              Schalter je Kunde, von Haus aus AUS. Ohne übernommenes Bild
              gäbe es nichts abzugleichen, deshalb erscheint der Block erst
              dann — und nie über einem selbst hochgeladenen Foto. */}
          {stand.profilePicture && stand.profilePictureQuelle !== 'upload' && (
            <Stack
              direction="row"
              gap={2}
              alignItems="center"
              flexWrap="wrap"
              useFlexGap
              sx={{ mt: 2, pt: 2, borderTop: '1px solid #eceff3' }}>
              <FormControlLabel
                sx={{ mr: 0, '& .MuiFormControlLabel-label': { fontSize: 13 } }}
                control={
                  <Checkbox
                    size="small"
                    checked={!!stand.bildAbgleich}
                    disabled={speichert}
                    onChange={(e) =>
                      sichern(
                        { bildAbgleich: e.target.checked },
                        e.target.checked
                          ? 'Bild wird künftig automatisch aktuell gehalten'
                          : 'Automatischer Bildabgleich aus'
                      )
                    }
                  />
                }
                label="Bild automatisch aktuell halten"
              />
              <Typography as="p" sx={{ fontSize: 11.5, color: 'text.secondary' }}>
                {`Sieht höchstens alle 30 Tage bei „${stand.profilePictureQuelle || 'der Quelle'}" nach und übernimmt nur ein GEÄNDERTES Bild.`}
                {stand.profilePictureGeprueftAm
                  ? ` Zuletzt geprüft ${fmtDatum(stand.profilePictureGeprueftAm)}.`
                  : ''}
              </Typography>
              <Box sx={{ flex: 1 }} />
              <Button
                size="small"
                variant="outlined"
                color="inherit"
                disabled={abgleichLaeuft || speichert}
                startIcon={abgleichLaeuft ? <CircularProgress size={14} /> : null}
                sx={{ textTransform: 'none', fontWeight: 700 }}
                onClick={jetztAbgleichen}>
                {abgleichLaeuft ? 'Prüfe…' : 'Jetzt prüfen'}
              </Button>
            </Stack>
          )}
          {stand.profilePicture && (stand.profilePictureQuelle || stand.profilePictureAm) && (
            <Typography as="p" sx={{ fontSize: 11.5, color: 'text.secondary', mt: 1.5 }}>
              {`Quelle: ${stand.profilePictureQuelle || '—'} · übernommen ${fmtDatum(
                stand.profilePictureAm
              )}`}
            </Typography>
          )}
          {bildVorschau && (
            <Stack
              direction="row"
              gap={2.5}
              alignItems="center"
              flexWrap="wrap"
              useFlexGap
              sx={{
                mt: 2.5,
                p: 2,
                border: '1px solid #1976d2',
                borderRadius: '6px',
                background: '#f0f7ff'
              }}>
              <img
                src={bildVorschau.dataUrl}
                alt=""
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: 6,
                  objectFit: 'cover',
                  border: '1px solid #d5d9e2'
                }}
              />
              <Typography as="p" sx={{ fontSize: 13 }}>
                Vorschau · Quelle: <b>{bildVorschau.quelle}</b> — als Profilbild übernehmen?
              </Typography>
              <Box sx={{ flex: 1 }} />
              <Button
                variant="contained"
                size="small"
                disabled={speichert}
                onClick={() => {
                  sichern(
                    {
                      profilePicture: bildVorschau.dataUrl,
                      profilePictureQuelle: bildVorschau.quelle,
                      // Für „Bild aktuell halten": woher es kam und wie es aussah.
                      profilePictureQuellUrl: bildVorschau.quellUrl ?? '',
                      profilePictureHash: bildVorschau.hash ?? ''
                    },
                    'Profilbild übernommen'
                  );
                  setBildVorschau(null);
                  setKiBild(null);
                }}>
                Übernehmen
              </Button>
              <Button
                variant="outlined"
                color="inherit"
                size="small"
                onClick={() => {
                  setBildVorschau(null);
                  setKiBild(null);
                  setKiHinweis('');
                }}>
                Verwerfen
              </Button>
            </Stack>
          )}
          {/* Business-Portrait im Marken-Look — automatisch zu jedem erkannten
              Bild erzeugt, aber wie das Original nur auf Klick übernommen. */}
          {(kiLaeuft || kiBild || kiHinweis) && (
            <Stack
              direction="row"
              gap={2.5}
              alignItems="center"
              flexWrap="wrap"
              useFlexGap
              sx={{
                mt: 1.5,
                p: 2,
                border: '1px solid #d5d9e2',
                borderRadius: '6px',
                background: '#fafbfc'
              }}>
              {kiLaeuft ? (
                <>
                  <CircularProgress size={22} />
                  <Typography as="p" sx={{ fontSize: 13 }}>
                    Business-Portrait im EasyFin-Stil wird erzeugt…
                  </Typography>
                </>
              ) : kiBild ? (
                <>
                  <img
                    src={kiBild.dataUrl}
                    alt=""
                    style={{
                      width: 64,
                      height: 64,
                      borderRadius: 6,
                      objectFit: 'cover',
                      border: '1px solid #d5d9e2'
                    }}
                  />
                  <Typography as="p" sx={{ fontSize: 13 }}>
                    Business-Portrait im <b>EasyFin-Stil</b> — statt des Originals übernehmen?
                  </Typography>
                  <Box sx={{ flex: 1 }} />
                  <Button
                    variant="contained"
                    size="small"
                    disabled={speichert}
                    onClick={() => {
                      sichern(
                        {
                          profilePicture: kiBild.dataUrl,
                          profilePictureQuelle: kiBild.quelle,
                          // Herkunft bleibt das ORIGINAL — daran erkennt der
                          // Abgleich später eine Änderung, nicht am Kunstbild.
                          // Beim Nachtrag zu einem gespeicherten Bild steht sie
                          // schon am Kunden.
                          profilePictureQuellUrl:
                            bildVorschau?.quellUrl ?? stand.profilePictureQuellUrl ?? '',
                          profilePictureHash: bildVorschau?.hash ?? stand.profilePictureHash ?? ''
                        },
                        'KI-Profilbild übernommen'
                      );
                      setBildVorschau(null);
                      setKiBild(null);
                    }}>
                    KI-Bild übernehmen
                  </Button>
                  <Button
                    size="small"
                    color="inherit"
                    disabled={kiLaeuft}
                    onClick={() =>
                      biberstyleErzeugen(bildVorschau?.dataUrl ?? stand.profilePicture)
                    }>
                    Neu erzeugen
                  </Button>
                </>
              ) : (
                <Typography as="p" sx={{ fontSize: 12.5, color: 'text.secondary' }}>
                  {kiHinweis}
                </Typography>
              )}
            </Stack>
          )}
          <Typography as="p" sx={{ fontSize: 12, color: 'text.secondary', mt: 2 }}>
            Die Übernahme ist eine bewusste Einzelaktion — Quelle und Datum werden am Kunden
            gespeichert, kein automatischer Abgleich. Für das Portrait im EasyFin-Stil wird das
            gefundene Bild an Google AI Studio übertragen.
          </Typography>
        </Card>

        {props.neu === '1' && (
          <Chip
            icon={<Icon icon="tabler:sparkles" width={16} />}
            label="Kunde angelegt — hier direkt die Social-Media-Profile suchen und verknüpfen."
            sx={{ alignSelf: 'flex-start', fontWeight: 700 }}
            color="primary"
            variant="outlined"
          />
        )}
      </Stack>
      <ToastContainer position="bottom-left" autoClose={5000} />
    </CustomerLayout>
  );
}

export default SocialMedia;

export async function getServerSideProps(context) {
  return { props: { id: context.query.id, neu: context.query.neu ?? '' } };
}
