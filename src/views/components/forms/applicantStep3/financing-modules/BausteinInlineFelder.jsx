/**
 * Inline-Eingabe für die Finanzierungsbaustein-Karten im Vorhaben-Tab.
 *
 * Rendert die Katalogfelder eines Bausteins (siehe bausteinKatalog.js) direkt
 * als Eingabefelder in der Karte — der Stift-Dialog bleibt als Vollansicht
 * für die Exoten (Bauspar-Tarifliste, KfW-Programmwahl) daneben bestehen.
 *
 * Mechanik (Muster von src/pro/nativ/FeldKatalog.jsx):
 *  - Zahlen/Texte/Daten halten den Tippstand LOKAL und committen erst beim
 *    Verlassen des Feldes (onBlur), und nur bei echter Änderung.
 *  - Selects committen sofort im onChange.
 *  - Zahlen laufen über ZahlFeldSM: Anzeige deutsch formatiert („365.000,00"),
 *    GESPEICHERT wird immer eine reine Zahl (365000). Ein formatierter String
 *    im Datenfeld würde financialNeedsCalculation()/getPrice() (parseFloat)
 *    und den EP2-Export zerschießen.
 *  - Commit läuft über `aendere(relativerPfad, wert)` in FinanceRequest.jsx →
 *    schreibePfad (immutabel) + setFormDirty(true) → 1500-ms-Autosave.
 *
 * Die Abweichungsanzeige gegenüber EP2-Importdaten (thirdPartyData) bleibt
 * über WithoutToolTip erhalten.
 */
import React from 'react';
import { Box, MenuItem, Typography } from '@mui/material';
import { CsSelectSM, CsTextFieldSM } from '@/@core/components/styledComponents';
import ZahlFeldSM from '@/views/components/molecules/ZahlFeldSM';
import WithoutToolTip from '@/views/components/WithoutToolTip';
import { liesPfad } from '../../../../../pro/native/feldWerkzeuge';
import { parseDeZahl } from '@/utils/zahlFormat';

const ZAHL_TYPEN = ['betrag', 'prozent', 'zahl'];

const einheitVon = (feld) => {
  if (feld.typ === 'betrag') return '€';
  if (feld.typ === 'prozent') return '%';

  return feld.einheit ?? null;
};

function InlineFeld({ feld, wert, onCommit }) {
  const [entwurf, setEntwurf] = React.useState(wert ?? '');
  React.useEffect(() => {
    setEntwurf(wert ?? '');
  }, [wert]);

  if (feld.typ === 'select') {
    const optionen = feld.optionen ?? [];
    // Bestandswert außerhalb der Optionsliste (z. B. Zinsbindung „7 Jahre" aus
    // einem Import) bleibt sichtbar und wählbar — nichts geht verloren, nur
    // die NEUEN Eingaben laufen über die Auswahlliste.
    const bestandFehlt =
      wert !== undefined && wert !== null && wert !== '' && !optionen.some((o) => o.wert === wert);

    return (
      <CsSelectSM
        className="w_100 c_input border_0"
        displayEmpty
        value={wert ?? ''}
        onChange={(e) => onCommit(feld.pfad, e.target.value === '' ? undefined : e.target.value)}
      >
        <MenuItem value="">—</MenuItem>
        {bestandFehlt ? (
          <MenuItem value={wert}>
            {feld.einheit ? `${wert} ${feld.einheit}` : String(wert)} (Bestand)
          </MenuItem>
        ) : null}
        {optionen.map((o) => (
          <MenuItem key={String(o.wert)} value={o.wert}>
            {o.label}
          </MenuItem>
        ))}
      </CsSelectSM>
    );
  }

  if (ZAHL_TYPEN.includes(feld.typ)) {
    return (
      <ZahlFeldSM
        value={entwurf}
        einheit={einheitVon(feld)}
        dezimalstellen={feld.dezimalstellen ?? 2}
        onValueChange={(zahl) => setEntwurf(zahl)}
        onBlur={() => {
          const neu = parseDeZahl(entwurf);
          const alt = parseDeZahl(wert);
          if (neu !== alt) onCommit(feld.pfad, neu === '' ? undefined : neu);
        }}
      />
    );
  }

  const istDatum = feld.typ === 'datum';
  const anzeige = istDatum ? String(entwurf ?? '').slice(0, 10) : (entwurf ?? '');

  return (
    <CsTextFieldSM
      fullWidth
      className="w_100 c_input border_0"
      type={istDatum ? 'date' : 'text'}
      value={anzeige}
      onChange={(e) => setEntwurf(e.target.value)}
      onBlur={() => {
        const alt = istDatum ? String(wert ?? '').slice(0, 10) : (wert ?? '');
        if (anzeige !== alt) onCommit(feld.pfad, anzeige === '' ? undefined : anzeige);
      }}
    />
  );
}

/**
 * @param {object} props
 * @param {object} props.modul       Baustein aus financeRequirement.financingModules
 * @param {Array}  props.felder      Katalogfelder (bereits gefiltert)
 * @param {(pfad: string, wert: any) => void} props.aendere  Commit (Pfad relativ zum Baustein)
 */
function BausteinInlineFelder({ modul, felder, aendere }) {
  if (!Array.isArray(felder) || felder.length === 0) return null;

  return (
    <>
      {felder.map((feld) => (
        <Box key={feld.pfad} sx={{ minWidth: 150, maxWidth: 200, flex: '0 1 auto' }}>
          <WithoutToolTip
            isDiffrence={modul?.isDifferent}
            label={
              <Typography as="label" variant="label4" mb={1}>
                {feld.label}
              </Typography>
            }
            serverData={liesPfad(modul, feld.pfad)}
            thirdPartyData={liesPfad(modul?.thirdPartyData, feld.pfad)}
          >
            <InlineFeld feld={feld} wert={liesPfad(modul, feld.pfad)} onCommit={aendere} />
          </WithoutToolTip>
        </Box>
      ))}
    </>
  );
}

export { InlineFeld };
export default BausteinInlineFelder;
