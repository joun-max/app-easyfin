// ─────────────────────────────────────────────────────────────────────────────
// Detailkredit- & Sicherheitenansicht in der Objektbestandsübersicht —
// READ-ONLY-Darstellung der Sicht aus api/vertraege/objekt-sicherheiten.
//
// Auftrag Martin 30.08.2026: „in der Objektbestandsübersicht bitte die
// Detailkreditansicht / Sicherheitenansicht darstellen." Die Kachel zeigte
// bisher nur eine Textzeile; hier stehen jetzt dieselben Blöcke wie in der
// Fallakte: Kopfkennzahlen (Auslauf/Restschuld/freier Raum), je Darlehen die
// Live-Analyse (Zinsbindungsbeginn, Restschuld heute, akt. Tilgungssatz,
// § 489, Ablöse), Grundschulden mit Kapitalisierung, Abt. II und
// Wohneinheiten/Mietabtretung.
//
// GERECHNET WIRD NICHTS: alle Zahlen kommen fertig aus der Route (Rechenkern
// darlehenLiveKern/proAnalyseRechnen — identisch zur Fallakte). Bearbeitet
// wird weiterhin nur im Fall; die Fußzeile verlinkt dorthin.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { Box, Chip, Grid, Stack, Tooltip, Typography } from '@mui/material';
import { Icon } from '@iconify/react';

const MONO = 'inherit';

const euro = (n) =>
  Number.isFinite(Number(n)) ? `${Math.round(Number(n)).toLocaleString('de-DE')} €` : '—';

const euro2 = (n) =>
  Number.isFinite(Number(n))
    ? `${Number(n).toLocaleString('de-DE', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      })} €`
    : '—';

const prozent = (n, stellen = 2) =>
  Number.isFinite(Number(n)) ? `${Number(n).toFixed(stellen).replace('.', ',')} %` : '—';

const datum = (s) => {
  const t = String(s ?? '').slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(t)) return '—';
  const [j, m, tg] = t.split('-');

  return `${tg}.${m}.${j}`;
};

/** Monate als „X J. · Y M." (Lesart der Fallakte). */
const monate = (m) => {
  const n = Number(m) || 0;
  if (n <= 0) return '—';
  const jahre = Math.floor(n / 12);

  return jahre > 0 ? `${jahre} J. · ${n} M.` : `${n} M.`;
};

const AMPEL_FARBE = { rot: 'error', gelb: 'warning', gruen: 'success' };

const HERKUNFT_TEXT = {
  klassik: 'aus der Bestandserfassung des Falls (EP2)',
  pro: 'in der Analyse-Erfassung des Falls gepflegt'
};

const BIND_START_WEG = {
  erfasst: 'erfasst (Vermittler/EasyDocs)',
  restschuld: 'rückgerechnet aus dem Tilgungsverlauf zur erfassten Restschuld',
  bindEnde: 'Zinsbindungsende minus Bindungsdauer',
  erwerbsjahr: 'grob aus dem Erwerbsjahr (01.01.)',
  leer: 'nicht herleitbar'
};

const RESTSCHULD_QUELLE = {
  manuell: 'manuell erfasst',
  importiert: 'aus EP2 importiert',
  berechnet: 'live aus dem Tilgungsverlauf'
};

/** Kennzahl-Kachel im Feld-Design der Fallakte (Label oben, Wert in Mono). */
function Kachel({ label, wert, hinweis, badge, ton }) {
  const inhalt = (
    <Box
      sx={{
        position: 'relative',
        px: 1,
        py: 0.75,
        border: '1px solid',
        borderColor: ton ?? 'divider',
        borderRadius: '4px',
        backgroundColor: 'var(--ef-flaeche-stark, #F8FAFC)',
        height: '100%'
      }}
    >
      <Typography as="p" sx={{ fontSize: 12, color: 'text.secondary', lineHeight: 1.3 }}>
        {label}
      </Typography>
      <Typography as="p" sx={{ fontFamily: MONO, fontSize: 14, fontWeight: 700 }}>
        {wert}
      </Typography>
      {badge ? (
        <Box
          component="span"
          sx={{
            position: 'absolute',
            top: 2,
            right: 3,
            fontSize: 8.5,
            fontWeight: 700,
            letterSpacing: 0.3,
            color: badge === 'LIVE' ? '#1d6fbf' : badge === 'EP2' ? '#16a34a' : '#d97706'
          }}
        >
          {badge}
        </Box>
      ) : null}
    </Box>
  );

  return hinweis ? (
    <Tooltip title={hinweis} arrow>
      {inhalt}
    </Tooltip>
  ) : (
    inhalt
  );
}

