// ─────────────────────────────────────────────────────────────────────────────
// Antragsturbo — Pflegedialog für Optimierungsstrategien.
//
// Martin 30.08.2026: „Sie auch erweitern oder anpassen kann".
//
// ZWEI MODI, EIN FORMULAR:
//  · anpassen — eine Basisregel überlagern. Nur benannte Felder wirken; die
//    Compliance-Gates sind gesperrt und werden gar nicht erst mitgeschickt.
//  · anlegen  — eine eigene Strategie. Dort gelten die Gates des Formulars,
//    aber Auto-Anlage bleibt an die bestätigte Faktentreue gekoppelt.
//
// BEDINGUNGS-BAUER STATT FREITEXT: Signale kommen aus SIGNAL_LABEL, Operatoren
// aus einer festen Liste. Ein von Hand getipptes Signal würde nie matchen — die
// Engine prüft unbekannte Signale defensiv auf false, und niemand sähe, warum
// die Strategie nie auslöst.
//
// Die Wirkung des Bedingungssatzes steht live darunter, in genau dem Wortlaut,
// den die Übersicht später in der Spalte „Gilt wenn" zeigt.
// ─────────────────────────────────────────────────────────────────────────────
import { useEffect, useMemo, useState } from 'react';

import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';

import { eingabeStil, FlachKnopf, Knopf } from './Bausteine';
import { ausloeserKlartext, C, HINWEIS, SIGNAL_LABEL } from './texte';

/** Operatoren der Engine (strategien.js#pruefeBedingung). */
const OPERATOREN = [
  { wert: 'true', label: 'ist ja / vorhanden', ohneWert: true },
  { wert: 'false', label: 'ist nein / nicht vorhanden', ohneWert: true },
  { wert: 'eq', label: 'ist gleich' },
  { wert: 'ne', label: 'ist ungleich' },
  { wert: 'in', label: 'ist eines von (Komma)' },
  { wert: 'gt', label: 'ist größer als' },
  { wert: 'lt', label: 'ist kleiner als' }
];

/** Signale mit festen Wertebereichen — Tippfehler wären sonst unsichtbar. */
const WERTEBEREICHE = {
  zweck: [
    'Kauf',
    'Neubau',
    'Anschlussfinanzierung',
    'Umschuldung',
    'Modernisierung',
    'Kapitalbeschaffung',
    'Sonstiges'
  ],
  beleihungsauslaufBand: ['unter60', '60-80', '80-90', '90-100', 'ueber100', 'unbekannt'],
  objektartGruppe: ['EFH', 'ZFH', 'ETW', 'MFH', 'Sonstig']
};

const SIGNALE = Object.keys(SIGNAL_LABEL).sort((a, b) =>
  SIGNAL_LABEL[a].localeCompare(SIGNAL_LABEL[b], 'de')
);

const feldStil = { ...eingabeStil, width: '100%' };
const flaechenStil = {
  ...eingabeStil,
  width: '100%',
  height: 'auto',
  minHeight: 64,
  padding: '8px 10px',
  lineHeight: 1.45,
  resize: 'vertical'
};

function Feld({ label, hinweis, children }) {
  return (
    <Box sx={{ mb: 1.5 }}>
      <Box sx={{ fontSize: 12.5, fontWeight: 700, color: C.g600, mb: 0.5 }}>{label}</Box>
      {children}
      {hinweis ? <Box sx={{ fontSize: 12, color: C.g500, mt: 0.4 }}>{hinweis}</Box> : null}
    </Box>
  );
}

