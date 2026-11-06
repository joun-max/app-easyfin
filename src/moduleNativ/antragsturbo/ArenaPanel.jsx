// ─────────────────────────────────────────────────────────────────────────────
// Antragsarena — Panel „Arena-Check" im Modul (Werkzeug neben der Turbo-Systematik).
//
// Zeigt die Läufe der Antragsarena zu diesem Vorgang: Voten je Rolle und den
// konsolidierten Maßnahmenplan. Der Lauf selbst wird in der Claude-Sitzung
// des Vermittlers gespielt (Claude Code: /mcp__easyfin__arena_lauf; claude.ai:
// Prompt „Antragsarena-Lauf" des EasyFin-Connectors) — das Panel startet
// nichts, es liest nur (Martin 12.09.2026: Inferenz über das Abo des
// Vermittlers, nicht über die Suite).
// ─────────────────────────────────────────────────────────────────────────────
import Box from '@mui/material/Box';

import { AmpelBadge, FlachKnopf, Panel } from './Bausteine';
import { C } from './texte';

const VOTUM_LABEL = { gruen: 'grün', gelb: 'gelb', rot: 'rot', keins: '–' };
const STATUS_LABEL = {
  laeuft: 'läuft',
  abgeschlossen: 'abgeschlossen',
  abgebrochen: 'abgebrochen'
};
const PRIO_LABEL = { 1: 'vor Einreichung', 2: 'vor Auszahlung', 3: 'empfohlen' };

function datum(iso) {
  if (!iso) return '';
  const d = new Date(iso);

  return Number.isNaN(d.getTime())
    ? ''
    : d.toLocaleString('de-DE', {
        day: '2-digit',
        month: '2-digit',
        year: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });
}

function Chip({ children, ton }) {
  const farben = {
    gruen: { bg: '#E8F5E9', fg: '#1B5E20' },
    gelb: { bg: '#FFF8E1', fg: '#6D4C00' },
    rot: { bg: '#FFEBEE', fg: '#B71C1C' },
    keins: { bg: C.g100, fg: C.g600 }
  }[ton] ?? { bg: C.g100, fg: C.g700 };

  return (
    <Box
      component="span"
      sx={{
        fontSize: 12,
        fontWeight: 800,
        color: farben.fg,
        background: farben.bg,
        padding: '1px 7px',
        borderRadius: '99px',
        whiteSpace: 'nowrap'
      }}>
      {children}
    </Box>
  );
}

function Voten({ lauf, rollen }) {
  const titel = Object.fromEntries((rollen ?? []).map((r) => [r.id, r.titel]));

  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mt: 0.75 }}>
      {(lauf.rollenPlan ?? []).map((id) => {
        const votum = lauf.voten?.[id];

        return (
          <Chip key={id} ton={votum ?? 'offen'}>
            {`${titel[id] ?? id}: ${votum ? (VOTUM_LABEL[votum] ?? votum) : 'offen'}`}
          </Chip>
        );
      })}
    </Box>
  );
}

