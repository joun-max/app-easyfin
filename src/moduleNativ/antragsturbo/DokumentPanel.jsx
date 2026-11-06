// ─────────────────────────────────────────────────────────────────────────────
// Antragsturbo — Panel „Dokumentbeschaffung".
//
// Je Bedarfszeile: Status (vorhanden / Bibi-Entwurf / angefordert / fehlt),
// Bibi-Entwurf erstellen, öffnen/prüfen und freigeben, Anforderung an einen
// Beteiligten anlegen und versenden/erinnern.
//
// DREI BESCHAFFUNGSWEGE (Katalog dokumentBedarf.js + beschaffungsWege.js):
//  - `bibiGenerierbar: true` = Selbsterklärung/Aufstellung/rechnerische
//    Ableitung → Knopf „🖊 Mit Bibi erstellen".
//  - `beschaffungsWeg` = ein Suite-Modul erzeugt oder bestellt die Unterlage
//    (Notarbestellung, EasyImmo, Vermögensübersicht, EasyEnergie) → Knopf in
//    Petrol, der DORTHIN führt. Er erstellt hier nichts und hakt nichts ab.
//  - sonst = FREMDNACHWEIS (Gehaltsabrechnung, BWA, Baugenehmigung …) →
//    ausschließlich „Anfordern…". Hier wird kein Generator vorgetäuscht.
//
// Die Wege schließen sich NICHT aus: der Grundbuchauszug ist über den Notar
// bestellbar UND beim Verkäufer anforderbar, der Eigenkapitalnachweis hat
// Bibi-Aufstellung UND Vermögensübersicht.
//
// Ein Bibi-Entwurf zählt erst nach Freigabe als Nachweis; Zeilen, die einen
// echten Drittnachweis verlangen (Eigenkapital: Konto-/Depotauszug), bleiben
// auch nach der Freigabe offen (`entwurfZaehltAlsNachweis: false`).
//
// Meldet der Server den Generator ausnahmsweise als nicht bereit
// (generatorenVerfuegbar === false), bleibt der Erstellen-Knopf sichtbar, aber
// gesperrt — mit Klartext-Tooltip statt stiller Wirkungslosigkeit.
// ─────────────────────────────────────────────────────────────────────────────
import { useState } from 'react';

import Box from '@mui/material/Box';

import { Knopf, Panel } from './Bausteine';
import { StatusChip } from './EntwurfDialog';
import { STATUS_LABEL, normStatus, textBearbeitbar } from './entwurfStatus';
import { BETEILIGTEN_ROLLEN, C, HINWEIS } from './texte';

