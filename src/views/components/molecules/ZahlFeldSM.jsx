import React from 'react';
import { InputAdornment } from '@mui/material';
import { CsTextFieldSM } from '@/@core/components/styledComponents';
import { formatDeZahl, parseDeZahl, rohZahlText } from '@/utils/zahlFormat';

/**
 * Zahleneingabe im Klassik-Look (CsTextFieldSM) mit deutscher Anzeige.
 *
 * Verhalten:
 *  - unfokussiert: deutsch formatiert („365.000,00")
 *  - fokussiert:   Roh-Eingabe („365000"), damit normal getippt werden kann
 *  - onValueChange bekommt IMMER eine Zahl (oder '' bei leerem Feld) —
 *    niemals den formatierten String. Siehe src/utils/zahlFormat.js.
 *
 * `type="text"` ist Absicht: ein <input type="number"> lehnt „365.000,00" ab.
 *
 * @param {object} props
 * @param {string|number} props.value aktueller (numerischer) Feldwert
 * @param {(zahl: number|'', event: object) => void} props.onValueChange
 * @param {string|null} [props.einheit='€'] Suffix-Adornment ('%', 'm²', null = keins)
 * @param {number} [props.dezimalstellen=2]
 */
function ZahlFeldSM({
  value,
  onValueChange,
  onBlur,
  einheit = '€',
  dezimalstellen = 2,
  className = 'w_100 c_input border_0',
  InputProps,
  inputProps,
  ...props
}) {
  const [fokus, setFokus] = React.useState(false);
  const [rohText, setRohText] = React.useState('');

  const anzeige = fokus ? rohText : formatDeZahl(value, dezimalstellen);

  return (
    <CsTextFieldSM
      fullWidth
      type="text"
      className={className}
      value={anzeige}
      onFocus={() => {
        setRohText(rohZahlText(value));
        setFokus(true);
      }}
      onChange={(e) => {
        setRohText(e.target.value);
        onValueChange?.(parseDeZahl(e.target.value), e);
      }}
      onBlur={(e) => {
        setFokus(false);
        onBlur?.(e);
      }}
      inputProps={{ inputMode: 'decimal', style: { textAlign: 'right' }, ...inputProps }}
      InputProps={{
        ...(einheit
          ? { endAdornment: <InputAdornment position="end">{einheit}</InputAdornment> }
          : {}),
        ...InputProps
      }}
      {...props}
    />
  );
}

export default ZahlFeldSM;