function Massnahmen({ plan }) {
  const liste = plan?.massnahmen ?? [];
  if (!liste.length) return null;

  return (
    <Box
      component="table"
      sx={{ width: '100%', borderCollapse: 'collapse', mt: 1.25, fontSize: 13.5 }}>
      <thead>
        <tr>
          {['Prio', 'Maßnahme', 'Verantwortlich', 'Frist', 'Quellen'].map((h) => (
            <Box
              key={h}
              component="th"
              sx={{
                textAlign: 'left',
                fontSize: 12,
                color: C.g600,
                borderBottom: `1px solid ${C.border}`,
                py: 0.5,
                pr: 1
              }}>
              {h}
            </Box>
          ))}
        </tr>
      </thead>
      <tbody>
        {liste.map((m, i) => (
          <tr key={`${m.titel}-${i}`}>
            <Box component="td" sx={{ py: 0.5, pr: 1, whiteSpace: 'nowrap', color: C.g700 }}>
              {`${m.prioritaet} · ${PRIO_LABEL[m.prioritaet] ?? ''}`}
            </Box>
            <Box component="td" sx={{ py: 0.5, pr: 1, color: C.g900 }}>
              <Box sx={{ fontWeight: 700 }}>{m.titel}</Box>
              {m.begruendung ? (
                <Box sx={{ color: C.g600, fontSize: 12.5 }}>{m.begruendung}</Box>
              ) : null}
            </Box>
            <Box component="td" sx={{ py: 0.5, pr: 1, color: C.g700 }}>
              {m.verantwortlich}
            </Box>
            <Box component="td" sx={{ py: 0.5, pr: 1, color: C.g700 }}>
              {m.frist ?? ''}
            </Box>
            <Box component="td" sx={{ py: 0.5, color: C.g600, fontSize: 12.5 }}>
              {(m.quellen ?? []).join(', ')}
            </Box>
          </tr>
        ))}
      </tbody>
    </Box>
  );
}

function Liste({ titel, eintraege, render }) {
  if (!eintraege?.length) return null;

  return (
    <Box sx={{ mt: 1.25 }}>
      <Box sx={{ fontSize: 12.5, fontWeight: 800, color: C.g700, mb: 0.5 }}>{titel}</Box>
      {eintraege.map((e, i) => (
        <Box
          key={i}
          sx={{ fontSize: 13.5, color: C.g700, display: 'flex', gap: 0.75, alignItems: 'baseline' }}>
          <Box component="span">○</Box>
          <Box component="span">{render ? render(e) : e}</Box>
        </Box>
      ))}
    </Box>
  );
}