/** Zeile der Dokumentbeschaffung. */
function BedarfZeile({
  b,
  entwurf,
  anf,
  busy,
  generatorGesperrt,
  kiMoeglich,
  kiVerfuegbar,
  onGenerieren,
  onOeffnen,
  onFreigeben,
  onAnfordern,
  onSenden,
  onWeg
}) {
  const [formAuf, setFormAuf] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [rolle, setRolle] = useState(b.standardRolle || 'kunde');
  const [mitKi, setMitKi] = useState(false);

  const weg = b.beschaffungsWeg ?? null;
  const wegGesperrt = Boolean(weg) && (weg.status !== 'verfuegbar' || !weg.ziel);
  const entwurfStatus = entwurf ? normStatus(entwurf.freigabeStatus) : '';
  const entwurfOffen = Boolean(entwurf) && textBearbeitbar(entwurfStatus);
  const badge = b.vorhanden
    ? ['vorhanden', '#1B5E20', '#E8F5E9']
    : entwurfOffen
      ? [`Bibi-Entwurf (${STATUS_LABEL[entwurfStatus]})`, '#6D4C00', '#FFF8E1']
      : anf
        ? [`angefordert (${anf.status})`, '#0D47A1', '#E3F2FD']
        : ['fehlt', '#B71C1C', '#FFEBEE'];
  const laeuft =
    busy === b.key ||
    (entwurf && busy === String(entwurf._id)) ||
    (anf && busy === String(anf._id));
  const feldStil = {
    height: 26,
    fontSize: 12.5,
    border: `1px solid ${C.g300}`,
    borderRadius: '6px',
    padding: '0 8px',
    fontFamily: 'inherit'
  };

  return (
    <Box sx={{ border: `1px solid ${C.g200}`, borderRadius: '8px', padding: '8px 10px' }}>
      <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
        <Box component="span" sx={{ fontSize: 14, fontWeight: 700, color: C.g900 }}>
          {b.label}
        </Box>
        {b.pflicht ? (
          <Box component="span" sx={{ fontSize: 12, fontWeight: 800, color: C.g500 }}>
            PFLICHT
          </Box>
        ) : null}
        <Box
          component="span"
          sx={{
            fontSize: 12,
            fontWeight: 800,
            color: badge[1],
            background: badge[2],
            padding: '1px 8px',
            borderRadius: '99px'
          }}>
          {badge[0]}
        </Box>
        {entwurf && !entwurfOffen ? <StatusChip status={entwurfStatus} klein /> : null}
        <Box
          component="span"
          sx={{ fontSize: 12, color: C.g500 }}
          title={b.bibiGenerierbar || weg ? undefined : HINWEIS.nurAnfordern}>
          {`liefert: ${b.standardRolle}`}
        </Box>
        {b.bibiGenerierbar && b.entwurfZaehltAlsNachweis === false ? (
          <Box component="span" sx={{ fontSize: 12, color: '#B71C1C', fontWeight: 700 }}>
            Drittnachweis nötig
          </Box>
        ) : null}
        <Box sx={{ marginLeft: 'auto', display: 'flex', gap: 0.75, alignItems: 'center' }}>
          {!b.vorhanden && b.bibiGenerierbar && !entwurfOffen ? (
            <>
              {kiMoeglich ? (
                <Box
                  component="label"
                  title={kiVerfuegbar ? HINWEIS.kiProsa : HINWEIS.kiNichtKonfiguriert}
                  sx={{
                    fontSize: 12,
                    color: kiVerfuegbar ? C.g600 : C.g500,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.4,
                    cursor: kiVerfuegbar ? 'pointer' : 'default'
                  }}>
                  <Box
                    component="input"
                    type="checkbox"
                    checked={mitKi && kiVerfuegbar}
                    disabled={!kiVerfuegbar}
                    onChange={(e) => setMitKi(e.target.checked)}
                    sx={{ margin: 0 }}
                  />
                  KI-Text
                </Box>
              ) : null}
              <Knopf
                klein
                farbe="#7B1FA2"
                disabled={laeuft || generatorGesperrt}
                title={generatorGesperrt ? HINWEIS.generatorGesperrt : undefined}
                onClick={() => onGenerieren({ kiProsa: mitKi && kiVerfuegbar })}>
                {laeuft ? 'Erstellt…' : '🖊 Mit Bibi erstellen'}
              </Knopf>
            </>
          ) : null}
          {entwurf ? (
            <Knopf klein farbe="#455A64" disabled={laeuft} onClick={onOeffnen}>
              {entwurfOffen ? 'Entwurf prüfen…' : 'Ansehen'}
            </Knopf>
          ) : null}
          {entwurfOffen && !b.vorhanden ? (
            <Knopf klein farbe="#2E7D32" disabled={laeuft} onClick={onFreigeben}>
              {`Entwurf freigeben${b.gegenzeichnungRolle ? ` (${b.gegenzeichnungRolle})` : ''}`}
            </Knopf>
          ) : null}
          {!b.vorhanden && weg ? (
            <Knopf
              klein
              farbe="#00695C"
              disabled={laeuft || wegGesperrt}
              title={
                wegGesperrt
                  ? `${weg.hinweis || HINWEIS.wegGeplant(weg.label)}`
                  : `${weg.zweck} — öffnet ${weg.ort} in einem neuen Tab.`
              }
              onClick={() => onWeg(weg)}>
              {weg.knopf}
            </Knopf>
          ) : null}
          {!b.vorhanden && !anf ? (
            <Knopf klein farbe="#1976D2" disabled={laeuft} onClick={() => setFormAuf((x) => !x)}>
              Anfordern…
            </Knopf>
          ) : null}
          {anf && anf.status === 'offen' ? (
            <Knopf klein farbe="#1976D2" disabled={laeuft} onClick={() => onSenden('senden')}>
              Senden
            </Knopf>
          ) : null}
          {anf && (anf.status === 'angefordert' || anf.status === 'erinnert') ? (
            <Knopf klein farbe="#E65100" disabled={laeuft} onClick={() => onSenden('erinnern')}>
              Erinnern
            </Knopf>
          ) : null}
        </Box>
      </Box>
      {formAuf && !anf ? (
        <Box sx={{ display: 'flex', gap: 0.75, mt: 1, flexWrap: 'wrap', alignItems: 'center' }}>
          <Box
            component="select"
            value={rolle}
            onChange={(e) => setRolle(e.target.value)}
            sx={{ ...feldStil, height: 28 }}>
            {BETEILIGTEN_ROLLEN.map((x) => (
              <option key={x} value={x}>
                {x}
              </option>
            ))}
          </Box>
          <Box
            component="input"
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            sx={feldStil}
          />
          <Box
            component="input"
            placeholder="E-Mail"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            sx={{ ...feldStil, width: 200 }}
          />
          <Knopf
            klein
            farbe="#1976D2"
            disabled={!name.trim() || !email.trim()}
            onClick={() => {
              onAnfordern(rolle, name.trim(), email.trim());
              setFormAuf(false);
            }}>
            Anforderung anlegen
          </Knopf>
        </Box>
      ) : null}
    </Box>
  );
}

