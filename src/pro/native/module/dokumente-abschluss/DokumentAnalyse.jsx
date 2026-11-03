// ─────────────────────────────────────────────────────────────────────────────
// Dokumenten-Upload + KI-Analyse — Nativ-Port von szeDrop / szeFileSelected /
// szeLoadFile / szeStartAnalysis / szeRenderResult / szeExportToEasyDocs
// (21089–21338) sowie handleGrundbuchDrop / handleGrundbuchFile /
// kiEintragUebernehmen / kiAlleUebernehmen (24567–24805).
//
// Zwei Modi in einer Komponente:
//   'sze'       → Klassifikation Enge/Weite Zweckerklärung, optionale
//                 Übernahme in eine ausgewählte Grundschuld (szTyp/szVorhanden)
//   'grundbuch' → Abt.-II-Rechte einzeln oder gesammelt in proAnalyse.abt2
//
// Die animierten Statusschritte des Originals sind übernommen.
// ─────────────────────────────────────────────────────────────────────────────
import React, { useEffect, useRef, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  MenuItem,
  Stack,
  TextField,
  Typography
} from '@mui/material';
import { Icon } from '@iconify/react';
import { liesPfad } from '../../feldWerkzeuge';
import { KI_ANALYSE_DISCLAIMER, SZE_WEIT_ERKLAERUNG } from './texte';

const API = '/api/pro/dokumente-abschluss';
const ERLAUBT = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];

// Clientseitige Obergrenze (04.08.2026). Vorher schlug ein 13,9-MB-PDF mit
// „Failed to fetch" fehl, weil der Base64-Body (+33 %) über dem bodyParser-
// sizeLimit der Route lag und Next die Verbindung ohne Antwort trennte. Die
// Route erlaubt jetzt 30mb Body; 20 MB Datei bleiben konservativ darunter.
const MAX_MB = 20;

const SCHRITTE = {
  sze: [
    'Extrahiere Text aus Dokument …',
    'Erkenne vertragliche Klauseln …',
    'Analysiere Sicherungsumfang …',
    'Klassifiziere: Eng oder Weit? …'
  ],
  grundbuch: [
    'Extrahiere Text aus Dokument …',
    'Erkenne Abteilung II …',
    'Ordne Rechte den Rechtsarten zu …',
    'Bewerte Auswirkung auf die Finanzierung …'
  ]
};

const SICHERHEIT_PROZENT = { hoch: 90, mittel: 60, niedrig: 30 };