/** Eine Bedingungszeile. */
function BedingungsZeile({ b, onAendern, onWeg, kannWeg }) {
  const op = OPERATOREN.find((o) => o.wert === b.op) ?? OPERATOREN[0];
  const bereich = WERTEBEREICHE[b.signal];

  return (
    <Box sx={{ display: 'flex', gap: 0.75, mb: 0.75, flexWrap: 'wrap', alignItems: 'center' }}>
      <Box
        component="select"
        value={b.signal}
        onChange={(e) => onAendern({ ...b, signal: e.target.value, wert: '' })}
        sx={{ ...eingabeStil, flex: '2 1 190px' }}
      >
        <option value="">Signal wählen…</option>
        {SIGNALE.map((s) => (
          <option key={s} value={s}>
            {SIGNAL_LABEL[s]}
          </option>
        ))}
      </Box>
      <Box
        component="select"
        value={b.op}
        onChange={(e) => onAendern({ ...b, op: e.target.value })}
        sx={{ ...eingabeStil, flex: '1 1 150px' }}
      >
        {OPERATOREN.map((o) => (
          <option key={o.wert} value={o.wert}>
            {o.label}
          </option>
        ))}
      </Box>
      {op.ohneWert ? null : bereich && b.op !== 'in' ? (
        <Box
          component="select"
          value={b.wert}
          onChange={(e) => onAendern({ ...b, wert: e.target.value })}
          sx={{ ...eingabeStil, flex: '1 1 150px' }}
        >
          <option value="">Wert wählen…</option>
          {bereich.map((w) => (
            <option key={w} value={w}>
              {w}
            </option>
          ))}
        </Box>
      ) : (
        <Box
          component="input"
          value={b.wert}
          placeholder={
            b.op === 'in'
              ? bereich
                ? `z. B. ${bereich.slice(0, 2).join(',')}`
                : 'Werte mit Komma trennen'
              : 'Wert'
          }
          onChange={(e) => onAendern({ ...b, wert: e.target.value })}
          sx={{ ...eingabeStil, flex: '1 1 150px' }}
        />
      )}
      {kannWeg ? (
        <Box
          component="button"
          type="button"
          onClick={onWeg}
          title="Bedingung entfernen"
          sx={{
            border: `1px solid ${C.g300}`,
            background: C.white,
            borderRadius: '6px',
            width: 30,
            height: 30,
            cursor: 'pointer',
            color: C.g600,
            fontFamily: 'inherit'
          }}
        >
          ✕
        </Box>
      ) : null}
    </Box>
  );
}

const LEERE_BEDINGUNG = { signal: '', op: 'true', wert: '' };

/**
 * @param {object}   p
 * @param {boolean}  p.offen
 * @param {'anlegen'|'anpassen'} p.modus
 * @param {object}   [p.basis]    bei 'anpassen': die Basisregel
 * @param {object}   [p.vorhanden] bestehendes Overlay-Dokument
 * @param {boolean}  p.busy
 * @param {Function} p.onSchliessen
 * @param {Function} p.onSpeichern  (nutzlast) => void
 */