/**
 * Passenden Entwurf zur Bedarfszeile finden.
 *
 * `dokumentSoll` ist führend — Baubeschreibung und Modernisierungsbeschreibung
 * teilen denselben `generatorKey`, ein Treffer allein darüber hätte einen
 * Entwurf in beiden Zeilen angezeigt. Der generatorKey bleibt als Rückfall für
 * Altbestand ohne `dokumentSoll`.
 *
 * Bevorzugt wird ein noch offener Entwurf (Entwurf/Zur Freigabe); sonst der
 * jüngste (die Liste kommt nach createdAt absteigend).
 */
export function findeEntwurf(entwuerfe, b) {
  const treffer = (entwuerfe ?? []).filter(
    (e) =>
      e.entwurf &&
      (e.dokumentSoll
        ? e.dokumentSoll === b.key
        : !!b.generatorKey && e.generatorKey === b.generatorKey)
  );

  return treffer.find((e) => textBearbeitbar(e.freigabeStatus)) ?? treffer[0] ?? null;
}

/**
 * Modulweg öffnen — bewusst in einem NEUEN Tab.
 *
 * Der Antragsturbo hält ungespeicherten Zustand (Ableitungs-Auswahl,
 * Anforderungs-Formulare); ein Sprung im selben Tab würde ihn verwerfen. Mit
 * `noopener` bekommt das Ziel keinen Zugriff auf `window.opener`.
 */
function oeffneWeg(weg) {
  if (!weg?.ziel) return;
  window.open(weg.ziel, '_blank', 'noopener,noreferrer');
}

export default function DokumentPanel({
  doku,
  anforderungen,
  busy,
  onGenerieren,
  onOeffnen,
  onFreigeben,
  onAnfordern,
  onSenden
}) {
  if (!doku?.bedarf) return null;
  const offen = doku.bedarf.filter((b) => !b.vorhanden).length;
  const wegeVorhanden = doku.bedarf.some((b) => b.beschaffungsWeg);
  const kiJeSoll = new Map(
    (doku.generatoren ?? []).map((g) => [g.dokumentSoll ?? g.key, g.kiProsaMoeglich === true])
  );

  return (
    <Panel
      titel={`Dokumentbeschaffung · ${offen} offen von ${doku.bedarf.length}`}
      sx={{ mb: 2.25 }}>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
        {doku.bedarf.map((b) => {
          const entwurf = findeEntwurf(doku.entwuerfe, b);
          const anf = (anforderungen?.anforderungen ?? []).find(
            (a) => a.dokumentSoll === b.key && a.status !== 'storniert'
          );

          return (
            <BedarfZeile
              key={b.key}
              b={b}
              entwurf={entwurf}
              anf={anf}
              busy={busy}
              generatorGesperrt={doku.generatorenVerfuegbar === false}
              kiMoeglich={kiJeSoll.get(b.key) === true}
              kiVerfuegbar={doku.kiVerfuegbar !== false}
              onGenerieren={(opt) => onGenerieren(b, opt)}
              onOeffnen={() => entwurf && onOeffnen(entwurf, b)}
              onFreigeben={() => entwurf && onFreigeben(entwurf, b)}
              onAnfordern={(rolle, name, email) => onAnfordern(b, rolle, name, email)}
              onSenden={(aktion) => anf && onSenden(String(anf._id), aktion)}
              onWeg={oeffneWeg}
            />
          );
        })}
      </Box>

      {(anforderungen?.faelligeErinnerungen?.length ?? 0) > 0 ? (
        <Box
          sx={{
            mt: 1.25,
            fontSize: 13.5,
            color: '#B71C1C',
            background: 'var(--ef-ton-rot)',
            borderRadius: '6px',
            padding: '6px 10px'
          }}>
          {`${anforderungen.faelligeErinnerungen.length} Erinnerung(en) fällig — bei den betroffenen Unterlagen auf „Erinnern" klicken.`}
        </Box>
      ) : null}

      {doku.hinweis ? (
        <Box
          sx={{
            mt: 1.25,
            fontSize: 12.5,
            color: '#6D4C00',
            background: 'var(--ef-ton-gelb)',
            borderRadius: '6px',
            padding: '6px 10px'
          }}>
          {doku.hinweis}
        </Box>
      ) : null}

      <Box sx={{ fontSize: 12, color: C.g500, mt: 1 }}>{HINWEIS.dokumentFuss}</Box>
      {wegeVorhanden ? (
        <Box sx={{ fontSize: 12, color: C.g500, mt: 0.5 }}>{HINWEIS.modulWegFuss}</Box>
      ) : null}
    </Panel>
  );
}