// uebernahmeImmoId (optional): Bestandsimmobilie, in deren Darlehensübersicht
// erkannte Vertragsdaten per Button übernommen werden können (Martin
// 31.07.2026: „das ergebnis der Dokumentenanalyse sollte auch per button
// übernehmbar sein in die Darlehensübersicht … in letzter Instanz nehmen wir
// also immer die Belegten werte in die Selbstauskunft, der broker kann aber
// überschreiben" — deshalb herkunft:'beleg' am Darlehen, Felder bleiben im
// DarlehenEditor frei editierbar).
export default function DokumentAnalyse({
  modus = 'sze',
  daten,
  aendere,
  caseId,
  uebernahmeImmoId = null
}) {
  const [datei, setDatei] = useState(null);
  const [base64, setBase64] = useState('');
  const [mediaType, setMediaType] = useState('');
  const [laeuft, setLaeuft] = useState(false);
  const [schritt, setSchritt] = useState('');
  const [fehler, setFehler] = useState('');
  const [ergebnis, setErgebnis] = useState(null);
  const [gsRef, setGsRef] = useState('');
  const [gespeichert, setGespeichert] = useState('');
  const eingabe = useRef(null);
  const takt = useRef(null);

  const grundschulden = liesPfad(daten, 'proAnalyse.grundschulden') ?? [];

  useEffect(() => () => clearInterval(takt.current), []);

  const dateiLaden = (f) => {
    setFehler('');
    setErgebnis(null);
    setGespeichert('');
    if (!f) return;
    if (!ERLAUBT.includes(f.type)) {
      setFehler('Nur PDF, JPG oder PNG erlaubt');
      return;
    }
    if (f.size > MAX_MB * 1024 * 1024) {
      setFehler(
        `Datei zu groß (${(f.size / 1024 / 1024).toFixed(1)} MB) — maximal ${MAX_MB} MB. ` +
          'Tipp: PDF verkleinern oder nur die relevanten Seiten hochladen.'
      );
      setDatei(null);
      setBase64('');
      return;
    }
    const leser = new FileReader();
    leser.onload = (ev) => {
      setBase64(String(ev.target.result).split(',')[1]);
      setMediaType(f.type);
      setDatei(f);
    };
    leser.onerror = () => setFehler('Datei konnte nicht gelesen werden.');
    leser.readAsDataURL(f);
  };

  const analysieren = async () => {
    if (!base64) return;
    setLaeuft(true);
    setFehler('');
    setErgebnis(null);
    let i = 0;
    setSchritt(SCHRITTE[modus][0]);
    takt.current = setInterval(() => {
      i += 1;
      setSchritt(SCHRITTE[modus][i % SCHRITTE[modus].length]);
    }, 900);

    try {
      const r = await fetch(`${API}/dokument-analyse`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ modus, datei: { base64, mediaType } })
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j?.error || `HTTP ${r.status}`);
      const e = j?.data?.ergebnis;
      if (modus === 'grundbuch' && e?.fehler === 'kein_grundbuch') {
        throw new Error(
          'Die hochgeladene Datei scheint kein Grundbuchauszug zu sein. Bitte richtiges Dokument hochladen.'
        );
      }
      setErgebnis(e);
    } catch (e) {
      // „Failed to fetch"/„Load failed" ist die Browser-Meldung, wenn die
      // Verbindung ohne HTTP-Antwort abbricht (zu großer Body, Netzabbruch,
      // Timeout). Für den Berater unbrauchbar — deshalb Klartext.
      const roh = String(e?.message || '');
      const abbruch = /failed to fetch|load failed|networkerror|network error/i.test(roh);
      setFehler(
        abbruch
          ? `Die Analyse konnte nicht gestartet werden — die Verbindung zum Server brach ab. Häufigste Ursache: die Datei ist zu groß (maximal ${MAX_MB} MB; PDF verkleinern oder nur die relevanten Seiten hochladen). Sonst bitte erneut versuchen.`
          : roh || 'Analyse fehlgeschlagen'
      );
    } finally {
      clearInterval(takt.current);
      setLaeuft(false);
      setSchritt('');
    }
  };

  /** SZE-Ergebnis in die gewählte Grundschuld übernehmen. */
  const szeUebernehmen = () => {
    if (!ergebnis || !gsRef || ergebnis.typ === 'unklar') return;
    const index = grundschulden.findIndex((g) => String(g?.id) === String(gsRef));
    if (index < 0) return;
    aendere(`proAnalyse.grundschulden.${index}.szTyp`, ergebnis.typ);
    aendere(`proAnalyse.grundschulden.${index}.szVorhanden`, true);
    aendere(`proAnalyse.grundschulden.${index}.szAnalyseKi`, true);
    setGespeichert(
      `Grundschuld aktualisiert: ${ergebnis.typ === 'eng' ? 'Enge' : 'Weite'} Zweckerklärung`
    );
  };

  /**
   * Erkannte Vertragsdaten als BELEGTES Darlehen in die Darlehensübersicht der
   * Immobilie übernehmen. herkunft:'beleg' kennzeichnet die Quelle — in letzter
   * Instanz gelten belegte Werte für die Selbstauskunft, der Broker kann sie
   * im DarlehenEditor jederzeit überschreiben.
   */
  const darlehenUebernehmen = () => {
    const d = ergebnis?.darlehen;
    if (!d || !uebernahmeImmoId) return;
    const bestand = liesPfad(daten, 'proAnalyse.immoDarlehen') ?? [];
    const neu = {
      id: `darl-${Date.now()}`,
      art: 'Immobiliendarlehen',
      immoId: uebernahmeImmoId,
      objektTyp: 'bestand',
      ...(d.glaeubiger ? { geber: d.glaeubiger } : {}),
      ...(d.kontonummer ? { kontonummer: d.kontonummer } : {}),
      ...(Number(d.betrag) ? { darlehensbetrag: Number(d.betrag) } : {}),
      ...(Number(d.sollzins) ? { sollzins: Number(d.sollzins) } : {}),
      ...(Number(d.rate) ? { rate: Number(d.rate) } : {}),
      ...(Number(d.restschuld) ? { restschuldAktuell: Number(d.restschuld) } : {}),
      ...(d.zinsbindungBis ? { bindEnd: String(d.zinsbindungBis).slice(0, 10) } : {}),
      ...(d.laufzeitende ? { laufzeitende: String(d.laufzeitende).slice(0, 10) } : {}),
      herkunft: 'beleg',
      belegDatei: datei?.name ?? '',
      belegDatum: new Date().toISOString().slice(0, 10)
    };
    aendere('proAnalyse.immoDarlehen', [...bestand, neu]);
    setGespeichert(
      `Darlehen ${d.glaeubiger || ''} in die Darlehensübersicht übernommen (belegte Werte — überschreibbar)`
    );
  };

  /** Abt.-II-Einträge einzeln oder gesammelt übernehmen. */
  const abt2Uebernehmen = (eintraege) => {
    const vorhanden = liesPfad(daten, 'proAnalyse.abt2') ?? [];
    const neu = eintraege.map((e) => ({
      id: `abt2-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      typKey: e.typKey,
      lfdNr: e.lfdNr ?? '',
      inhaber: e.inhaber ?? '',
      datum: e.datum ?? '',
      notiz: e.notiz ?? '',
      ampelEinschaetzung: e.ampelEinschaetzung ?? '',
      status: 'eingetragen',
      quelle: 'ki'
    }));
    aendere('proAnalyse.abt2', [...vorhanden, ...neu]);
    // Grundbuch-Metadaten mitführen (speist das Objektunterlagen-Modal)
    if (ergebnis?.meta) {
      if (ergebnis.meta.grundbuchOrt)
        aendere('proAnalyse.grundbuch.ort', ergebnis.meta.grundbuchOrt);
      if (ergebnis.meta.blattNr) aendere('proAnalyse.grundbuch.blatt', ergebnis.meta.blattNr);
      if (ergebnis.meta.amtsgericht)
        aendere('proAnalyse.grundbuch.amtsgericht', ergebnis.meta.amtsgericht);
    }
    setGespeichert(`${neu.length} Recht(e) in die Abt.-II-Liste übernommen`);
  };

  const inEasyDocs = async () => {
    try {
      const r = await fetch(`${API}/easydocs-eintrag`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          caseId,
          typ: modus,
          dateiName: datei?.name,
          name:
            modus === 'sze'
              ? `Sicherungszweckerklärung – ${
                  ergebnis?.typ === 'eng'
                    ? 'Enge SZE'
                    : ergebnis?.typ === 'weit'
                      ? 'Weite SZE ⚠'
                      : 'SZE – Typ unklar'
                }`
              : `Grundbuchauszug – ${ergebnis?.meta?.grundbuchOrt ?? 'Analyse'}`,
          erkennung: ergebnis
        })
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j?.error || `HTTP ${r.status}`);
      setGespeichert('In EasyDocs gespeichert');
    } catch (e) {
      setFehler(e?.message || 'Speichern in EasyDocs fehlgeschlagen');
    }
  };

  const istWeit = ergebnis?.typ === 'weit';
  const istEng = ergebnis?.typ === 'eng';

  return (
    <Box bgcolor="var(--ef-karte)" border={1} borderColor="divider" borderRadius="10px" p={2}>
      <Typography fontSize={14} fontWeight={800} mb={0.5}>
        {modus === 'sze'
          ? '🔍 Sicherungszweckerklärung analysieren'
          : '📗 Grundbuchauszug analysieren (Abteilung II)'}
      </Typography>
      <Typography fontSize={12.5} color="text.secondary" mb={1.5}>
        {modus === 'sze'
          ? 'PDF oder Foto hochladen — die KI klassifiziert eng/weit und begründet anhand der Schlüsselklausel.'
          : 'PDF oder Foto hochladen — die KI liest Abteilung II (Lasten & Beschränkungen) aus.'}
      </Typography>

      {/* Ablagefläche */}
      <Box
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          dateiLaden(e.dataTransfer.files?.[0]);
        }}
        onClick={() => eingabe.current?.click()}
        sx={{
          border: '2px dashed',
          borderColor: datei ? '#0177b3' : 'divider',
          bgcolor: datei ? '#f0f9ff' : '#fafafa',
          borderRadius: '8px',
          p: 2.5,
          textAlign: 'center',
          cursor: 'pointer'
        }}
      >
        <Icon icon="tabler:file-upload" width={24} />
        <Typography fontSize={14} mt={0.5}>
          {datei
            ? `${datei.name} (${(datei.size / 1024).toFixed(0)} KB) – bereit zur Analyse`
            : 'Datei hierher ziehen oder klicken (PDF, JPG, PNG)'}
        </Typography>
      </Box>
      <input
        ref={eingabe}
        type="file"
        accept=".pdf,.jpg,.jpeg,.png"
        hidden
        onChange={(e) => dateiLaden(e.target.files?.[0])}
      />

      {modus === 'sze' && grundschulden.length > 0 && (
        <TextField
          select
          size="small"
          fullWidth
          label="Ergebnis dieser Grundschuld zuordnen (optional)"
          value={gsRef}
          onChange={(e) => setGsRef(e.target.value)}
          sx={{ mt: 1.5 }}
        >
          <MenuItem value="">
            <em>— keine Zuordnung —</em>
          </MenuItem>
          {grundschulden.map((g, i) => (
            <MenuItem key={g?.id ?? i} value={g?.id ?? ''}>
              {[g?.glaeubigerName, g?.betrag ? `${Number(g.betrag).toLocaleString('de-DE')} €` : '']
                .filter(Boolean)
                .join(' · ') || `Grundschuld ${i + 1}`}
            </MenuItem>
          ))}
        </TextField>
      )}

      <Button
        fullWidth
        variant="contained"
        disabled={!base64 || laeuft}
        onClick={analysieren}
        sx={{
          mt: 1.5,
          textTransform: 'none',
          bgcolor: '#0177b3',
          '&:hover': { bgcolor: '#016192' }
        }}
        startIcon={
          laeuft ? <CircularProgress size={14} color="inherit" /> : <Icon icon="tabler:sparkles" />
        }
      >
        {laeuft ? 'KI analysiert das Dokument …' : 'KI-Analyse starten'}
      </Button>

      {laeuft && (
        <Box
          mt={1.5}
          p="14px 16px"
          borderRadius="8px"
          sx={{ background: '#0177b3' }}
          color="#fff"
        >
          <Typography fontSize={13.5} fontWeight={700}>
            Dokument wird analysiert …
          </Typography>
          <Typography fontSize={13.5} sx={{ opacity: 0.6, fontStyle: 'italic' }} mt={0.75}>
            {schritt}
          </Typography>
        </Box>
      )}

      {fehler && (
        <Box
          mt={1.5}
          p="12px 14px"
          bgcolor="var(--ef-ton-rot)"
          border="1px solid #fca5a5"
          borderRadius="7px"
          color="var(--ef-ton-text-rot)"
          fontSize={14}
        >
          ⚠ {fehler}
        </Box>
      )}

      {/* ── Ergebnis SZE ── */}
      {ergebnis && modus === 'sze' && (
        <Box
          mt={1.5}
          borderRadius="8px"
          overflow="hidden"
          border={`2px solid ${istWeit ? '#fdba74' : istEng ? '#86efac' : '#d1d5db'}`}
        >
          <Stack
            direction="row"
            alignItems="center"
            gap={1.5}
            p="14px 18px"
            color="#fff"
            sx={{
              background: istWeit
                ? '#b45309'
                : istEng
                  ? '#15803d'
                  : '#4b5563'
            }}
          >
            <Typography fontSize={24}>{istWeit ? '⚠' : istEng ? '✅' : '❓'}</Typography>
            <Box flex={1}>
              <Typography
                fontSize={12}
                fontWeight={700}

                letterSpacing=".08em"
                sx={{ opacity: 0.7 }}
              >
                KI-Analyseergebnis
              </Typography>
              <Typography fontSize={20} fontWeight={900}>
                {istWeit
                  ? 'WEITE Zweckerklärung'
                  : istEng
                    ? 'ENGE Zweckerklärung'
                    : 'NICHT EINDEUTIG'}
              </Typography>
              <Typography fontSize={14} sx={{ opacity: 0.85 }}>
                {ergebnis.kurzbegruendung}
              </Typography>
            </Box>
            <Box textAlign="center">
              <Typography fontSize={12} sx={{ opacity: 0.65 }}>
                Analysequalität
              </Typography>
              <Typography fontSize={22} fontWeight={800}>
                {SICHERHEIT_PROZENT[ergebnis.sicherheit] ?? 30}%
              </Typography>
            </Box>
          </Stack>

          <Box bgcolor="var(--ef-karte)" p="14px 18px">
            <Box
              mb={1.5}
              p="10px 14px"
              bgcolor={istWeit ? '#fff7ed' : '#f0fdf4'}
              borderLeft={`3px solid ${istWeit ? '#EA580C' : '#16a34a'}`}
              borderRadius="0 6px 6px 0"
            >
              <Typography
                fontSize={12}
                fontWeight={700}
                color="text.secondary"

                letterSpacing=".05em"
              >
                Entscheidende Textpassage im Dokument
              </Typography>
              <Typography fontSize={14} fontStyle="italic" fontFamily="inherit">
                „{ergebnis.schluesselklausel || '–'}"
              </Typography>
            </Box>

            <Stack direction="row" gap={1} flexWrap="wrap" mb={1.5}>
              {ergebnis.vertragspartner && (
                <Chip size="small" label={`Bank / Gläubiger: ${ergebnis.vertragspartner}`} />
              )}
              {ergebnis.datum && <Chip size="small" label={`Dokumentdatum: ${ergebnis.datum}`} />}
            </Stack>

            <Box
              p="12px 14px"
              borderRadius="7px"
              border={`1.5px solid ${ergebnis.handlungsbedarf ? '#fdba74' : '#86efac'}`}
              bgcolor={ergebnis.handlungsbedarf ? '#fff7ed' : '#f0fdf4'}
            >
              <Typography
                fontSize={12.5}
                fontWeight={800}
                color={ergebnis.handlungsbedarf ? '#EA580C' : 'var(--ef-ton-text-gruen)'}
              >
                {ergebnis.handlungsbedarf ? '⚡ Handlungsbedarf' : '✅ Kein akuter Handlungsbedarf'}
              </Typography>
              <Typography fontSize={14} lineHeight={1.6}>
                <strong>Empfehlung:</strong> {ergebnis.empfehlung || '–'}
              </Typography>
              {ergebnis.handlungsbedarf && ergebnis.handlungstext && (
                <Typography
                  fontSize={13.5}
                  color="var(--ef-ton-text-gelb)"
                  fontWeight={600}
                  mt={0.75}
                >
                  → {ergebnis.handlungstext}
                </Typography>
              )}
            </Box>

            {istWeit && (
              <Box
                mt={1.25}
                p="12px 14px"
                border="1.5px solid #fdba74"
                borderRadius="7px"
                sx={{ background: '#ffffff' }}
              >
                <Typography
                  fontSize={13.5}
                  fontWeight={700}
                  color="var(--ef-ton-text-gelb)"
                  mb={0.75}
                >
                  Was bedeutet das konkret für den Kunden?
                </Typography>
                {SZE_WEIT_ERKLAERUNG.map((z, i) => (
                  <Typography
                    key={i}
                    fontSize={13.5}
                    color="var(--ef-ton-text-gelb)"
                    lineHeight={1.7}
                    fontWeight={i === SZE_WEIT_ERKLAERUNG.length - 1 ? 700 : 400}
                    mt={i ? 0.75 : 0}
                  >
                    {z}
                  </Typography>
                ))}
              </Box>
            )}

            {(ergebnis.zusatzhinweise ?? []).length > 0 && (
              <Box mt={1.25}>
                <Typography
                  fontSize={12.5}
                  fontWeight={700}
                  color="text.secondary"

                  letterSpacing=".05em"
                  mb={0.75}
                >
                  Weitere Hinweise der KI
                </Typography>
                {ergebnis.zusatzhinweise.map((h, i) => (
                  <Typography
                    key={i}
                    fontSize={13.5}
                    color="text.secondary"
                    p="5px 10px"
                    bgcolor="var(--ef-flaeche)"
                    borderLeft="2px solid var(--ef-rahmen-stark)"
                    borderRadius="4px"
                    mb={0.5}
                  >
                    → {h}
                  </Typography>
                ))}
              </Box>
            )}

            <Stack direction="row" gap={1} mt={1.5} flexWrap="wrap">
              {gsRef && ergebnis.typ !== 'unklar' && (
                <Button
                  size="small"
                  variant="outlined"
                  onClick={szeUebernehmen}
                  sx={{ textTransform: 'none' }}
                >
                  In Grundschuld übernehmen
                </Button>
              )}
              {ergebnis.darlehen && uebernahmeImmoId && (
                <Button
                  size="small"
                  variant="contained"
                  color="success"
                  onClick={darlehenUebernehmen}
                  startIcon={<Icon icon="tabler:table-import" width={15} />}
                  sx={{ textTransform: 'none' }}
                >
                  In Darlehensübersicht übernehmen
                </Button>
              )}
              <Button
                size="small"
                variant="contained"
                onClick={inEasyDocs}
                sx={{ textTransform: 'none', bgcolor: '#0177b3' }}
              >
                In EasyDocs ↗
              </Button>
            </Stack>
          </Box>
        </Box>
      )}

      {/* ── Ergebnis Grundbuch ── */}
      {ergebnis && modus === 'grundbuch' && (
        <Box mt={1.5} border="1px solid var(--ef-rahmen)" borderRadius="8px" p={2}>
          {ergebnis.meta && (
            <Typography fontSize={14} mb={1}>
              <strong>📗 Grundbuch:</strong> {ergebnis.meta.grundbuchOrt || '–'}
              {ergebnis.meta.blattNr ? ` · Blatt ${ergebnis.meta.blattNr}` : ''}
              {ergebnis.meta.amtsgericht ? ` · AG ${ergebnis.meta.amtsgericht}` : ''}
              {ergebnis.meta.gemarkung ? ` · Gemarkung ${ergebnis.meta.gemarkung}` : ''}
            </Typography>
          )}

          {(ergebnis.abt2 ?? []).length === 0 ? (
            <Typography fontSize={14} color="text.secondary">
              Keine Einträge in Abteilung II erkannt — das Objekt ist insoweit lastenfrei.
            </Typography>
          ) : (
            <>
              <Stack direction="row" alignItems="center" mb={1}>
                <Typography fontSize={14} fontWeight={700}>
                  {ergebnis.abt2.length} Recht(e) in Abteilung II erkannt
                </Typography>
                <Button
                  size="small"
                  sx={{ ml: 'auto', textTransform: 'none' }}
                  onClick={() => abt2Uebernehmen(ergebnis.abt2)}
                >
                  Alle übernehmen
                </Button>
              </Stack>
              {ergebnis.abt2.map((e, i) => (
                <Stack
                  key={i}
                  direction="row"
                  alignItems="flex-start"
                  gap={1}
                  p="8px 10px"
                  border="1px solid #f1f5f9"
                  borderRadius="6px"
                  mb={0.75}
                >
                  <Box flex={1}>
                    <Stack direction="row" gap={0.75} alignItems="center" flexWrap="wrap">
                      <Typography fontSize={14} fontWeight={700}>
                        {e.typKey}
                      </Typography>
                      {e.lfdNr && <Chip size="small" label={`lfd. Nr. ${e.lfdNr}`} />}
                      {e.ampelEinschaetzung && (
                        <Chip
                          size="small"
                          label={e.ampelEinschaetzung}
                          sx={{
                            bgcolor:
                              e.ampelEinschaetzung === 'rot'
                                ? 'var(--ef-ton-rot)'
                                : e.ampelEinschaetzung === 'gelb'
                                  ? 'var(--ef-ton-gelb)'
                                  : '#dcfce7'
                          }}
                        />
                      )}
                    </Stack>
                    {e.inhaber && (
                      <Typography fontSize={12.5} color="text.secondary">
                        Berechtigter: {e.inhaber}
                        {e.datum ? ` · ${e.datum}` : ''}
                      </Typography>
                    )}
                    <Typography fontSize={12.5} fontStyle="italic" color="text.secondary">
                      „{e.notiz}"
                    </Typography>
                  </Box>
                  <Button
                    size="small"
                    sx={{ textTransform: 'none' }}
                    onClick={() => abt2Uebernehmen([e])}
                  >
                    Übernehmen
                  </Button>
                </Stack>
              ))}
            </>
          )}

          <Button
            size="small"
            variant="contained"
            onClick={inEasyDocs}
            sx={{ mt: 1, textTransform: 'none', bgcolor: '#0177b3' }}
          >
            In EasyDocs ↗
          </Button>
        </Box>
      )}

      {gespeichert && (
        <Typography fontSize={13.5} color="var(--ef-ton-text-gruen)" mt={1}>
          ✓ {gespeichert}
        </Typography>
      )}

      <Typography fontSize={12} color="text.disabled" mt={1.5}>
        {KI_ANALYSE_DISCLAIMER}
      </Typography>
    </Box>
  );
}
