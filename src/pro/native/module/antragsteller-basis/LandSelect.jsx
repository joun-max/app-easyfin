// ─────────────────────────────────────────────────────────────────────────────
// Staatsangehörigkeits-Select mit den zwei Gruppen „Häufig" / „Alle Länder".
// Original: renderLandSelect() (easybaufi-workflow.html Z. 10020–10029).
// Speichert den ISO-3166-1-alpha-2-Code auf personData.nationality.
// ─────────────────────────────────────────────────────────────────────────────
import React from 'react';
import { ListSubheader, MenuItem, TextField } from '@mui/material';
import { laenderGruppen } from './laender';

export default function LandSelect({ wert, onChange, label = 'Staatsangehörigkeit', ...rest }) {
  const gruppen = React.useMemo(() => laenderGruppen(), []);

  return (
    <TextField
      select
      size="small"
      fullWidth
      label={label}
      value={wert ?? ''}
      onChange={(e) => onChange(e.target.value === '' ? undefined : e.target.value)}
      {...rest}
    >
      <MenuItem value="">
        <em>– wählen –</em>
      </MenuItem>
      {gruppen.flatMap((g) => [
        <ListSubheader key={`kopf-${g.label}`}>{g.label}</ListSubheader>,
        ...g.eintraege.map((l) => (
          <MenuItem key={`${g.label}-${l.code}`} value={l.code}>
            {l.name}
          </MenuItem>
        ))
      ])}
    </TextField>
  );
}