function Zeile({ children }) {
  return (
    <Grid container spacing={0.75} mt={0.25}>
      {children}
    </Grid>
  );
}

const Feld = ({ children }) => (
  <Grid item xs={6} sm={4} md={3} lg={2}>
    {children}
  </Grid>
);

/** Ein Darlehen mit allen Live-Kennzahlen. */
function DarlehenBlock({ d }) {
  const l = d.live ?? {};

  return (
    <Box
      sx={{
        mt: 1,
        p: 1,
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: '6px',
        backgroundColor: 'background.paper'
      }}
    >
      <Stack direction="row" alignItems="center" gap={0.75} flexWrap="wrap">
        <Icon icon="tabler:building-bank" width={15} />
        <Typography as="p" variant="body2" sx={{ fontWeight: 700 }}>
          {d.nr}. {d.geber || 'Darlehensgeber unbekannt'}
        </Typography>
        {d.art ? <Chip size="small" variant="outlined" label={d.art} sx={{ height: 20 }} /> : null}
        {d.kontonummer ? (
          <Typography as="p" variant="body2" color="text.secondary" sx={{ fontSize: 12.5 }}>
            Kto./IBAN {d.kontonummer}
          </Typography>
        ) : null}
        <Box ml="auto" />
        <Tooltip title={HERKUNFT_TEXT[d.herkunft] ?? ''} arrow>
          <Chip
            size="small"
            variant="outlined"
            label={d.herkunft === 'klassik' ? 'Erfassung' : 'Analyse'}
            sx={{ height: 24, fontSize: 12 }}
          />
        </Tooltip>
        {l.par489Moeglich ? (
          <Tooltip
            arrow
            title="§ 489 Abs. 1 Nr. 2 BGB: Bei mehr als 10 Jahren Zinsbindung ist das Darlehen 10 Jahre nach vollständigem Empfang mit 6 Monaten Frist ohne Vorfälligkeitsentschädigung kündbar."
          >
            <Chip
              size="small"
              color="success"
              variant="outlined"
              label="§ 489 möglich"
              sx={{ height: 24, fontSize: 12 }}
            />
          </Tooltip>
        ) : null}
      </Stack>

      <Zeile>
        <Feld>
          <Kachel label="Darlehensbetrag" wert={euro(d.darlehensbetrag)} badge="EP2" />
        </Feld>
        <Feld>
          <Kachel label="Sollzins p.a." wert={prozent(d.sollzins)} badge="EP2" />
        </Feld>
        <Feld>
          <Kachel
            label="Rate / Monat"
            wert={euro2(l.rate)}
            badge="EP2"
            hinweis={`Rechnerische Annuität: ${euro2(l.rateBerechnet)}`}
          />
        </Feld>
        <Feld>
          <Kachel
            label="Restschuld heute"
            wert={euro2(l.rsAktuell)}
            badge="LIVE"
            hinweis={`${RESTSCHULD_QUELLE[l.restschuldQuelle] ?? l.restschuldQuelle} · rechnerisch ${euro2(
              l.rsTheoretisch
            )} (Differenz ${euro2(l.restschuldDiff)})`}
          />
        </Feld>
        <Feld>
          <Kachel
            label="Beginn (abgeleitet)"
            wert={datum(l.bindStart)}
            badge={l.bindStartErfasst ? 'ERFASST' : 'LIVE'}
            hinweis={`Zinsbindungsbeginn: ${BIND_START_WEG[l.bindStartWeg] ?? l.bindStartWeg}`}
          />
        </Feld>
        <Feld>
          <Kachel
            label="Akt. Tilgungssatz"
            wert={l.tilgungssatzAktuell === null ? '—' : prozent(l.tilgungssatzAktuell, 3)}
            badge="LIVE"
            hinweis="Tilgungssatz bezogen auf die aktuelle Restschuld."
          />
        </Feld>
        <Feld>
          <Kachel label="Zinsbindung bis" wert={datum(l.zinsbindungBis)} badge="EP2" />
        </Feld>
        <Feld>
          <Kachel
            label="Bis Bindungsende"
            wert={monate(l.monateBisBindungsende)}
            badge="LIVE"
            hinweis="Restliche Monate der Sollzinsbindung ab heute — Zeitfenster bis zur Anschlussfinanzierung."
          />
        </Feld>
        <Feld>
          <Kachel
            label="Laufzeitende (live)"
            wert={datum(l.laufzeitendeLive || l.laufzeitende)}
            badge="LIVE"
            hinweis="Ab heute mit der maßgeblichen Restschuld bis 0 getilgt — Sondertilgungen ziehen das Ende nach vorn."
          />
        </Feld>
        <Feld>
          <Kachel
            label="RS z. Bindungsende"
            wert={euro2(l.restschuldBindungsende)}
            badge="LIVE"
            hinweis="Restschuld zum Zinsbindungsende — Basis der Anschlussfinanzierung."
          />
        </Feld>
        {l.monateAbloese > 0 ? (
          <Feld>
            <Kachel
              label="RS z. Ablösetermin"
              wert={euro2(l.restschuldAbloese)}
              badge={l.restschuldAbloeseQuelle === 'erfasst' ? 'EP2' : 'LIVE'}
              hinweis={`Ablösemonat ${l.monateAbloese} — ${
                l.restschuldAbloeseQuelle === 'erfasst' ? 'erfasster Wert' : 'gerechnet'
              }`}
            />
          </Feld>
        ) : null}
        {l.referenzzinsQuelle && l.referenzzinsQuelle !== 'leer' ? (
          <>
            <Feld>
              <Kachel
                label="Refinanzierungszins"
                wert={prozent(l.referenzzins)}
                badge={l.referenzzinsQuelle === 'importiert' ? 'EP2' : 'MANUELL'}
              />
            </Feld>
            <Feld>
              <Kachel
                label="Bankmarge"
                wert={prozent(l.marge, 3)}
                badge="LIVE"
                hinweis={`Ertrag der Bank über die Bindung: ${euro(
                  l.zinsdiffBindung
                )} · davon offen ${euro(l.zinsdiffFuture)}`}
              />
            </Feld>
          </>
        ) : null}
        {d.grundschuld ? (
          <Feld>
            <Kachel
              label="Grundschuld"
              wert={euro(d.grundschuld)}
              badge="EP2"
              hinweis={d.grundschuldart === 'brief' ? 'Briefgrundschuld' : 'Buchgrundschuld'}
            />
          </Feld>
        ) : null}
      </Zeile>

      {!l.ok ? (
        <Typography as="p" variant="body2" color="text.secondary" sx={{ fontSize: 12.5, mt: 0.5 }}>
          Unvollständig erfasst (Betrag, Sollzins oder Laufzeit fehlen) — die Live-Werte stützen
          sich auf die vorhandenen Felder.
        </Typography>
      ) : null}
    </Box>
  );
}