export default function StrategiePflegeDialog({
  offen,
  modus = 'anlegen',
  basis,
  vorhanden,
  busy = false,
  onSchliessen,
  onSpeichern
}) {
  const istAnpassung = modus === 'anpassen';

  const [form, setForm] = useState({});
  const [bedingungen, setBedingungen] = useState([{ ...LEERE_BEDINGUNG }]);
  const [faktentreu, setFaktentreu] = useState(false);
  const [autoAnlage, setAutoAnlage] = useState(false);
  const [bankfreigabe, setBankfreigabe] = useState(false);
  const [beleg, setBeleg] = useState('');
  const [begruendung, setBegruendung] = useState('');
  const [fehler, setFehler] = useState('');

  /* Beim Öffnen aus Basis bzw. bestehendem Overlay vorbelegen. */
  useEffect(() => {
    if (!offen) return;
    const quelle = { ...(basis ?? {}), ...(vorhanden?.inhalt ?? {}) };
    setForm({
      name: quelle.name ?? '',
      kategorie: quelle.kategorie ?? '',
      kurz: quelle.kurz ?? '',
      effektBeschreibung: quelle.effektBeschreibung ?? '',
      feldWirkung: quelle.feldWirkung ?? '',
      infobox: quelle.infobox ?? '',
      bankKandidatenTyp: quelle.bankKandidatenTyp ?? '',
      kalkHinweis: quelle.kalkHinweis ?? '',
      provisionHinweis: quelle.provisionHinweis ?? '',
      verifyInBibi: quelle.verifyInBibi ?? '',
      confidence: quelle.confidence ?? 'mittel'
    });
    const b = quelle.anwendbarWenn?.length ? quelle.anwendbarWenn : [{ ...LEERE_BEDINGUNG }];
    setBedingungen(
      b.map((x) => ({ signal: x.signal ?? '', op: x.op ?? 'true', wert: x.wert ?? '' }))
    );
    setFaktentreu(vorhanden?.faktentreu === true);
    setAutoAnlage(vorhanden?.autoAnlageGeeignet === true);
    setBankfreigabe(vorhanden?.nurMitBankfreigabe === true);
    setBeleg(vorhanden?.bankfreigabeBeleg ?? '');
    setBegruendung(vorhanden?.begruendung ?? '');
    setFehler('');
  }, [offen, basis, vorhanden]);

  const satz = useMemo(() => ausloeserKlartext(bedingungen.filter((b) => b.signal)), [bedingungen]);

  /* Bei einer Anpassung zählt nur, was sich gegenüber der Basis unterscheidet —
     sonst würde das Overlay Felder festschreiben, die man nie ändern wollte,
     und spätere Katalogpflege liefe an ihnen vorbei. */
  const geaenderteFelder = useMemo(() => {
    if (!istAnpassung || !basis) return Object.keys(form).filter((f) => form[f]);

    return Object.keys(form).filter((f) => String(form[f] ?? '') !== String(basis[f] ?? ''));
  }, [form, basis, istAnpassung]);

  const bedingungenGeaendert = useMemo(() => {
    if (!istAnpassung || !basis) return true;

    return (
      JSON.stringify(bedingungen.filter((b) => b.signal)) !==
      JSON.stringify(
        (basis.anwendbarWenn ?? []).map((b) => ({
          signal: b.signal ?? '',
          op: b.op ?? '',
          wert: b.wert ?? ''
        }))
      )
    );
  }, [bedingungen, basis, istAnpassung]);

  const etwasGeaendert = geaenderteFelder.length > 0 || bedingungenGeaendert;

  function speichern() {
    const gefuellt = bedingungen.filter((b) => b.signal);
    if (!istAnpassung && (!form.name?.trim() || !form.kategorie?.trim())) {
      setFehler('Name und Kategorie sind Pflicht.');

      return;
    }
    if (gefuellt.length === 0) {
      setFehler(
        'Mindestens eine Auslöse-Bedingung ist Pflicht — eine Strategie ohne Bedingung würde für jeden Fall vorgeschlagen.'
      );

      return;
    }
    const ohneWert = gefuellt.find(
      (b) => !['true', 'false'].includes(b.op) && !String(b.wert ?? '').trim()
    );
    if (ohneWert) {
      setFehler(
        `Die Bedingung „${SIGNAL_LABEL[ohneWert.signal] ?? ohneWert.signal}" braucht einen Wert.`
      );

      return;
    }
    if (!istAnpassung && bankfreigabe && !beleg.trim()) {
      setFehler('Für „nur mit Bank-Freigabe" ist ein Beleg Pflicht (von wem und wann erteilt).');

      return;
    }
    if (istAnpassung && !etwasGeaendert) {
      setFehler('Nichts geändert.');

      return;
    }
    setFehler('');

    const inhalt = {};
    for (const f of istAnpassung ? geaenderteFelder : Object.keys(form)) {
      if (String(form[f] ?? '').trim()) inhalt[f] = form[f];
    }
    if (bedingungenGeaendert) inhalt.anwendbarWenn = gefuellt;

    onSpeichern({
      aktion: istAnpassung ? 'anpassen' : 'anlegen',
      ...(istAnpassung ? { basisId: basis.id } : {}),
      inhalt,
      begruendung,
      // Compliance-Felder NUR bei eigenen Regeln — bei Anpassungen weist die
      // Route sie ausdrücklich ab, statt sie still zu ignorieren.
      ...(istAnpassung
        ? {}
        : {
            faktentreu,
            autoAnlageGeeignet: faktentreu && autoAnlage,
            nurMitBankfreigabe: bankfreigabe,
            bankfreigabeBeleg: beleg
          })
    });
  }

  return (
    <Dialog open={offen} onClose={onSchliessen} maxWidth="md" fullWidth>
      <Box sx={{ background: C.g50, padding: '16px 18px', maxHeight: '82vh', overflowY: 'auto' }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'baseline',
            gap: 1,
            mb: 1.5,
            flexWrap: 'wrap'
          }}
        >
          <Box sx={{ fontSize: 13.5, fontWeight: 800, color: C.g900 }}>
            {istAnpassung ? `Strategie anpassen: ${basis?.name ?? ''}` : 'Eigene Strategie anlegen'}
          </Box>
          <Box sx={{ flex: 1 }} />
          <FlachKnopf onClick={onSchliessen}>schließen</FlachKnopf>
        </Box>

        {istAnpassung ? (
          <Box
            sx={{
              background: 'var(--ef-ton-blau)',
              border: '1px solid #BBDEFB',
              borderRadius: '7px',
              padding: '8px 10px',
              mb: 1.5,
              fontSize: 12.5,
              color: '#0D47A1'
            }}
          >
            {HINWEIS.pflegeAnpassungHinweis}
          </Box>
        ) : null}

        {fehler ? (
          <Box
            sx={{
              background: '#FFEBEE',
              border: '1px solid #EF9A9A',
              borderRadius: '7px',
              padding: '8px 10px',
              mb: 1.5,
              fontSize: 13.5,
              color: '#B71C1C'
            }}
          >
            {fehler}
          </Box>
        ) : null}

        <Feld label="Name">
          <Box
            component="input"
            value={form.name ?? ''}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            sx={feldStil}
          />
        </Feld>

        <Box sx={{ display: 'flex', gap: 1.25, flexWrap: 'wrap' }}>
          <Box sx={{ flex: '2 1 260px' }}>
            <Feld label="Kategorie">
              <Box
                component="input"
                value={form.kategorie ?? ''}
                onChange={(e) => setForm((f) => ({ ...f, kategorie: e.target.value }))}
                sx={feldStil}
              />
            </Feld>
          </Box>
          <Box sx={{ flex: '1 1 140px' }}>
            <Feld label="Konfidenz">
              <Box
                component="select"
                value={form.confidence ?? 'mittel'}
                onChange={(e) => setForm((f) => ({ ...f, confidence: e.target.value }))}
                sx={feldStil}
              >
                <option value="hoch">hoch</option>
                <option value="mittel">mittel</option>
                <option value="niedrig">niedrig</option>
              </Box>
            </Feld>
          </Box>
        </Box>

        <Feld label="Kurzfassung (ein Satz)">
          <Box
            component="input"
            value={form.kurz ?? ''}
            onChange={(e) => setForm((f) => ({ ...f, kurz: e.target.value }))}
            sx={feldStil}
          />
        </Feld>

        {/* ── Bedingungs-Bauer ──────────────────────────────────────────── */}
        <Box
          sx={{
            background: C.white,
            border: `1px solid ${C.g200}`,
            borderRadius: '8px',
            padding: '10px 12px',
            mb: 1.75
          }}
        >
          <Box sx={{ fontSize: 12.5, fontWeight: 700, color: C.g600, mb: 0.75 }}>
            GILT WENN — alle Bedingungen zusammen (UND)
          </Box>
          {bedingungen.map((b, i) => (
            <BedingungsZeile
              key={i}
              b={b}
              kannWeg={bedingungen.length > 1}
              onAendern={(neu) =>
                setBedingungen((liste) => liste.map((x, j) => (j === i ? neu : x)))
              }
              onWeg={() => setBedingungen((liste) => liste.filter((_, j) => j !== i))}
            />
          ))}
          {bedingungen.length < 6 ? (
            <FlachKnopf onClick={() => setBedingungen((l) => [...l, { ...LEERE_BEDINGUNG }])}>
              + Bedingung
            </FlachKnopf>
          ) : null}
          <Box sx={{ fontSize: 12.5, color: C.g500, mt: 1 }}>
            {satz
              ? `Wirkt bei: ${satz}`
              : 'Noch keine Bedingung — die Strategie würde nie auslösen.'}
          </Box>
          <Box sx={{ fontSize: 12, color: C.g500, mt: 0.4 }}>{HINWEIS.pflegeBedingungFuss}</Box>
        </Box>

        {[
          ['effektBeschreibung', 'Was bewirkt sie fachlich?'],
          ['feldWirkung', 'Welche Felder werden wie gesetzt?'],
          ['infobox', 'Kundentext (bis zur juristischen Freigabe: Entwurf)'],
          ['bankKandidatenTyp', 'Welche Banken machen das mit?'],
          ['kalkHinweis', 'Kalkulation — auch was dagegen spricht'],
          ['provisionHinweis', 'Provisionshinweis (§ 34i GewO / IDD)'],
          ['verifyInBibi', 'Was ist in Bibi zu verifizieren?']
        ].map(([feld, label]) => (
          <Feld key={feld} label={label}>
            <Box
              component="textarea"
              value={form[feld] ?? ''}
              onChange={(e) => setForm((f) => ({ ...f, [feld]: e.target.value }))}
              sx={flaechenStil}
            />
          </Feld>
        ))}

        {/* ── Compliance ────────────────────────────────────────────────── */}
        <Box
          sx={{
            background: 'var(--ef-ton-gelb)',
            border: '1px solid #FFE082',
            borderRadius: '8px',
            padding: '10px 12px',
            mb: 1.75
          }}
        >
          <Box sx={{ fontSize: 12.5, fontWeight: 800, color: '#6D4C00', mb: 0.75 }}>COMPLIANCE</Box>
          {istAnpassung ? (
            <Box sx={{ fontSize: 12.5, color: '#6D4C00' }}>{HINWEIS.pflegeGatesGesperrt}</Box>
          ) : (
            <>
              <Box component="label" sx={{ display: 'block', fontSize: 13.5, mb: 0.5 }}>
                <input
                  type="checkbox"
                  checked={faktentreu}
                  onChange={(e) => {
                    setFaktentreu(e.target.checked);
                    if (!e.target.checked) setAutoAnlage(false);
                  }}
                />{' '}
                faktentreu — kommt ohne jede unwahre Angabe aus
              </Box>
              <Box component="label" sx={{ display: 'block', fontSize: 13.5, mb: 0.5 }}>
                <input
                  type="checkbox"
                  checked={autoAnlage}
                  disabled={!faktentreu}
                  onChange={(e) => setAutoAnlage(e.target.checked)}
                />{' '}
                auto-anlagefähig{' '}
                <Box component="span" sx={{ color: C.g500 }}>
                  (nur bei bestätigter Faktentreue)
                </Box>
              </Box>
              <Box component="label" sx={{ display: 'block', fontSize: 13.5, mb: 0.5 }}>
                <input
                  type="checkbox"
                  checked={bankfreigabe}
                  onChange={(e) => setBankfreigabe(e.target.checked)}
                />{' '}
                nur mit dokumentierter Bank-Freigabe
              </Box>
              {bankfreigabe ? (
                <Box
                  component="input"
                  value={beleg}
                  placeholder="Beleg: von wem und wann erteilt"
                  onChange={(e) => setBeleg(e.target.value)}
                  sx={{ ...feldStil, mt: 0.5 }}
                />
              ) : null}
            </>
          )}
        </Box>

        <Feld label="Begründung der Änderung (bleibt in der Freigabekette)">
          <Box
            component="textarea"
            value={begruendung}
            onChange={(e) => setBegruendung(e.target.value)}
            sx={flaechenStil}
          />
        </Feld>

        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end', mt: 1 }}>
          <FlachKnopf onClick={onSchliessen}>Abbrechen</FlachKnopf>
          <Knopf
            farbe="#2E7D32"
            disabled={busy || (istAnpassung && !etwasGeaendert)}
            onClick={speichern}
          >
            {busy ? 'Speichert…' : istAnpassung ? 'Anpassung speichern' : 'Strategie anlegen'}
          </Knopf>
        </Box>
      </Box>
    </Dialog>
  );
}