function Lauf({ lauf, rollen, offen, onToggle }) {
  const plan = lauf.plan;

  return (
    <Box
      sx={{ border: `1px solid ${C.border}`, borderRadius: '10px', padding: '10px 12px', mb: 1 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
        {plan ? (
          <AmpelBadge ampel={plan.bankvotum === 'keins' ? 'gelb' : plan.bankvotum} klein />
        ) : null}
        <Box sx={{ fontSize: 14, fontWeight: 800, color: C.g900 }}>
          {lauf.bankName || 'ohne Bankprofil'}
        </Box>
        <Chip
          ton={
            lauf.status === 'abgeschlossen'
              ? 'gruen'
              : lauf.status === 'abgebrochen'
                ? 'rot'
                : 'gelb'
          }>
          {STATUS_LABEL[lauf.status] ?? lauf.status}
        </Chip>
        <Box sx={{ fontSize: 12.5, color: C.g500 }}>
          {`${datum(lauf.erstelltAm)} · ${lauf.runner} · ${lauf.erstelltVon || ''}`}
        </Box>
        <Box sx={{ flex: 1 }} />
        <FlachKnopf onClick={onToggle}>{offen ? 'Einklappen' : 'Details'}</FlachKnopf>
      </Box>
      <Voten lauf={lauf} rollen={rollen} />
      {plan && plan.bankvotum ? (
        <Box sx={{ fontSize: 14, color: C.g900, mt: 1 }}>
          {`Bankvotum: ${VOTUM_LABEL[plan.bankvotum] ?? plan.bankvotum}`}
          {plan.konditionsindikation ? ` · Konditionsindikation: ${plan.konditionsindikation}` : ''}
          {` · ${plan.massnahmen?.length ?? 0} Maßnahmen, ${plan.auflagen?.length ?? 0} Auflagen, ${plan.rueckfragen?.length ?? 0} Rückfragen`}
        </Box>
      ) : null}
      {offen && plan ? (
        <>
          <Massnahmen plan={plan} />
          <Liste titel="Auflagen der Bank" eintraege={plan.auflagen} />
          <Liste
            titel="Rückfragen"
            eintraege={plan.rueckfragen}
            render={(r) =>
              `${r.frage}${r.antwort ? ` → ${r.antwort}` : ''} (${r.an}, von ${r.von})`
            }
          />
          <Liste
            titel="K.-o.-Befunde"
            eintraege={plan.koBefunde}
            render={(b) => `${b.titel} (${b.von})`}
          />
        </>
      ) : null}
      {offen && !plan ? (
        <Box sx={{ fontSize: 13.5, color: C.g500, mt: 1 }}>
          Noch kein Maßnahmenplan — der Lauf wurde nicht abgeschlossen (arena_lauf_abschliessen).
        </Box>
      ) : null}
    </Box>
  );
}

/**
 * Arena-Check: Läufe zu diesem Vorgang + Anleitung zum Start in Claude.
 *
 * @param {{arena:{laeufe:Array, rollen:Array}|null, busy:boolean, caseId:string,
 *          offen:string, setOffen:Function, onNeuLaden:Function}} p
 */
export function ArenaPanel({ arena, busy, caseId, offen, setOffen, onNeuLaden }) {
  const laeufe = arena?.laeufe ?? [];
  // Gate (Martin 12.09.2026): Arena-Check erst nach dem Bibi-Vollständigkeitschat.
  const chatFehlt = Boolean(arena) && !arena?.fallchat?.grund?.abgeschlossenAm;
  const bankchecks = Object.values(arena?.fallchat?.banken ?? {})
    .map((b) => b?.bankName)
    .filter(Boolean);

  return (
    <Panel
      titel="Arena-Check (Kreditentscheidung durchspielen)"
      kopfRechts={
        <FlachKnopf disabled={busy} onClick={onNeuLaden}>
          {busy ? 'Lädt…' : 'Aktualisieren'}
        </FlachKnopf>
      }>
      {chatFehlt ? (
        <Box
          sx={{
            background: '#FFF8E1',
            border: '2px solid #FFD54F',
            borderRadius: '10px',
            padding: '12px 14px',
            mb: 1.25,
            fontSize: 14,
            fontWeight: 700,
            color: '#6D4C00',
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            flexWrap: 'wrap'
          }}>
          Erst den Bibi-Grundcheck abschließen, dann ist der Arena-Check frei.
          <Box
            component="a"
            href={caseId ? `/easybaufi/${caseId}?ansicht=pro&chat=1` : '#'}
            sx={{
              ml: 'auto',
              background: '#F9A825',
              color: '#fff',
              fontWeight: 800,
              padding: '7px 14px',
              borderRadius: '8px',
              textDecoration: 'none',
              whiteSpace: 'nowrap'
            }}>
            Bibi-Chat öffnen →
          </Box>
        </Box>
      ) : (
        <Box sx={{ fontSize: 13.5, color: C.g700, mb: 1.25 }}>
          Alle Bankrollen spielen die Entscheidung durch. Ergebnis: Maßnahmenliste vor der
          Einreichung. Läuft je Bank mit abgeschlossenem Bibi-Bankcheck
          {bankchecks.length ? ` (${bankchecks.join(', ')})` : ' (noch keine Bank geprüft)'}. Start
          in Claude Code (Ihr Abo):
          <Box
            component="code"
            sx={{ display: 'block', mt: 0.75, fontSize: 14, fontWeight: 700, color: C.g900 }}>
            {`/mcp__easyfin__arena_lauf fallId=${caseId || '<fallId>'}`}
          </Box>
        </Box>
      )}
      {!laeufe.length ? (
        <Box sx={{ fontSize: 14, color: C.g500 }}>
          {busy ? 'Lädt…' : 'Noch kein Arena-Lauf zu diesem Vorgang.'}
        </Box>
      ) : (
        laeufe.map((l) => (
          <Lauf
            key={l.laufId}
            lauf={l}
            rollen={arena?.rollen}
            offen={offen === l.laufId}
            onToggle={() => setOffen(offen === l.laufId ? '' : l.laufId)}
          />
        ))
      )}
    </Panel>
  );
}

export default ArenaPanel;