/**
 * @param {object}   p
 * @param {object}   p.sicht    Antwort der Route (sicht)
 * @param {string}   [p.fallId] Quellfall — Ziel des „im Fall bearbeiten"-Links
 * @param {string}   [p.caseId] Fallnummer für die Fußzeile
 */
export default function ObjektSicherheitenSicht({ sicht, fallId, caseId }) {
  if (!sicht) return null;
  const { kopf, beleihungsraum: br } = sicht;

  return (
    <Box>
      {/* ── Kopfkennzahlen ─────────────────────────────────────────────── */}
      <Stack direction="row" gap={0.75} flexWrap="wrap" alignItems="center">
        <Chip
          size="small"
          variant="outlined"
          color={
            kopf.auslaufKapitalisiert === null
              ? 'default'
              : kopf.auslaufKapitalisiert <= 80
                ? 'success'
                : kopf.auslaufKapitalisiert <= 110
                  ? 'warning'
                  : 'error'
          }
          icon={<Icon icon="tabler:percentage" width={14} />}
          label={`Auslauf ${
            kopf.auslaufNominal === null ? '—' : `${kopf.auslaufNominal} %`
          } / kap. ${kopf.auslaufKapitalisiert === null ? '—' : `${kopf.auslaufKapitalisiert} %`}`}
          sx={{ height: 24 }}
        />
        <Chip
          size="small"
          variant="outlined"
          icon={<Icon icon="tabler:sum" width={14} />}
          label={`Restschuld ${euro(kopf.restschuld)}`}
          sx={{ height: 24 }}
        />
        {kopf.rate ? (
          <Chip
            size="small"
            variant="outlined"
            icon={<Icon icon="tabler:calendar-repeat" width={14} />}
            label={`Raten ${euro(kopf.rate)}/Mon.`}
            sx={{ height: 24 }}
          />
        ) : null}
        <Chip
          size="small"
          variant="outlined"
          color="success"
          icon={<Icon icon="tabler:lock-open" width={14} />}
          label={`Freie GS ${euro(kopf.freierBeleihungsraum)}`}
          sx={{ height: 24 }}
        />
        <Chip
          size="small"
          variant="outlined"
          icon={<Icon icon="tabler:file-text" width={14} />}
          label={`${kopf.anzahlDarlehen} Darlehen${
            kopf.anzahlKlassik ? ` (davon ${kopf.anzahlKlassik} aus der Erfassung)` : ''
          }`}
          sx={{ height: 24 }}
        />
      </Stack>

      {/* ── Freier Beleihungsraum (konservativ 80 % BW − Restschuld) ────── */}
      {br ? (
        <Box
          sx={{
            mt: 1,
            p: 1,
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: '6px',
            backgroundColor: 'var(--ef-flaeche-stark, #F8FAFC)'
          }}
        >
          <Typography as="p" variant="body2" sx={{ fontWeight: 700, fontSize: 12.5 }}>
            Freier Beleihungsraum (konservativ · 80 % BW − Restschuld)
          </Typography>
          <Typography as="p" variant="body2" color="text.secondary" sx={{ fontSize: 12.5 }}>
            {euro(br.marktwert)} Marktwert × 80 % = {euro(br.beleihungswert)} −{' '}
            {euro(br.restschuld)} Restschuld ={' '}
            <Box component="span" sx={{ fontFamily: MONO, fontWeight: 700, color: 'text.primary' }}>
              {euro(br.freierSpielraum)}
            </Box>{' '}
            freier Raum
            {br.belegt ? '' : ' — Darlehen nicht erfasst, Raum unbekannt'}
          </Typography>
          {br.gsCount ? (
            <Typography as="p" color="text.secondary" sx={{ fontSize: 12, mt: 0.25 }}>
              Sicherungsrahmen der bestehenden Grundschulden: {euro(br.gsBetrag)} +{' '}
              {euro(br.gsZinsKapitalisiert)} dinglicher Zins (2×) = {euro(br.sicherungsrahmen)} —
              wirkt für den bestehenden Gläubiger, zählt NICHT zum freien Raum
              {br.zinsAngenommen ? ' · Zinssatz angenommen (18 %), nicht erfasst' : ''}
            </Typography>
          ) : null}
        </Box>
      ) : null}

      {/* ── Darlehen (Detailkreditansicht) ─────────────────────────────── */}
      {sicht.darlehen.length ? (
        sicht.darlehen.map((d) => <DarlehenBlock key={`${d.herkunft}-${d.nr}`} d={d} />)
      ) : (
        <Typography as="p" variant="body2" color="text.disabled" sx={{ mt: 1, fontSize: 12.5 }}>
          Für dieses Objekt ist im Fall kein Darlehen erfasst.
        </Typography>
      )}

      {/* ── Grundschulden (Abt. III) ───────────────────────────────────── */}
      <Typography as="p" variant="body2" sx={{ fontWeight: 700, mt: 1.5, fontSize: 12.5 }}>
        Grundschulden ({sicht.grundschulden.length}) · nominal {euro(kopf.grundschuldNominal)} ·
        kapitalisiert {euro(kopf.grundschuldKapitalisiert)}
      </Typography>
      {sicht.grundschulden.length ? (
        sicht.grundschulden.map((g, i) => (
          <Stack
            key={`gs-${i}`}
            direction="row"
            alignItems="center"
            gap={1}
            flexWrap="wrap"
            sx={{ py: 0.4, borderBottom: '1px dashed', borderColor: 'divider' }}
          >
            <Icon icon="tabler:certificate" width={14} />
            <Typography as="p" variant="body2" sx={{ fontWeight: 600, fontSize: 12.5 }}>
              {g.rang ? `${g.rang}. Rang · ` : ''}
              {g.glaeubiger || 'Gläubiger offen'}
            </Typography>
            <Typography as="p" variant="body2" color="text.secondary" sx={{ fontSize: 12.5 }}>
              {[
                euro(g.betrag),
                g.typ === 'brief' ? 'Briefgrundschuld' : 'Buchgrundschuld',
                g.zins
                  ? `${prozent(g.zins, 0)} dingl. Zins${g.zinsAngenommen ? ' (angenommen)' : ''}`
                  : '',
                `kapitalisiert ${euro(g.kapitalisiert)}`,
                g.szTyp ? `SZE ${g.szTyp}` : '',
                g.par800 ? '§ 800 ZPO' : '',
                [g.amtsgericht, g.blatt ? `Blatt ${g.blatt}` : '', g.nr ? `Nr. ${g.nr}` : '']
                  .filter(Boolean)
                  .join(' · ')
              ]
                .filter(Boolean)
                .join(' · ')}
            </Typography>
          </Stack>
        ))
      ) : (
        <Typography as="p" variant="body2" color="text.disabled" sx={{ fontSize: 12.5 }}>
          Keine Grundschuld erfasst.
        </Typography>
      )}

      {/* ── Grundbuch & Abteilung II ───────────────────────────────────── */}
      <Stack direction="row" alignItems="center" gap={0.75} flexWrap="wrap" mt={1.5}>
        <Typography as="p" variant="body2" sx={{ fontWeight: 700, fontSize: 12.5 }}>
          Grundbuch & Abteilung II
        </Typography>
        {sicht.abt2.ampel ? (
          <Chip
            size="small"
            variant="outlined"
            color={AMPEL_FARBE[sicht.abt2.ampel] ?? 'default'}
            label={`Abt. II ${sicht.abt2.ampel}`}
            sx={{ height: 24, fontSize: 12 }}
          />
        ) : null}
        {sicht.abt2.blockierer ? (
          <Chip
            size="small"
            color="error"
            variant="outlined"
            label={`${sicht.abt2.blockierer} blockierend`}
            sx={{ height: 24, fontSize: 12 }}
          />
        ) : null}
      </Stack>
      <Typography as="p" variant="body2" color="text.secondary" sx={{ fontSize: 12.5 }}>
        {[
          sicht.grundbuch.ort ? `Grundbuch von ${sicht.grundbuch.ort}` : '',
          sicht.grundbuch.blatt ? `Blatt ${sicht.grundbuch.blatt}` : '',
          sicht.grundbuch.amtsgericht ? `AG ${sicht.grundbuch.amtsgericht}` : '',
          sicht.grundbuch.flurstuecke ? `${sicht.grundbuch.flurstuecke} Flurstück(e)` : '',
          sicht.grundbuch.keinGrundbuch ? 'kein Grundbuch verfügbar' : ''
        ]
          .filter(Boolean)
          .join(' · ') || 'Keine Grundbuchdetails im Fall erfasst.'}
      </Typography>
      {sicht.abt2.keineRechte ? (
        <Typography as="p" variant="body2" color="text.secondary" sx={{ fontSize: 12.5 }}>
          Abt. II: keine Rechte vorhanden (bestätigt).
        </Typography>
      ) : sicht.abt2.rechte.length ? (
        <Stack direction="row" gap={0.5} flexWrap="wrap" mt={0.5}>
          {sicht.abt2.rechte.map((r, i) => (
            <Tooltip
              key={`abt2-${i}`}
              arrow
              title={[
                r.legal,
                r.inhaber ? `Berechtigt: ${r.inhaber}` : '',
                r.lfdNr ? `lfd. Nr. ${r.lfdNr}` : '',
                r.loeschungsbereitschaft
                  ? `Löschungsbereitschaft: ${r.loeschungsbereitschaft}`
                  : '',
                r.notiz
              ]
                .filter(Boolean)
                .join(' · ')}
            >
              <Chip
                size="small"
                variant="outlined"
                color={AMPEL_FARBE[r.ampel] ?? 'default'}
                label={r.name || r.typ}
                sx={{ height: 24, fontSize: 12 }}
              />
            </Tooltip>
          ))}
        </Stack>
      ) : (
        <Typography as="p" variant="body2" color="text.disabled" sx={{ fontSize: 12.5 }}>
          Abt. II noch nicht geprüft — Grundbuchauszug in der Fallakte hochladen.
        </Typography>
      )}

      {/* ── Wohneinheiten & Mietabtretung ──────────────────────────────── */}
      {sicht.einheiten.length ? (
        <>
          <Typography as="p" variant="body2" sx={{ fontWeight: 700, mt: 1.5, fontSize: 12.5 }}>
            Wohneinheiten ({sicht.einheiten.length})
            {sicht.mietAbtretungenGesamt
              ? ` · ${sicht.mietAbtretungenGesamt} Mietabtretung(en)`
              : ''}
          </Typography>
          {sicht.einheiten.map((e) => (
            <Stack
              key={`we-${e.nr}`}
              direction="row"
              alignItems="center"
              gap={1}
              flexWrap="wrap"
              sx={{ py: 0.4, borderBottom: '1px dashed', borderColor: 'divider' }}
            >
              <Icon icon="tabler:door" width={14} />
              <Typography as="p" variant="body2" sx={{ fontWeight: 600, fontSize: 12.5 }}>
                Einheit {e.nr}
                {e.lage ? ` · ${e.lage}` : ''}
              </Typography>
              <Typography as="p" variant="body2" color="text.secondary" sx={{ fontSize: 12.5 }}>
                {[
                  e.wohnflaeche ? `${e.wohnflaeche} m²` : '',
                  e.sollMieteMonat ? `${euro(e.sollMieteMonat)} kalt/Mon.` : '',
                  e.leerstand ? 'Leerstand' : e.mieterName || '',
                  e.abtretung
                    ? `Miete abgetreten an ${e.abtretung.glaeubiger || 'Bank'}${
                        e.abtretung.monatsbetrag ? ` (${euro(e.abtretung.monatsbetrag)})` : ''
                      }`
                    : ''
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </Typography>
            </Stack>
          ))}
        </>
      ) : null}

      {/* ── Fußzeile: Quelle + Bearbeiten im Fall ──────────────────────── */}
      <Stack direction="row" alignItems="center" gap={1} mt={1.5} flexWrap="wrap">
        <Typography as="p" color="text.secondary" sx={{ fontSize: 12 }}>
          Live aus der Fallakte gerechnet — erfasst und bearbeitet wird im Fall
          {caseId ? ` ${caseId}` : ''}.
        </Typography>
        {fallId ? (
          <Typography
            as="a"
            href={`/easybaufi/${fallId}`}
            sx={{ fontSize: 12, color: 'primary.main', textDecoration: 'none' }}
          >
            Im Fall öffnen →
          </Typography>
        ) : null}
      </Stack>
    </Box>
  );
}
